namespace Vsite.Domain.Catalog.Enums;

/// <summary>
/// Vòng đời hiển thị của <c>Service</c> (#121). Enum riêng của Service (#40) — không dùng chung với Listing/Product.
/// Lưu và serialize dạng string (#19).
/// </summary>
public enum ServiceStatus
{
    /// <summary>Chỉ hiện trên canvas/preview của Owner (nhãn "Nháp").</summary>
    Draft,

    /// <summary>Hiện trên site công khai.</summary>
    Active,

    /// <summary>Chỉ hiện trong danh sách quản lý.</summary>
    Hidden,
}
