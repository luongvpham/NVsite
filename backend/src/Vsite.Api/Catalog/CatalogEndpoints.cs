using MediatR;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Routing;
using Vsite.Api.Tenancy;
using Vsite.Application.Catalog.Dtos;
using Vsite.Application.Catalog.ServiceGroups;
using Vsite.Domain.Authorization;

namespace Vsite.Api.Catalog;

/// <summary>Body sửa nhóm — <c>Id</c> lấy từ route. <c>Slug</c> null ⇒ giữ slug hiện tại.</summary>
public sealed record UpdateServiceGroupRequest(string Name, string? Slug, string? Description, Guid? ImageAssetId, bool IsVisible);

/// <summary>Thứ tự mới của MỌI nhóm của shop.</summary>
public sealed record ReorderServiceGroupsRequest(IReadOnlyList<int> Ids);

/// <summary>
/// CATALOG-001 — endpoint Owner của module Catalog dưới <c>/api/shops/{shopId}/…</c> (nhóm dịch vụ, dịch vụ, dữ liệu bind cho
/// canvas/preview). Mọi route gắn <c>RequireShopOwner("CATALOG_OWNER_REQUIRED", …)</c>; <c>ShopId</c> chỉ đến từ route — filter set
/// <c>ITenantContext</c>, handler không nhận <c>ShopId</c> (#21.4).
/// Endpoint công khai theo Host (<c>GET /api/site/services</c>, #119) ở <see cref="PublicCatalogEndpoints"/>.
/// </summary>
public static class CatalogEndpoints
{
    public static IEndpointRouteBuilder MapCatalogEndpoints(this IEndpointRouteBuilder app)
    {
        var groups = app.MapGroup("/shops/{shopId:guid}/service-groups").WithTags("Catalog").WithGroupName("catalog");

        groups.MapGet("", async (Guid shopId, ISender sender, CancellationToken ct) =>
            Results.Ok(await sender.Send(new ListServiceGroupsQuery(), ct)))
            .WithName("listServiceGroups")
            .OwnerOnly()
            .Produces<IReadOnlyList<ServiceGroupDto>>();

        groups.MapPost("", async (Guid shopId, CreateServiceGroupCommand body, ISender sender, CancellationToken ct) =>
        {
            var group = await sender.Send(body, ct);
            return Results.Created($"/api/shops/{shopId}/service-groups/{group.Id}", group);
        })
            .WithName("createServiceGroup")
            .OwnerOnly()
            .Produces<ServiceGroupDto>(StatusCodes.Status201Created)
            .ProducesValidationProblem(StatusCodes.Status422UnprocessableEntity);

        groups.MapPut("/order", async (Guid shopId, ReorderServiceGroupsRequest body, ISender sender, CancellationToken ct) =>
            Results.Ok(await sender.Send(new ReorderServiceGroupsCommand(body.Ids ?? []), ct)))
            .WithName("reorderServiceGroups")
            .OwnerOnly()
            .Produces<IReadOnlyList<ServiceGroupDto>>()
            .ProducesValidationProblem(StatusCodes.Status422UnprocessableEntity);

        groups.MapPut("/{groupId:int}", async (Guid shopId, int groupId, UpdateServiceGroupRequest body, ISender sender, CancellationToken ct) =>
            Results.Ok(await sender.Send(
                new UpdateServiceGroupCommand(groupId, body.Name, body.Slug, body.Description, body.ImageAssetId, body.IsVisible), ct)))
            .WithName("updateServiceGroup")
            .OwnerOnly()
            .Produces<ServiceGroupDto>()
            .ProducesProblem(StatusCodes.Status404NotFound)
            .ProducesValidationProblem(StatusCodes.Status422UnprocessableEntity);

        groups.MapDelete("/{groupId:int}", async (Guid shopId, int groupId, ISender sender, CancellationToken ct) =>
        {
            await sender.Send(new DeleteServiceGroupCommand(groupId), ct);
            return Results.NoContent();
        })
            .WithName("deleteServiceGroup")
            .OwnerOnly()
            .Produces(StatusCodes.Status204NoContent)
            .ProducesProblem(StatusCodes.Status404NotFound);

        PublicCatalogEndpoints.Map(app);
        return app;
    }

    /// <summary>Token global + Owner của shop trong route (#21.5) + error shape chung cho 401/403/409.</summary>
    private static RouteHandlerBuilder OwnerOnly(this RouteHandlerBuilder builder) =>
        builder
            .RequireAuthorization(AuthPolicies.RequireGlobalScope)
            .RequireShopOwner("CATALOG_OWNER_REQUIRED", "Chỉ chủ shop (Owner) mới được quản lý dịch vụ.")
            .ProducesProblem(StatusCodes.Status401Unauthorized)
            .ProducesProblem(StatusCodes.Status403Forbidden)
            .ProducesProblem(StatusCodes.Status409Conflict);
}

/// <summary>Endpoint công khai của Catalog — theo Host (#108), không gộp vào <c>GET /api/site</c> (#109). T6.</summary>
internal static class PublicCatalogEndpoints
{
    public static void Map(IEndpointRouteBuilder app)
    {
    }
}
