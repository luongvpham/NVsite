using Microsoft.EntityFrameworkCore;
using Npgsql;
using Vsite.Domain.Catalog.Entities;
using Vsite.Domain.Catalog.Enums;
using Vsite.Domain.Media.Entities;
using Vsite.Domain.Shop.Entities;
using Vsite.Domain.Shop.Enums;
using Vsite.Domain.Website.Entities;
using Vsite.Infrastructure.Persistence;
using WebsiteEntity = Vsite.Domain.Website.Entities.Website;

namespace Vsite.IntegrationTests.Catalog;

/// <summary>
/// CATALOG-001 T2 (#92, R2, R3, R10) — ràng buộc nằm ở DB. FK ghép chặn tham chiếu chéo shop; cả bốn FK là
/// <c>ON DELETE SET NULL (cột)</c> (sửa tay trong migration) — xoá cứng đích chỉ null đúng cột, <c>shop_id</c> giữ nguyên.
/// Postgres thật (Testcontainers) — cần Docker.
/// </summary>
[Collection(PostgresCollection.Name)]
public sealed class CatalogDbConstraintTests(PostgresFixture postgres)
{
    private const string FkViolation = "23503";
    private const string UniqueViolation = "23505";
    private const string CheckViolation = "23514";

    // ---------------------------------------------------------------- FK ghép chặn chéo shop (R2)

    [Fact]
    public async Task Group_image_of_another_shop_is_rejected()
    {
        await using var db = await NewDbAsync();
        var shopA = await AddShopAsync(db);
        var shopB = await AddShopAsync(db);
        var assetOfB = await AddLibraryAssetAsync(db, shopB.Id);

        db.ShopServiceGroups.Add(ShopServiceGroup.Create(shopA.Id, "Nhóm", Slug(), null, assetOfB.Id, 0, true));
        var ex = await AssertPgAsync(db, FkViolation);

        Assert.Equal("fk_shop_service_group_media_asset_image", ex.ConstraintName);
    }

    [Fact]
    public async Task Service_image_of_another_shop_is_rejected()
    {
        await using var db = await NewDbAsync();
        var shopA = await AddShopAsync(db);
        var shopB = await AddShopAsync(db);
        var assetOfB = await AddLibraryAssetAsync(db, shopB.Id);

        var service = NewService(shopA.Id);
        service.SetImage(assetOfB.Id);
        db.Services.Add(service);
        var ex = await AssertPgAsync(db, FkViolation);

        Assert.Equal("fk_service_media_asset_image", ex.ConstraintName);
    }

    [Fact]
    public async Task Service_group_of_another_shop_is_rejected()
    {
        await using var db = await NewDbAsync();
        var shopA = await AddShopAsync(db);
        var shopB = await AddShopAsync(db);
        var groupOfB = await AddGroupAsync(db, shopB.Id);

        var service = NewService(shopA.Id);
        service.SetGroup(groupOfB.Id);
        db.Services.Add(service);
        var ex = await AssertPgAsync(db, FkViolation);

        Assert.Equal("fk_service_shop_service_group", ex.ConstraintName);
    }

    [Fact]
    public async Task Service_detail_page_of_another_shop_is_rejected()
    {
        await using var db = await NewDbAsync();
        var shopA = await AddShopAsync(db);
        var (_, pageOfB) = await AddPageAsync(db);

        var service = NewService(shopA.Id);
        service.SetDetailPage(pageOfB.Id);
        db.Services.Add(service);
        var ex = await AssertPgAsync(db, FkViolation);

        Assert.Equal("fk_service_page_detail", ex.ConstraintName);
    }

