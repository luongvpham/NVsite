using Microsoft.EntityFrameworkCore;
using Vsite.Domain.Catalog.Entities;
using Vsite.Domain.Shop.Entities;
using Vsite.Domain.Shop.Enums;
using Vsite.Infrastructure.Persistence;

namespace Vsite.IntegrationTests.Catalog;

/// <summary>
/// #21.2 — Global Query Filter trên <see cref="Service"/> và <see cref="ShopServiceGroup"/>: shop A không thấy dữ liệu shop B;
/// tenant null ⇒ rỗng (fail-closed). <see cref="ShopServiceGroup"/> không kế thừa base entity (int Id) nên test này là bằng chứng
/// duy nhất rằng nó vẫn được lọc qua <c>IShopScoped</c>. Cần Docker.
/// </summary>
[Collection(PostgresCollection.Name)]
public sealed class CatalogTenantIsolationTests(PostgresFixture postgres) : IAsyncLifetime
{
    private readonly Guid _shopAId = Guid.NewGuid();
    private readonly Guid _shopBId = Guid.NewGuid();
    private Service _serviceA = null!;
    private Service _serviceB = null!;
    private ShopServiceGroup _groupA = null!;
    private ShopServiceGroup _groupB = null!;

    public async Task InitializeAsync()
    {
        await using var db = CreateContext(null);
        await db.Database.MigrateAsync();

        db.Shops.AddRange(
            new Shop(_shopAId, "Shop A", $"shop-a-{_shopAId:N}", ShopKind.Hosted),
            new Shop(_shopBId, "Shop B", $"shop-b-{_shopBId:N}", ShopKind.Hosted));
        await db.SaveChangesAsync();

        _groupA = ShopServiceGroup.Create(_shopAId, "Nhóm A", "nhom", null, null, 0, true);
        _groupB = ShopServiceGroup.Create(_shopBId, "Nhóm B", "nhom", null, null, 0, true);
        db.ShopServiceGroups.AddRange(_groupA, _groupB);
        _serviceA = Service.Create(_shopAId, "Dịch vụ A", "dich-vu", 0);
        _serviceB = Service.Create(_shopBId, "Dịch vụ B", "dich-vu", 0);
        db.Services.AddRange(_serviceA, _serviceB);
        await db.SaveChangesAsync();
    }

    public Task DisposeAsync() => Task.CompletedTask;

    [Fact]
    public async Task Shop_A_sees_only_its_own_services_and_groups()
    {
        await using var db = CreateContext(_shopAId);

        var services = await db.Services.Where(s => s.Id == _serviceA.Id || s.Id == _serviceB.Id).ToListAsync();
        var groups = await db.ShopServiceGroups.Where(g => g.Id == _groupA.Id || g.Id == _groupB.Id).ToListAsync();

        Assert.Equal([_serviceA.Id], services.Select(s => s.Id));
        Assert.Equal([_groupA.Id], groups.Select(g => g.Id));
    }

    [Fact]
    public async Task Find_by_id_of_other_shop_returns_nothing()
    {
        await using var db = CreateContext(_shopAId);

        Assert.Null(await db.Services.FirstOrDefaultAsync(s => s.Id == _serviceB.Id));
        Assert.Null(await db.ShopServiceGroups.FirstOrDefaultAsync(g => g.Id == _groupB.Id));
    }

    [Fact]
    public async Task Null_tenant_sees_nothing()
    {
        await using var db = CreateContext(null);

        Assert.False(await db.Services.AnyAsync(s => s.Id == _serviceA.Id || s.Id == _serviceB.Id));
        Assert.False(await db.ShopServiceGroups.AnyAsync(g => g.Id == _groupA.Id || g.Id == _groupB.Id));
    }

    [Fact]
    public async Task Soft_deleted_service_is_hidden()
    {
        await using (var write = CreateContext(_shopAId))
        {
            var extra = Service.Create(_shopAId, "Tạm", $"tam-{Guid.NewGuid():N}", 1);
            write.Services.Add(extra);
            await write.SaveChangesAsync();
            write.Services.Remove(extra);
            await write.SaveChangesAsync();

            await using var read = CreateContext(_shopAId);
            Assert.False(await read.Services.AnyAsync(s => s.Id == extra.Id));
        }
    }

    private AppDbContext CreateContext(Guid? shopId)
    {
        var options = new DbContextOptionsBuilder<AppDbContext>().UseNpgsql(postgres.ConnectionString).Options;
        return new AppDbContext(options, new TestTenantContext(shopId));
    }
}
