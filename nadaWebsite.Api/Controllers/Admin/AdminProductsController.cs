using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using nadaWebsite.Api.Data;
using nadaWebsite.Api.DTOs.Admin.Products;
using nadaWebsite.Api.Models;

namespace nadaWebsite.Api.Controllers.Admin;

[ApiController]
[Route("api/admin/products")]
[Authorize(Roles = "Admin")]
public class AdminProductsController : ControllerBase
{
    private readonly AppDbContext _context;

    public AdminProductsController(AppDbContext context)
    {
        _context = context;
    }

    // GET: api/admin/products
    [HttpGet]
    public async Task<IActionResult> GetProducts()
    {
        var products = await _context.Products
            .AsNoTracking()
            .Include(p => p.Category)
            .Include(p => p.Brand)
            .Include(p => p.Variants)
            .OrderByDescending(p => p.CreatedAt)
            .Select(p => new
            {
                p.Id,
                p.NameAr,
                p.Slug,

                CategoryId = p.CategoryId,
                CategoryName = p.Category.NameAr,

                BrandId = p.BrandId,
                BrandName = p.Brand.Name,

                p.Badge,
                p.Rating,
                p.ReviewsCount,
                p.IsBestseller,
                p.IsActive,

                VariantsCount = p.Variants.Count,

                StockQuantity = p.Variants
                    .Sum(v => v.StockQuantity),

                MinPrice = p.Variants
                    .Select(v => (decimal?)v.Price)
                    .Min()
            })
            .ToListAsync();

        return Ok(products);
    }

    // GET: api/admin/products/{id}
    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetProduct(Guid id)
    {
        var product = await _context.Products
            .AsNoTracking()
            .Include(p => p.Category)
            .Include(p => p.Brand)
            .Include(p => p.Variants)
            .Include(p => p.Images)
            .FirstOrDefaultAsync(p => p.Id == id);

        if (product == null)
        {
            return NotFound(new
            {
                message = "المنتج غير موجود"
            });
        }

        return Ok(new
        {
            product.Id,
            product.NameAr,
            product.Slug,

            CategoryId = product.CategoryId,
            CategoryName = product.Category.NameAr,

            BrandId = product.BrandId,
            BrandName = product.Brand.Name,

            product.Badge,
            product.ShortDesc,
            product.Description,
            product.Ingredients,
            product.UsageGuide,
            product.SkinWarnings,
            product.SkinTypes,
            product.Rating,
            product.ReviewsCount,
            product.IsBestseller,
            product.IsActive,
            product.CreatedAt,

            Variants = product.Variants.Select(v => new
            {
                v.Id,
                v.SizeLabel,
                v.SubTitle,
                v.Price,
                v.CompareAtPrice,
                v.StockQuantity,
                v.Sku
            }),

            Images = product.Images
                .OrderBy(i => i.DisplayOrder)
                .Select(i => new
                {
                    i.Id,
                    i.ImageUrl,
                    i.IsPrimary,
                    i.DisplayOrder
                })
        });
    }

