using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Microsoft.Extensions.Caching.Distributed;
using Microsoft.Extensions.DependencyInjection;
using Vsite.Application.Catalog.Dtos;
using Vsite.Application.Media.Dtos;
using Vsite.Application.Website.Dtos;
using Vsite.Domain.Identity;
using Vsite.IntegrationTests.Media;

namespace Vsite.IntegrationTests.Catalog;

/// <summary>
/// CATALOG-001 T4 — CRUD dịch vụ qua HTTP thật. R2 (ảnh/nhóm/trang của shop khác ⇒ 422 không lộ tồn tại), R3 (trang chi tiết phải là
/// <c>Composable</c> chưa xoá), giá ngược, HTML độc bị gỡ, trần 100, xoá mềm rồi tạo lại cùng slug, status là string (#19).
/// </summary>
[Collection(MediaApiCollection.Name)]
public sealed class ServiceEndpointTests(MediaApiFactory factory)
{
    private readonly ShopApiHarness _h = new(factory);

    private static string Services(Guid shopId) => $"/api/shops/{shopId}/services";

    private static async Task<JsonElement> JsonOf(HttpResponseMessage response) =>
        JsonDocument.Parse(await response.Content.ReadAsStringAsync()).RootElement.Clone();

    private async Task<ServiceDto> CreateAsync(string token, Guid shopId, object body)
    {
        var response = await _h.PostJsonAsync(Services(shopId), token, body);
        Assert.True(response.StatusCode == HttpStatusCode.Created, await response.Content.ReadAsStringAsync());
        return (await response.Content.ReadFromJsonAsync<ServiceDto>(ShopApiHarness.Json))!;
    }

    private static async Task AssertFieldErrorAsync(HttpResponseMessage response, string code, string path)
    {
        Assert.Equal(HttpStatusCode.UnprocessableEntity, response.StatusCode);
        var errors = (await JsonOf(response)).GetProperty("params").GetProperty("errors").EnumerateArray().ToList();
        Assert.Contains(errors, e => e.GetProperty("path").GetString() == path && e.GetProperty("code").GetString() == code);
    }

    private async Task<List<PageDto>> WebsitePagesAsync(string token, Guid shopId)
    {
        var create = await _h.SendAsync(HttpMethod.Post, $"/api/shops/{shopId}/website", token);
        Assert.Equal(HttpStatusCode.Created, create.StatusCode);
        var pages = await _h.SendAsync(HttpMethod.Get, $"/api/shops/{shopId}/website/pages", token);
        return (await pages.Content.ReadFromJsonAsync<List<PageDto>>(ShopApiHarness.Json))!;
    }

    private async Task<PageDto> CreatePageAsync(string token, Guid shopId, string slug)
    {
        var response = await _h.PostJsonAsync($"/api/shops/{shopId}/website/pages", token, new { slug, title = "Chi tiết" });
        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        return (await response.Content.ReadFromJsonAsync<PageDto>(ShopApiHarness.Json))!;
    }

    // ---------------------------------------------------------------- quyền

    [Fact]
    public async Task Anonymous_gets_401_and_non_owner_member_gets_403()
    {
        var (_, shopId) = await _h.NewOwnerWithShopAsync();
        var staff = await _h.NewMemberAsync(shopId, WellKnownRoles.StaffId);

        Assert.Equal(HttpStatusCode.Unauthorized, (await _h.SendAsync(HttpMethod.Get, Services(shopId), null)).StatusCode);
        Assert.Equal(HttpStatusCode.Forbidden, (await _h.SendAsync(HttpMethod.Get, Services(shopId), staff.Token)).StatusCode);
        Assert.Equal(HttpStatusCode.Forbidden, (await _h.PostJsonAsync(Services(shopId), staff.Token, new { name = "x" })).StatusCode);
    }

    // ---------------------------------------------------------------- tạo / đọc

