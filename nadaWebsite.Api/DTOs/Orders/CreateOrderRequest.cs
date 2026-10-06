namespace nadaWebsite.Api.DTOs.Orders;

public class CreateOrderRequest
{
    public string CustomerName { get; set; } = string.Empty;
    public string Phone { get; set; } = string.Empty;
    public string CityAddress { get; set; } = string.Empty;
    public string? OrderNotes { get; set; }
    public string? CouponCode { get; set; }

    public List<CreateOrderItemRequest> Items { get; set; } = new();
}