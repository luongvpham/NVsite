using MediatR;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Routing;
using Microsoft.Net.Http.Headers;
using Vsite.Api.Tenancy;
using Vsite.Application.Catalog.Binding;
using Vsite.Application.Catalog.Dtos;
using Vsite.Application.Catalog.ServiceGroups;
using Vsite.Application.Catalog.Services;
using Vsite.Application.Catalog.Usages;
using Vsite.Application.Website.Interfaces;
using Vsite.Domain.Catalog.Enums;
using Vsite.Domain.Authorization;

namespace Vsite.Api.Catalog;

/// <summary>Body sửa nhóm — <c>Id</c> lấy từ route. <c>Slug</c> null ⇒ giữ slug hiện tại.</summary>
public sealed record UpdateServiceGroupRequest(string Name, string? Slug, string? Description, Guid? ImageAssetId, bool IsVisible);

/// <summary>Thứ tự mới của MỌI nhóm của shop.</summary>
public sealed record ReorderServiceGroupsRequest(IReadOnlyList<int> Ids);

/// <summary>Thứ tự mới của MỌI dịch vụ chưa xoá của shop.</summary>
public sealed record ReorderServicesRequest(IReadOnlyList<Guid> Ids);

/// <summary>Body sửa toàn bộ dịch vụ (PUT) — <c>Id</c> lấy từ route. <c>Slug</c> null ⇒ giữ slug hiện tại; field khác null ⇒ xoá giá trị.</summary>
public sealed record UpdateServiceRequest(
    string Name,
    ServiceStatus Status,
    string? Slug = null,
    int? GroupId = null,
    string? ShortDescription = null,
    string? Description = null,
    decimal? PriceFrom = null,
    decimal? PriceTo = null,
    string? PriceNote = null,
    int? DurationMinutes = null,
    Guid? ImageAssetId = null,
    Guid? DetailPageId = null,
    bool IsFeatured = false)
{
    public UpdateServiceCommand ToCommand(Guid id) => new(
        id, Name, Status, Slug, GroupId, ShortDescription, Description, PriceFrom, PriceTo, PriceNote, DurationMinutes, ImageAssetId,
        DetailPageId, IsFeatured);
}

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

        groups.MapGet("/{groupId:int}/usages", async (Guid shopId, int groupId, ISender sender, CancellationToken ct) =>
            Results.Ok(await sender.Send(new GetServiceGroupUsagesQuery(groupId), ct)))
            .WithName("getServiceGroupUsages")
            .OwnerOnly()
            .Produces<IReadOnlyList<BindingUsageDto>>()
            .ProducesProblem(StatusCodes.Status404NotFound);

        groups.MapDelete("/{groupId:int}", async (Guid shopId, int groupId, ISender sender, CancellationToken ct) =>
        {
            await sender.Send(new DeleteServiceGroupCommand(groupId), ct);
            return Results.NoContent();
        })
            .WithName("deleteServiceGroup")
            .OwnerOnly()
            .Produces(StatusCodes.Status204NoContent)
            .ProducesProblem(StatusCodes.Status404NotFound);

        var services = app.MapGroup("/shops/{shopId:guid}/services").WithTags("Catalog").WithGroupName("catalog");

        services.MapGet("", async (Guid shopId, ISender sender, CancellationToken ct) =>
            Results.Ok(await sender.Send(new ListServicesQuery(), ct)))
            .WithName("listServices")
            .OwnerOnly()
            .Produces<IReadOnlyList<ServiceDto>>();

        services.MapGet("/binding-data", async (Guid shopId, ISender sender, CancellationToken ct) =>
            Results.Ok(await sender.Send(new GetOwnerServiceBindingDataQuery(), ct)))
            .WithName("getOwnerServiceBindingData")
            .OwnerOnly()
            .Produces<ServiceBindingDataDto>();

        services.MapPost("", async (Guid shopId, CreateServiceCommand body, ISender sender, CancellationToken ct) =>
        {
            var service = await sender.Send(body, ct);
            return Results.Created($"/api/shops/{shopId}/services/{service.Id}", service);
        })
            .WithName("createService")
            .OwnerOnly()
            .Produces<ServiceDto>(StatusCodes.Status201Created)
            .ProducesValidationProblem(StatusCodes.Status422UnprocessableEntity);

        services.MapPut("/order", async (Guid shopId, ReorderServicesRequest body, ISender sender, CancellationToken ct) =>
            Results.Ok(await sender.Send(new ReorderServicesCommand(body.Ids ?? []), ct)))
            .WithName("reorderServices")
            .OwnerOnly()
            .Produces<IReadOnlyList<ServiceDto>>()
            .ProducesValidationProblem(StatusCodes.Status422UnprocessableEntity);

        services.MapPut("/{serviceId:guid}", async (Guid shopId, Guid serviceId, UpdateServiceRequest body, ISender sender, CancellationToken ct) =>
            Results.Ok(await sender.Send(body.ToCommand(serviceId), ct)))
            .WithName("updateService")
            .OwnerOnly()
            .Produces<ServiceDto>()
            .ProducesProblem(StatusCodes.Status404NotFound)
            .ProducesValidationProblem(StatusCodes.Status422UnprocessableEntity);

        services.MapGet("/{serviceId:guid}/usages", async (Guid shopId, Guid serviceId, ISender sender, CancellationToken ct) =>
            Results.Ok(await sender.Send(new GetServiceUsagesQuery(serviceId), ct)))
            .WithName("getServiceUsages")
            .OwnerOnly()
            .Produces<IReadOnlyList<BindingUsageDto>>()
            .ProducesProblem(StatusCodes.Status404NotFound);

        services.MapDelete("/{serviceId:guid}", async (Guid shopId, Guid serviceId, ISender sender, CancellationToken ct) =>
        {
            await sender.Send(new DeleteServiceCommand(serviceId), ct);
            return Results.NoContent();
        })
            .WithName("deleteService")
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
    /// <summary>
    /// <c>GET /api/site/services</c> — khách vãng lai, không token, không tham số định danh: <c>TenantResolutionMiddleware</c> suy shop từ
    /// Host (#108) và handler chỉ đọc <c>ITenantContext</c>; query string bị bỏ qua (R1). <c>no-cache</c> + ETag ⇒ 304 khi không đổi.
    /// </summary>
    public static void Map(IEndpointRouteBuilder app)
    {
        app.MapGet("/site/services", async (HttpContext http, ISender sender, CancellationToken ct) =>
        {
            var result = await sender.Send(new GetPublicServiceBindingDataQuery(http.Request.Headers.IfNoneMatch.ToString()), ct);

            http.Response.Headers.CacheControl = "no-cache";
            if (result.ETag is not null)
            {
                http.Response.Headers[HeaderNames.ETag] = result.ETag;
            }

            return result.NotModified ? Results.StatusCode(StatusCodes.Status304NotModified) : Results.Ok(result.Body);
        })
            .WithName("getPublicServiceBindingData")
            // Tag "Catalog", không phải "Site": website.v1 đã có tag "Site" ⇒ barrel api-sdk ra hai getSiteMock trùng tên.
            .WithTags("Catalog")
            .WithGroupName("catalog")
            .AllowAnonymous()
            .Produces<ServiceBindingDataDto>()
            .Produces(StatusCodes.Status304NotModified)
            .ProducesProblem(StatusCodes.Status404NotFound);
    }
}
