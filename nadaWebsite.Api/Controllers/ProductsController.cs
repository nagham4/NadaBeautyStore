using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using nadaWebsite.Api.Data;
using nadaWebsite.Api.DTOs.Products;

namespace nadaWebsite.Api.Controllers;

[ApiController]
[Route("api/products")]
public class ProductsController : ControllerBase
{
    private readonly AppDbContext _context;

    public ProductsController(AppDbContext context)
    {
        _context = context;
    }

    // GET: /api/products
    [HttpGet]
    public async Task<ActionResult> GetProducts(
        [FromQuery(Name = "category_id")] Guid? categoryId,
        [FromQuery(Name = "category_slug")] string? categorySlug,
        [FromQuery] string? search,
        [FromQuery] string[]? brands,
        [FromQuery(Name = "skin_types")] string[]? skinTypes,
        [FromQuery(Name = "min_price")] decimal? minPrice,
        [FromQuery(Name = "max_price")] decimal? maxPrice,
        [FromQuery] string? sort = "popular",
        [FromQuery] int page = 1,
        [FromQuery] int limit = 12)
    {
        if (page < 1)
            page = 1;

        if (limit < 1)
            limit = 12;

        if (limit > 50)
            limit = 50;

        var query = _context.Products
            .AsNoTracking()
            .Include(p => p.Brand)
            .Include(p => p.Images)
            .Include(p => p.Variants)
            .Where(p => p.IsActive)
            .AsQueryable();

        if (categoryId.HasValue)
        {
            query = query.Where(p => p.CategoryId == categoryId.Value);
        }

        if (!string.IsNullOrWhiteSpace(categorySlug))
        {
            query = query.Where(p =>
                p.Category.Slug == categorySlug);
        }

        if (!string.IsNullOrWhiteSpace(search))
        {
            var searchTerm = search.Trim().ToLower();

            query = query.Where(p =>
                p.NameAr.ToLower().Contains(searchTerm) ||
                p.Brand.Name.ToLower().Contains(searchTerm) ||
                (p.Description != null &&
                 p.Description.ToLower().Contains(searchTerm)));
        }

        if (brands != null && brands.Length > 0)
        {
            var brandSlugs = brands
                .Where(b => !string.IsNullOrWhiteSpace(b))
                .Select(b => b.ToLower())
                .ToArray();

            query = query.Where(p =>
                brandSlugs.Contains(p.Brand.Slug.ToLower()));
        }

        if (skinTypes != null && skinTypes.Length > 0)
        {
            foreach (var skinType in skinTypes
                         .Where(s => !string.IsNullOrWhiteSpace(s)))
            {
                var type = skinType.Trim();

                query = query.Where(p =>
                    p.SkinTypes != null &&
                    p.SkinTypes.Contains(type));
            }
        }

        if (minPrice.HasValue)
        {
            query = query.Where(p =>
                p.Variants.Any(v => v.Price >= minPrice.Value));
        }

        if (maxPrice.HasValue)
        {
            query = query.Where(p =>
                p.Variants.Any(v => v.Price <= maxPrice.Value));
        }

        sort = sort?.ToLower();

        query = sort switch
        {
            "price_asc" =>
                query.OrderBy(p => p.Variants.Min(v => v.Price)),

            "price_desc" =>
                query.OrderByDescending(p => p.Variants.Min(v => v.Price)),

            "newest" =>
                query.OrderByDescending(p => p.CreatedAt),

            _ =>
                query
                    .OrderByDescending(p => p.IsBestseller)
                    .ThenByDescending(p => p.ReviewsCount)
        };

        var totalCount = await query.CountAsync();

        var products = await query
            .Skip((page - 1) * limit)
            .Take(limit)
            .Select(p => new ProductListDto
            {
                Id = p.Id,
                NameAr = p.NameAr,
                BrandName = p.Brand.Name,
                Price = p.Variants
                    .OrderBy(v => v.Price)
                    .Select(v => v.Price)
                    .FirstOrDefault(),
                CompareAtPrice = p.Variants
                    .OrderBy(v => v.Price)
                    .Select(v => v.CompareAtPrice)
                    .FirstOrDefault(),
                Badge = p.Badge,
                PrimaryImageUrl = p.Images
                    .Where(i => i.IsPrimary)
                    .OrderBy(i => i.DisplayOrder)
                    .Select(i => i.ImageUrl)
                    .FirstOrDefault()
                    ?? p.Images
                        .OrderBy(i => i.DisplayOrder)
                        .Select(i => i.ImageUrl)
                        .FirstOrDefault(),
                Rating = p.Rating,
                ReviewsCount = p.ReviewsCount
            })
            .ToListAsync();

        return Ok(new
        {
            data = products,
            pagination = new
            {
                page,
                limit,
                totalCount,
                totalPages = (int)Math.Ceiling(
                    totalCount / (double)limit)
            }
        });
    }

