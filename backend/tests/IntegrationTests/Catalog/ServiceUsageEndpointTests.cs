using System.Net;
using System.Net.Http.Json;
using Vsite.Application.Catalog.Dtos;
using Vsite.Application.Website.Dtos;
using Vsite.Application.Website.Interfaces;
using Vsite.IntegrationTests.Media;
using Vsite.IntegrationTests.Website;

namespace Vsite.IntegrationTests.Catalog;

/// <summary>
/// CATALOG-001 T8 (#120, #121) — <c>…/services/{id}/usages</c> và <c>…/service-groups/{id}/usages</c>: khối có <c>binding.serviceId</c> /
/// <c>binding.groupId</c> trỏ tới dịch vụ/nhóm, trong draft trang còn sống VÀ bản publish current (R7, R12). Chỉ trang của shop hiện tại.
/// </summary>
[Collection(MediaApiCollection.Name)]
public sealed class ServiceUsageEndpointTests(MediaApiFactory factory) : PublishedSiteTestBase(factory)
{
    private async Task<PageDto> HomeAsync(string token, Guid shopId) =>
        (await (await _h.SendAsync(HttpMethod.Get, Site(shopId) + "/pages", token)).Content
            .ReadFromJsonAsync<List<PageDto>>(ShopApiHarness.Json))!.Single(p => p.Slug == "");

    private async Task SaveDraftAsync(string token, Guid shopId, Guid pageId, string treeJson)
    {
        var draft = await JsonOf(await _h.SendAsync(HttpMethod.Get, $"{Site(shopId)}/pages/{pageId}/draft", token));
        var saved = await _h.SendRawJsonAsync(HttpMethod.Put, $"{Site(shopId)}/pages/{pageId}/draft", token,
            $"{{\"tree\":{treeJson},\"version\":{draft.GetProperty("version").GetInt64()}}}");
        Assert.True(saved.StatusCode == HttpStatusCode.OK, await saved.Content.ReadAsStringAsync());
    }

    private static string Highlight(string id, string serviceId) =>
        "{\"id\":\"" + id + "\",\"type\":\"ServiceHighlight\",\"variant\":\"ServiceHighlight01\",\"props\":{\"source\":{\"source\":\"Service\",\"serviceId\":\"" + serviceId + "\"}}}";

    private static string Grid(string id, int groupId) =>
        "{\"id\":\"" + id + "\",\"type\":\"ServiceGrid\",\"variant\":\"ServiceGrid01\",\"props\":{\"source\":{\"source\":\"Service\",\"groupId\":" + groupId + ",\"take\":6}}}";

    private async Task<Guid> ServiceAsync(string token, Guid shopId)
    {
        var response = await _h.PostJsonAsync($"/api/shops/{shopId}/services", token, new { name = "Gội", status = "Active" });
        return (await response.Content.ReadFromJsonAsync<ServiceDto>(ShopApiHarness.Json))!.Id;
    }

    private async Task<List<BindingUsageDto>> UsagesAsync(string token, string path)
    {
        var response = await _h.SendAsync(HttpMethod.Get, path, token);
        Assert.True(response.StatusCode == HttpStatusCode.OK, await response.Content.ReadAsStringAsync());
        return (await response.Content.ReadFromJsonAsync<List<BindingUsageDto>>(ShopApiHarness.Json))!;
    }

    [Fact]
    public async Task Service_bound_in_draft_then_only_in_published_is_still_reported_R7()
    {
        var (owner, shopId, _) = await OwnerWithWebsiteAsync();
        var serviceId = await ServiceAsync(owner.Token, shopId);
        var home = await HomeAsync(owner.Token, shopId);
        var path = $"/api/shops/{shopId}/services/{serviceId}/usages";

        Assert.Empty(await UsagesAsync(owner.Token, path));

        await SaveDraftAsync(owner.Token, shopId, home.Id, WebsiteHandlerKit.TreeWith(Highlight("c_highlight1", serviceId.ToString())));
        var inDraft = Assert.Single(await UsagesAsync(owner.Token, path));
        Assert.Equal((home.Id, home.Title, BindingUsageWhere.Draft), (inDraft.PageId, inDraft.PageTitle, inDraft.Where));

        await PublishAsync(owner, shopId);
        await SaveDraftAsync(owner.Token, shopId, home.Id, WebsiteHandlerKit.TreeWith());
        var onlyPublished = Assert.Single(await UsagesAsync(owner.Token, path));
        Assert.Equal((home.Id, BindingUsageWhere.Published), (onlyPublished.PageId, onlyPublished.Where));
    }

