namespace Vsite.Application.Website.Dtos;

/// <summary>Loại dữ liệu trỏ tới một trang (CATALOG-001, additive). Serialize string (#19).</summary>
public enum PageReferenceKind
{
    /// <summary>Dịch vụ dùng trang làm trang chi tiết (<c>Service.DetailPageId</c>) — xoá trang thì dịch vụ mất link.</summary>
    Service,
}

/// <summary><paramref name="Id"/> là id của đối tượng trỏ tới (vd. id dịch vụ), <paramref name="Name"/> là tên hiển thị của nó.</summary>
public sealed record PageReferenceDto(PageReferenceKind Kind, Guid Id, string Name);

/// <summary><c>GET /shops/{shopId}/website/pages/{pageId}/references</c> — cảnh báo, không chặn xoá.</summary>
public sealed record PageReferencesDto(IReadOnlyList<PageReferenceDto> References);