    [Fact]
    public async Task Create_full_service_round_trips_and_status_is_a_string()
    {
        var (owner, shopId) = await _h.NewOwnerWithShopAsync();
        await WebsitePagesAsync(owner.Token, shopId);
        var page = await CreatePageAsync(owner.Token, shopId, "goi-dau");
        var groupResponse = await _h.PostJsonAsync($"/api/shops/{shopId}/service-groups", owner.Token, new { name = "Tóc" });
        var group = (await groupResponse.Content.ReadFromJsonAsync<ServiceGroupDto>(ShopApiHarness.Json))!;
        var library = await _h.UploadLibraryAsync(owner.Token, shopId);

        var response = await _h.PostJsonAsync(Services(shopId), owner.Token, new
        {
            name = "Gội đầu dưỡng sinh",
            groupId = group.Id,
            shortDescription = "Thư giãn",
            description = "<p>Gội <strong>thảo dược</strong></p>",
            priceFrom = 150000,
            priceTo = 250000,
            priceNote = "tuỳ độ dài tóc",
            durationMinutes = 60,
            imageAssetId = library.Id,
            detailPageId = page.Id,
            status = "Active",
            isFeatured = true,
        });

        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        var json = await JsonOf(response);
        Assert.Equal("Active", json.GetProperty("status").GetString());
        var dto = json.Deserialize<ServiceDto>(ShopApiHarness.Json)!;
        Assert.Equal("goi-dau-duong-sinh", dto.Slug);
        Assert.Equal(group.Id, dto.GroupId);
        Assert.Equal(150000m, dto.PriceFrom);
        Assert.Equal(page.Id, dto.DetailPageId);
        Assert.Equal(library.Id, dto.Image?.Id);
        Assert.Equal("<p>Gội <strong>thảo dược</strong></p>", dto.Description);

        var derivatives = await _h.SendAsync(HttpMethod.Get, $"/api/shops/{shopId}/media/library/{library.Id}/derivatives", owner.Token);
        var list = (await derivatives.Content.ReadFromJsonAsync<List<MediaAssetDto>>(ShopApiHarness.Json))!;
        Assert.Equal(["800x600,cover"], list.Select(d => d.Preset));
    }

    [Fact]
    public async Task Minimal_service_is_draft_without_price()
    {
        var (owner, shopId) = await _h.NewOwnerWithShopAsync();

        var dto = await CreateAsync(owner.Token, shopId, new { name = "Tư vấn" });

        Assert.Equal("Draft", dto.Status.ToString());
        Assert.Null(dto.PriceFrom);
        Assert.Null(dto.PriceTo);
        Assert.Null(dto.GroupId);
    }

    [Fact]
    public async Task Dangerous_html_is_stripped_from_description()
    {
        var (owner, shopId) = await _h.NewOwnerWithShopAsync();

        var dto = await CreateAsync(owner.Token, shopId, new
        {
            name = "A",
            description = "<p onclick=\"alert(1)\">Hi<script>alert(1)</script><a href=\"javascript:alert(1)\">x</a></p>",
        });

        Assert.DoesNotContain("script", dto.Description, StringComparison.OrdinalIgnoreCase);
        Assert.DoesNotContain("onclick", dto.Description, StringComparison.OrdinalIgnoreCase);
        Assert.DoesNotContain("javascript:", dto.Description, StringComparison.OrdinalIgnoreCase);
        Assert.Contains("Hi", dto.Description);
    }

    [Fact]
    public async Task Description_over_5000_after_sanitize_is_422()
    {
        var (owner, shopId) = await _h.NewOwnerWithShopAsync();

        var response = await _h.PostJsonAsync(Services(shopId), owner.Token, new { name = "A", description = $"<p>{new string('x', 5000)}</p>" });

        await AssertFieldErrorAsync(response, "SERVICE_DESCRIPTION_TOO_LONG", "/description");
    }

    [Fact]
    public async Task Price_from_greater_than_price_to_is_422()
    {
        var (owner, shopId) = await _h.NewOwnerWithShopAsync();

        var response = await _h.PostJsonAsync(Services(shopId), owner.Token, new { name = "A", priceFrom = 300000, priceTo = 100000 });

        await AssertFieldErrorAsync(response, "SERVICE_PRICE_RANGE_INVALID", "/priceTo");
    }

    [Theory]
    [InlineData(-1)]
    [InlineData(1.5)]
    public async Task Negative_or_fractional_price_is_422(double price)
    {
        var (owner, shopId) = await _h.NewOwnerWithShopAsync();

        var response = await _h.PostJsonAsync(Services(shopId), owner.Token, new { name = "A", priceFrom = price });

        Assert.Equal(HttpStatusCode.UnprocessableEntity, response.StatusCode);
    }

    // ---------------------------------------------------------------- R2: tham chiếu shop khác

