namespace nadaWebsite.Api.Models;

public class Product
{
    public Guid Id { get; set; }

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

    public decimal Rating { get; set; } = 5.0m;

    public int ReviewsCount { get; set; } = 0;

    public bool IsBestseller { get; set; } = false;

    public bool IsActive { get; set; } = true;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Navigation
    public Category Category { get; set; } = null!;

    public Brand Brand { get; set; } = null!;

    public ICollection<ProductVariant> Variants { get; set; } = new List<ProductVariant>();

    public ICollection<ProductImage> Images { get; set; } = new List<ProductImage>();
}