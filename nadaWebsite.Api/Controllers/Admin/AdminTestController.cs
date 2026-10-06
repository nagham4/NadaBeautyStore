using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace nadaWebsite.Api.Controllers.Admin;

[ApiController]
[Route("api/admin/test")]
[Authorize(Roles = "Admin")]
public class AdminTestController : ControllerBase
{
    [HttpGet]
    public IActionResult Test()
    {
        return Ok(new
        {
            message = "Admin authentication is working."
        });
    }
}