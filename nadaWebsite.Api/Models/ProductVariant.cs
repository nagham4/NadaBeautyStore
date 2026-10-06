namespace nadaWebsite.Api.Models;

public class ProductVariant
{
    public Guid Id { get; set; }

    public Guid ProductId { get; set; }

    public string SizeLabel { get; set; } = string.Empty;

    public string? SubTitle { get; set; }

    public decimal Price { get; set; }

    public decimal? CompareAtPrice { get; set; }

    public int StockQuantity { get; set; } = 0;

    public string? Sku { get; set; }

    // Navigation
    public Product Product { get; set; } = null!;

    public ICollection<OrderItem> OrderItems { get; set; } = new List<OrderItem>();
}