using Vsite.Domain.Catalog.Enums;

namespace Vsite.Application.Catalog.Dtos;

/// <summary>
/// Dữ liệu bind sống của một shop (#119) — TOÀN BỘ nhóm đang hiện + dịch vụ được phép hiện, resolver ở FE lọc <c>groupId</c>/<c>sort</c>/
/// <c>take</c> hoặc chọn <c>serviceId</c> cho từng khối. Công khai (<c>GET /api/site/services</c>): dịch vụ <c>Active</c>. Owner
/// (<c>…/services/binding-data</c>): thêm <c>Draft</c>. <c>Hidden</c> không bao giờ có. Không bao giờ có <c>Review</c> (#65).
/// </summary>
public sealed record ServiceBindingDataDto(IReadOnlyList<BindingServiceGroupDto> Groups, IReadOnlyList<BindingServiceDto> Services);

/// <summary>Nhóm đang hiện (<c>IsVisible</c>). Nhóm ẩn không có ở đây nhưng dịch vụ của nó vẫn có ở <see cref="ServiceBindingDataDto.Services"/>.</summary>
public sealed record BindingServiceGroupDto(int Id, string Name, string Slug, string? Description, BindingImageDto? Image, int SortOrder);

/// <summary>
/// Một dịch vụ. <see cref="DetailPage"/> null khi không gắn trang (hoặc trang đã xoá); FE còn phải kiểm trang có trong snapshot đang publish
/// trước khi dựng link. <see cref="Status"/> luôn <c>Active</c> ở bản công khai; Owner có thêm <c>Draft</c> (nhãn "Nháp").
/// </summary>
public sealed record BindingServiceDto(
    Guid Id,
    int? GroupId,
    string Name,
    string Slug,
    string? ShortDescription,
    string? Description,
    decimal? PriceFrom,
    decimal? PriceTo,
    string? PriceNote,
    int? DurationMinutes,
    BindingImageDto? Image,
    bool IsFeatured,
    int SortOrder,
    DateTimeOffset CreatedAt,
    BindingDetailPageDto? DetailPage,
    ServiceStatus Status);

/// <summary>
/// Ảnh bản Library + các phái sinh pre-generate (<c>For("Service")</c>/<c>For("ServiceGroup")</c>, #86). FE đưa phái sinh đúng preset vào
/// <c>mediaMap</c> (<c>id → { storageKey, preset }</c>) rồi gọi <c>resolveImage(id, preset)</c> — không tự nối URL (#88).
/// </summary>
public sealed record BindingImageDto(Guid AssetId, string? AltText, IReadOnlyList<BindingImageDerivativeDto> Derivatives);

public sealed record BindingImageDerivativeDto(Guid Id, string Preset, string StorageKey, int Width, int Height);

/// <summary>Trang chi tiết — FE dựng link bằng <c>resolveUrl({ kind: "page", pageId })</c>.</summary>
public sealed record BindingDetailPageDto(Guid PageId);
