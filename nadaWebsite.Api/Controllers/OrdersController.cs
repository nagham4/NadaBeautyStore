using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using nadaWebsite.Api.Data;
using nadaWebsite.Api.DTOs.Orders;
using nadaWebsite.Api.Models;

namespace nadaWebsite.Api.Controllers;

[ApiController]
[Route("api/orders")]
public class OrdersController : ControllerBase
{
    private readonly AppDbContext _context;

    private const decimal FreeShippingThreshold = 200m;
    private const decimal StandardShippingFee = 20m;

    public OrdersController(AppDbContext context)
    {
        _context = context;
    }

    // POST: api/orders
    [HttpPost]
    public async Task<ActionResult<CreateOrderResponse>> CreateOrder(
        [FromBody] CreateOrderRequest request)
    {
        // 1. Validate customer information
        if (string.IsNullOrWhiteSpace(request.CustomerName))
        {
            return BadRequest(new CreateOrderResponse
            {
                Success = false,
                Message = "يرجى إدخال الاسم"
            });
        }

        if (string.IsNullOrWhiteSpace(request.Phone))
        {
            return BadRequest(new CreateOrderResponse
            {
                Success = false,
                Message = "يرجى إدخال رقم الهاتف"
            });
        }

        if (string.IsNullOrWhiteSpace(request.CityAddress))
        {
            return BadRequest(new CreateOrderResponse
            {
                Success = false,
                Message = "يرجى إدخال العنوان"
            });
        }

        if (request.Items == null || request.Items.Count == 0)
        {
            return BadRequest(new CreateOrderResponse
            {
                Success = false,
                Message = "السلة فارغة"
            });
        }

        if (request.Items.Any(i => i.Quantity <= 0))
        {
            return BadRequest(new CreateOrderResponse
            {
                Success = false,
                Message = "كمية المنتج غير صحيحة"
            });
        }

        // Prevent duplicate variants in the same order
        if (request.Items
            .GroupBy(i => i.ProductVariantId)
            .Any(g => g.Count() > 1))
        {
            return BadRequest(new CreateOrderResponse
            {
                Success = false,
                Message = "يوجد منتج مكرر في الطلب"
            });
        }

        await using var transaction =
            await _context.Database.BeginTransactionAsync();

        try
        {
            // 2. Get variants from database
            var variantIds = request.Items
                .Select(i => i.ProductVariantId)
                .ToList();

            var variants = await _context.ProductVariants
                .Include(v => v.Product)
                .Where(v =>
                    variantIds.Contains(v.Id) &&
                    v.Product.IsActive)
                .ToListAsync();

            if (variants.Count != variantIds.Count)
            {
                return BadRequest(new CreateOrderResponse
                {
                    Success = false,
                    Message = "أحد المنتجات غير موجود أو غير متاح"
                });
            }

            // 3. Calculate subtotal using DB prices
            decimal subtotal = 0;

            foreach (var item in request.Items)
            {
                var variant = variants.First(v =>
                    v.Id == item.ProductVariantId);

                // Check stock
                if (variant.StockQuantity < item.Quantity)
                {
                    return BadRequest(new CreateOrderResponse
                    {
                        Success = false,
                        Message =
                            $"الكمية المطلوبة من {variant.Product.NameAr} غير متوفرة"
                    });
                }

                subtotal += variant.Price * item.Quantity;
            }

            // 4. Validate coupon
            decimal discountAmount = 0;
            string? couponCode = null;

            if (!string.IsNullOrWhiteSpace(request.CouponCode))
            {
                couponCode = request.CouponCode.Trim().ToUpper();

                var coupon = await _context.Coupons
                    .FirstOrDefaultAsync(c =>
                        c.Code.ToUpper() == couponCode &&
                        c.IsActive);

                if (coupon == null)
                {
                    return BadRequest(new CreateOrderResponse
                    {
                        Success = false,
                        Message = "كود الخصم غير صالح"
                    });
                }

                if (coupon.ExpiresAt.HasValue &&
                    coupon.ExpiresAt.Value < DateTime.UtcNow)
                {
                    return BadRequest(new CreateOrderResponse
                    {
                        Success = false,
                        Message = "انتهت صلاحية كود الخصم"
                    });
                }

                if (subtotal < coupon.MinOrderAmount)
                {
                    return BadRequest(new CreateOrderResponse
                    {
                        Success = false,
                        Message =
                            $"الحد الأدنى للطلب هو {coupon.MinOrderAmount:0.00} ₪"
                    });
                }

                if (coupon.DiscountType.ToLower() == "percentage")
                {
                    discountAmount =
                        subtotal * coupon.DiscountValue / 100;
                }
                else
                {
                    discountAmount = coupon.DiscountValue;
                }

                if (discountAmount > subtotal)
                {
                    discountAmount = subtotal;
                }
            }

            // 5. Calculate shipping
            var subtotalAfterDiscount = subtotal - discountAmount;

            decimal shippingFee =
                subtotalAfterDiscount >= FreeShippingThreshold
                    ? 0
                    : StandardShippingFee;

            // 6. Calculate total
            var totalAmount =
                subtotalAfterDiscount + shippingFee;

            // 7. Generate unique order number
            string orderNumber;

            do
            {
                orderNumber =
                    $"ORD-{Random.Shared.Next(10000, 99999)}";
            }
            while (await _context.Orders
                .AnyAsync(o => o.OrderNumber == orderNumber));

            // 8. Create order
            var order = new Order
            {
                Id = Guid.NewGuid(),
                OrderNumber = orderNumber,
                CustomerName = request.CustomerName.Trim(),
                CustomerPhone = request.Phone.Trim(),
                CityAddress = request.CityAddress.Trim(),
                OrderNotes = string.IsNullOrWhiteSpace(request.OrderNotes)
                    ? null
                    : request.OrderNotes.Trim(),

                Subtotal = subtotal,
                ShippingFee = shippingFee,
                DiscountAmount = discountAmount,
                TotalAmount = totalAmount,

                CouponCode = couponCode,
                PaymentMethod = "cod",
                Status = "pending",

                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            };

            _context.Orders.Add(order);

            // 9. Create order items + reduce stock
            foreach (var item in request.Items)
            {
                var variant = variants.First(v =>
                    v.Id == item.ProductVariantId);

                variant.StockQuantity -= item.Quantity;

                var orderItem = new OrderItem
                {
                    Id = Guid.NewGuid(),
                    OrderId = order.Id,
                    ProductVariantId = variant.Id,

                    ProductName = variant.Product.NameAr,
                    SizeLabel = variant.SizeLabel,

                    UnitPrice = variant.Price,
                    Quantity = item.Quantity,
                    TotalPrice = variant.Price * item.Quantity
                };

                _context.OrderItems.Add(orderItem);
            }

            // 10. Save everything
            await _context.SaveChangesAsync();

            // 11. Commit transaction
            await transaction.CommitAsync();

            return Ok(new CreateOrderResponse
            {
                Success = true,
                OrderNumber = order.OrderNumber,
                TotalAmount = order.TotalAmount,
                Message = "تم إنشاء الطلب بنجاح"
            });
        }
        catch
        {
            await transaction.RollbackAsync();

            return StatusCode(500, new CreateOrderResponse
            {
                Success = false,
                Message = "حدث خطأ أثناء إنشاء الطلب"
            });
        }
    }

