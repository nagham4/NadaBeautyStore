namespace nadaWebsite.Api.DTOs.Admin.Brands;

public class UpdateBrandRequest
{
    public string Name { get; set; } = string.Empty;

    public string Slug { get; set; } = string.Empty;
}