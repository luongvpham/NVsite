using Vsite.Domain.Common;
using Vsite.Domain.Exceptions;

namespace Vsite.Domain.Catalog.Entities;

/// <summary>
/// Nhóm dịch vụ PHẲNG do shop tự đặt (CATALOG-001). Khác <c>ServiceCategory</c> (taxonomy toàn cục của marketplace).
///
/// ⚠️ Lệch có chủ đích khỏi bảng base class của <c>backend/CLAUDE.md</c> (người chốt 2026-11-27, plan §4): <c>Id</c> là
/// <c>int</c> identity vì xuất hiện trong <c>binding.groupId</c> của tree (codegen Registry: <c>int | null</c>), mà mọi base
/// entity có <c>Guid Id</c>. Vì vậy class này:
/// <list type="bullet">
/// <item>cài <see cref="IShopScoped"/> trực tiếp ⇒ Global Query Filter tenant vẫn tự áp (<c>CatalogTenantIsolationTests</c>);</item>
/// <item>tự giữ <see cref="CreatedAt"/>/<see cref="UpdatedAt"/>, không audit-by-user, không domain event;</item>
/// <item><b>xoá cứng</b> — FK <c>service.(group_id, shop_id)</c> là <c>ON DELETE SET NULL (group_id)</c> nên dịch vụ về "không nhóm".</item>
/// </list>
/// </summary>
public sealed class ShopServiceGroup : IShopScoped
{
    public const int MaxNameLength = 120;
    public const int MaxSlugLength = 140;
    public const int MaxDescriptionLength = 500;

    private ShopServiceGroup()
    {
        Name = null!;
        Slug = null!;
    }

    public static ShopServiceGroup Create(
        Guid shopId, string name, string slug, string? description, Guid? imageId, int sortOrder, bool isVisible)
    {
        var group = new ShopServiceGroup { ShopId = shopId, CreatedAt = DateTimeOffset.UtcNow, SortOrder = sortOrder };
        group.Apply(name, slug, description, imageId, isVisible);
        group.UpdatedAt = null;
        return group;
    }

    /// <summary>Identity do DB cấp; 0 trước khi lưu.</summary>
    public int Id { get; private set; }

    public Guid ShopId { get; private init; }

    public string Name { get; private set; }

    /// <summary>Duy nhất trong shop. Chưa dùng cho URL nào (data-needs câu #7).</summary>
    public string Slug { get; private set; }

    public string? Description { get; private set; }

    /// <summary>Bản Library của shop. FK ghép <c>(ImageId, ShopId) → media_asset</c>, <c>SET NULL (image_id)</c>.</summary>
    public Guid? ImageId { get; private set; }

    public int SortOrder { get; private set; }

    /// <summary>Ẩn nhóm chỉ ẩn khỏi nguồn <c>ServiceGroup</c> và bộ lọc — dịch vụ của nhóm vẫn hiện (#121).</summary>
    public bool IsVisible { get; private set; }

    public DateTimeOffset CreatedAt { get; private set; }

    public DateTimeOffset? UpdatedAt { get; private set; }

    public void Update(string name, string slug, string? description, Guid? imageId, bool isVisible)
    {
        Apply(name, slug, description, imageId, isVisible);
    }

    public void SetSortOrder(int sortOrder)
    {
        if (SortOrder == sortOrder)
        {
            return;
        }

        SortOrder = sortOrder;
        UpdatedAt = DateTimeOffset.UtcNow;
    }

    private void Apply(string name, string slug, string? description, Guid? imageId, bool isVisible)
    {
        if (string.IsNullOrWhiteSpace(name) || name.Length > MaxNameLength)
        {
            throw new DomainException("SERVICE_GROUP_NAME_INVALID", $"Tên nhóm bắt buộc, tối đa {MaxNameLength} ký tự.");
        }

        if (!CatalogSlug.IsWellFormed(slug, MaxSlugLength))
        {
            throw new DomainException("SERVICE_GROUP_SLUG_INVALID", $"Slug nhóm phải khớp ^[a-z0-9]+(-[a-z0-9]+)*$, tối đa {MaxSlugLength} ký tự.");
        }

        if (description is { Length: > MaxDescriptionLength })
        {
            throw new DomainException("SERVICE_GROUP_DESCRIPTION_TOO_LONG", $"Mô tả nhóm tối đa {MaxDescriptionLength} ký tự.");
        }

        Name = name;
        Slug = slug;
        Description = description;
        ImageId = imageId;
        IsVisible = isVisible;
        UpdatedAt = DateTimeOffset.UtcNow;
    }
}
