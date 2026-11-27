namespace Vsite.Application.Catalog;

/// <summary>Trần mỗi shop (data-needs câu #4) — endpoint "tải hết" dữ liệu bind (#119) an toàn nhờ hai trần này.</summary>
public static class CatalogLimits
{
    public const int MaxGroupsPerShop = 20;

    public const int MaxServicesPerShop = 100;

    /// <summary>Source của <c>IDerivativePresetCatalog</c> (khoá trong <c>derivative-presets.json</c>, sinh từ <c>binding.imagePresets</c>).</summary>
    public const string ServiceImageSource = "Service";

    public const string ServiceGroupImageSource = "ServiceGroup";
}
