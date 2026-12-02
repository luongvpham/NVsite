using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Microsoft.Extensions.Caching.Distributed;
using Microsoft.Extensions.DependencyInjection;
using Vsite.Application.Catalog.Dtos;
using Vsite.Application.Media.Dtos;
using Vsite.Domain.Identity;
using Vsite.IntegrationTests.Media;

namespace Vsite.IntegrationTests.Catalog;

/// <summary>
/// CATALOG-001 T3 — CRUD nhóm dịch vụ qua HTTP thật (routing, Owner filter, ProblemDetails 422 <c>params.errors[]</c>, Postgres, Redis,
/// storage ảnh thật). R2 (ảnh shop khác), trần 20, slug trùng, xoá giữ dịch vụ, phái sinh <c>For("ServiceGroup")</c>, xoá key bind cache.
/// </summary>
[Collection(MediaApiCollection.Name)]
public sealed class ServiceGroupEndpointTests(MediaApiFactory factory)
{
    private readonly ShopApiHarness _h = new(factory);

    private static string Groups(Guid shopId) => $"/api/shops/{shopId}/service-groups";

    private static async Task<JsonElement> JsonOf(HttpResponseMessage response) =>
        JsonDocument.Parse(await response.Content.ReadAsStringAsync()).RootElement.Clone();

    private async Task<ServiceGroupDto> CreateAsync(string token, Guid shopId, object body)
    {
        var response = await _h.PostJsonAsync(Groups(shopId), token, body);
        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        return (await response.Content.ReadFromJsonAsync<ServiceGroupDto>(ShopApiHarness.Json))!;
    }

    private static async Task AssertFieldErrorAsync(HttpResponseMessage response, string code, string path)
    {
        Assert.Equal(HttpStatusCode.UnprocessableEntity, response.StatusCode);
        var problem = await JsonOf(response);
        Assert.Equal(code, problem.GetProperty("error_code").GetString());
        var errors = problem.GetProperty("params").GetProperty("errors").EnumerateArray().ToList();
        Assert.Contains(errors, e => e.GetProperty("path").GetString() == path && e.GetProperty("code").GetString() == code);
    }

    // ---------------------------------------------------------------- quyền

    [Fact]
    public async Task Anonymous_gets_401_and_non_owner_member_gets_403()
    {
        var (_, shopId) = await _h.NewOwnerWithShopAsync();
        var manager = await _h.NewMemberAsync(shopId, WellKnownRoles.ManagerId);

        var anonymous = await _h.SendAsync(HttpMethod.Get, Groups(shopId), token: null);
        var asManager = await _h.SendAsync(HttpMethod.Get, Groups(shopId), manager.Token);
        var createAsManager = await _h.PostJsonAsync(Groups(shopId), manager.Token, new { name = "Nhóm" });

        Assert.Equal(HttpStatusCode.Unauthorized, anonymous.StatusCode);
        Assert.Equal(HttpStatusCode.Forbidden, asManager.StatusCode);
        Assert.Equal(HttpStatusCode.Forbidden, createAsManager.StatusCode);
        Assert.Equal("CATALOG_OWNER_REQUIRED", (await JsonOf(createAsManager)).GetProperty("error_code").GetString());
    }

    // ---------------------------------------------------------------- tạo / sửa / liệt kê

    [Fact]
    public async Task Create_generates_slug_from_vietnamese_name_and_dedupes_auto_slug()
    {
        var (owner, shopId) = await _h.NewOwnerWithShopAsync();

        var first = await CreateAsync(owner.Token, shopId, new { name = "Chăm sóc Da mặt & Đầu" });
        var second = await CreateAsync(owner.Token, shopId, new { name = "Chăm sóc da mặt đầu" });

        Assert.Equal("cham-soc-da-mat-dau", first.Slug);
        Assert.Equal("cham-soc-da-mat-dau-2", second.Slug);
        Assert.True(first.IsVisible);
        Assert.Equal(0, first.SortOrder);
        Assert.Equal(1, second.SortOrder);
    }

    [Fact]
    public async Task Explicit_duplicate_slug_is_422_on_slug_path()
    {
        var (owner, shopId) = await _h.NewOwnerWithShopAsync();
        await CreateAsync(owner.Token, shopId, new { name = "A", slug = "goi-dau" });

        var response = await _h.PostJsonAsync(Groups(shopId), owner.Token, new { name = "B", slug = "goi-dau" });

        await AssertFieldErrorAsync(response, "SERVICE_GROUP_SLUG_TAKEN", "/slug");
    }

