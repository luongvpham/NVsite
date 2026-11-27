using Microsoft.EntityFrameworkCore;
using Vsite.Application.Catalog;
using Vsite.Application.Common.Interfaces;
using Vsite.Application.Website.Dtos;
using Vsite.Application.Website.Interfaces;
using Vsite.Domain.Abstractions;

namespace Vsite.Infrastructure.Catalog;

/// <summary>
/// CATALOG-001 T8 (#120) — Catalog cài port <see cref="IPageReferenceSource"/> của Website: dịch vụ chưa xoá có <c>DetailPageId</c> trỏ tới
/// trang. Xoá mềm trang ⇒ <see cref="DetachAsync"/> đặt <c>DetailPageId = NULL</c> trên CÙNG DbContext (lưu chung một lần với trang), rồi
/// <see cref="AfterDetachedAsync"/> xoá key bind cache SAU commit (R13). Scoped: nhớ shop đã gỡ giữa hai lần gọi trong một request.
/// </summary>
public sealed class ServiceDetailPageReferenceSource(IAppDbContext db, ITenantContext tenant, CatalogCommit commit) : IPageReferenceSource
{
    private Guid? _detachedShop;

    public async Task<IReadOnlyList<PageReferenceDto>> FindAsync(Guid pageId, CancellationToken ct)
    {
        if (tenant.ShopId is not { } shopId)
        {
            return [];
        }

        return await db.Services.AsNoTracking()
            .Where(s => s.ShopId == shopId && s.DetailPageId == pageId)
            .OrderBy(s => s.SortOrder).ThenBy(s => s.Name)
            .Select(s => new PageReferenceDto(PageReferenceKind.Service, s.Id, s.Name))
            .ToListAsync(ct);
    }

    public async Task DetachAsync(Guid pageId, CancellationToken ct)
    {
        if (tenant.ShopId is not { } shopId)
        {
            return;
        }

        var services = await db.Services.Where(s => s.ShopId == shopId && s.DetailPageId == pageId).ToListAsync(ct);
        foreach (var service in services)
        {
            service.SetDetailPage(null);
        }

        if (services.Count > 0)
        {
            _detachedShop = shopId;
        }
    }

    public async Task AfterDetachedAsync(CancellationToken ct)
    {
        if (_detachedShop is { } shopId)
        {
            _detachedShop = null;
            await commit.InvalidateAsync(shopId); // tự nuốt + log lỗi
        }
    }
}
