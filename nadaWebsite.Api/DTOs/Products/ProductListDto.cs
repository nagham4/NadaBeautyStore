namespace nadaWebsite.Api.DTOs.Products;

public class ProductListDto
{
    public Guid Id { get; set; }
    public string NameAr { get; set; } = string.Empty;
    public string BrandName { get; set; } = string.Empty;
    public decimal Price { get; set; }
    public decimal? CompareAtPrice { get; set; }
    public string? Badge { get; set; }
    public string? PrimaryImageUrl { get; set; }
    public decimal Rating { get; set; }
    public int ReviewsCount { get; set; }
}