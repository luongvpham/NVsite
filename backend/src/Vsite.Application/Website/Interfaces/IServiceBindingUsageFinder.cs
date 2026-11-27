namespace Vsite.Application.Website.Interfaces;

/// <summary>Khối bind nằm ở draft của trang còn sống, hay ở bản publish đang chạy (<c>Website.CurrentPublicationId</c>).</summary>
public enum BindingUsageWhere
{
    Draft,
    Published,
}

/// <summary>Một trang có ít nhất một khối bind trỏ tới id cần tìm. Một trang có thể xuất hiện hai lần (draft và published).</summary>
public sealed record BindingUsageDto(Guid PageId, string PageTitle, BindingUsageWhere Where);

/// <summary>
/// CATALOG-001 T8 (#120) — port do Website công bố: tìm khối có <c>binding.serviceId</c> / <c>binding.groupId</c> (giá trị PHẲNG của prop
/// <c>binding</c>, CATALOG-001 R1) trong draft mọi trang chưa xoá VÀ trong bản publish current của shop hiện tại (<c>ITenantContext</c>,
/// #21.4). Dùng để cảnh báo (không chặn) trước khi xoá dịch vụ/nhóm (#121, R7, R12). Website không biết Catalog — chỉ biết tên filter
/// của Registry; Catalog gọi port này.
/// </summary>
public interface IServiceBindingUsageFinder
{
    /// <summary>So khớp không phân biệt hoa/thường (khuôn uuid của Registry cho phép chữ hoa).</summary>
    Task<IReadOnlyList<BindingUsageDto>> FindByServiceAsync(Guid serviceId, CancellationToken ct);

    Task<IReadOnlyList<BindingUsageDto>> FindByGroupAsync(int groupId, CancellationToken ct);
}
