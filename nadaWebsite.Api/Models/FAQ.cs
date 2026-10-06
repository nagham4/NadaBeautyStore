namespace nadaWebsite.Api.Models;

public class FAQ
{
    public Guid Id { get; set; }

    public string QuestionAr { get; set; } = string.Empty;

    public string AnswerAr { get; set; } = string.Empty;

    public int DisplayOrder { get; set; } = 0;

    public bool IsActive { get; set; } = true;
}