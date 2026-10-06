namespace nadaWebsite.Api.Models;

public class Coupon
{
    public Guid Id { get; set; }

    public string Code { get; set; } = string.Empty;

    public string DiscountType { get; set; } = string.Empty;

    public decimal DiscountValue { get; set; }

    public decimal MinOrderAmount { get; set; } = 0;

    public bool IsActive { get; set; } = true;

    public DateTime? ExpiresAt { get; set; }
}