    // POST: api/admin/products
    [HttpPost]
    public async Task<IActionResult> CreateProduct(
        [FromBody] CreateProductRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.NameAr))
        {
            return BadRequest(new
            {
                message = "اسم المنتج مطلوب"
            });
        }

        if (string.IsNullOrWhiteSpace(request.Slug))
        {
            return BadRequest(new
            {
                message = "Slug مطلوب"
            });
        }

        var categoryExists = await _context.Categories
            .AnyAsync(c => c.Id == request.CategoryId);

        if (!categoryExists)
        {
            return BadRequest(new
            {
                message = "التصنيف غير موجود"
            });
        }

        var brandExists = await _context.Brands
            .AnyAsync(b => b.Id == request.BrandId);

        if (!brandExists)
        {
            return BadRequest(new
            {
                message = "العلامة التجارية غير موجودة"
            });
        }

        var slug = request.Slug.Trim().ToLower();

        var slugExists = await _context.Products
            .AnyAsync(p => p.Slug == slug);

        if (slugExists)
        {
            return Conflict(new
            {
                message = "هذا الـ Slug مستخدم بالفعل"
            });
        }

        var product = new Product
        {
            Id = Guid.NewGuid(),

            CategoryId = request.CategoryId,
            BrandId = request.BrandId,

            NameAr = request.NameAr.Trim(),
            Slug = slug,

            Badge = request.Badge?.Trim(),
            ShortDesc = request.ShortDesc?.Trim(),
            Description = request.Description?.Trim(),
            Ingredients = request.Ingredients?.Trim(),
            UsageGuide = request.UsageGuide?.Trim(),
            SkinWarnings = request.SkinWarnings?.Trim(),

            SkinTypes = request.SkinTypes,

            IsBestseller = request.IsBestseller,
            IsActive = request.IsActive,

            CreatedAt = DateTime.UtcNow
        };

        _context.Products.Add(product);

        await _context.SaveChangesAsync();

        return CreatedAtAction(
            nameof(GetProduct),
            new { id = product.Id },
            new
            {
                product.Id,
                product.NameAr,
                product.Slug
            });
    }

    // PUT: api/admin/products/{id}
    [HttpPut("{id:guid}")]
    public async Task<IActionResult> UpdateProduct(
        Guid id,
        [FromBody] UpdateProductRequest request)
    {
        var product = await _context.Products
            .FirstOrDefaultAsync(p => p.Id == id);

        if (product == null)
        {
            return NotFound(new
            {
                message = "المنتج غير موجود"
            });
        }

        if (string.IsNullOrWhiteSpace(request.NameAr))
        {
            return BadRequest(new
            {
                message = "اسم المنتج مطلوب"
            });
        }

        if (string.IsNullOrWhiteSpace(request.Slug))
        {
            return BadRequest(new
            {
                message = "Slug مطلوب"
            });
        }

        var categoryExists = await _context.Categories
            .AnyAsync(c => c.Id == request.CategoryId);

        if (!categoryExists)
        {
            return BadRequest(new
            {
                message = "التصنيف غير موجود"
            });
        }

        var brandExists = await _context.Brands
            .AnyAsync(b => b.Id == request.BrandId);

        if (!brandExists)
        {
            return BadRequest(new
            {
                message = "العلامة التجارية غير موجودة"
            });
        }

        var slug = request.Slug.Trim().ToLower();

        var slugExists = await _context.Products
            .AnyAsync(p =>
                p.Id != id &&
                p.Slug == slug);

        if (slugExists)
        {
            return Conflict(new
            {
                message = "هذا الـ Slug مستخدم بالفعل"
            });
        }

        product.CategoryId = request.CategoryId;
        product.BrandId = request.BrandId;

        product.NameAr = request.NameAr.Trim();
        product.Slug = slug;

        product.Badge = request.Badge?.Trim();
        product.ShortDesc = request.ShortDesc?.Trim();
        product.Description = request.Description?.Trim();
        product.Ingredients = request.Ingredients?.Trim();
        product.UsageGuide = request.UsageGuide?.Trim();
        product.SkinWarnings = request.SkinWarnings?.Trim();

        product.SkinTypes = request.SkinTypes;

        product.IsBestseller = request.IsBestseller;
        product.IsActive = request.IsActive;

        await _context.SaveChangesAsync();

        return Ok(new
        {
            message = "تم تحديث المنتج بنجاح"
        });
    }

    // DELETE: api/admin/products/{id}
    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> DeleteProduct(Guid id)
    {
        var product = await _context.Products
            .Include(p => p.Variants)
            .ThenInclude(v => v.OrderItems)
            .FirstOrDefaultAsync(p => p.Id == id);

        if (product == null)
        {
            return NotFound(new
            {
                message = "المنتج غير موجود"
            });
        }

        if (product.Variants.Any(v => v.OrderItems.Any()))
        {
            return BadRequest(new
            {
                message =
                    "لا يمكن حذف منتج مرتبط بطلبات سابقة. يمكنك تعطيله بدلاً من حذفه."
            });
        }

        _context.Products.Remove(product);

        await _context.SaveChangesAsync();

        return Ok(new
        {
            message = "تم حذف المنتج بنجاح"
        });
    }

    // PATCH: api/admin/products/{id}/status
    [HttpPatch("{id:guid}/status")]
    public async Task<IActionResult> UpdateStatus(
        Guid id,
        [FromBody] bool isActive)
    {
        var product = await _context.Products
            .FirstOrDefaultAsync(p => p.Id == id);

        if (product == null)
        {
            return NotFound(new
            {
                message = "المنتج غير موجود"
            });
        }

        product.IsActive = isActive;

        await _context.SaveChangesAsync();

        return Ok(new
        {
            message = isActive
                ? "تم تفعيل المنتج"
                : "تم تعطيل المنتج"
        });
    }

    // POST: api/admin/products/{id}/variants
    [HttpPost("{id:guid}/variants")]
    public async Task<IActionResult> CreateVariant(
        Guid id,
        [FromBody] CreateVariantRequest request)
    {
        var productExists = await _context.Products
            .AnyAsync(p => p.Id == id);

        if (!productExists)
        {
            return NotFound(new
            {
                message = "المنتج غير موجود"
            });
        }

        if (string.IsNullOrWhiteSpace(request.SizeLabel))
        {
            return BadRequest(new
            {
                message = "حجم المنتج مطلوب"
            });
        }

        if (request.Price < 0)
        {
            return BadRequest(new
            {
                message = "السعر غير صحيح"
            });
        }

        if (request.StockQuantity < 0)
        {
            return BadRequest(new
            {
                message = "المخزون غير صحيح"
            });
        }

        if (!string.IsNullOrWhiteSpace(request.Sku))
        {
            var skuExists = await _context.ProductVariants
                .AnyAsync(v => v.Sku == request.Sku.Trim());

            if (skuExists)
            {
                return Conflict(new
                {
                    message = "SKU مستخدم بالفعل"
                });
            }
        }

        var variant = new ProductVariant
        {
            Id = Guid.NewGuid(),
            ProductId = id,

            SizeLabel = request.SizeLabel.Trim(),
            SubTitle = request.SubTitle?.Trim(),

            Price = request.Price,
            CompareAtPrice = request.CompareAtPrice,

            StockQuantity = request.StockQuantity,

            Sku = string.IsNullOrWhiteSpace(request.Sku)
                ? null
                : request.Sku.Trim()
        };

        _context.ProductVariants.Add(variant);

        await _context.SaveChangesAsync();

        return Ok(new
        {
            message = "تمت إضافة الحجم بنجاح",
            variant.Id
        });
    }

    // PUT: api/admin/products/{id}/variants/{variantId}
    [HttpPut("{id:guid}/variants/{variantId:guid}")]
    public async Task<IActionResult> UpdateVariant(
        Guid id,
        Guid variantId,
        [FromBody] UpdateVariantRequest request)
    {
        var variant = await _context.ProductVariants
            .FirstOrDefaultAsync(v =>
                v.Id == variantId &&
                v.ProductId == id);

        if (variant == null)
        {
            return NotFound(new
            {
                message = "الـ Variant غير موجود"
            });
        }

        if (string.IsNullOrWhiteSpace(request.SizeLabel))
        {
            return BadRequest(new
            {
                message = "حجم المنتج مطلوب"
            });
        }

        if (request.Price < 0 ||
            request.StockQuantity < 0)
        {
            return BadRequest(new
            {
                message = "السعر أو المخزون غير صحيح"
            });
        }

        if (!string.IsNullOrWhiteSpace(request.Sku))
        {
            var sku = request.Sku.Trim();

            var skuExists = await _context.ProductVariants
                .AnyAsync(v =>
                    v.Id != variantId &&
                    v.Sku == sku);

            if (skuExists)
            {
                return Conflict(new
                {
                    message = "SKU مستخدم بالفعل"
                });
            }

            variant.Sku = sku;
        }
        else
        {
            variant.Sku = null;
        }

        variant.SizeLabel = request.SizeLabel.Trim();
        variant.SubTitle = request.SubTitle?.Trim();
        variant.Price = request.Price;
        variant.CompareAtPrice = request.CompareAtPrice;
        variant.StockQuantity = request.StockQuantity;

        await _context.SaveChangesAsync();

        return Ok(new
        {
            message = "تم تحديث الـ Variant بنجاح"
        });
    }

    // DELETE: api/admin/products/{id}/variants/{variantId}
    [HttpDelete("{id:guid}/variants/{variantId:guid}")]
    public async Task<IActionResult> DeleteVariant(
        Guid id,
        Guid variantId)
    {
        var variant = await _context.ProductVariants
            .Include(v => v.OrderItems)
            .FirstOrDefaultAsync(v =>
                v.Id == variantId &&
                v.ProductId == id);

        if (variant == null)
        {
            return NotFound(new
            {
                message = "الـ Variant غير موجود"
            });
        }

        if (variant.OrderItems.Any())
        {
            return BadRequest(new
            {
                message =
                    "لا يمكن حذف Variant مرتبط بطلبات سابقة."
            });
        }

        _context.ProductVariants.Remove(variant);

        await _context.SaveChangesAsync();

        return Ok(new
        {
            message = "تم حذف الـ Variant بنجاح"
        });
    }

}