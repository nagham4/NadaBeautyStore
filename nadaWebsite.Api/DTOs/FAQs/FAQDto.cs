namespace nadaWebsite.Api.DTOs.FAQs;

public class FAQDto
{
    public Guid Id { get; set; }

    public string QuestionAr { get; set; } = string.Empty;

    public string AnswerAr { get; set; } = string.Empty;
}