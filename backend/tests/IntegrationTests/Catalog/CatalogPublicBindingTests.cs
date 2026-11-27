using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Caching.Distributed;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging.Abstractions;
using Vsite.Application.Catalog.Binding;
using Vsite.Application.Catalog.Dtos;
using Vsite.Application.Catalog.Interfaces;
using Vsite.Domain.Abstractions;
using Vsite.Domain.Identity;
using Vsite.Domain.Shop.Enums;
using Vsite.IntegrationTests.Media;
using Vsite.IntegrationTests.Website;

namespace Vsite.IntegrationTests.Catalog;

/// <summary>
/// CATALOG-001 T6 (#119) — <c>GET /api/site/services</c> (công khai, theo Host) và <c>GET /api/shops/{shopId}/services/binding-data</c>
/// (Owner). R4 (sửa ⇒ lần đọc kế tiếp thấy ngay), R5 (Active/Draft/Hidden, nhóm ẩn), R9 (trạng thái shop kiểm TRƯỚC cache), ETag/304,
/// Redis lỗi ⇒ đọc DB. Cần Docker.
/// </summary>
[Collection(MediaApiCollection.Name)]
public sealed class CatalogPublicBindingTests(MediaApiFactory factory) : PublishedSiteTestBase(factory)
{
    private const string Public = "/api/site/services";

    private static string Owner(Guid shopId) => $"/api/shops/{shopId}/services/binding-data";

    private async Task<ServiceDto> CreateServiceAsync(string token, Guid shopId, object body)
    {
        var response = await _h.PostJsonAsync($"/api/shops/{shopId}/services", token, body);
        Assert.True(response.StatusCode == HttpStatusCode.Created, await response.Content.ReadAsStringAsync());
        return (await response.Content.ReadFromJsonAsync<ServiceDto>(ShopApiHarness.Json))!;
    }

    private async Task<ServiceGroupDto> CreateGroupAsync(string token, Guid shopId, object body)
    {
        var response = await _h.PostJsonAsync($"/api/shops/{shopId}/service-groups", token, body);
        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        return (await response.Content.ReadFromJsonAsync<ServiceGroupDto>(ShopApiHarness.Json))!;
    }

    private static async Task<ServiceBindingDataDto> DataOf(HttpResponseMessage response)
    {
        Assert.True(response.StatusCode == HttpStatusCode.OK, $"{response.StatusCode}: {await response.Content.ReadAsStringAsync()}");
        return (await response.Content.ReadFromJsonAsync<ServiceBindingDataDto>(ShopApiHarness.Json))!;
    }

    // ---------------------------------------------------------------- R5: hiển thị theo trạng thái

    [Fact]
    public async Task Public_returns_only_active_services_and_visible_groups_but_keeps_services_of_hidden_groups_R5()
    {
        var (owner, shopId, host) = await OwnerWithWebsiteAsync();
        var visible = await CreateGroupAsync(owner.Token, shopId, new { name = "Tóc" });
        var hidden = await CreateGroupAsync(owner.Token, shopId, new { name = "Ẩn", isVisible = false });
        var active = await CreateServiceAsync(owner.Token, shopId, new { name = "Gội", status = "Active", groupId = hidden.Id, priceFrom = 100000 });
        var draft = await CreateServiceAsync(owner.Token, shopId, new { name = "Nháp", status = "Draft" });
        var off = await CreateServiceAsync(owner.Token, shopId, new { name = "Ẩn", status = "Hidden" });

        var data = await DataOf(await GetSiteAsync(host, path: Public));

        Assert.Equal([visible.Id], data.Groups.Select(g => g.Id));
        var service = Assert.Single(data.Services);
        Assert.Equal(active.Id, service.Id);
        Assert.Equal(hidden.Id, service.GroupId);
        Assert.Equal(100000m, service.PriceFrom);
        Assert.DoesNotContain(data.Services, s => s.Id == draft.Id || s.Id == off.Id);
    }

    [Fact]
    public async Task Owner_binding_data_adds_draft_with_status_but_never_hidden_and_is_owner_only()
    {
        var (owner, shopId, _) = await OwnerWithWebsiteAsync();
        var manager = await _h.NewMemberAsync(shopId, WellKnownRoles.ManagerId);
        var active = await CreateServiceAsync(owner.Token, shopId, new { name = "A", status = "Active" });
        var draft = await CreateServiceAsync(owner.Token, shopId, new { name = "B", status = "Draft" });
        await CreateServiceAsync(owner.Token, shopId, new { name = "C", status = "Hidden" });

        var data = await DataOf(await _h.SendAsync(HttpMethod.Get, Owner(shopId), owner.Token));
        var forbidden = await _h.SendAsync(HttpMethod.Get, Owner(shopId), manager.Token);

        Assert.Equal([active.Id, draft.Id], data.Services.Select(s => s.Id));
        Assert.Equal(["Active", "Draft"], data.Services.Select(s => s.Status.ToString()));
        Assert.Equal(HttpStatusCode.Forbidden, forbidden.StatusCode);
    }

