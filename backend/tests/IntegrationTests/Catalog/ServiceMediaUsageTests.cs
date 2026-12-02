using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using Vsite.Application.Common.Imaging;
using Vsite.Application.Media.Dtos;
using Vsite.Application.Media.Interfaces;
using Vsite.Application.Media.Jobs;
using Vsite.Application.Media.Options;
using Vsite.Domain.Catalog.Entities;
using Vsite.Domain.Media.Entities;
using Vsite.Infrastructure.Catalog;
using Vsite.Infrastructure.Website;
using Vsite.IntegrationTests.Website;
using static Vsite.IntegrationTests.Website.WebsiteHandlerKit;

namespace Vsite.IntegrationTests.Catalog;

/// <summary>
/// CATALOG-001 T5 (#117, R8, R10) — ảnh của dịch vụ/nhóm với job dọn ảnh mồ côi THẬT (<see cref="MediaOrphanCleanupJob"/>) và nguồn tham
/// chiếu của Media. Job chỉ xét <c>Library</c> đã xoá mềm (Library sống không bao giờ là ứng viên) ⇒ nguồn usage của Catalog chỉ có tác dụng
/// khi Owner xoá ảnh khỏi thư viện trong lúc dịch vụ/nhóm còn dùng.
/// </summary>
[Collection(PostgresCollection.Name)]
public sealed class ServiceMediaUsageTests(PostgresFixture postgres) : IAsyncLifetime
{
    private static readonly DateTimeOffset Now = DateTimeOffset.UtcNow;

    private string Cs => postgres.ConnectionString;

    public Task InitializeAsync() => MigrateAsync(Cs);

    public Task DisposeAsync() => Task.CompletedTask;

    [Fact]
    public async Task Library_image_soft_deleted_by_owner_is_kept_while_a_live_service_uses_it()
    {
        var shopId = (await AddWebsiteAsync(Cs)).ShopId;
        var library = await AddLibraryAsync(shopId);
        await AddServiceAsync(shopId, library.Id);
        await SoftDeleteLibraryAsync(shopId, library.Id);

        var logger = new CapturingLogger();
        await RunAsync(shopId, Now, new RecordingStorage(), logger);

        AssertUnmarked(await StateAsync(library.Id));
    }

    [Fact]
    public async Task Library_image_soft_deleted_by_owner_is_kept_while_a_group_uses_it()
    {
        var shopId = (await AddWebsiteAsync(Cs)).ShopId;
        var library = await AddLibraryAsync(shopId);
        await AddGroupAsync(shopId, library.Id);
        await SoftDeleteLibraryAsync(shopId, library.Id);

        await RunAsync(shopId, Now, new RecordingStorage(), new CapturingLogger());

        AssertUnmarked(await StateAsync(library.Id));
    }

    [Fact]
    public async Task Image_of_soft_deleted_service_is_marked_then_deleted_and_image_id_becomes_null_without_warning()
    {
        var shopId = (await AddWebsiteAsync(Cs)).ShopId;
        var library = await AddLibraryAsync(shopId);
        var service = await AddServiceAsync(shopId, library.Id);
        await SoftDeleteServiceAsync(shopId, service.Id);
        await SoftDeleteLibraryAsync(shopId, library.Id);
        var storage = new RecordingStorage();
        var logger = new CapturingLogger();

        await RunAsync(shopId, Now, storage, logger);
        Assert.NotNull((await StateAsync(library.Id)).OrphanedAt);

        await RunAsync(shopId, Now + TimeSpan.FromDays(8), storage, logger);

        Assert.False((await StateAsync(library.Id)).Exists);
        Assert.Contains(library.StorageKey, storage.Deleted);
        await using var db = NewDb(Cs, null);
        var imageId = await db.Database
            .SqlQuery<Guid?>($"SELECT image_id AS \"Value\" FROM service WHERE id = {service.Id}")
            .SingleAsync();
        Assert.Null(imageId); // R10: SET NULL (image_id), không vướng FK
        Assert.DoesNotContain(logger.Entries, e => e >= LogLevel.Warning);
    }

