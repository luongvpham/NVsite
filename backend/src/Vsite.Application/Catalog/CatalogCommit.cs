using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using Vsite.Application.Catalog.Interfaces;
using Vsite.Application.Media;
using Vsite.Domain.Exceptions;

namespace Vsite.Application.Catalog;

/// <summary>
/// Điểm lưu DUY NHẤT của mọi lệnh ghi Catalog: lưu qua <see cref="MediaAssetWriter"/> (phái sinh ảnh vừa render được dọn nếu lưu
/// lỗi) rồi — chỉ khi commit thành công — xoá key bind cache của shop (R4, R13). Lỗi xoá cache chỉ log (TTL 60 s là lưới an toàn), không
/// biến một lần ghi đã commit thành lỗi cho người dùng.
/// </summary>
public sealed class CatalogCommit(MediaAssetWriter writer, IServiceBindingCache cache, ILogger<CatalogCommit> logger)
{
    /// <param name="mapUniqueViolation">Đổi 23505 (race giữa lúc kiểm và lúc ghi) thành lỗi nghiệp vụ; trả null để ném nguyên lỗi.</param>
    public async Task SaveAsync(Guid shopId, Func<DbUpdateException, AppException?>? mapUniqueViolation, CancellationToken ct)
    {
        try
        {
            await writer.SaveChangesAsync(ct);
        }
        catch (DbUpdateException ex) when (mapUniqueViolation?.Invoke(ex) is { } mapped)
        {
            throw mapped;
        }

        await InvalidateAsync(shopId);
    }

    /// <summary>Xoá key sau một commit đã xảy ra ở nơi khác (vd. port xoá trang của Website).</summary>
    public async Task InvalidateAsync(Guid shopId)
    {
        try
        {
            await cache.InvalidateAsync(shopId, CancellationToken.None);
        }
        catch (Exception ex)
        {
            logger.LogWarning(ex, "Could not invalidate service binding cache for shop {ShopId}", shopId);
        }
    }
}
