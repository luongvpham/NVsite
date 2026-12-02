using System.Security.Cryptography;
using System.Text.Json;
using System.Text.Json.Serialization;
using MediatR;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using Vsite.Application.Catalog.Dtos;
using Vsite.Application.Catalog.Interfaces;
using Vsite.Application.Common.Interfaces;
using Vsite.Domain.Abstractions;
using Vsite.Domain.Catalog.Enums;
using Vsite.Domain.Exceptions;
using Vsite.Domain.Media.Enums;
using Vsite.Domain.Shop.Enums;

namespace Vsite.Application.Catalog.Binding;

/// <summary>Kết quả <c>GET /api/site/services</c>: <see cref="NotModified"/> ⇒ 304 (Body null).</summary>
public sealed record PublicServiceBindingDataResult(ServiceBindingDataDto? Body, string? ETag, bool NotModified);

/// <summary>Dữ liệu bind công khai của shop sở hữu Host (#108, #119). Không nhận định danh shop nào — chỉ <c>ITenantContext</c>.</summary>
public sealed record GetPublicServiceBindingDataQuery(string? IfNoneMatch) : IRequest<PublicServiceBindingDataResult>;

/// <summary>
/// T6 (#119). Thứ tự: audience phải là <c>Shop</c> ⇒ dòng <c>Shop</c> đọc SỐNG (R9 — trạng thái không nằm trong giá trị cache, nên key còn
/// sống cũng không lộ dữ liệu của shop bị đình chỉ) ⇒ Redis ⇒ DB. Redis lỗi khi đọc/ghi ⇒ log rồi đọc DB, không 500. Không
/// <c>IgnoreQueryFilters()</c> (#108): Global Query Filter theo tenant đã ràng mọi query.
/// <para>Shop <c>Closed</c>/không có ⇒ 404 <c>SITE_NOT_FOUND</c> (như <c>GET /api/site</c>). Shop <c>Suspended</c> ⇒ 200 rỗng, không ETag:
/// <c>GET /api/site</c> đã trả trang "tạm ngưng" nên SSR không cần dữ liệu, và không có gì để lộ.</para>
/// </summary>
public sealed class GetPublicServiceBindingDataHandler(
    IAppDbContext db,
    ITenantContext tenant,
    IServiceBindingCache cache,
    ILogger<GetPublicServiceBindingDataHandler> logger)
    : IRequestHandler<GetPublicServiceBindingDataQuery, PublicServiceBindingDataResult>
{
    private static readonly JsonSerializerOptions Json = new(JsonSerializerDefaults.Web) { Converters = { new JsonStringEnumConverter() } };

    public async Task<PublicServiceBindingDataResult> Handle(GetPublicServiceBindingDataQuery request, CancellationToken cancellationToken)
    {
        if (tenant.AudienceKind != TenantAudienceKind.Shop || tenant.ShopId is not { } shopId)
        {
            throw NotFound();
        }

        var status = await db.Shops.AsNoTracking()
            .Where(s => s.Id == shopId)
            .Select(s => (ShopStatus?)s.Status)
            .FirstOrDefaultAsync(cancellationToken);
        if (status is null or ShopStatus.Closed)
        {
            throw NotFound();
        }

        if (status == ShopStatus.Suspended)
        {
            return new PublicServiceBindingDataResult(new ServiceBindingDataDto([], []), null, false);
        }

        var cached = await TryGetAsync(shopId, cancellationToken);
        if (cached is null)
        {
            var payload = await ServiceBindingDataReader.ReadAsync(db, shopId, includeDraft: false, cancellationToken);
            cached = new CachedServiceBindingData(ETagOf(payload), payload);
            await TrySetAsync(shopId, cached, cancellationToken);
        }

        return ETagMatches(request.IfNoneMatch, cached.ETag)
            ? new PublicServiceBindingDataResult(null, cached.ETag, true)
            : new PublicServiceBindingDataResult(cached.Payload, cached.ETag, false);
    }

    private async Task<CachedServiceBindingData?> TryGetAsync(Guid shopId, CancellationToken ct)
    {
        try
        {
            return await cache.GetAsync(shopId, ct);
        }
        catch (Exception ex) when (ex is not OperationCanceledException)
        {
            logger.LogWarning(ex, "Service binding cache read failed for shop {ShopId}; reading database", shopId);
            return null;
        }
    }

    private async Task TrySetAsync(Guid shopId, CachedServiceBindingData data, CancellationToken ct)
    {
        try
        {
            await cache.SetAsync(shopId, data, ct);
        }
        catch (Exception ex) when (ex is not OperationCanceledException)
        {
            logger.LogWarning(ex, "Service binding cache write failed for shop {ShopId}", shopId);
        }
    }

    /// <summary>Strong ETag = SHA-256 của payload JSON (đổi bất kỳ field nào ⇒ ETag đổi).</summary>
    private static string ETagOf(ServiceBindingDataDto payload)
    {
        var hash = SHA256.HashData(JsonSerializer.SerializeToUtf8Bytes(payload, Json));
        return $"\"{Convert.ToHexString(hash, 0, 16).ToLowerInvariant()}\"";
    }

    /// <summary>So sánh yếu theo RFC 9110 như <c>GET /api/site</c>: danh sách phân tách dấu phẩy, bỏ <c>W/</c>, <c>*</c> khớp mọi bản.</summary>
    private static bool ETagMatches(string? ifNoneMatch, string etag)
    {
        if (string.IsNullOrWhiteSpace(ifNoneMatch))
        {
            return false;
        }

        foreach (var raw in ifNoneMatch.Split(','))
        {
            var candidate = raw.Trim();
            if (candidate == "*")
            {
                return true;
            }

            if (candidate.StartsWith("W/", StringComparison.Ordinal))
            {
                candidate = candidate[2..];
            }

            if (candidate == etag)
            {
                return true;
            }
        }

        return false;
    }

    private static NotFoundException NotFound() => new("Site", "current host"); // SITE_NOT_FOUND — cùng mã GET /api/site
}

