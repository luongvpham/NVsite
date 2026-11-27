using Vsite.Application.Website.Dtos;

namespace Vsite.Application.Website.Interfaces;

/// <summary>
/// CATALOG-001 T8 (#120) — port do Website công bố cho module khác có dữ liệu trỏ tới một <c>Page</c> (hiện: <c>Service.DetailPageId</c>,
/// Catalog cài). FK chỉ bắt xoá CỨNG; trang bị xoá MỀM nên Website gọi port để nguồn tự gỡ tham chiếu. Mọi cài đặt đọc
/// <c>ITenantContext</c> (#21.4), không nhận <c>ShopId</c>.
/// </summary>
public interface IPageReferenceSource
{
    /// <summary>Tham chiếu còn sống tới trang — cho cảnh báo trước khi xoá trang.</summary>
    Task<IReadOnlyList<PageReferenceDto>> FindAsync(Guid pageId, CancellationToken ct);

    /// <summary>Gỡ tham chiếu trên <c>IAppDbContext</c> scoped của request — CHƯA lưu: handler xoá trang lưu một lần cho cả hai.</summary>
    Task DetachAsync(Guid pageId, CancellationToken ct);

    /// <summary>Gọi SAU khi xoá trang đã commit (vd. xoá cache dữ liệu bind, R13). Không được ném — lỗi chỉ log.</summary>
    Task AfterDetachedAsync(CancellationToken ct);
}