    [Fact]
    public async Task Same_shop_references_are_accepted()
    {
        await using var db = await NewDbAsync();
        var (shop, page) = await AddPageAsync(db);
        var asset = await AddLibraryAssetAsync(db, shop.Id);
        var group = await AddGroupAsync(db, shop.Id, asset.Id);

        var service = NewService(shop.Id);
        service.SetGroup(group.Id);
        service.SetImage(asset.Id);
        service.SetDetailPage(page.Id);
        db.Services.Add(service);
        await db.SaveChangesAsync();

        await using var verify = NewContext(shop.Id);
        var loaded = await verify.Services.SingleAsync(s => s.Id == service.Id);
        Assert.Equal(group.Id, loaded.GroupId);
        Assert.Equal(asset.Id, loaded.ImageId);
        Assert.Equal(page.Id, loaded.DetailPageId);
    }

    // ---------------------------------------------------------------- SET NULL (cột) — R3, R10

    [Fact]
    public async Task Hard_deleting_page_nulls_detail_page_id_and_keeps_shop_id()
    {
        await using var db = await NewDbAsync();
        var (shop, page) = await AddPageAsync(db);
        var service = NewService(shop.Id);
        service.SetDetailPage(page.Id);
        db.Services.Add(service);
        await db.SaveChangesAsync();

        await db.Database.ExecuteSqlInterpolatedAsync($"DELETE FROM page WHERE id = {page.Id}");

        await using var verify = NewContext(shop.Id);
        var loaded = await verify.Services.SingleAsync(s => s.Id == service.Id);
        Assert.Null(loaded.DetailPageId);
        Assert.Equal(shop.Id, loaded.ShopId);
    }

    [Fact]
    public async Task Hard_deleting_media_asset_nulls_image_id_of_service_and_group_and_keeps_shop_id()
    {
        await using var db = await NewDbAsync();
        var shop = await AddShopAsync(db);
        var asset = await AddLibraryAssetAsync(db, shop.Id);
        var group = await AddGroupAsync(db, shop.Id, asset.Id);
        var service = NewService(shop.Id);
        service.SetImage(asset.Id);
        service.SetGroup(group.Id);
        db.Services.Add(service);
        await db.SaveChangesAsync();

        // R10: job #117 xoá cứng record ảnh — không được vướng FK, chỉ null đúng cột ảnh.
        await db.Database.ExecuteSqlInterpolatedAsync($"DELETE FROM media_asset WHERE id = {asset.Id}");

        await using var verify = NewContext(shop.Id);
        var loadedService = await verify.Services.SingleAsync(s => s.Id == service.Id);
        var loadedGroup = await verify.ShopServiceGroups.SingleAsync(g => g.Id == group.Id);
        Assert.Null(loadedService.ImageId);
        Assert.Equal(group.Id, loadedService.GroupId); // cột khác không bị đụng
        Assert.Equal(shop.Id, loadedService.ShopId);
        Assert.Null(loadedGroup.ImageId);
        Assert.Equal(shop.Id, loadedGroup.ShopId);
    }

    [Fact]
    public async Task Hard_deleting_media_asset_also_nulls_image_of_soft_deleted_service()
    {
        await using var db = await NewDbAsync();
        var shop = await AddShopAsync(db);
        var asset = await AddLibraryAssetAsync(db, shop.Id);
        var service = NewService(shop.Id);
        service.SetImage(asset.Id);
        db.Services.Add(service);
        await db.SaveChangesAsync();
        db.Services.Remove(service); // xoá mềm (#121)
        await db.SaveChangesAsync();

        await db.Database.ExecuteSqlInterpolatedAsync($"DELETE FROM media_asset WHERE id = {asset.Id}");

        var imageId = await db.Database
            .SqlQuery<Guid?>($"SELECT image_id AS \"Value\" FROM service WHERE id = {service.Id}")
            .SingleAsync();
        Assert.Null(imageId);
    }

