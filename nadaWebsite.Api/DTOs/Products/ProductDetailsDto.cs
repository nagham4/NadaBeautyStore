namespace nadaWebsite.Api.DTOs.Products;

public class ProductDetailsDto
{
    public Guid Id { get; set; }
    public string NameAr { get; set; } = string.Empty;
    public string Slug { get; set; } = string.Empty;

    public Guid CategoryId { get; set; }
    public string CategoryName { get; set; } = string.Empty;

    public Guid BrandId { get; set; }
    public string BrandName { get; set; } = string.Empty;

    public string? Badge { get; set; }
    public string? ShortDesc { get; set; }
    public string? Description { get; set; }
    public string? Ingredients { get; set; }
    public string? UsageGuide { get; set; }
    public string? SkinWarnings { get; set; }

    public string[]? SkinTypes { get; set; }

    public decimal Rating { get; set; }
    public int ReviewsCount { get; set; }

    public List<ProductVariantDto> Variants { get; set; } = new();
    public List<ProductImageDto> Images { get; set; } = new();
}