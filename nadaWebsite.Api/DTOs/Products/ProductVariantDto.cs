namespace nadaWebsite.Api.DTOs.Products;

public class ProductVariantDto
{
    public Guid Id { get; set; }
    public string SizeLabel { get; set; } = string.Empty;
    public string? SubTitle { get; set; }
    public decimal Price { get; set; }
    public decimal? CompareAtPrice { get; set; }
    public int StockQuantity { get; set; }
    public string? Sku { get; set; }
}