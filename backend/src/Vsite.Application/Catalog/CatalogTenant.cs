using Vsite.Domain.Abstractions;
using Vsite.Domain.Exceptions;

namespace Vsite.Application.Catalog;

internal static class CatalogTenant
{
    /// <summary>
    /// #21.4 — <c>ShopId</c> chỉ từ <see cref="ITenantContext"/>. Null = fail-closed: endpoint quên <c>RequireShopOwner</c> thì request
    /// bị từ chối chứ không chạy với filter rỗng.
    /// </summary>
    public static Guid RequireShopId(this ITenantContext tenant) =>
        tenant.ShopId ?? throw new ForbiddenAccessException("TENANT_REQUIRED", "Không xác định được shop hiện tại cho yêu cầu này.");
}