    // POST: api/orders/track
    [HttpPost("track")]
    public async Task<ActionResult<TrackOrderResponse>> TrackOrder(
        [FromBody] TrackOrderRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.Phone))
        {
            return BadRequest(new
            {
                message = "يرجى إدخال رقم الهاتف"
            });
        }

        if (string.IsNullOrWhiteSpace(request.OrderNumber))
        {
            return BadRequest(new
            {
                message = "يرجى إدخال رقم الطلب"
            });
        }

        var orderNumber = request.OrderNumber.Trim();
        var phone = request.Phone.Trim();

        var order = await _context.Orders
            .AsNoTracking()
            .Include(o => o.Items)
            .FirstOrDefaultAsync(o =>
                o.OrderNumber == orderNumber &&
                o.CustomerPhone == phone);

        if (order == null)
        {
            return NotFound(new
            {
                message = "لم يتم العثور على الطلب"
            });
        }

        var statusLabel = order.Status.ToLower() switch
        {
            "pending" => "طلبك قيد الانتظار",
            "processing" => "طلبك قيد التجهيز",
            "shipped" => "طلبك في الطريق",
            "delivered" => "تم توصيل طلبك",
            "cancelled" => "تم إلغاء الطلب",
            _ => "حالة الطلب غير معروفة"
        };

        return Ok(new TrackOrderResponse
        {
            OrderNumber = order.OrderNumber,
            Status = order.Status,
            StatusLabelAr = statusLabel,
            CreatedAt = order.CreatedAt,
            TotalAmount = order.TotalAmount,
            ItemsCount = order.Items.Sum(i => i.Quantity)
        });
    }
}