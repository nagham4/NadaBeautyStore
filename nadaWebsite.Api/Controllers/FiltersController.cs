using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using nadaWebsite.Api.Data;
using nadaWebsite.Api.DTOs.Filters;

namespace nadaWebsite.Api.Controllers;

[ApiController]
[Route("api/filters")]
public class FiltersController : ControllerBase
{
    private readonly AppDbContext _context;

    public FiltersController(AppDbContext context)
    {
        _context = context;
    }

    [HttpGet("metadata")]
    public async Task<ActionResult<FilterMetadataDto>> GetMetadata()
    {
        var brands = await _context.Brands
            .AsNoTracking()
            .OrderBy(b => b.Name)
            .Select(b => new FilterBrandDto
            {
                Id = b.Id,
                Name = b.Name,
                Slug = b.Slug
            })
            .ToListAsync();

        var skinTypes = await _context.Products
            .AsNoTracking()
            .Where(p => p.IsActive && p.SkinTypes != null)
            .SelectMany(p => p.SkinTypes!)
            .Distinct()
            .OrderBy(s => s)
            .ToListAsync();

        var prices = await _context.ProductVariants
            .AsNoTracking()
            .Where(v =>
                v.Product.IsActive &&
                v.StockQuantity >= 0)
            .Select(v => v.Price)
            .ToListAsync();

        var result = new FilterMetadataDto
        {
            Brands = brands,
            SkinTypes = skinTypes,
            MinPrice = prices.Count > 0 ? prices.Min() : 0,
            MaxPrice = prices.Count > 0 ? prices.Max() : 0
        };

        return Ok(result);
    }
}