    [Fact]
    public async Task Malformed_slug_is_422()
    {
        var (owner, shopId) = await _h.NewOwnerWithShopAsync();

        var response = await _h.PostJsonAsync(Groups(shopId), owner.Token, new { name = "A", slug = "Gội Đầu" });

        Assert.Equal(HttpStatusCode.UnprocessableEntity, response.StatusCode);
    }

    [Fact]
    public async Task Twenty_first_group_is_422_limit()
    {
        var (owner, shopId) = await _h.NewOwnerWithShopAsync();
        for (var i = 0; i < 20; i++)
        {
            await CreateAsync(owner.Token, shopId, new { name = $"Nhóm {i}" });
        }

        var response = await _h.PostJsonAsync(Groups(shopId), owner.Token, new { name = "Nhóm 21" });

        Assert.Equal(HttpStatusCode.UnprocessableEntity, response.StatusCode);
        Assert.Equal("SERVICE_GROUP_LIMIT_REACHED", (await JsonOf(response)).GetProperty("error_code").GetString());
    }

    [Fact]
    public async Task Update_replaces_fields_and_list_returns_groups_in_sort_order()
    {
        var (owner, shopId) = await _h.NewOwnerWithShopAsync();
        var a = await CreateAsync(owner.Token, shopId, new { name = "A" });
        await CreateAsync(owner.Token, shopId, new { name = "B" });

        var update = await _h.SendJsonAsync(HttpMethod.Put, $"{Groups(shopId)}/{a.Id}", owner.Token,
            new { name = "A mới", slug = "a-moi", description = "Mô tả", isVisible = false });
        Assert.Equal(HttpStatusCode.OK, update.StatusCode);

        var list = await _h.SendAsync(HttpMethod.Get, Groups(shopId), owner.Token);
        var groups = (await list.Content.ReadFromJsonAsync<List<ServiceGroupDto>>(ShopApiHarness.Json))!;
        Assert.Equal(["a-moi", "b"], groups.Select(g => g.Slug));
        Assert.False(groups[0].IsVisible);
        Assert.Equal("Mô tả", groups[0].Description);
        Assert.Equal(0, groups[0].ServiceCount);
    }

    [Fact]
    public async Task Reorder_requires_exactly_all_group_ids()
    {
        var (owner, shopId) = await _h.NewOwnerWithShopAsync();
        var a = await CreateAsync(owner.Token, shopId, new { name = "A" });
        var b = await CreateAsync(owner.Token, shopId, new { name = "B" });

        var missing = await _h.SendJsonAsync(HttpMethod.Put, $"{Groups(shopId)}/order", owner.Token, new { ids = new[] { b.Id } });
        var ok = await _h.SendJsonAsync(HttpMethod.Put, $"{Groups(shopId)}/order", owner.Token, new { ids = new[] { b.Id, a.Id } });

        Assert.Equal(HttpStatusCode.UnprocessableEntity, missing.StatusCode);
        Assert.Equal("SERVICE_GROUP_ORDER_INVALID", (await JsonOf(missing)).GetProperty("error_code").GetString());
        Assert.Equal(HttpStatusCode.OK, ok.StatusCode);
        var groups = (await ok.Content.ReadFromJsonAsync<List<ServiceGroupDto>>(ShopApiHarness.Json))!;
        Assert.Equal([b.Id, a.Id], groups.Select(g => g.Id));
    }

    // ---------------------------------------------------------------- ảnh (R2, phái sinh)

    [Fact]
    public async Task Image_of_another_shop_is_422_without_revealing_existence()
    {
        var (owner, shopId) = await _h.NewOwnerWithShopAsync();
        var (otherOwner, otherShopId) = await _h.NewOwnerWithShopAsync();
        var foreign = await _h.UploadLibraryAsync(otherOwner.Token, otherShopId);

        var response = await _h.PostJsonAsync(Groups(shopId), owner.Token, new { name = "A", imageAssetId = foreign.Id });
        var unknown = await _h.PostJsonAsync(Groups(shopId), owner.Token, new { name = "A", imageAssetId = Guid.NewGuid() });

        await AssertFieldErrorAsync(response, "SERVICE_GROUP_IMAGE_INVALID", "/imageAssetId");
        await AssertFieldErrorAsync(unknown, "SERVICE_GROUP_IMAGE_INVALID", "/imageAssetId");
    }

