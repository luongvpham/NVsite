using Vsite.Application.Media.Dtos;

namespace Vsite.Application.Catalog.Dtos;

/// <summary>
/// Nhóm dịch vụ cho màn quản lý ở Portal (Owner). <see cref="Id"/> là số nguyên — chính giá trị nằm trong <c>binding.groupId</c> của tree.
/// <see cref="Image"/> là bản Library (Portal dựng thumbnail như mọi ảnh thư viện). <see cref="ServiceCount"/> đếm dịch vụ chưa xoá
/// (để cảnh báo trước khi xoá nhóm).
/// </summary>
public sealed record ServiceGroupDto(
    int Id,
    string Name,
    string Slug,
    string? Description,
    MediaAssetDto? Image,
    int SortOrder,
    bool IsVisible,
    int ServiceCount,
    DateTimeOffset CreatedAt,
    DateTimeOffset? UpdatedAt);
