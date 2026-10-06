namespace nadaWebsite.Api.DTOs.Admin.Categories;

public class UpdateCategoryRequest
{
    public string NameAr { get; set; } = string.Empty;

    public string Slug { get; set; } = string.Empty;

    public string ImageUrl { get; set; } = string.Empty;

    public int DisplayOrder { get; set; }

    public bool IsActive { get; set; }
}