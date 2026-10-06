namespace nadaWebsite.Api.DTOs.Settings;

public class PublicSettingsDto
{
    public string StoreNameAr { get; set; } = string.Empty;

    public string? SupportPhone { get; set; }

    public string? WhatsAppNumber { get; set; }

    public decimal ShippingFee { get; set; }

    public decimal FreeShippingThreshold { get; set; }

    public string? ShippingPolicyAr { get; set; }

    public string? ReturnPolicyAr { get; set; }

    public string? AboutUsAr { get; set; }
}