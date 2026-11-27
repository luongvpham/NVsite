using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging.Abstractions;
using Microsoft.Extensions.Options;
using Vsite.Application.Catalog;
using Vsite.Application.Catalog.Interfaces;
using Vsite.Application.Catalog.Services;
using Vsite.Application.Common.Imaging;
using Vsite.Application.Media;
using Vsite.Application.Media.Interfaces;
using Vsite.Domain.Catalog.Entities;
using Vsite.Domain.Media.Entities;
using Vsite.Domain.Shop.Entities;
using Vsite.Domain.Shop.Enums;
using Vsite.Infrastructure.Persistence;
using Vsite.Infrastructure.Website;
using Vsite.IntegrationTests.Website;

namespace Vsite.IntegrationTests.Catalog;

/// <summary>CATALOG-001 T4 — slug tự sinh (thuần) + handler dịch vụ trên Postgres thật: xoá key sau commit, xoá mềm.</summary>
[Collection(PostgresCollection.Name)]
public sealed class ServiceHandlerTests(PostgresFixture postgres) : IAsyncLifetime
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

    [Theory]
    [InlineData("Gội đầu dưỡng sinh", "goi-dau-duong-sinh")]
    [InlineData("  ĐẮP MẶT NẠ — Collagen 24K!! ", "dap-mat-na-collagen-24k")]
    [InlineData("Ưu đãi ỹ ỵ ở ợ", "uu-dai-y-y-o-o")]
    [InlineData("***", "dich-vu")]
    public void Slug_from_name_drops_vietnamese_diacritics(string name, string expected)
    {
        Assert.Equal(expected, CatalogSlugs.FromName(name, Service.MaxSlugLength, "dich-vu"));
    }

    [Fact]
    public void First_free_slug_appends_counter_and_respects_max_length()
    {
        Assert.Equal("a", CatalogSlugs.FirstFree("a", [], 10));
        Assert.Equal("a-3", CatalogSlugs.FirstFree("a", ["a", "a-2"], 10));
        Assert.Equal("abcdefgh-2", CatalogSlugs.FirstFree("abcdefghij", ["abcdefghij"], 10));
    }

    [Fact]
    public async Task Create_invalidates_key_after_commit_and_delete_is_soft()
    {
        var cache = new CommitProbeCache(postgres.ConnectionString);
        await using var db = WebsiteHandlerKit.NewDb(postgres.ConnectionString, _shopId);
        var tenant = new TestTenantContext(_shopId);
        var commit = new CatalogCommit(
            new MediaAssetWriter(db, new NoStorage(), TimeProvider.System, Options.Create(new ImageUploadOptions())),
            cache,
            NullLogger<CatalogCommit>.Instance);
        var sanitizer = new RichTextSanitizer(new SanitizeProfileCatalog(TreeFixtures.Config("sanitize-profiles.json")));

        var dto = await new CreateServiceHandler(db, tenant, new NoImages(), sanitizer, commit)
            .Handle(new CreateServiceCommand($"Dịch vụ {Guid.NewGuid():N}", Vsite.Domain.Catalog.Enums.ServiceStatus.Draft), default);
        await new DeleteServiceHandler(db, tenant, commit).Handle(new DeleteServiceCommand(dto.Id), default);

        Assert.Equal(2, cache.Calls.Count);
        Assert.Contains(dto.Id, cache.Calls[0].LiveServiceIds);    // tạo: đã commit khi xoá key
        Assert.DoesNotContain(dto.Id, cache.Calls[1].LiveServiceIds); // xoá: đã commit khi xoá key
        var deletedAt = await db.Database
            .SqlQuery<DateTimeOffset?>($"SELECT deleted_at AS \"Value\" FROM service WHERE id = {dto.Id}")
            .SingleAsync();
        Assert.NotNull(deletedAt); // xoá mềm (#121) — dòng còn trong bảng
    }

    private sealed class CommitProbeCache(string connectionString) : IServiceBindingCache
    {
        public List<(Guid ShopId, List<Guid> LiveServiceIds)> Calls { get; } = [];

        public Task<CachedServiceBindingData?> GetAsync(Guid shopId, CancellationToken cancellationToken) =>
            Task.FromResult<CachedServiceBindingData?>(null);

        public Task SetAsync(Guid shopId, CachedServiceBindingData data, CancellationToken cancellationToken) => Task.CompletedTask;

        public async Task InvalidateAsync(Guid shopId, CancellationToken cancellationToken)
        {
            await using var other = WebsiteHandlerKit.NewDb(connectionString, shopId);
            Calls.Add((shopId, await other.Services.Select(s => s.Id).ToListAsync(cancellationToken)));
        }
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