    [Fact]
    public async Task Hard_deleting_group_nulls_group_id_and_keeps_service()
    {
        await using var db = await NewDbAsync();
        var shop = await AddShopAsync(db);
        var group = await AddGroupAsync(db, shop.Id);
        var service = NewService(shop.Id);
        service.SetGroup(group.Id);
        db.Services.Add(service);
        await db.SaveChangesAsync();

        // Nhóm KHÔNG kế thừa BaseAuditableEntity ⇒ Remove là xoá cứng thật (plan §4, chốt S1).
        db.ShopServiceGroups.Remove(group);
        await db.SaveChangesAsync();

        await using var verify = NewContext(shop.Id);
        Assert.False(await verify.ShopServiceGroups.AnyAsync(g => g.Id == group.Id));
        var loaded = await verify.Services.SingleAsync(s => s.Id == service.Id);
        Assert.Null(loaded.GroupId);
        Assert.Equal(shop.Id, loaded.ShopId);
    }

    // ---------------------------------------------------------------- unique

    [Fact]
    public async Task Service_slug_is_unique_among_live_services_of_a_shop()
    {
        await using var db = await NewDbAsync();
        var shop = await AddShopAsync(db);
        var slug = Slug();
        db.Services.Add(NewService(shop.Id, slug));
        await db.SaveChangesAsync();

        db.Services.Add(NewService(shop.Id, slug));
        var ex = await AssertPgAsync(db, UniqueViolation);

        Assert.Equal("ux_service_slug", ex.ConstraintName);
    }

    [Fact]
    public async Task Service_slug_is_reusable_after_soft_delete_and_across_shops()
    {
        await using var db = await NewDbAsync();
        var shopA = await AddShopAsync(db);
        var shopB = await AddShopAsync(db);
        var slug = Slug();
        var first = NewService(shopA.Id, slug);
        db.Services.Add(first);
        await db.SaveChangesAsync();
        db.Services.Remove(first);
        await db.SaveChangesAsync();

        db.Services.Add(NewService(shopA.Id, slug));
        db.Services.Add(NewService(shopB.Id, slug));
        await db.SaveChangesAsync();
    }

    [Fact]
    public async Task Group_slug_is_unique_within_a_shop()
    {
        await using var db = await NewDbAsync();
        var shop = await AddShopAsync(db);
        var slug = Slug();
        db.ShopServiceGroups.Add(ShopServiceGroup.Create(shop.Id, "A", slug, null, null, 0, true));
        await db.SaveChangesAsync();

        db.ShopServiceGroups.Add(ShopServiceGroup.Create(shop.Id, "B", slug, null, null, 1, true));
        var ex = await AssertPgAsync(db, UniqueViolation);

        Assert.Equal("ux_shop_service_group_slug", ex.ConstraintName);
    }

    // ---------------------------------------------------------------- check (lớp chặn thứ hai sau entity/validator)

    [Theory]
    [InlineData("status", "'Deleted'", "ck_service_status")]
    [InlineData("price_from", "-1", "ck_service_price")]
    [InlineData("price_to", "-1", "ck_service_price")]
    [InlineData("duration_minutes", "0", "ck_service_duration")]
    public async Task Check_constraints_reject_invalid_service_columns(string column, string value, string constraint)
    {
        await using var db = await NewDbAsync();
        var shop = await AddShopAsync(db);
        var service = NewService(shop.Id);
        db.Services.Add(service);
        await db.SaveChangesAsync();

        var ex = await Assert.ThrowsAsync<PostgresException>(() =>
            db.Database.ExecuteSqlRawAsync($"UPDATE service SET {column} = {value} WHERE id = '{service.Id}'"));

        Assert.Equal(CheckViolation, ex.SqlState);
        Assert.Equal(constraint, ex.ConstraintName);
    }

    [Fact]
    public async Task Check_constraint_rejects_price_from_greater_than_price_to()
    {
        await using var db = await NewDbAsync();
        var shop = await AddShopAsync(db);
        var service = NewService(shop.Id);
        db.Services.Add(service);
        await db.SaveChangesAsync();

        var ex = await Assert.ThrowsAsync<PostgresException>(() => db.Database.ExecuteSqlInterpolatedAsync(
            $"UPDATE service SET price_from = 200000, price_to = 100000 WHERE id = {service.Id}"));

        Assert.Equal("ck_service_price", ex.ConstraintName);
    }