    [Fact]
    public async Task References_of_another_shop_are_422_with_one_code_per_field()
    {
        var (owner, shopId) = await _h.NewOwnerWithShopAsync();
        var (other, otherShopId) = await _h.NewOwnerWithShopAsync();
        await WebsitePagesAsync(other.Token, otherShopId);
        var foreignPage = await CreatePageAsync(other.Token, otherShopId, "trang-b");
        var foreignImage = await _h.UploadLibraryAsync(other.Token, otherShopId);
        var foreignGroupResponse = await _h.PostJsonAsync($"/api/shops/{otherShopId}/service-groups", other.Token, new { name = "B" });
        var foreignGroup = (await foreignGroupResponse.Content.ReadFromJsonAsync<ServiceGroupDto>(ShopApiHarness.Json))!;

        var response = await _h.PostJsonAsync(Services(shopId), owner.Token, new
        {
            name = "A",
            groupId = foreignGroup.Id,
            imageAssetId = foreignImage.Id,
            detailPageId = foreignPage.Id,
        });

        await AssertFieldErrorAsync(response, "SERVICE_GROUP_INVALID", "/groupId");
        await AssertFieldErrorAsync(response, "SERVICE_DETAIL_PAGE_INVALID", "/detailPageId");
        // Ảnh chỉ được kiểm sau khi các field khác hợp lệ (không render phái sinh cho request sẽ bị từ chối).
        var imageOnly = await _h.PostJsonAsync(Services(shopId), owner.Token, new { name = "A", imageAssetId = foreignImage.Id });
        await AssertFieldErrorAsync(imageOnly, "SERVICE_IMAGE_INVALID", "/imageAssetId");
    }

    // ---------------------------------------------------------------- R3: trang chi tiết

    [Fact]
    public async Task Detail_page_must_be_a_live_composable_page()
    {
        var (owner, shopId) = await _h.NewOwnerWithShopAsync();
        var pages = await WebsitePagesAsync(owner.Token, shopId);
        var systemPage = pages.First(p => p.Kind.ToString() == "System");
        var deleted = await CreatePageAsync(owner.Token, shopId, "da-xoa");
        Assert.Equal(HttpStatusCode.NoContent,
            (await _h.SendAsync(HttpMethod.Delete, $"/api/shops/{shopId}/website/pages/{deleted.Id}", owner.Token)).StatusCode);

        var toSystem = await _h.PostJsonAsync(Services(shopId), owner.Token, new { name = "A", detailPageId = systemPage.Id });
        var toDeleted = await _h.PostJsonAsync(Services(shopId), owner.Token, new { name = "A", detailPageId = deleted.Id });
        var toUnknown = await _h.PostJsonAsync(Services(shopId), owner.Token, new { name = "A", detailPageId = Guid.NewGuid() });

        await AssertFieldErrorAsync(toSystem, "SERVICE_DETAIL_PAGE_INVALID", "/detailPageId");
        await AssertFieldErrorAsync(toDeleted, "SERVICE_DETAIL_PAGE_INVALID", "/detailPageId");
        await AssertFieldErrorAsync(toUnknown, "SERVICE_DETAIL_PAGE_INVALID", "/detailPageId");
    }

    // ---------------------------------------------------------------- slug, trần, xoá mềm

    [Fact]
    public async Task Explicit_duplicate_slug_is_422_and_slug_is_reusable_after_soft_delete()
    {
        var (owner, shopId) = await _h.NewOwnerWithShopAsync();
        var first = await CreateAsync(owner.Token, shopId, new { name = "A", slug = "massage" });

        var duplicate = await _h.PostJsonAsync(Services(shopId), owner.Token, new { name = "B", slug = "massage" });
        await AssertFieldErrorAsync(duplicate, "SERVICE_SLUG_TAKEN", "/slug");

        Assert.Equal(HttpStatusCode.NoContent, (await _h.SendAsync(HttpMethod.Delete, $"{Services(shopId)}/{first.Id}", owner.Token)).StatusCode);
        var again = await CreateAsync(owner.Token, shopId, new { name = "B", slug = "massage" });
        Assert.NotEqual(first.Id, again.Id);

        var list = await _h.SendAsync(HttpMethod.Get, Services(shopId), owner.Token);
        var services = (await list.Content.ReadFromJsonAsync<List<ServiceDto>>(ShopApiHarness.Json))!;
        Assert.Equal([again.Id], services.Select(s => s.Id));
    }

