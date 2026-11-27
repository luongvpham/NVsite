using Vsite.Domain.Media.Entities;

namespace Vsite.Application.Media.Interfaces;

/// <summary>
/// Public Contract của Media cho module khác gắn một ảnh <b>Library có sẵn</b> vào field nghiệp vụ (vd. ảnh dịch vụ, CATALOG-001 —
/// #73/#86). Khác <c>UploadShopLogo</c> (upload mới): ở đây ảnh đã nằm trong thư viện, chỉ cần bảo đảm đủ bộ phái sinh của
/// <c>IDerivativePresetCatalog.For(source)</c>.
/// </summary>
public interface IBusinessImageDerivatives
{
    /// <summary>
    /// Trả bản Library còn sống của shop hiện tại (<c>ITenantContext</c>, #21.4), hoặc <c>null</c> nếu id lạ / của shop khác / đã xoá
    /// mềm / không phải bản Library (caller trả 422 — không lộ lý do). Phái sinh còn thiếu được render từ file Library (focal point
    /// của bản Library) và <b>add vào <c>MediaAssetWriter</c> đang scoped — chưa SaveChanges</b>: caller phải lưu qua
    /// <c>MediaAssetWriter.SaveChangesAsync</c> để file mới ghi được dọn nếu lưu thất bại (R4 của MEDIA-001).
    /// </summary>
    Task<MediaAsset?> EnsureAsync(Guid libraryAssetId, string derivativeSource, CancellationToken ct);
}
