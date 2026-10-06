namespace nadaWebsite.Api.DTOs.Orders;

public class CreateOrderItemRequest
{
    public Guid ProductVariantId { get; set; }
    public int Quantity { get; set; }
}