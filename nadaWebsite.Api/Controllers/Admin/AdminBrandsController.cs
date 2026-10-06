using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using nadaWebsite.Api.Data;
using nadaWebsite.Api.DTOs.Admin.Brands;
using nadaWebsite.Api.Models;

namespace nadaWebsite.Api.Controllers.Admin;

[ApiController]
[Route("api/admin/brands")]
[Authorize(Roles = "Admin")]
public class AdminBrandsController : ControllerBase
{
    private readonly AppDbContext _context;

    public AdminBrandsController(AppDbContext context)
    {
        _context = context;
    }

    // GET: api/admin/brands
    [HttpGet]
    public async Task<IActionResult> GetBrands()
    {
        var brands = await _context.Brands
            .AsNoTracking()
            .OrderBy(b => b.Name)
            .Select(b => new
            {
                b.Id,
                b.Name,
                b.Slug,
                ProductsCount = b.Products.Count
            })
            .ToListAsync();

        return Ok(brands);
    }

    // GET: api/admin/brands/{id}
    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetBrand(Guid id)
    {
        var brand = await _context.Brands
            .AsNoTracking()
            .Where(b => b.Id == id)
            .Select(b => new
            {
                b.Id,
                b.Name,
                b.Slug,
                ProductsCount = b.Products.Count
            })
            .FirstOrDefaultAsync();

        if (brand == null)
        {
            return NotFound(new
            {
                message = "العلامة التجارية غير موجودة"
            });
        }

        return Ok(brand);
    }

    // POST: api/admin/brands
    [HttpPost]
    public async Task<IActionResult> CreateBrand(
        [FromBody] CreateBrandRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.Name))
        {
            return BadRequest(new
            {
                message = "اسم العلامة التجارية مطلوب"
            });
        }

        if (string.IsNullOrWhiteSpace(request.Slug))
        {
            return BadRequest(new
            {
                message = "Slug مطلوب"
            });
        }

        var slug = request.Slug.Trim().ToLower();

        var exists = await _context.Brands
            .AnyAsync(b => b.Slug == slug);

        if (exists)
        {
            return Conflict(new
            {
                message = "هذا الـ Slug مستخدم بالفعل"
            });
        }

        var brand = new Brand
        {
            Id = Guid.NewGuid(),
            Name = request.Name.Trim(),
            Slug = slug
        };

        _context.Brands.Add(brand);

        await _context.SaveChangesAsync();

        return CreatedAtAction(
            nameof(GetBrand),
            new { id = brand.Id },
            new
            {
                brand.Id,
                brand.Name,
                brand.Slug
            });
    }

    // PUT: api/admin/brands/{id}
    [HttpPut("{id:guid}")]
    public async Task<IActionResult> UpdateBrand(
        Guid id,
        [FromBody] UpdateBrandRequest request)
    {
        var brand = await _context.Brands
            .FirstOrDefaultAsync(b => b.Id == id);

        if (brand == null)
        {
            return NotFound(new
            {
                message = "العلامة التجارية غير موجودة"
            });
        }

        if (string.IsNullOrWhiteSpace(request.Name))
        {
            return BadRequest(new
            {
                message = "اسم العلامة التجارية مطلوب"
            });
        }

        if (string.IsNullOrWhiteSpace(request.Slug))
        {
            return BadRequest(new
            {
                message = "Slug مطلوب"
            });
        }

        var slug = request.Slug.Trim().ToLower();

        var slugExists = await _context.Brands
            .AnyAsync(b =>
                b.Id != id &&
                b.Slug == slug);

        if (slugExists)
        {
            return Conflict(new
            {
                message = "هذا الـ Slug مستخدم بالفعل"
            });
        }

        brand.Name = request.Name.Trim();
        brand.Slug = slug;

        await _context.SaveChangesAsync();

        return Ok(new
        {
            message = "تم تحديث العلامة التجارية بنجاح"
        });
    }

    // DELETE: api/admin/brands/{id}
    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> DeleteBrand(Guid id)
    {
        var brand = await _context.Brands
            .Include(b => b.Products)
            .FirstOrDefaultAsync(b => b.Id == id);

        if (brand == null)
        {
            return NotFound(new
            {
                message = "العلامة التجارية غير موجودة"
            });
        }

        if (brand.Products.Any())
        {
            return BadRequest(new
            {
                message =
                    "لا يمكن حذف علامة تجارية مرتبطة بمنتجات. احذف أو انقل المنتجات أولاً."
            });
        }

        _context.Brands.Remove(brand);

        await _context.SaveChangesAsync();

        return Ok(new
        {
            message = "تم حذف العلامة التجارية بنجاح"
        });
    }
}