    [Fact]
    public async Task Hundred_and_first_service_is_422_but_soft_deleted_do_not_count()
    {
        var (owner, shopId) = await _h.NewOwnerWithShopAsync();
        var created = new List<ServiceDto>();
        for (var i = 0; i < 100; i++)
        {
            created.Add(await CreateAsync(owner.Token, shopId, new { name = $"Dịch vụ {i}" }));
        }

        var over = await _h.PostJsonAsync(Services(shopId), owner.Token, new { name = "Thừa" });
        Assert.Equal(HttpStatusCode.UnprocessableEntity, over.StatusCode);
        Assert.Equal("SERVICE_LIMIT_REACHED", (await JsonOf(over)).GetProperty("error_code").GetString());

        await _h.SendAsync(HttpMethod.Delete, $"{Services(shopId)}/{created[0].Id}", owner.Token);
        await CreateAsync(owner.Token, shopId, new { name = "Thay thế" });
    }

    [Fact]
    public async Task Update_replaces_fields_and_other_shop_gets_404()
    {
        var (owner, shopId) = await _h.NewOwnerWithShopAsync();
        var (other, otherShopId) = await _h.NewOwnerWithShopAsync();
        var service = await CreateAsync(owner.Token, shopId, new { name = "A", priceFrom = 100000 });

        var update = await _h.SendJsonAsync(HttpMethod.Put, $"{Services(shopId)}/{service.Id}", owner.Token,
            new { name = "A mới", status = "Hidden", priceNote = "Liên hệ" });
        var foreign = await _h.SendJsonAsync(HttpMethod.Put, $"{Services(otherShopId)}/{service.Id}", other.Token, new { name = "Chiếm" });
        var foreignDelete = await _h.SendAsync(HttpMethod.Delete, $"{Services(otherShopId)}/{service.Id}", other.Token);

        Assert.Equal(HttpStatusCode.OK, update.StatusCode);
        var dto = (await update.Content.ReadFromJsonAsync<ServiceDto>(ShopApiHarness.Json))!;
        Assert.Equal("A mới", dto.Name);
        Assert.Equal(service.Slug, dto.Slug); // slug null ⇒ giữ
        Assert.Null(dto.PriceFrom); // PUT thay toàn bộ
        Assert.Equal("Liên hệ", dto.PriceNote);
        Assert.Equal("Hidden", dto.Status.ToString());
        Assert.Equal(HttpStatusCode.NotFound, foreign.StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, foreignDelete.StatusCode);
    }

    [Fact]
    public async Task Reorder_requires_exactly_all_live_services()
    {
        var (owner, shopId) = await _h.NewOwnerWithShopAsync();
        var a = await CreateAsync(owner.Token, shopId, new { name = "A" });
        var b = await CreateAsync(owner.Token, shopId, new { name = "B" });

        var bad = await _h.SendJsonAsync(HttpMethod.Put, $"{Services(shopId)}/order", owner.Token, new { ids = new[] { a.Id } });
        var ok = await _h.SendJsonAsync(HttpMethod.Put, $"{Services(shopId)}/order", owner.Token, new { ids = new[] { b.Id, a.Id } });

        Assert.Equal(HttpStatusCode.UnprocessableEntity, bad.StatusCode);
        Assert.Equal("SERVICE_ORDER_INVALID", (await JsonOf(bad)).GetProperty("error_code").GetString());
        var list = (await ok.Content.ReadFromJsonAsync<List<ServiceDto>>(ShopApiHarness.Json))!;
        Assert.Equal([b.Id, a.Id], list.Select(s => s.Id));
    }

    [Fact]
    public async Task Write_removes_binding_cache_key()
    {
        var (owner, shopId) = await _h.NewOwnerWithShopAsync();
        var service = await CreateAsync(owner.Token, shopId, new { name = "A" });
        var cache = _h.Factory.Services.GetRequiredService<IDistributedCache>();

        await cache.SetStringAsync($"site:services:{shopId:N}", "stale");
        await _h.SendJsonAsync(HttpMethod.Put, $"{Services(shopId)}/{service.Id}", owner.Token, new { name = "B" });
        Assert.Null(await cache.GetStringAsync($"site:services:{shopId:N}"));

        await cache.SetStringAsync($"site:services:{shopId:N}", "stale");
        await _h.SendAsync(HttpMethod.Delete, $"{Services(shopId)}/{service.Id}", owner.Token);
        Assert.Null(await cache.GetStringAsync($"site:services:{shopId:N}"));
    }
}
