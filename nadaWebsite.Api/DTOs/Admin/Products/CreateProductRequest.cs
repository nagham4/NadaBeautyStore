namespace nadaWebsite.Api.DTOs.Admin.Products;

public class CreateProductRequest
{
    public Guid CategoryId { get; set; }

    public Guid BrandId { get; set; }

    public string NameAr { get; set; } = string.Empty;

    public string Slug { get; set; } = string.Empty;

    public string? Badge { get; set; }

    public string? ShortDesc { get; set; }

    public string? Description { get; set; }

    public string? Ingredients { get; set; }

    public string? UsageGuide { get; set; }

    public string? SkinWarnings { get; set; }

    public string[]? SkinTypes { get; set; }

    public bool IsBestseller { get; set; }

    public bool IsActive { get; set; } = true;
}