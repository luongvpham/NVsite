using Microsoft.EntityFrameworkCore;
using Vsite.Application.Common.Imaging;
using Vsite.Application.Common.Interfaces;
using Vsite.Application.Media.Interfaces;
using Vsite.Domain.Media.Entities;
using Vsite.Domain.Media.Enums;

namespace Vsite.Application.Media;

/// <summary>
/// <see cref="IBusinessImageDerivatives"/> (CATALOG-001). Một query đọc bản Library (Global Query Filter: tenant + chưa xoá) và một
/// query đọc preset phái sinh đã có; chỉ mở file Library khi thật sự thiếu preset (lần lưu sau với cùng ảnh không render lại).
/// Race hai request cùng sinh một preset: <c>ux_media_asset_derivative</c> chặn ở DB, request thua nhận 409 chung của
/// <c>ConcurrencyAndUniqueExceptionHandler</c> và file đã ghi được <see cref="MediaAssetWriter"/> dọn.
/// </summary>
public sealed class BusinessImageDerivatives(
    IAppDbContext db,
    IObjectStorage storage,
    IImageProcessor imageProcessor,
    IImagePresetCatalog presetCatalog,
    IDerivativePresetCatalog derivativePresetCatalog,
    MediaAssetWriter writer) : IBusinessImageDerivatives
{
    public async Task<MediaAsset?> EnsureAsync(Guid libraryAssetId, string derivativeSource, CancellationToken ct)
    {
        // Lỗi cấu hình (không phải input người dùng) phải lộ ra trước khi đụng file — cùng lý do UploadShopLogoHandler.
        var presetNames = derivativePresetCatalog.For(derivativeSource);
        if (presetNames.Count == 0)
        {
            throw new InvalidOperationException(
                $"Derivative preset set '{derivativeSource}' rỗng — lỗi cấu hình derivative-presets.json.");
        }

        var presets = new List<ImagePreset>(presetNames.Count);
        foreach (var name in presetNames)
        {
            if (!presetCatalog.TryGet(name, out var preset))
            {
                throw new InvalidOperationException(
                    $"Derivative preset '{name}' (source '{derivativeSource}') không có trong image-presets.json — lỗi cấu hình.");
            }

            presets.Add(preset);
        }

        var library = await db.MediaAssets
            .FirstOrDefaultAsync(a => a.Id == libraryAssetId && a.Kind == MediaAssetKind.Library, ct);
        if (library is null)
        {
            return null;
        }

        var existing = await db.MediaAssets
            .Where(a => a.Kind == MediaAssetKind.Derivative && a.SourceAssetId == library.Id)
            .Select(a => a.Preset)
            .ToListAsync(ct);
        var missing = presets.Where(p => !existing.Contains(p.Name)).ToList();
        if (missing.Count == 0)
        {
            return library;
        }

        var stored = await storage.OpenReadAsync(library.StorageKey, ct)
            ?? throw new InvalidOperationException($"File của bản Library {library.Id} không còn trên storage.");
        ISourceImage source;
        await using (var content = stored.Content)
        {
            source = await imageProcessor.LoadAsync(content, ct);
        }

        using (source)
        {
            foreach (var preset in missing)
            {
                await writer.WriteDerivativeAsync(library, source, preset, library.FocalPointX, library.FocalPointY, ct);
            }
        }

        return library;
    }
}