    // GET: /api/products/bestsellers
    [HttpGet("bestsellers")]
    public async Task<ActionResult<List<ProductListDto>>> GetBestsellers()
    {
        var products = await _context.Products
            .AsNoTracking()
            .Include(p => p.Brand)
            .Include(p => p.Images)
            .Include(p => p.Variants)
            .Where(p => p.IsActive && p.IsBestseller)
            .OrderByDescending(p => p.ReviewsCount)
            .Select(p => new ProductListDto
            {
                Id = p.Id,
                NameAr = p.NameAr,
                BrandName = p.Brand.Name,
                Price = p.Variants
                    .OrderBy(v => v.Price)
                    .Select(v => v.Price)
                    .FirstOrDefault(),
                CompareAtPrice = p.Variants
                    .OrderBy(v => v.Price)
                    .Select(v => v.CompareAtPrice)
                    .FirstOrDefault(),
                Badge = p.Badge,
                PrimaryImageUrl = p.Images
                    .Where(i => i.IsPrimary)
                    .OrderBy(i => i.DisplayOrder)
                    .Select(i => i.ImageUrl)
                    .FirstOrDefault()
                    ?? p.Images
                        .OrderBy(i => i.DisplayOrder)
                        .Select(i => i.ImageUrl)
                        .FirstOrDefault(),
                Rating = p.Rating,
                ReviewsCount = p.ReviewsCount
            })
            .Take(10)
            .ToListAsync();

        return Ok(products);
    }

    // GET: /api/products/{id}
    [HttpGet("{id:guid}")]
    public async Task<ActionResult<ProductDetailsDto>> GetProduct(Guid id)
    {
        var product = await _context.Products
            .AsNoTracking()
            .Include(p => p.Category)
            .Include(p => p.Brand)
            .Include(p => p.Variants)
            .Include(p => p.Images)
            .FirstOrDefaultAsync(p =>
                p.Id == id && p.IsActive);

        if (product == null)
            return NotFound(new
            {
                message = "المنتج غير موجود"
            });

        return Ok(MapProductDetails(product));
    }

    // GET: /api/products/slug/{slug}
    [HttpGet("slug/{slug}")]
    public async Task<ActionResult<ProductDetailsDto>> GetProductBySlug(
        string slug)
    {
        var product = await _context.Products
            .AsNoTracking()
            .Include(p => p.Category)
            .Include(p => p.Brand)
            .Include(p => p.Variants)
            .Include(p => p.Images)
            .FirstOrDefaultAsync(p =>
                p.Slug == slug && p.IsActive);

        if (product == null)
            return NotFound(new
            {
                message = "المنتج غير موجود"
            });

        return Ok(MapProductDetails(product));
    }

    // POST: /api/products/batch
    [HttpPost("batch")]
    public async Task<ActionResult<List<ProductListDto>>> GetProductsBatch(
        [FromBody] BatchProductsRequest request)
    {
        if (request.ProductIds == null ||
            request.ProductIds.Count == 0)
        {
            return Ok(new List<ProductListDto>());
        }

        var products = await _context.Products
            .AsNoTracking()
            .Include(p => p.Brand)
            .Include(p => p.Images)
            .Include(p => p.Variants)
            .Where(p =>
                p.IsActive &&
                request.ProductIds.Contains(p.Id))
            .Select(p => new ProductListDto
            {
                Id = p.Id,
                NameAr = p.NameAr,
                BrandName = p.Brand.Name,
                Price = p.Variants
                    .OrderBy(v => v.Price)
                    .Select(v => v.Price)
                    .FirstOrDefault(),
                CompareAtPrice = p.Variants
                    .OrderBy(v => v.Price)
                    .Select(v => v.CompareAtPrice)
                    .FirstOrDefault(),
                Badge = p.Badge,
                PrimaryImageUrl = p.Images
                    .Where(i => i.IsPrimary)
                    .OrderBy(i => i.DisplayOrder)
                    .Select(i => i.ImageUrl)
                    .FirstOrDefault()
                    ?? p.Images
                        .OrderBy(i => i.DisplayOrder)
                        .Select(i => i.ImageUrl)
                        .FirstOrDefault(),
                Rating = p.Rating,
                ReviewsCount = p.ReviewsCount
            })
            .ToListAsync();

        return Ok(products);
    }

    private static ProductDetailsDto MapProductDetails(
        Models.Product product)
    {
        return new ProductDetailsDto
        {
            Id = product.Id,
            NameAr = product.NameAr,
            Slug = product.Slug,

            CategoryId = product.CategoryId,
            CategoryName = product.Category.NameAr,

            BrandId = product.BrandId,
            BrandName = product.Brand.Name,

            Badge = product.Badge,
            ShortDesc = product.ShortDesc,
            Description = product.Description,
            Ingredients = product.Ingredients,
            UsageGuide = product.UsageGuide,
            SkinWarnings = product.SkinWarnings,

            SkinTypes = product.SkinTypes,

            Rating = product.Rating,
            ReviewsCount = product.ReviewsCount,

            Variants = product.Variants
                .OrderBy(v => v.Price)
                .Select(v => new ProductVariantDto
                {
                    Id = v.Id,
                    SizeLabel = v.SizeLabel,
                    SubTitle = v.SubTitle,
                    Price = v.Price,
                    CompareAtPrice = v.CompareAtPrice,
                    StockQuantity = v.StockQuantity,
                    Sku = v.Sku
                })
                .ToList(),

            Images = product.Images
                .OrderBy(i => i.DisplayOrder)
                .Select(i => new ProductImageDto
                {
                    Id = i.Id,
                    ImageUrl = i.ImageUrl,
                    IsPrimary = i.IsPrimary,
                    DisplayOrder = i.DisplayOrder
                })
                .ToList()
        };
    }
}