    [Fact]
    public async Task Uppercase_service_id_in_tree_is_found()
    {
        var (owner, shopId, _) = await OwnerWithWebsiteAsync();
        var serviceId = await ServiceAsync(owner.Token, shopId);
        var home = await HomeAsync(owner.Token, shopId);

        await SaveDraftAsync(owner.Token, shopId, home.Id,
            WebsiteHandlerKit.TreeWith(Highlight("c_highlight1", serviceId.ToString().ToUpperInvariant())));

        Assert.Single(await UsagesAsync(owner.Token, $"/api/shops/{shopId}/services/{serviceId}/usages"));
    }

    [Fact]
    public async Task Group_bound_by_grid_group_id_is_reported_and_deleting_it_is_not_blocked_R12()
    {
        var (owner, shopId, _) = await OwnerWithWebsiteAsync();
        var groupResponse = await _h.PostJsonAsync($"/api/shops/{shopId}/service-groups", owner.Token, new { name = "Tóc" });
        var group = (await groupResponse.Content.ReadFromJsonAsync<ServiceGroupDto>(ShopApiHarness.Json))!;
        var home = await HomeAsync(owner.Token, shopId);
        await SaveDraftAsync(owner.Token, shopId, home.Id, WebsiteHandlerKit.TreeWith(Grid("c_grid1", group.Id), Grid("c_grid2", group.Id + 100000)));

        var usages = await UsagesAsync(owner.Token, $"/api/shops/{shopId}/service-groups/{group.Id}/usages");
        var delete = await _h.SendAsync(HttpMethod.Delete, $"/api/shops/{shopId}/service-groups/{group.Id}", owner.Token);

        Assert.Equal(BindingUsageWhere.Draft, Assert.Single(usages).Where);
        Assert.Equal(HttpStatusCode.NoContent, delete.StatusCode);
    }

    [Fact]
    public async Task Pages_of_another_shop_referencing_the_id_are_never_reported_and_foreign_ids_are_404()
    {
        var (ownerA, shopA, _) = await OwnerWithWebsiteAsync();
        var (ownerB, shopB, _) = await OwnerWithWebsiteAsync();
        var serviceA = await ServiceAsync(ownerA.Token, shopA);
        var homeB = await HomeAsync(ownerB.Token, shopB);
        // B cố tình lưu serviceId của A trong tree của mình (FE không kiểm tồn tại — G3).
        await SaveDraftAsync(ownerB.Token, shopB, homeB.Id, WebsiteHandlerKit.TreeWith(Highlight("c_highlight1", serviceA.ToString())));

        Assert.Empty(await UsagesAsync(ownerA.Token, $"/api/shops/{shopA}/services/{serviceA}/usages"));
        var foreign = await _h.SendAsync(HttpMethod.Get, $"/api/shops/{shopB}/services/{serviceA}/usages", ownerB.Token);
        Assert.Equal(HttpStatusCode.NotFound, foreign.StatusCode);
    }

    [Fact]
    public async Task Draft_of_deleted_page_is_not_reported()
    {
        var (owner, shopId, _) = await OwnerWithWebsiteAsync();
        var serviceId = await ServiceAsync(owner.Token, shopId);
        var created = await _h.PostJsonAsync($"{Site(shopId)}/pages", owner.Token, new { slug = "tam", title = "Tạm" });
        var page = (await created.Content.ReadFromJsonAsync<PageDto>(ShopApiHarness.Json))!;
        await SaveDraftAsync(owner.Token, shopId, page.Id, WebsiteHandlerKit.TreeWith(Highlight("c_highlight1", serviceId.ToString())));
        await _h.SendAsync(HttpMethod.Delete, $"{Site(shopId)}/pages/{page.Id}", owner.Token);

        Assert.Empty(await UsagesAsync(owner.Token, $"/api/shops/{shopId}/services/{serviceId}/usages"));
    }
}