    [Fact]
    public async Task Live_library_image_of_soft_deleted_service_is_never_a_candidate()
    {
        var shopId = (await AddWebsiteAsync(Cs)).ShopId;
        var library = await AddLibraryAsync(shopId);
        var service = await AddServiceAsync(shopId, library.Id);
        await SoftDeleteServiceAsync(shopId, service.Id);

        await RunAsync(shopId, Now + TimeSpan.FromDays(30), new RecordingStorage(), new CapturingLogger());

        AssertUnmarked(await StateAsync(library.Id));
    }

    [Fact]
    public async Task Usage_source_returns_images_of_live_services_and_all_groups_of_the_current_shop_only()
    {
        var shopId = (await AddWebsiteAsync(Cs)).ShopId;
        var otherShopId = (await AddWebsiteAsync(Cs)).ShopId;
        var live = await AddLibraryAsync(shopId);
        var ofDeleted = await AddLibraryAsync(shopId);
        var ofGroup = await AddLibraryAsync(shopId);
        var ofOther = await AddLibraryAsync(otherShopId);
        await AddServiceAsync(shopId, live.Id);
        var gone = await AddServiceAsync(shopId, ofDeleted.Id);
        await SoftDeleteServiceAsync(shopId, gone.Id);
        await AddGroupAsync(shopId, ofGroup.Id);
        await AddServiceAsync(otherShopId, ofOther.Id);

        await using var request = new Request(Cs, shopId);
        var used = await new ServiceImageUsageSource(request.Db, request.Tenant).CollectUsedAssetIdsAsync(default);

        Assert.Equal(new[] { live.Id, ofGroup.Id }.Order(), used.Order());
    }

    [Fact]
    public async Task Reference_source_lists_services_and_groups_using_the_image()
    {
        var shopId = (await AddWebsiteAsync(Cs)).ShopId;
        var library = await AddLibraryAsync(shopId);
        var service = await AddServiceAsync(shopId, library.Id, "Gội đầu");
        var gone = await AddServiceAsync(shopId, library.Id, "Đã xoá");
        await SoftDeleteServiceAsync(shopId, gone.Id);
        var group = await AddGroupAsync(shopId, library.Id, "Tóc");

        await using var request = new Request(Cs, shopId);
        var references = await new ServiceImageReferenceSource(request.Db, request.Tenant).FindAsync(library.Id, default);

        Assert.Equal(2, references.Count);
        Assert.Contains(references, r => r is { Kind: MediaReferenceKind.Service, Name: "Gội đầu" } && r.ServiceId == service.Id);
        Assert.Contains(references, r => r is { Kind: MediaReferenceKind.ServiceGroup, Name: "Tóc" } && r.ServiceGroupId == group.Id);

        await using var other = new Request(Cs, (await AddWebsiteAsync(Cs)).ShopId);
        Assert.Empty(await new ServiceImageReferenceSource(other.Db, other.Tenant).FindAsync(library.Id, default));
    }

    // ---------- seeding ----------

    private async Task<MediaAsset> AddLibraryAsync(Guid shopId)
    {
        await using var db = NewDb(Cs, shopId);
        var asset = MediaAsset.NewLibrary(shopId, $"shops/{shopId}/library/{Guid.NewGuid():N}.webp", 100, 100, 10, 0.5f, 0.5f, null, null);
        db.MediaAssets.Add(asset);
        await db.SaveChangesAsync();
        var at = Now - TimeSpan.FromDays(30);
        await db.MediaAssets.IgnoreQueryFilters().Where(m => m.Id == asset.Id).ExecuteUpdateAsync(s => s.SetProperty(m => m.CreatedAt, at));
        return asset;
    }

    private async Task SoftDeleteLibraryAsync(Guid shopId, Guid assetId)
    {
        await using var db = NewDb(Cs, shopId);
        var asset = await db.MediaAssets.SingleAsync(m => m.Id == assetId);
        asset.SoftDeleteFromLibrary();
        await db.SaveChangesAsync();
    }

