using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using nadaWebsite.Api.Data;
using nadaWebsite.Api.DTOs.Settings;

namespace nadaWebsite.Api.Controllers;

[ApiController]
[Route("api/settings")]
public class SettingsController : ControllerBase
{
    private readonly AppDbContext _context;

    public SettingsController(AppDbContext context)
    {
        _context = context;
    }

    [HttpGet("public")]
    public async Task<ActionResult<PublicSettingsDto>> GetPublicSettings()
    {
        var settings = await _context.StoreSettings
            .AsNoTracking()
            .FirstOrDefaultAsync();

        if (settings == null)
        {
            return Ok(new PublicSettingsDto
            {
                StoreNameAr = "متجر ندى للعناية والجمال",
                ShippingFee = 20,
                FreeShippingThreshold = 200
            });
        }

        return Ok(new PublicSettingsDto
        {
            StoreNameAr = settings.StoreNameAr,
            SupportPhone = settings.SupportPhone,
            WhatsAppNumber = settings.WhatsAppNumber,
            ShippingFee = settings.ShippingFee,
            FreeShippingThreshold = settings.FreeShippingThreshold,
            ShippingPolicyAr = settings.ShippingPolicyAr,
            ReturnPolicyAr = settings.ReturnPolicyAr,
            AboutUsAr = settings.AboutUsAr
        });
    }
}