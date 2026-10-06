namespace nadaWebsite.Api.DTOs.Products;

public class BatchProductsRequest
{
    public List<Guid> ProductIds { get; set; } = new();
}