    private async Task<Service> AddServiceAsync(Guid shopId, Guid imageId, string name = "Dịch vụ")
    {
        await using var db = NewDb(Cs, shopId);
        var service = Service.Create(shopId, name, $"dv-{Guid.NewGuid():N}", 0);
        service.SetImage(imageId);
        db.Services.Add(service);
        await db.SaveChangesAsync();
        return service;
    }

    private async Task SoftDeleteServiceAsync(Guid shopId, Guid serviceId)
    {
        await using var db = NewDb(Cs, shopId);
        db.Services.Remove(await db.Services.SingleAsync(s => s.Id == serviceId));
        await db.SaveChangesAsync();
    }

    private async Task<ShopServiceGroup> AddGroupAsync(Guid shopId, Guid imageId, string name = "Nhóm")
    {
        await using var db = NewDb(Cs, shopId);
        var group = ShopServiceGroup.Create(shopId, name, $"g-{Guid.NewGuid():N}", null, imageId, 0, true);
        db.ShopServiceGroups.Add(group);
        await db.SaveChangesAsync();
        return group;
    }

    // ---------- job ----------

    private async Task RunAsync(Guid shopId, DateTimeOffset at, RecordingStorage storage, CapturingLogger logger)
    {
        await using var request = new Request(Cs, shopId);
        IMediaUsageSource[] sources =
        [
            new PageDraftUsageSource(request.Db, request.Tenant, S.Validator),
            new SitePublicationUsageSource(request.Db, request.Tenant, S.Versioning),
            new SeoImageUsageSource(request.Db, request.Tenant),
            new ServiceImageUsageSource(request.Db, request.Tenant),
        ];
        var job = new MediaOrphanCleanupJob(
            request.Db, request.Tenant, sources, storage, Options.Create(new MediaCleanupOptions()), new FixedTime(at), logger);
        await job.ExecuteAsync(default);
    }

    private async Task<(bool Exists, DateTimeOffset? OrphanedAt)> StateAsync(Guid assetId)
    {
        await using var db = NewDb(Cs, null);
        var row = await db.MediaAssets.IgnoreQueryFilters().AsNoTracking()
            .Where(m => m.Id == assetId).Select(m => new { m.OrphanedAt }).SingleOrDefaultAsync();
        return row is null ? (false, null) : (true, row.OrphanedAt);
    }

    private static void AssertUnmarked((bool Exists, DateTimeOffset? OrphanedAt) state)
    {
        Assert.True(state.Exists);
        Assert.Null(state.OrphanedAt);
    }

    private sealed class RecordingStorage : IObjectStorage
    {
        public List<string> Deleted { get; } = [];

        public Task DeleteAsync(string key, CancellationToken ct)
        {
            Deleted.Add(key);
            return Task.CompletedTask;
        }

        public Task PutAsync(string key, ReadOnlyMemory<byte> content, string contentType, CancellationToken ct) => throw new NotSupportedException();

        public Task<bool> ExistsAsync(string key, CancellationToken ct) => throw new NotSupportedException();

        public Task<StoredObject?> OpenReadAsync(string key, CancellationToken ct) => throw new NotSupportedException();
    }

    private sealed class FixedTime(DateTimeOffset now) : TimeProvider
    {
        public override DateTimeOffset GetUtcNow() => now;
    }

    private sealed class CapturingLogger : ILogger<MediaOrphanCleanupJob>
    {
        public List<LogLevel> Entries { get; } = [];

        public IDisposable? BeginScope<TState>(TState state)
            where TState : notnull => null;

        public bool IsEnabled(LogLevel logLevel) => true;

        public void Log<TState>(LogLevel logLevel, EventId eventId, TState state, Exception? exception, Func<TState, Exception?, string> formatter) =>
            Entries.Add(logLevel);
    }
}
