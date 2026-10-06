namespace nadaWebsite.Api.DTOs.Orders;

public class TrackOrderResponse
{
    public string OrderNumber { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public string StatusLabelAr { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
    public decimal TotalAmount { get; set; }
    public int ItemsCount { get; set; }
}