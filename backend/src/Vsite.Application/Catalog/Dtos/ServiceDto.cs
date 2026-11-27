using Vsite.Application.Media.Dtos;
using Vsite.Domain.Catalog.Enums;

namespace Vsite.Application.Catalog.Dtos;

/// <summary>
/// Dịch vụ cho màn quản lý ở Portal (Owner) — gồm mọi trạng thái (<c>Draft</c>/<c>Active</c>/<c>Hidden</c>), không gồm dịch vụ đã xoá mềm.
/// <see cref="Description"/> là HTML đã sanitize profile <c>basic</c>. Giá là số nguyên VND, tuỳ chọn. <see cref="Status"/> serialize string (#19).
/// </summary>
public sealed record ServiceDto(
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
    MediaAssetDto? Image,
    Guid? DetailPageId,
    ServiceStatus Status,
    bool IsFeatured,
    int SortOrder,
    DateTimeOffset CreatedAt,
    DateTimeOffset? UpdatedAt);
