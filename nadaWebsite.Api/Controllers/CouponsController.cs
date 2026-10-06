using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using nadaWebsite.Api.Data;
using nadaWebsite.Api.DTOs.Coupons;

namespace nadaWebsite.Api.Controllers;

[ApiController]
[Route("api/coupons")]
public class CouponsController : ControllerBase
{
    private readonly AppDbContext _context;

    public CouponsController(AppDbContext context)
    {
        _context = context;
    }

    [HttpPost("validate")]
    public async Task<ActionResult<ValidateCouponResponse>> ValidateCoupon(
        [FromBody] ValidateCouponRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.Code))
        {
            return Ok(new ValidateCouponResponse
            {
                Valid = false,
                Message = "يرجى إدخال كود الخصم"
            });
        }

        if (request.Subtotal <= 0)
        {
            return Ok(new ValidateCouponResponse
            {
                Valid = false,
                Message = "قيمة الطلب غير صحيحة"
            });
        }

        var code = request.Code.Trim().ToUpper();

        var coupon = await _context.Coupons
            .AsNoTracking()
            .FirstOrDefaultAsync(c =>
                c.Code.ToUpper() == code &&
                c.IsActive);

        if (coupon == null)
        {
            return Ok(new ValidateCouponResponse
            {
                Valid = false,
                Message = "كود الخصم غير صالح"
            });
        }

        if (coupon.ExpiresAt.HasValue &&
            coupon.ExpiresAt.Value < DateTime.UtcNow)
        {
            return Ok(new ValidateCouponResponse
            {
                Valid = false,
                Message = "انتهت صلاحية كود الخصم"
            });
        }

        if (request.Subtotal < coupon.MinOrderAmount)
        {
            return Ok(new ValidateCouponResponse
            {
                Valid = false,
                Message =
                    $"الحد الأدنى للطلب هو {coupon.MinOrderAmount:0.00} ₪"
            });
        }

        decimal discountAmount;

        if (coupon.DiscountType.ToLower() == "percentage")
        {
            discountAmount =
                request.Subtotal * coupon.DiscountValue / 100;
        }
        else
        {
            discountAmount = coupon.DiscountValue;
        }

        if (discountAmount > request.Subtotal)
            discountAmount = request.Subtotal;

        return Ok(new ValidateCouponResponse
        {
            Valid = true,
            DiscountAmount = discountAmount,
            DiscountType = coupon.DiscountType,
            Message = "تم تطبيق كود الخصم بنجاح"
        });
    }
}