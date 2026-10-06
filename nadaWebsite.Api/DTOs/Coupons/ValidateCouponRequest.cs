namespace nadaWebsite.Api.DTOs.Coupons;

public class ValidateCouponRequest
{
    public string Code { get; set; } = string.Empty;
    public decimal Subtotal { get; set; }
}