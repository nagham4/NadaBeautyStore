namespace nadaWebsite.Api.Models;

public class StoreSetting
{
    public Guid Id { get; set; }

    public string StoreNameAr { get; set; } = string.Empty;

    public string? SupportPhone { get; set; }

    public string? WhatsAppNumber { get; set; }

    public decimal ShippingFee { get; set; } = 20m;

    public decimal FreeShippingThreshold { get; set; } = 200m;

    public string? ShippingPolicyAr { get; set; }

    public string? ReturnPolicyAr { get; set; }

    public string? AboutUsAr { get; set; }
}