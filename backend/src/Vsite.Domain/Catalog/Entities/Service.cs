using Vsite.Domain.Catalog.Enums;
using Vsite.Domain.Common;
using Vsite.Domain.Exceptions;

namespace Vsite.Domain.Catalog.Entities;

/// <summary>
/// Dịch vụ trên WEBSITE RIÊNG của shop (CATALOG-001, Bước 9). <b>Không</b> phải <c>Listing</c> (#38, không auto-map) và không có
/// <c>Review</c> (#65). Xoá là xoá mềm (#121) — slug dùng lại được sau khi xoá.
///
/// Ba tham chiếu là FK ghép cùng shop (#92), cả ba <c>ON DELETE SET NULL (cột)</c>: <see cref="GroupId"/> → nhóm,
/// <see cref="DetailPageId"/> → <c>page</c> (chỉ trang <c>Composable</c> chưa xoá — kiểm ở Application), <see cref="ImageId"/> →
/// <c>media_asset</c> (bản Library).
/// </summary>
public sealed class Service : TenantAuditableEntity
{
    public const int MaxNameLength = 200;
    public const int MaxSlugLength = 220;
    public const int MaxShortDescriptionLength = 500;

    /// <summary>Trần độ dài HTML mô tả <b>sau</b> sanitize (plan §4).</summary>
    public const int MaxDescriptionLength = 5000;

    public const int MaxPriceNoteLength = 200;

    /// <summary>Giá tối đa (VND) — khớp <c>numeric(12,0)</c> của cột.</summary>
    public const decimal MaxPrice = 999_999_999_999m;

    private Service()
    {
        Name = null!;
        Slug = null!;
    }

    private Service(Guid id) : base(id)
    {
        Name = null!;
        Slug = null!;
    }

    /// <summary>Dịch vụ mới ở trạng thái <see cref="ServiceStatus.Draft"/>.</summary>
    public static Service Create(Guid shopId, string name, string slug, int sortOrder, Guid? id = null)
    {
        var service = new Service(id ?? Guid.NewGuid()) { ShopId = shopId, SortOrder = sortOrder, Status = ServiceStatus.Draft };
        service.Rename(name);
        service.ChangeSlug(slug);
        return service;
    }

    public int? GroupId { get; private set; }

    public string Name { get; private set; }

    public string Slug { get; private set; }

    public string? ShortDescription { get; private set; }

    /// <summary>HTML đã sanitize profile <c>basic</c> (Application làm trước khi gọi <see cref="SetDescriptions"/>).</summary>
    public string? Description { get; private set; }

    /// <summary>VND, số nguyên. Giá hoàn toàn tuỳ chọn.</summary>
    public decimal? PriceFrom { get; private set; }

    public decimal? PriceTo { get; private set; }

    public string? PriceNote { get; private set; }

    public int? DurationMinutes { get; private set; }

    public Guid? ImageId { get; private set; }

    public Guid? DetailPageId { get; private set; }

    public ServiceStatus Status { get; private set; }

    public bool IsFeatured { get; private set; }

    public int SortOrder { get; private set; }

    public void Rename(string name)
    {
        if (string.IsNullOrWhiteSpace(name) || name.Length > MaxNameLength)
        {
            throw new DomainException("SERVICE_NAME_INVALID", $"Tên dịch vụ bắt buộc, tối đa {MaxNameLength} ký tự.");
        }

        Name = name;
    }

    public void ChangeSlug(string slug)
    {
        if (!CatalogSlug.IsWellFormed(slug, MaxSlugLength))
        {
            throw new DomainException("SERVICE_SLUG_INVALID", $"Slug dịch vụ phải khớp ^[a-z0-9]+(-[a-z0-9]+)*$, tối đa {MaxSlugLength} ký tự.");
        }

        Slug = slug;
    }

    public void SetDescriptions(string? shortDescription, string? description)
    {
        if (shortDescription is { Length: > MaxShortDescriptionLength })
        {
            throw new DomainException("SERVICE_SHORT_DESCRIPTION_TOO_LONG", $"Mô tả ngắn tối đa {MaxShortDescriptionLength} ký tự.");
        }

        if (description is { Length: > MaxDescriptionLength })
        {
            throw new DomainException("SERVICE_DESCRIPTION_TOO_LONG", $"Mô tả tối đa {MaxDescriptionLength} ký tự sau khi làm sạch.");
        }

        ShortDescription = shortDescription;
        Description = description;
    }

    /// <summary><c>0 ≤ priceFrom ≤ priceTo</c> khi có cả hai; mỗi giá là số nguyên VND, ≤ <see cref="MaxPrice"/>.</summary>
    public void SetPrice(decimal? priceFrom, decimal? priceTo, string? priceNote)
    {
        if (!IsValidPrice(priceFrom) || !IsValidPrice(priceTo))
        {
            throw new DomainException("SERVICE_PRICE_INVALID", $"Giá là số nguyên không âm (VND), tối đa {MaxPrice}.");
        }

        if (priceFrom is { } from && priceTo is { } to && from > to)
        {
            throw new DomainException("SERVICE_PRICE_RANGE_INVALID", "Giá từ không được lớn hơn giá đến.");
        }

        if (priceNote is { Length: > MaxPriceNoteLength })
        {
            throw new DomainException("SERVICE_PRICE_NOTE_TOO_LONG", $"Ghi chú giá tối đa {MaxPriceNoteLength} ký tự.");
        }

        PriceFrom = priceFrom;
        PriceTo = priceTo;
        PriceNote = priceNote;
    }

    public void SetDuration(int? durationMinutes)
    {
        if (durationMinutes is <= 0)
        {
            throw new DomainException("SERVICE_DURATION_INVALID", "Thời lượng (phút) phải lớn hơn 0.");
        }

        DurationMinutes = durationMinutes;
    }

    public void SetGroup(int? groupId) => GroupId = groupId;

    public void SetImage(Guid? imageId) => ImageId = imageId;

    public void SetDetailPage(Guid? pageId) => DetailPageId = pageId;

    public void SetStatus(ServiceStatus status) => Status = status;

    public void SetFeatured(bool isFeatured) => IsFeatured = isFeatured;

    public void SetSortOrder(int sortOrder) => SortOrder = sortOrder;

    private static bool IsValidPrice(decimal? price) =>
        price is null || (price.Value >= 0 && price.Value <= MaxPrice && decimal.Truncate(price.Value) == price.Value);
}
