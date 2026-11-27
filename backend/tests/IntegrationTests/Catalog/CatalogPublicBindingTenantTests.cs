using System.Net;
using System.Net.Http.Json;
using Vsite.Application.Catalog.Dtos;
using Vsite.IntegrationTests.Media;
using Vsite.IntegrationTests.Website;

namespace Vsite.IntegrationTests.Catalog;

/// <summary>
/// CATALOG-001 T6 — R1: Host của shop A gọi <c>GET /api/site/services</c> kèm mọi cách "chỉ sang" shop B (query <c>shopId</c>/<c>host</c>,
/// <c>X-Forwarded-Host</c>, token Owner của B) ⇒ luôn ra dữ liệu của A. Và key cache theo shop không trộn nhau.
/// </summary>
[Collection(MediaApiCollection.Name)]
public sealed class CatalogPublicBindingTenantTests(MediaApiFactory factory) : PublishedSiteTestBase(factory)
{
    private const string Public = "/api/site/services";

    private async Task<Guid> ActiveServiceAsync(string token, Guid shopId, string name)
    {
        var response = await _h.PostJsonAsync($"/api/shops/{shopId}/services", token, new { name, status = "Active" });
        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        return (await response.Content.ReadFromJsonAsync<ServiceDto>(ShopApiHarness.Json))!.Id;
    }

    [Fact]
    public async Task Host_of_shop_A_always_returns_shop_A_data_R1()
    {
        var (ownerA, shopA, hostA) = await OwnerWithWebsiteAsync();
        var (ownerB, shopB, hostB) = await OwnerWithWebsiteAsync();
        var serviceA = await ActiveServiceAsync(ownerA.Token, shopA, "Dịch vụ A");
        var serviceB = await ActiveServiceAsync(ownerB.Token, shopB, "Dịch vụ B");

        var attempts = new[]
        {
            await GetSiteAsync(hostA, path: Public),
            await GetSiteAsync(hostA, path: $"{Public}?shopId={shopB}&host={Uri.EscapeDataString(hostB)}"),
            await GetSiteAsync(hostA, path: Public, extraHeaders: new Dictionary<string, string> { ["X-Forwarded-Host"] = hostB }),
            await GetSiteAsync(hostA, token: ownerB.Token, path: Public),
        };

        foreach (var response in attempts)
        {
            Assert.Equal(HttpStatusCode.OK, response.StatusCode);
            var data = (await response.Content.ReadFromJsonAsync<ServiceBindingDataDto>(ShopApiHarness.Json))!;
            Assert.Equal([serviceA], data.Services.Select(s => s.Id));
            Assert.DoesNotContain(data.Services, s => s.Id == serviceB);
        }

        var b = (await (await GetSiteAsync(hostB, path: Public)).Content.ReadFromJsonAsync<ServiceBindingDataDto>(ShopApiHarness.Json))!;
        Assert.Equal([serviceB], b.Services.Select(s => s.Id));
    }
}
