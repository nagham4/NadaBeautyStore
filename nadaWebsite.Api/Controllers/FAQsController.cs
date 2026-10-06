using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using nadaWebsite.Api.Data;
using nadaWebsite.Api.DTOs.FAQs;

namespace nadaWebsite.Api.Controllers;

[ApiController]
[Route("api/faqs")]
public class FAQsController : ControllerBase
{
    private readonly AppDbContext _context;

    public FAQsController(AppDbContext context)
    {
        _context = context;
    }

    [HttpGet]
    public async Task<ActionResult<List<FAQDto>>> GetFAQs()
    {
        var faqs = await _context.FAQs
            .AsNoTracking()
            .Where(f => f.IsActive)
            .OrderBy(f => f.DisplayOrder)
            .Select(f => new FAQDto
            {
                Id = f.Id,
                QuestionAr = f.QuestionAr,
                AnswerAr = f.AnswerAr
            })
            .ToListAsync();

        return Ok(faqs);
    }
}