using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Diagnostics;
using Microsoft.Extensions.Logging.Abstractions;
using Microsoft.Extensions.Options;
using Vsite.Application.Catalog;
using Vsite.Application.Catalog.Interfaces;
using Vsite.Application.Catalog.ServiceGroups;
using Vsite.Application.Common.Imaging;
using Vsite.Application.Media;
using Vsite.Application.Media.Interfaces;
using Vsite.Domain.Catalog.Entities;
using Vsite.Domain.Media.Entities;
using Vsite.Domain.Shop.Entities;
using Vsite.Domain.Shop.Enums;
using Vsite.Infrastructure.Persistence;
using Vsite.IntegrationTests.Website;

namespace Vsite.IntegrationTests.Catalog;

/// <summary>
/// CATALOG-001 T3 — handler nhóm trên Postgres thật, không qua HTTP: thời điểm xoá key bind cache so với commit (R13), lưu lỗi ⇒ không
/// xoá key, xoá nhóm giữ dịch vụ. Endpoint (quyền, 422, ảnh) ở <see cref="ServiceGroupEndpointTests"/>.
/// </summary>
[Collection(PostgresCollection.Name)]
public sealed class ServiceGroupHandlerTests(PostgresFixture postgres) : IAsyncLifetime
{
    private readonly Guid _shopId = Guid.NewGuid();

    public async Task InitializeAsync()
    {
        await using var db = WebsiteHandlerKit.NewDb(postgres.ConnectionString, null);
        await db.Database.MigrateAsync();
        db.Shops.Add(new Shop(_shopId, "Shop", $"shop-{_shopId:N}", ShopKind.Hosted));
        await db.SaveChangesAsync();
    }

    public Task DisposeAsync() => Task.CompletedTask;

    [Fact]
    public async Task Key_is_invalidated_after_commit_so_the_new_row_is_visible_at_that_moment()
    {
        var cache = new CommitProbeCache(postgres.ConnectionString);
        await using var db = WebsiteHandlerKit.NewDb(postgres.ConnectionString, _shopId);

        var dto = await Create(db, cache).Handle(new CreateServiceGroupCommand("Nhóm A"), default);

        var call = Assert.Single(cache.Calls);
        Assert.Equal(_shopId, call.ShopId);
        Assert.Contains(dto.Id, call.GroupIdsVisible); // đã commit khi xoá key
    }

    [Fact]
    public async Task Failed_save_does_not_invalidate_key()
    {
        var cache = new CommitProbeCache(postgres.ConnectionString);
        await using var db = WebsiteHandlerKit.NewDb(postgres.ConnectionString, _shopId, null, new FailingSaveInterceptor());

        await Assert.ThrowsAsync<InvalidOperationException>(() =>
            Create(db, cache).Handle(new CreateServiceGroupCommand("Nhóm lỗi"), default));

        Assert.Empty(cache.Calls);
    }

    [Fact]
    public async Task Deleting_group_keeps_its_services_without_group()
    {
        var cache = new CommitProbeCache(postgres.ConnectionString);
        await using var db = WebsiteHandlerKit.NewDb(postgres.ConnectionString, _shopId);
        var group = await Create(db, cache).Handle(new CreateServiceGroupCommand($"Nhóm {Guid.NewGuid():N}"), default);
        var service = Service.Create(_shopId, "Gội đầu", $"goi-{Guid.NewGuid():N}", 0);
        service.SetGroup(group.Id);
        db.Services.Add(service);
        await db.SaveChangesAsync();

        await new DeleteServiceGroupHandler(db, new TestTenantContext(_shopId), Commit(db, cache))
            .Handle(new DeleteServiceGroupCommand(group.Id), default);

        await using var verify = WebsiteHandlerKit.NewDb(postgres.ConnectionString, _shopId);
        Assert.False(await verify.ShopServiceGroups.AnyAsync(g => g.Id == group.Id));
        var loaded = await verify.Services.SingleAsync(s => s.Id == service.Id);
        Assert.Null(loaded.GroupId);
    }

