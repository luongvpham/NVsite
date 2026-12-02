using Microsoft.EntityFrameworkCore;
using Vsite.Application.Catalog.Dtos;
using Vsite.Application.Common.Interfaces;
using Vsite.Application.Media.Dtos;
using Vsite.Domain.Catalog.Entities;

namespace Vsite.Application.Catalog.ServiceGroups;

/// <summary>Đọc nhóm của shop hiện tại thành DTO — ba query cố định (nhóm, đếm dịch vụ, ảnh) bất kể số nhóm.</summary>
internal static class ServiceGroupReader
{
    public static async Task<IReadOnlyList<ServiceGroupDto>> ListAsync(IAppDbContext db, Guid shopId, CancellationToken ct)
    {
        var groups = await db.ShopServiceGroups
            .Where(g => g.ShopId == shopId)
            .OrderBy(g => g.SortOrder).ThenBy(g => g.Id)
            .ToListAsync(ct);
        return await ToDtosAsync(db, shopId, groups, ct);
    }

    public static async Task<ServiceGroupDto> ToDtoAsync(IAppDbContext db, Guid shopId, ShopServiceGroup group, CancellationToken ct) =>
        (await ToDtosAsync(db, shopId, [group], ct))[0];

    private static async Task<IReadOnlyList<ServiceGroupDto>> ToDtosAsync(
        IAppDbContext db, Guid shopId, IReadOnlyList<ShopServiceGroup> groups, CancellationToken ct)
    {
        var ids = groups.Select(g => g.Id).ToList();
        var counts = await db.Services
            .Where(s => s.ShopId == shopId && s.GroupId != null && ids.Contains(s.GroupId.Value))
            .GroupBy(s => s.GroupId!.Value)
            .Select(g => new { GroupId = g.Key, Count = g.Count() })
            .ToDictionaryAsync(x => x.GroupId, x => x.Count, ct);

        var imageIds = groups.Where(g => g.ImageId != null).Select(g => g.ImageId!.Value).Distinct().ToList();
        var images = imageIds.Count == 0
            ? []
            : await db.MediaAssets.Where(a => a.ShopId == shopId && imageIds.Contains(a.Id)).ToDictionaryAsync(a => a.Id, ct);

        return groups.Select(g => new ServiceGroupDto(
            g.Id,
            g.Name,
            g.Slug,
            g.Description,
            g.ImageId is { } imageId && images.TryGetValue(imageId, out var image) ? MediaAssetDto.FromEntity(image) : null,
            g.SortOrder,
            g.IsVisible,
            counts.GetValueOrDefault(g.Id),
            g.CreatedAt,
            g.UpdatedAt)).ToList();
    }
}
