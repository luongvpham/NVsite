using System.Text.Json;
using System.Text.Json.Serialization;
using Microsoft.Extensions.Caching.Distributed;
using Vsite.Application.Catalog.Interfaces;

namespace Vsite.Infrastructure.Catalog;

/// <summary>
/// <see cref="IServiceBindingCache"/> trên <c>IDistributedCache</c> (Redis) — cùng khuôn <c>SitePointerCache</c>. Key theo shop, không tham số
/// nào khác ⇒ không thể trộn dữ liệu hai shop (R1). TTL 60 giây (#119, người chốt).
/// </summary>
public sealed class ServiceBindingCache(IDistributedCache cache) : IServiceBindingCache
{
    private static readonly DistributedCacheEntryOptions Ttl = new() { AbsoluteExpirationRelativeToNow = TimeSpan.FromSeconds(60) };

    private static readonly JsonSerializerOptions Json = new(JsonSerializerDefaults.Web) { Converters = { new JsonStringEnumConverter() } };

    public async Task<CachedServiceBindingData?> GetAsync(Guid shopId, CancellationToken cancellationToken)
    {
        var raw = await cache.GetStringAsync(Key(shopId), cancellationToken);
        if (string.IsNullOrEmpty(raw))
        {
            return null;
        }

        try
        {
            var value = JsonSerializer.Deserialize<CachedServiceBindingData>(raw, Json);
            return value is { ETag: not null, Payload: not null } ? value : null;
        }
        catch (JsonException)
        {
            return null; // giá trị hỏng = hụt; handler đọc DB rồi ghi đè
        }
    }

    public Task SetAsync(Guid shopId, CachedServiceBindingData data, CancellationToken cancellationToken) =>
        cache.SetStringAsync(Key(shopId), JsonSerializer.Serialize(data, Json), Ttl, cancellationToken);

    public Task InvalidateAsync(Guid shopId, CancellationToken cancellationToken) => cache.RemoveAsync(Key(shopId), cancellationToken);

    internal static string Key(Guid shopId) => $"site:services:{shopId:N}";
}
