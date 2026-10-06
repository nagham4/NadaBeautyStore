namespace nadaWebsite.Api.DTOs.Orders;

public class CreateOrderResponse
{
    public bool Success { get; set; }
    public string OrderNumber { get; set; } = string.Empty;
    public decimal TotalAmount { get; set; }
    public string Message { get; set; } = string.Empty;
}