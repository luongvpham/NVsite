using Microsoft.Extensions.Caching.Distributed;
using Vsite.Application.Catalog.Interfaces;

namespace Vsite.Infrastructure.Catalog;

/// <summary><see cref="IServiceBindingCache"/> trên <c>IDistributedCache</c> (Redis) — key theo shop, không tham số nào khác (#119).</summary>
public sealed class ServiceBindingCache(IDistributedCache cache) : IServiceBindingCache
{
    public Task InvalidateAsync(Guid shopId, CancellationToken cancellationToken) => cache.RemoveAsync(Key(shopId), cancellationToken);

    internal static string Key(Guid shopId) => $"site:services:{shopId:N}";
}