    [Fact]
    public async Task Check_constraint_rejects_description_over_5000_chars()
    {
        await using var db = await NewDbAsync();
        var shop = await AddShopAsync(db);
        var service = NewService(shop.Id);
        db.Services.Add(service);
        await db.SaveChangesAsync();

        var tooLong = new string('x', 5001);
        var ex = await Assert.ThrowsAsync<PostgresException>(() => db.Database.ExecuteSqlInterpolatedAsync(
            $"UPDATE service SET description = {tooLong} WHERE id = {service.Id}"));

        Assert.Equal("ck_service_description_length", ex.ConstraintName);
    }

    [Fact]
    public async Task Status_is_stored_as_string()
    {
        await using var db = await NewDbAsync();
        var shop = await AddShopAsync(db);
        var service = NewService(shop.Id);
        service.SetStatus(ServiceStatus.Active);
        db.Services.Add(service);
        await db.SaveChangesAsync();

        var status = await db.Database
            .SqlQuery<string>($"SELECT status AS \"Value\" FROM service WHERE id = {service.Id}")
            .SingleAsync();
        Assert.Equal("Active", status);
    }

    // ---------------------------------------------------------------- helpers

    private static string Slug() => $"s-{Guid.NewGuid():N}";

    private static Service NewService(Guid shopId, string? slug = null) =>
        Service.Create(shopId, "Gội đầu dưỡng sinh", slug ?? Slug(), 0);

    private static async Task<PostgresException> AssertPgAsync(AppDbContext db, string sqlState)
    {
        var ex = await Assert.ThrowsAsync<DbUpdateException>(() => db.SaveChangesAsync());
        var pg = Assert.IsType<PostgresException>(ex.InnerException);
        Assert.Equal(sqlState, pg.SqlState);
        return pg;
    }

    private async Task<AppDbContext> NewDbAsync()
    {
        var db = NewContext(null);
        await db.Database.MigrateAsync();
        return db;
    }

    private AppDbContext NewContext(Guid? shopId)
    {
        var options = new DbContextOptionsBuilder<AppDbContext>().UseNpgsql(postgres.ConnectionString).Options;
        return new AppDbContext(options, new TestTenantContext(shopId));
    }

    private static async Task<Shop> AddShopAsync(AppDbContext db)
    {
        var id = Guid.NewGuid();
        var shop = new Shop(id, "Test Shop", $"test-shop-{id:N}", ShopKind.Hosted);
        db.Shops.Add(shop);
        await db.SaveChangesAsync();
        return shop;
    }

    private static async Task<(Shop Shop, Page Page)> AddPageAsync(AppDbContext db)
    {
        var shop = await AddShopAsync(db);
        var website = WebsiteEntity.Create(shop.Id);
        db.Websites.Add(website);
        await db.SaveChangesAsync();
        var page = Page.NewComposable(shop.Id, website.Id, "chi-tiet", "Chi tiết", 1);
        db.Pages.Add(page);
        await db.SaveChangesAsync();
        return (shop, page);
    }

    private static async Task<ShopServiceGroup> AddGroupAsync(AppDbContext db, Guid shopId, Guid? imageId = null)
    {
        var group = ShopServiceGroup.Create(shopId, "Nhóm", Slug(), null, imageId, 0, true);
        db.ShopServiceGroups.Add(group);
        await db.SaveChangesAsync();
        return group;
    }

    private static async Task<MediaAsset> AddLibraryAssetAsync(AppDbContext db, Guid shopId)
    {
        var asset = MediaAsset.NewLibrary(
            shopId, $"shops/{shopId}/library/{Guid.NewGuid():N}.webp", 100, 100, 10, 0.5f, 0.5f, null, null);
        db.MediaAssets.Add(asset);
        await db.SaveChangesAsync();
        return asset;
    }
}
