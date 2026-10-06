namespace nadaWebsite.Api.Models;

public class OrderItem
{
    public Guid Id { get; set; }

    public Guid OrderId { get; set; }

    public Guid ProductVariantId { get; set; }

    public string ProductName { get; set; } = string.Empty;

    public string SizeLabel { get; set; } = string.Empty;

    public decimal UnitPrice { get; set; }

    public int Quantity { get; set; }

    public decimal TotalPrice { get; set; }

    // Navigation
    public Order Order { get; set; } = null!;

    public ProductVariant ProductVariant { get; set; } = null!;
}