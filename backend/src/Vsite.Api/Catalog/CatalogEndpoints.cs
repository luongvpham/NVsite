using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Routing;

namespace Vsite.Api.Catalog;

/// <summary>
/// CATALOG-001 — endpoint Owner của module Catalog dưới <c>/api/shops/{shopId}/…</c> (nhóm dịch vụ, dịch vụ, dữ liệu bind cho
/// canvas/preview). Mọi route gắn <c>RequireShopOwner("CATALOG_OWNER_REQUIRED", …)</c>; <c>ShopId</c> chỉ đến từ route (#21.4).
/// Endpoint công khai theo Host (<c>GET /api/site/services</c>, #119) ở <see cref="PublicCatalogEndpoints"/>.
/// </summary>
public static class CatalogEndpoints
{
    public static IEndpointRouteBuilder MapCatalogEndpoints(this IEndpointRouteBuilder app)
    {
        PublicCatalogEndpoints.Map(app);
        return app;
    }
}

/// <summary>Endpoint công khai của Catalog — theo Host (#108), không gộp vào <c>GET /api/site</c> (#109).</summary>
internal static class PublicCatalogEndpoints
{
    public static void Map(IEndpointRouteBuilder app)
    {
    }
}
