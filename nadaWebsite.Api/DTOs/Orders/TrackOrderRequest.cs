namespace nadaWebsite.Api.DTOs.Orders;

public class TrackOrderRequest
{
    public string Phone { get; set; } = string.Empty;
    public string OrderNumber { get; set; } = string.Empty;
}