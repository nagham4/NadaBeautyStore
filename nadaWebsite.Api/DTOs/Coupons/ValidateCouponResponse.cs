namespace nadaWebsite.Api.DTOs.Coupons;

public class ValidateCouponResponse
{
    public bool Valid { get; set; }
    public decimal DiscountAmount { get; set; }
    public string? DiscountType { get; set; }
    public string? Message { get; set; }
}