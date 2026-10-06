using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using nadaWebsite.Api.Data;
using nadaWebsite.Api.DTOs.Admin.Categories;
using nadaWebsite.Api.DTOs.Categories;
using nadaWebsite.Api.Models;

namespace nadaWebsite.Api.Controllers.Admin;

[ApiController]
[Route("api/admin/categories")]
[Authorize(Roles = "Admin")]
public class AdminCategoriesController : ControllerBase
{
    private readonly AppDbContext _context;

    public AdminCategoriesController(AppDbContext context)
    {
        _context = context;
    }

    // GET: api/admin/categories
    [HttpGet]
    public async Task<ActionResult<List<CategoryDto>>> GetCategories()
    {
        var categories = await _context.Categories
            .AsNoTracking()
            .OrderBy(c => c.DisplayOrder)
            .Select(c => new CategoryDto
            {
                Id = c.Id,
                NameAr = c.NameAr,
                Slug = c.Slug,
                ImageUrl = c.ImageUrl
            })
            .ToListAsync();

        return Ok(categories);
    }

    // GET: api/admin/categories/{id}
    [HttpGet("{id:guid}")]
    public async Task<ActionResult<CategoryDto>> GetCategory(
        Guid id)
    {
        var category = await _context.Categories
            .AsNoTracking()
            .FirstOrDefaultAsync(c => c.Id == id);

        if (category == null)
        {
            return NotFound(new
            {
                message = "التصنيف غير موجود"
            });
        }

        return Ok(new CategoryDto
        {
            Id = category.Id,
            NameAr = category.NameAr,
            Slug = category.Slug,
            ImageUrl = category.ImageUrl
        });
    }

    // POST: api/admin/categories
    [HttpPost]
    public async Task<ActionResult<CategoryDto>> CreateCategory(
        [FromBody] CreateCategoryRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.NameAr))
        {
            return BadRequest(new
            {
                message = "اسم التصنيف مطلوب"
            });
        }

        if (string.IsNullOrWhiteSpace(request.Slug))
        {
            return BadRequest(new
            {
                message = "Slug مطلوب"
            });
        }

        var slugExists = await _context.Categories
            .AnyAsync(c => c.Slug == request.Slug.Trim());

        if (slugExists)
        {
            return Conflict(new
            {
                message = "هذا الـ Slug مستخدم بالفعل"
            });
        }

        var category = new Category
        {
            Id = Guid.NewGuid(),
            NameAr = request.NameAr.Trim(),
            Slug = request.Slug.Trim().ToLower(),
            ImageUrl = request.ImageUrl?.Trim() ?? string.Empty,
            DisplayOrder = request.DisplayOrder,
            IsActive = request.IsActive
        };

        _context.Categories.Add(category);

        await _context.SaveChangesAsync();

        return CreatedAtAction(
            nameof(GetCategory),
            new { id = category.Id },
            new CategoryDto
            {
                Id = category.Id,
                NameAr = category.NameAr,
                Slug = category.Slug,
                ImageUrl = category.ImageUrl
            });
    }

    // PUT: api/admin/categories/{id}
    [HttpPut("{id:guid}")]
    public async Task<IActionResult> UpdateCategory(
        Guid id,
        [FromBody] UpdateCategoryRequest request)
    {
        var category = await _context.Categories
            .FirstOrDefaultAsync(c => c.Id == id);

        if (category == null)
        {
            return NotFound(new
            {
                message = "التصنيف غير موجود"
            });
        }

        if (string.IsNullOrWhiteSpace(request.NameAr))
        {
            return BadRequest(new
            {
                message = "اسم التصنيف مطلوب"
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

        var slugExists = await _context.Categories
            .AnyAsync(c =>
                c.Id != id &&
                c.Slug == slug);

        if (slugExists)
        {
            return Conflict(new
            {
                message = "هذا الـ Slug مستخدم بالفعل"
            });
        }

        category.NameAr = request.NameAr.Trim();
        category.Slug = slug;
        category.ImageUrl =
            request.ImageUrl?.Trim() ?? string.Empty;
        category.DisplayOrder = request.DisplayOrder;
        category.IsActive = request.IsActive;

        await _context.SaveChangesAsync();

        return Ok(new
        {
            message = "تم تحديث التصنيف بنجاح"
        });
    }

    // DELETE: api/admin/categories/{id}
    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> DeleteCategory(
        Guid id)
    {
        var category = await _context.Categories
            .Include(c => c.Products)
            .FirstOrDefaultAsync(c => c.Id == id);

        if (category == null)
        {
            return NotFound(new
            {
                message = "التصنيف غير موجود"
            });
        }

        if (category.Products.Any())
        {
            return BadRequest(new
            {
                message =
                    "لا يمكن حذف تصنيف يحتوي على منتجات. يمكنك تعطيله بدلاً من حذفه."
            });
        }

        _context.Categories.Remove(category);

        await _context.SaveChangesAsync();

        return Ok(new
        {
            message = "تم حذف التصنيف بنجاح"
        });
    }

    // PATCH: api/admin/categories/{id}/status
    [HttpPatch("{id:guid}/status")]
    public async Task<IActionResult> UpdateStatus(
        Guid id,
        [FromBody] bool isActive)
    {
        var category = await _context.Categories
            .FirstOrDefaultAsync(c => c.Id == id);

        if (category == null)
        {
            return NotFound(new
            {
                message = "التصنيف غير موجود"
            });
        }

        category.IsActive = isActive;

        await _context.SaveChangesAsync();

        return Ok(new
        {
            message = isActive
                ? "تم تفعيل التصنيف"
                : "تم تعطيل التصنيف"
        });
    }
}