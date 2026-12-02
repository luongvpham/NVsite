using Microsoft.EntityFrameworkCore;
using Vsite.Application.Common.Interfaces;
using Vsite.Application.Common.Persistence;
using Vsite.Application.Media.Interfaces;
using Vsite.Domain.Catalog.Entities;

namespace Vsite.Application.Catalog.ServiceGroups;

/// <summary>Luật dùng chung cho tạo/sửa nhóm: slug (tự sinh hoặc người nhập), ảnh Library + phái sinh.</summary>
internal static class ServiceGroupWriteRules
{
    public const string SlugPattern = "^[a-z0-9]+(-[a-z0-9]+)*$";

    public static CatalogUnprocessableException SlugTaken() =>
        new("SERVICE_GROUP_SLUG_TAKEN", "/slug", "Slug này đã được dùng bởi một nhóm khác của shop.");

    public static Vsite.Domain.Exceptions.AppException? MapUnique(DbUpdateException ex) =>
        UniqueViolation.IsUniqueViolation(ex) ? SlugTaken() : null;

    /// <summary>Slug cuối cùng: người nhập ⇒ phải còn trống (trùng ⇒ 422); không nhập ⇒ tự sinh từ tên, thêm <c>-2</c>… nếu trùng.</summary>
    public static async Task<string> ResolveSlugAsync(
        IAppDbContext db, Guid shopId, string? requested, string name, int? exceptId, CancellationToken ct)
    {
        if (requested is not null)
        {
            if (await db.ShopServiceGroups.AnyAsync(g => g.ShopId == shopId && g.Slug == requested && g.Id != exceptId, ct))
            {
                throw SlugTaken();
            }

            return requested;
        }

        var baseSlug = CatalogSlugs.FromName(name, ShopServiceGroup.MaxSlugLength, "nhom");
        var taken = await db.ShopServiceGroups
            .Where(g => g.ShopId == shopId && g.Id != exceptId && g.Slug.StartsWith(baseSlug))
            .Select(g => g.Slug)
            .ToListAsync(ct);
        return CatalogSlugs.FirstFree(baseSlug, taken, ShopServiceGroup.MaxSlugLength);
    }

    /// <summary>Ảnh phải là bản Library còn sống của shop (R2) — một mã lỗi cho mọi lý do, không lộ tồn tại. Đủ phái sinh <c>For("ServiceGroup")</c>.</summary>
    public static async Task EnsureImageAsync(IBusinessImageDerivatives images, Guid? imageAssetId, CancellationToken ct)
    {
        if (imageAssetId is { } id && await images.EnsureAsync(id, CatalogLimits.ServiceGroupImageSource, ct) is null)
        {
            throw new CatalogUnprocessableException(
                "SERVICE_GROUP_IMAGE_INVALID", "/imageAssetId", "Ảnh phải là ảnh trong thư viện của shop.");
        }
    }
}