    [Fact]
    public async Task Service_count_excludes_soft_deleted_services()
    {
        var cache = new CommitProbeCache(postgres.ConnectionString);
        await using var db = WebsiteHandlerKit.NewDb(postgres.ConnectionString, _shopId);
        var group = await Create(db, cache).Handle(new CreateServiceGroupCommand($"Nhóm {Guid.NewGuid():N}"), default);
        var live = Service.Create(_shopId, "Sống", $"song-{Guid.NewGuid():N}", 0);
        var gone = Service.Create(_shopId, "Đã xoá", $"xoa-{Guid.NewGuid():N}", 1);
        live.SetGroup(group.Id);
        gone.SetGroup(group.Id);
        db.Services.AddRange(live, gone);
        await db.SaveChangesAsync();
        db.Services.Remove(gone);
        await db.SaveChangesAsync();

        var list = await new ListServiceGroupsHandler(db, new TestTenantContext(_shopId)).Handle(new ListServiceGroupsQuery(), default);

        Assert.Equal(1, list.Single(g => g.Id == group.Id).ServiceCount);
    }

    private CreateServiceGroupHandler Create(AppDbContext db, IServiceBindingCache cache) =>
        new(db, new TestTenantContext(_shopId), new NoImages(), Commit(db, cache));

    private static CatalogCommit Commit(AppDbContext db, IServiceBindingCache cache) =>
        new(
            new MediaAssetWriter(db, new NoStorage(), TimeProvider.System, Options.Create(new ImageUploadOptions())),
            cache,
            NullLogger<CatalogCommit>.Instance);

    /// <summary>Ghi lại mỗi lần xoá key KÈM những nhóm đang thấy được từ một kết nối khác ngay lúc đó — chứng minh xoá sau commit.</summary>
    private sealed class CommitProbeCache(string connectionString) : IServiceBindingCache
    {
        public List<(Guid ShopId, List<int> GroupIdsVisible)> Calls { get; } = [];

        public Task<CachedServiceBindingData?> GetAsync(Guid shopId, CancellationToken cancellationToken) =>
            Task.FromResult<CachedServiceBindingData?>(null);

        public Task SetAsync(Guid shopId, CachedServiceBindingData data, CancellationToken cancellationToken) => Task.CompletedTask;

        public async Task InvalidateAsync(Guid shopId, CancellationToken cancellationToken)
        {
            await using var other = WebsiteHandlerKit.NewDb(connectionString, shopId);
            Calls.Add((shopId, await other.ShopServiceGroups.Select(g => g.Id).ToListAsync(cancellationToken)));
        }
    }

    private sealed class FailingSaveInterceptor : SaveChangesInterceptor
    {
        public override ValueTask<InterceptionResult<int>> SavingChangesAsync(
            DbContextEventData eventData, InterceptionResult<int> result, CancellationToken cancellationToken = default) =>
            throw new InvalidOperationException("Simulated DB failure");
    }

    private sealed class NoImages : IBusinessImageDerivatives
    {
        public Task<MediaAsset?> EnsureAsync(Guid libraryAssetId, string derivativeSource, CancellationToken ct) =>
            throw new InvalidOperationException("Không dùng ảnh trong test này.");
    }

    private sealed class NoStorage : IObjectStorage
    {
        public Task PutAsync(string key, ReadOnlyMemory<byte> content, string contentType, CancellationToken ct) => throw new NotSupportedException();

        public Task<bool> ExistsAsync(string key, CancellationToken ct) => throw new NotSupportedException();

        public Task<StoredObject?> OpenReadAsync(string key, CancellationToken ct) => throw new NotSupportedException();

        public Task DeleteAsync(string key, CancellationToken ct) => Task.CompletedTask;
    }
}
