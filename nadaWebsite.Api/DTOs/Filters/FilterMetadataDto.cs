namespace nadaWebsite.Api.DTOs.Filters;

public class FilterMetadataDto
{
    public List<FilterBrandDto> Brands { get; set; } = new();
    public List<string> SkinTypes { get; set; } = new();
    public decimal MinPrice { get; set; }
    public decimal MaxPrice { get; set; }
}

public class FilterBrandDto
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Slug { get; set; } = string.Empty;
}