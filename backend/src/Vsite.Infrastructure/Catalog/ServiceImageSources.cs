using Microsoft.EntityFrameworkCore;
using Vsite.Application.Common.Interfaces;
using Vsite.Application.Media.Dtos;
using Vsite.Application.Media.Interfaces;
using Vsite.Domain.Abstractions;

namespace Vsite.Infrastructure.Catalog;

/// <summary>
/// CATALOG-001 T5 (#117, R8) — id ảnh đang dùng ở <c>Service.ImageId</c> (chỉ dịch vụ CHƯA xoá mềm — Global Filter; ảnh của dịch vụ đã
/// xoá được dọn, #121) và <c>ShopServiceGroup.ImageId</c> (nhóm không có xoá mềm). Kết quả dùng để quyết định xoá ⇒ không có tenant thì
/// NÉM, không trả tập rỗng (hợp đồng <see cref="IMediaUsageSource"/>, R5 của WEBSITE-008).
/// </summary>
public sealed class ServiceImageUsageSource(IAppDbContext db, ITenantContext tenant) : IMediaUsageSource
{
    public async Task<IReadOnlySet<Guid>> CollectUsedAssetIdsAsync(CancellationToken ct)
    {
        var shopId = tenant.ShopId ?? throw new InvalidOperationException("Không có tenant để thu ảnh đang dùng.");

        var used = new HashSet<Guid>();
        used.UnionWith(await db.Services.AsNoTracking()
            .Where(s => s.ShopId == shopId && s.ImageId != null)
            .Select(s => s.ImageId!.Value)
            .ToListAsync(ct));
        used.UnionWith(await db.ShopServiceGroups.AsNoTracking()
            .Where(g => g.ShopId == shopId && g.ImageId != null)
            .Select(g => g.ImageId!.Value)
            .ToListAsync(ct));
        return used;
    }
}

/// <summary>
/// CATALOG-001 T5 — nguồn tham chiếu "ảnh Library dùng làm ảnh dịch vụ/nhóm" cho <c>getAssetReferences</c> (cảnh báo trước khi xoá ảnh khỏi
/// thư viện). Cột lưu thẳng id bản Library (FK ghép #92) nên so <c>== assetId</c>. Dịch vụ đã xoá mềm không báo. <c>ShopId</c> từ
/// <see cref="ITenantContext"/>, có mặt tường minh trong predicate (#21.2).
/// </summary>
public sealed class ServiceImageReferenceSource(IAppDbContext db, ITenantContext tenant) : IMediaReferenceSource
{
    public async Task<IReadOnlyList<MediaReferenceDto>> FindAsync(Guid assetId, CancellationToken ct)
    {
        if (tenant.ShopId is not { } shopId)
        {
            return [];
        }

        var services = await db.Services.AsNoTracking()
            .Where(s => s.ShopId == shopId && s.ImageId == assetId)
            .OrderBy(s => s.SortOrder).ThenBy(s => s.Name)
            .Select(s => new { s.Id, s.Name })
            .ToListAsync(ct);
        var groups = await db.ShopServiceGroups.AsNoTracking()
            .Where(g => g.ShopId == shopId && g.ImageId == assetId)
            .OrderBy(g => g.SortOrder).ThenBy(g => g.Id)
            .Select(g => new { g.Id, g.Name })
            .ToListAsync(ct);

        return services.Select(s => new MediaReferenceDto(MediaReferenceKind.Service, ServiceId: s.Id, Name: s.Name))
            .Concat(groups.Select(g => new MediaReferenceDto(MediaReferenceKind.ServiceGroup, ServiceGroupId: g.Id, Name: g.Name)))
            .ToList();
    }
}