/// <summary>Dữ liệu bind cho canvas/preview của Owner — cùng shape, gồm thêm dịch vụ <c>Draft</c>; không cache.</summary>
public sealed record GetOwnerServiceBindingDataQuery : IRequest<ServiceBindingDataDto>;

public sealed class GetOwnerServiceBindingDataHandler(IAppDbContext db, ITenantContext tenant)
    : IRequestHandler<GetOwnerServiceBindingDataQuery, ServiceBindingDataDto>
{
    public Task<ServiceBindingDataDto> Handle(GetOwnerServiceBindingDataQuery request, CancellationToken cancellationToken) =>
        ServiceBindingDataReader.ReadAsync(db, tenant.RequireShopId(), includeDraft: true, cancellationToken);
}

/// <summary>Bốn query cố định (nhóm, dịch vụ, ảnh + phái sinh, trang chi tiết còn sống) bất kể số dịch vụ (≤ 100).</summary>
internal static class ServiceBindingDataReader
{
    public static async Task<ServiceBindingDataDto> ReadAsync(IAppDbContext db, Guid shopId, bool includeDraft, CancellationToken ct)
    {
        var groups = await db.ShopServiceGroups.AsNoTracking()
            .Where(g => g.ShopId == shopId && g.IsVisible)
            .OrderBy(g => g.SortOrder).ThenBy(g => g.Id)
            .ToListAsync(ct);

        var services = await db.Services.AsNoTracking()
            .Where(s => s.ShopId == shopId
                && (s.Status == ServiceStatus.Active || (includeDraft && s.Status == ServiceStatus.Draft)))
            .OrderBy(s => s.SortOrder).ThenBy(s => s.CreatedAt).ThenBy(s => s.Id)
            .ToListAsync(ct);

        var libraryIds = groups.Select(g => g.ImageId).Concat(services.Select(s => s.ImageId))
            .Where(id => id is not null).Select(id => id!.Value).Distinct().ToList();
        var images = libraryIds.Count == 0
            ? new Dictionary<Guid, BindingImageDto>()
            : await ReadImagesAsync(db, shopId, libraryIds, ct);

        var pageIds = services.Where(s => s.DetailPageId != null).Select(s => s.DetailPageId!.Value).Distinct().ToList();
        var livePages = pageIds.Count == 0
            ? []
            : (await db.Pages.AsNoTracking().Where(p => p.ShopId == shopId && pageIds.Contains(p.Id)).Select(p => p.Id).ToListAsync(ct)).ToHashSet();

        return new ServiceBindingDataDto(
            groups.Select(g => new BindingServiceGroupDto(g.Id, g.Name, g.Slug, g.Description, ImageOf(images, g.ImageId), g.SortOrder)).ToList(),
            services.Select(s => new BindingServiceDto(
                s.Id,
                s.GroupId,
                s.Name,
                s.Slug,
                s.ShortDescription,
                s.Description,
                s.PriceFrom,
                s.PriceTo,
                s.PriceNote,
                s.DurationMinutes,
                ImageOf(images, s.ImageId),
                s.IsFeatured,
                s.SortOrder,
                s.CreatedAt,
                s.DetailPageId is { } pageId && livePages.Contains(pageId) ? new BindingDetailPageDto(pageId) : null,
                s.Status)).ToList());
    }

    private static BindingImageDto? ImageOf(Dictionary<Guid, BindingImageDto> images, Guid? id) =>
        id is { } key && images.TryGetValue(key, out var image) ? image : null;

    private static async Task<Dictionary<Guid, BindingImageDto>> ReadImagesAsync(
        IAppDbContext db, Guid shopId, List<Guid> libraryIds, CancellationToken ct)
    {
        var rows = await db.MediaAssets.AsNoTracking()
            .Where(a => a.ShopId == shopId
                && ((a.Kind == MediaAssetKind.Library && libraryIds.Contains(a.Id))
                    || (a.Kind == MediaAssetKind.Derivative && a.SourceAssetId != null && libraryIds.Contains(a.SourceAssetId.Value))))
            .Select(a => new { a.Id, a.Kind, a.SourceAssetId, a.AltText, a.Preset, a.StorageKey, a.Width, a.Height })
            .ToListAsync(ct);

        var derivatives = rows.Where(r => r.Kind == MediaAssetKind.Derivative)
            .GroupBy(r => r.SourceAssetId!.Value)
            .ToDictionary(
                g => g.Key,
                g => (IReadOnlyList<BindingImageDerivativeDto>)g.OrderBy(r => r.Preset, StringComparer.Ordinal)
                    .Select(r => new BindingImageDerivativeDto(r.Id, r.Preset!, r.StorageKey, r.Width, r.Height))
                    .ToList());

        // Owner có thể đã xoá mềm bản Library khỏi thư viện trong khi dịch vụ còn dùng (job #117 giữ ảnh nhờ ServiceImageUsageSource):
        // Global Filter giấu dòng Library nhưng phái sinh còn sống ⇒ ảnh vẫn hiện, chỉ mất AltText — cùng cách logo shop resolve.
        var alt = rows.Where(r => r.Kind == MediaAssetKind.Library).ToDictionary(r => r.Id, r => r.AltText);
        return libraryIds
            .Where(id => alt.ContainsKey(id) || derivatives.ContainsKey(id))
            .ToDictionary(id => id, id => new BindingImageDto(id, alt.GetValueOrDefault(id), derivatives.GetValueOrDefault(id) ?? []));
    }
}