    [Fact]
    public async Task Clone_instead_of_library_image_is_422()
    {
        var (owner, shopId) = await _h.NewOwnerWithShopAsync();
        var library = await _h.UploadLibraryAsync(owner.Token, shopId);
        var clone = await _h.CloneAsync(owner.Token, shopId, library.Id);

        var response = await _h.PostJsonAsync(Groups(shopId), owner.Token, new { name = "A", imageAssetId = clone.Id });

        await AssertFieldErrorAsync(response, "SERVICE_GROUP_IMAGE_INVALID", "/imageAssetId");
    }

    [Fact]
    public async Task Library_image_gets_service_group_derivatives_and_is_returned()
    {
        var (owner, shopId) = await _h.NewOwnerWithShopAsync();
        var library = await _h.UploadLibraryAsync(owner.Token, shopId);

        var group = await CreateAsync(owner.Token, shopId, new { name = "A", imageAssetId = library.Id });
        // Lưu lần hai cùng ảnh không sinh thêm phái sinh trùng (ux_media_asset_derivative).
        var again = await _h.SendJsonAsync(HttpMethod.Put, $"{Groups(shopId)}/{group.Id}", owner.Token,
            new { name = "A", slug = group.Slug, imageAssetId = library.Id, isVisible = true });
        Assert.Equal(HttpStatusCode.OK, again.StatusCode);

        Assert.Equal(library.Id, group.Image?.Id);
        var derivatives = await _h.SendAsync(HttpMethod.Get, $"/api/shops/{shopId}/media/library/{library.Id}/derivatives", owner.Token);
        var list = (await derivatives.Content.ReadFromJsonAsync<List<MediaAssetDto>>(ShopApiHarness.Json))!;
        Assert.Equal(["800x600,cover"], list.Select(d => d.Preset));
    }

    // ---------------------------------------------------------------- xoá + tenant

    [Fact]
    public async Task Delete_is_hard_and_other_shop_cannot_touch_group()
    {
        var (owner, shopId) = await _h.NewOwnerWithShopAsync();
        var (otherOwner, otherShopId) = await _h.NewOwnerWithShopAsync();
        var group = await CreateAsync(owner.Token, shopId, new { name = "A" });

        var foreignUpdate = await _h.SendJsonAsync(HttpMethod.Put, $"{Groups(otherShopId)}/{group.Id}", otherOwner.Token,
            new { name = "Chiếm", slug = "chiem", isVisible = true });
        var foreignDelete = await _h.SendAsync(HttpMethod.Delete, $"{Groups(otherShopId)}/{group.Id}", otherOwner.Token);
        var delete = await _h.SendAsync(HttpMethod.Delete, $"{Groups(shopId)}/{group.Id}", owner.Token);
        var deleteAgain = await _h.SendAsync(HttpMethod.Delete, $"{Groups(shopId)}/{group.Id}", owner.Token);

        Assert.Equal(HttpStatusCode.NotFound, foreignUpdate.StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, foreignDelete.StatusCode);
        Assert.Equal(HttpStatusCode.NoContent, delete.StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, deleteAgain.StatusCode);
    }

    // ---------------------------------------------------------------- cache bind (R4, R13)

    [Fact]
    public async Task Successful_write_removes_binding_cache_key_of_the_shop_only()
    {
        var (owner, shopId) = await _h.NewOwnerWithShopAsync();
        var (_, otherShopId) = await _h.NewOwnerWithShopAsync();
        var cache = _h.Factory.Services.GetRequiredService<IDistributedCache>();
        await cache.SetStringAsync($"site:services:{shopId:N}", "stale");
        await cache.SetStringAsync($"site:services:{otherShopId:N}", "other");

        await CreateAsync(owner.Token, shopId, new { name = "A" });

        Assert.Null(await cache.GetStringAsync($"site:services:{shopId:N}"));
        Assert.Equal("other", await cache.GetStringAsync($"site:services:{otherShopId:N}"));
    }

    [Fact]
    public async Task Failed_write_keeps_binding_cache_key()
    {
        var (owner, shopId) = await _h.NewOwnerWithShopAsync();
        await CreateAsync(owner.Token, shopId, new { name = "A", slug = "trung" });
        var cache = _h.Factory.Services.GetRequiredService<IDistributedCache>();
        await cache.SetStringAsync($"site:services:{shopId:N}", "still-valid");

        var response = await _h.PostJsonAsync(Groups(shopId), owner.Token, new { name = "B", slug = "trung" });

        Assert.Equal(HttpStatusCode.UnprocessableEntity, response.StatusCode);
        Assert.Equal("still-valid", await cache.GetStringAsync($"site:services:{shopId:N}"));
    }
}
