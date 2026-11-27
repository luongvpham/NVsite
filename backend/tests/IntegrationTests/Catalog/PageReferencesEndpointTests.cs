using System.Net;
using System.Net.Http.Json;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Vsite.Application.Catalog.Dtos;
using Vsite.Application.Website.Dtos;
using Vsite.Infrastructure.Persistence;
using Vsite.IntegrationTests.Media;
using Vsite.IntegrationTests.Website;

namespace Vsite.IntegrationTests.Catalog;

/// <summary>
/// CATALOG-001 T8 (#120, R3, R13) — <c>GET …/website/pages/{pageId}/references</c> (website.v1 additive) liệt kê dịch vụ trỏ tới trang qua
/// port <c>IPageReferenceSource</c> do Catalog cài. Xoá mềm trang ⇒ <c>DetailPageId</c> về NULL (port) và key bind cache bị xoá SAU commit
/// ⇒ lần đọc công khai kế tiếp không còn <c>detailPage</c>.
/// </summary>
[Collection(MediaApiCollection.Name)]
public sealed class PageReferencesEndpointTests(MediaApiFactory factory) : PublishedSiteTestBase(factory)
{
    private async Task<PageDto> PageAsync(string token, Guid shopId, string slug)
    {
        var response = await _h.PostJsonAsync($"{Site(shopId)}/pages", token, new { slug, title = "Chi tiết " + slug });
        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        return (await response.Content.ReadFromJsonAsync<PageDto>(ShopApiHarness.Json))!;
    }

    private async Task<ServiceDto> ServiceAsync(string token, Guid shopId, string name, Guid? detailPageId)
    {
        var response = await _h.PostJsonAsync($"/api/shops/{shopId}/services", token, new { name, status = "Active", detailPageId });
        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        return (await response.Content.ReadFromJsonAsync<ServiceDto>(ShopApiHarness.Json))!;
    }

    [Fact]
    public async Task References_list_services_pointing_at_the_page()
    {
        var (owner, shopId, _) = await OwnerWithWebsiteAsync();
        var page = await PageAsync(owner.Token, shopId, "goi-dau");
        var other = await PageAsync(owner.Token, shopId, "khac");
        var a = await ServiceAsync(owner.Token, shopId, "Gội A", page.Id);
        await ServiceAsync(owner.Token, shopId, "Khác", other.Id);

        var response = await _h.SendAsync(HttpMethod.Get, $"{Site(shopId)}/pages/{page.Id}/references", owner.Token);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var dto = (await response.Content.ReadFromJsonAsync<PageReferencesDto>(ShopApiHarness.Json))!;
        var reference = Assert.Single(dto.References);
        Assert.Equal((PageReferenceKind.Service, a.Id, "Gội A"), (reference.Kind, reference.Id, reference.Name));
    }

    [Fact]
    public async Task References_of_a_page_of_another_shop_is_404()
    {
        var (ownerA, shopA, _) = await OwnerWithWebsiteAsync();
        var (ownerB, shopB, _) = await OwnerWithWebsiteAsync();
        var pageB = await PageAsync(ownerB.Token, shopB, "trang-b");

        var foreign = await _h.SendAsync(HttpMethod.Get, $"{Site(shopB)}/pages/{pageB.Id}/references", ownerA.Token);
        var viaOwnShop = await _h.SendAsync(HttpMethod.Get, $"{Site(shopA)}/pages/{pageB.Id}/references", ownerA.Token);
        Assert.Equal(HttpStatusCode.NotFound, viaOwnShop.StatusCode); // id trang của B qua route shop A
        var unknown = await _h.SendAsync(HttpMethod.Get, $"{Site(shopB)}/pages/{Guid.NewGuid()}/references", ownerB.Token);

        Assert.Equal(HttpStatusCode.Forbidden, foreign.StatusCode); // không phải Owner của shop B
        Assert.Equal(HttpStatusCode.NotFound, unknown.StatusCode);
    }

    [Fact]
    public async Task Deleting_page_nulls_detail_page_and_public_read_right_after_has_no_detail_page_R13()
    {
        var (owner, shopId, host) = await OwnerWithWebsiteAsync();
        var page = await PageAsync(owner.Token, shopId, "goi-dau");
        var service = await ServiceAsync(owner.Token, shopId, "Gội", page.Id);
        var before = await (await GetSiteAsync(host, path: "/api/site/services")).Content.ReadFromJsonAsync<ServiceBindingDataDto>(ShopApiHarness.Json);
        Assert.Equal(page.Id, Assert.Single(before!.Services).DetailPage?.PageId); // cache đã nạp

        var delete = await _h.SendAsync(HttpMethod.Delete, $"{Site(shopId)}/pages/{page.Id}", owner.Token);
        Assert.Equal(HttpStatusCode.NoContent, delete.StatusCode);

        var after = await (await GetSiteAsync(host, path: "/api/site/services")).Content.ReadFromJsonAsync<ServiceBindingDataDto>(ShopApiHarness.Json);
        Assert.Null(Assert.Single(after!.Services).DetailPage);
        await using var scope = _h.Factory.Services.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        var detail = await db.Database.SqlQuery<Guid?>($"SELECT detail_page_id AS \"Value\" FROM service WHERE id = {service.Id}").SingleAsync();
        Assert.Null(detail);
    }
}