    [Fact]
    public async Task Image_carries_derivative_storage_key_and_detail_page_only_when_set()
    {
        var (owner, shopId, host) = await OwnerWithWebsiteAsync();
        var library = await _h.UploadLibraryAsync(owner.Token, shopId);
        var page = await _h.PostJsonAsync($"{Site(shopId)}/pages", owner.Token, new { slug = "chi-tiet", title = "Chi tiết" });
        var pageId = (await JsonOf(page)).GetProperty("id").GetGuid();
        await CreateServiceAsync(owner.Token, shopId, new { name = "A", status = "Active", imageAssetId = library.Id, detailPageId = pageId });

        var service = Assert.Single((await DataOf(await GetSiteAsync(host, path: Public))).Services);

        Assert.Equal(library.Id, service.Image!.AssetId);
        var derivative = Assert.Single(service.Image.Derivatives);
        Assert.Equal("800x600,cover", derivative.Preset);
        Assert.StartsWith($"shops/{shopId}/", derivative.StorageKey);
        Assert.Equal(pageId, service.DetailPage!.PageId);
    }

    // ---------------------------------------------------------------- R4: sửa ⇒ thấy ngay

    [Fact]
    public async Task Price_change_is_visible_on_the_next_read_although_the_first_read_was_cached_R4()
    {
        var (owner, shopId, host) = await OwnerWithWebsiteAsync();
        var service = await CreateServiceAsync(owner.Token, shopId, new { name = "A", status = "Active", priceFrom = 100000 });
        await DataOf(await GetSiteAsync(host, path: Public)); // nạp cache
        var cache = _h.Factory.Services.GetRequiredService<IDistributedCache>();
        Assert.NotNull(await cache.GetStringAsync($"site:services:{shopId:N}"));

        var update = await _h.SendJsonAsync(HttpMethod.Put, $"/api/shops/{shopId}/services/{service.Id}", owner.Token,
            new { name = "A", status = "Active", priceFrom = 120000 });
        Assert.Equal(HttpStatusCode.OK, update.StatusCode);

        Assert.Equal(120000m, Assert.Single((await DataOf(await GetSiteAsync(host, path: Public))).Services).PriceFrom);
    }

    [Fact]
    public async Task ETag_gives_304_until_data_changes()
    {
        var (owner, shopId, host) = await OwnerWithWebsiteAsync();
        var service = await CreateServiceAsync(owner.Token, shopId, new { name = "A", status = "Active" });

        var first = await GetSiteAsync(host, path: Public);
        var etag = first.Headers.ETag!.Tag;
        var same = await GetSiteAsync(host, etag, path: Public);
        await _h.SendJsonAsync(HttpMethod.Put, $"/api/shops/{shopId}/services/{service.Id}", owner.Token, new { name = "B", status = "Active" });
        var changed = await GetSiteAsync(host, etag, path: Public);

        Assert.Equal(HttpStatusCode.NotModified, same.StatusCode);
        Assert.Equal(HttpStatusCode.OK, changed.StatusCode);
        Assert.NotEqual(etag, changed.Headers.ETag!.Tag);
        Assert.Equal("no-cache", first.Headers.CacheControl?.ToString());
    }

    // ---------------------------------------------------------------- R9: trạng thái shop trước cache

    [Fact]
    public async Task Suspended_shop_returns_no_data_even_with_a_live_cache_key_and_closed_shop_is_404_R9()
    {
        var (owner, shopId, host) = await OwnerWithWebsiteAsync();
        await CreateServiceAsync(owner.Token, shopId, new { name = "A", status = "Active" });
        Assert.Single((await DataOf(await GetSiteAsync(host, path: Public))).Services); // key còn sống trong Redis

        await SetShopStatusAsync(owner, shopId, ShopStatus.Suspended);
        var suspended = await DataOf(await GetSiteAsync(host, path: Public));
        Assert.Empty(suspended.Services);
        Assert.Empty(suspended.Groups);

        await SetShopStatusAsync(owner, shopId, ShopStatus.Closed);
        var closed = await GetSiteAsync(host, path: Public);
        Assert.Equal(HttpStatusCode.NotFound, closed.StatusCode);
        Assert.Equal("SITE_NOT_FOUND", await ErrorCode(closed));
    }

    [Fact]
    public async Task Non_shop_host_is_404()
    {
        var response = await GetSiteAsync(ShopApiHarness.PortalHost, path: Public);

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    // ---------------------------------------------------------------- Redis lỗi ⇒ đọc DB

    [Fact]
    public async Task Redis_failure_falls_back_to_database_without_500()
    {
        var (owner, shopId, _) = await OwnerWithWebsiteAsync();
        await CreateServiceAsync(owner.Token, shopId, new { name = "A", status = "Active" });
        await using var request = new WebsiteHandlerKit.Request(PostgresConnectionString(), shopId);

        var result = await new GetPublicServiceBindingDataHandler(request.Db, request.Tenant, new BrokenCache(),
                NullLogger<GetPublicServiceBindingDataHandler>.Instance)
            .Handle(new GetPublicServiceBindingDataQuery(null), default);

        Assert.Single(result.Body!.Services);
        Assert.NotNull(result.ETag);
    }

    private string PostgresConnectionString()
    {
        using var scope = _h.Factory.Services.CreateScope();
        return scope.ServiceProvider.GetRequiredService<Vsite.Infrastructure.Persistence.AppDbContext>().Database.GetConnectionString()!;
    }

    private sealed class BrokenCache : IServiceBindingCache
    {
        public Task<CachedServiceBindingData?> GetAsync(Guid shopId, CancellationToken cancellationToken) =>
            throw new InvalidOperationException("Redis down");

        public Task SetAsync(Guid shopId, CachedServiceBindingData data, CancellationToken cancellationToken) =>
            throw new InvalidOperationException("Redis down");

        public Task InvalidateAsync(Guid shopId, CancellationToken cancellationToken) => Task.CompletedTask;
    }
}
