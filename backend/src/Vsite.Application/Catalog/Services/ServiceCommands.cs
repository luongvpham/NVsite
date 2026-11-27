using FluentValidation;
using MediatR;
using Microsoft.EntityFrameworkCore;
using Vsite.Application.Catalog.Dtos;
using Vsite.Application.Common.Interfaces;
using Vsite.Application.Common.Persistence;
using Vsite.Application.Media.Dtos;
using Vsite.Application.Media.Interfaces;
using Vsite.Application.Website.Interfaces;
using Vsite.Domain.Abstractions;
using Vsite.Domain.Catalog.Entities;
using Vsite.Domain.Catalog.Enums;
using Vsite.Domain.Exceptions;
using Vsite.Domain.Website.Enums;

namespace Vsite.Application.Catalog.Services;

// CATALOG-001 T4 — CRUD dịch vụ (Owner). ShopId chỉ từ ITenantContext (#21.4); mọi tham chiếu (nhóm, trang, ảnh) kiểm cùng shop TRONG câu
// query (#21.3) và lỗi trả cùng một mã cho "không tồn tại" lẫn "của shop khác" (R2). FK ghép ở DB là lớp chặn thứ hai (#92).

/// <summary>Mọi dịch vụ chưa xoá của shop, theo <c>SortOrder</c> rồi <c>CreatedAt</c> (không phân trang — trần 100).</summary>
public sealed record ListServicesQuery : IRequest<IReadOnlyList<ServiceDto>>;

public sealed class ListServicesHandler(IAppDbContext db, ITenantContext tenant)
    : IRequestHandler<ListServicesQuery, IReadOnlyList<ServiceDto>>
{
    public Task<IReadOnlyList<ServiceDto>> Handle(ListServicesQuery request, CancellationToken cancellationToken) =>
        ServiceReader.ListAsync(db, tenant.RequireShopId(), cancellationToken);
}

/// <summary>Các field ghi được của một dịch vụ — dùng chung cho tạo (POST) và sửa toàn bộ (PUT). <c>Slug</c> null: tạo ⇒ tự sinh, sửa ⇒ giữ.</summary>
public interface IServiceFields
{
    string Name { get; }
    string? Slug { get; }
    int? GroupId { get; }
    string? ShortDescription { get; }
    string? Description { get; }
    decimal? PriceFrom { get; }
    decimal? PriceTo { get; }
    string? PriceNote { get; }
    int? DurationMinutes { get; }
    Guid? ImageAssetId { get; }
    Guid? DetailPageId { get; }
    ServiceStatus Status { get; }
    bool IsFeatured { get; }
}

public sealed record CreateServiceCommand(
    string Name,
    string? Slug = null,
    int? GroupId = null,
    string? ShortDescription = null,
    string? Description = null,
    decimal? PriceFrom = null,
    decimal? PriceTo = null,
    string? PriceNote = null,
    int? DurationMinutes = null,
    Guid? ImageAssetId = null,
    Guid? DetailPageId = null,
    ServiceStatus Status = ServiceStatus.Draft,
    bool IsFeatured = false) : IRequest<ServiceDto>, IServiceFields;

public sealed record UpdateServiceCommand(
    Guid Id,
    string Name,
    string? Slug = null,
    int? GroupId = null,
    string? ShortDescription = null,
    string? Description = null,
    decimal? PriceFrom = null,
    decimal? PriceTo = null,
    string? PriceNote = null,
    int? DurationMinutes = null,
    Guid? ImageAssetId = null,
    Guid? DetailPageId = null,
    ServiceStatus Status = ServiceStatus.Draft,
    bool IsFeatured = false) : IRequest<ServiceDto>, IServiceFields;

/// <summary>Kiểm hình thức (422 <c>VALIDATION_ERROR</c>). Luật cần DB/sanitize nằm ở <see cref="ServiceWriter"/> (422 theo field).</summary>
internal static class ServiceFieldRules
{
    /// <summary>Trần HTML THÔ trước sanitize — chặn payload khổng lồ trước khi chạy sanitizer; trần thật (5 000 sau sanitize) ở handler.</summary>
    public const int MaxRawDescriptionLength = 50_000;

    public static void Apply<T>(AbstractValidator<T> v)
        where T : IServiceFields
    {
        v.RuleFor(x => x.Name).NotEmpty().MaximumLength(Service.MaxNameLength);
        v.RuleFor(x => x.Slug!).MaximumLength(Service.MaxSlugLength).Matches("^[a-z0-9]+(-[a-z0-9]+)*$").When(x => x.Slug is not null);
        v.RuleFor(x => x.ShortDescription).MaximumLength(Service.MaxShortDescriptionLength);
        v.RuleFor(x => x.Description).MaximumLength(MaxRawDescriptionLength);
        v.RuleFor(x => x.PriceFrom).Must(BeWholeVnd).WithMessage($"Giá là số nguyên không âm (VND), tối đa {Service.MaxPrice}.");
        v.RuleFor(x => x.PriceTo).Must(BeWholeVnd).WithMessage($"Giá là số nguyên không âm (VND), tối đa {Service.MaxPrice}.");
        v.RuleFor(x => x.PriceNote).MaximumLength(Service.MaxPriceNoteLength);
        v.RuleFor(x => x.DurationMinutes).GreaterThan(0).LessThanOrEqualTo(24 * 60).When(x => x.DurationMinutes is not null);
        v.RuleFor(x => x.Status).IsInEnum();
    }

    private static bool BeWholeVnd(decimal? price) =>
        price is null || (price.Value >= 0 && price.Value <= Service.MaxPrice && decimal.Truncate(price.Value) == price.Value);
}

public sealed class CreateServiceValidator : AbstractValidator<CreateServiceCommand>
{
    public CreateServiceValidator() => ServiceFieldRules.Apply(this);
}

public sealed class UpdateServiceValidator : AbstractValidator<UpdateServiceCommand>
{
    public UpdateServiceValidator() => ServiceFieldRules.Apply(this);
}

public sealed class CreateServiceHandler(
    IAppDbContext db, ITenantContext tenant, IBusinessImageDerivatives images, IRichTextSanitizer sanitizer, CatalogCommit commit)
    : IRequestHandler<CreateServiceCommand, ServiceDto>
{
    public async Task<ServiceDto> Handle(CreateServiceCommand request, CancellationToken cancellationToken)
    {
        var shopId = tenant.RequireShopId();

        var count = await db.Services.CountAsync(s => s.ShopId == shopId, cancellationToken); // filter: chưa xoá mềm
        if (count >= CatalogLimits.MaxServicesPerShop)
        {
            throw new CatalogUnprocessableException(
                "SERVICE_LIMIT_REACHED", "", $"Mỗi shop có tối đa {CatalogLimits.MaxServicesPerShop} dịch vụ.");
        }

        var writer = new ServiceWriter(db, images, sanitizer, shopId);
        var prepared = await writer.PrepareAsync(request, existing: null, cancellationToken);

        var lastSortOrder = await db.Services.Where(s => s.ShopId == shopId).MaxAsync(s => (int?)s.SortOrder, cancellationToken);
        var service = Service.Create(shopId, request.Name, prepared.Slug, (lastSortOrder ?? -1) + 1);
        ServiceWriter.Apply(service, request, prepared);
        db.Services.Add(service);

        await commit.SaveAsync(shopId, ServiceWriter.MapUnique, cancellationToken);
        return ServiceReader.ToDto(service, prepared.Image);
    }
}

public sealed class UpdateServiceHandler(
    IAppDbContext db, ITenantContext tenant, IBusinessImageDerivatives images, IRichTextSanitizer sanitizer, CatalogCommit commit)
    : IRequestHandler<UpdateServiceCommand, ServiceDto>
{
    public async Task<ServiceDto> Handle(UpdateServiceCommand request, CancellationToken cancellationToken)
    {
        var shopId = tenant.RequireShopId();
        var service = await db.Services.FirstOrDefaultAsync(s => s.Id == request.Id && s.ShopId == shopId, cancellationToken)
            ?? throw new NotFoundException("Service", request.Id);

        var writer = new ServiceWriter(db, images, sanitizer, shopId);
        var prepared = await writer.PrepareAsync(request, existing: service, cancellationToken);

        service.Rename(request.Name);
        service.ChangeSlug(prepared.Slug);
        ServiceWriter.Apply(service, request, prepared);

        await commit.SaveAsync(shopId, ServiceWriter.MapUnique, cancellationToken);
        return ServiceReader.ToDto(service, prepared.Image);
    }
}

/// <summary>
/// Xoá MỀM (#121): dịch vụ biến khỏi site công khai và danh sách; slug dùng lại được; ảnh của nó không còn tính "đang dùng" cho job #117.
/// Khối <c>ServiceHighlight</c> trỏ dịch vụ này thành rỗng và ẩn trên site — cảnh báo trước khi xoá ở <c>…/usages</c> (T8).
/// </summary>
public sealed record DeleteServiceCommand(Guid Id) : IRequest;

public sealed class DeleteServiceHandler(IAppDbContext db, ITenantContext tenant, CatalogCommit commit) : IRequestHandler<DeleteServiceCommand>
{
    public async Task Handle(DeleteServiceCommand request, CancellationToken cancellationToken)
    {
        var shopId = tenant.RequireShopId();
        var service = await db.Services.FirstOrDefaultAsync(s => s.Id == request.Id && s.ShopId == shopId, cancellationToken)
            ?? throw new NotFoundException("Service", request.Id);

        db.Services.Remove(service); // AppDbContext đổi thành xoá mềm
        await commit.SaveAsync(shopId, null, cancellationToken);
    }
}

/// <summary>Sắp lại dịch vụ: <c>Ids</c> phải là ĐÚNG tập dịch vụ chưa xoá của shop.</summary>
public sealed record ReorderServicesCommand(IReadOnlyList<Guid> Ids) : IRequest<IReadOnlyList<ServiceDto>>;

public sealed class ReorderServicesValidator : AbstractValidator<ReorderServicesCommand>
{
    public ReorderServicesValidator()
    {
        RuleFor(x => x.Ids).NotNull();
    }
}

public sealed class ReorderServicesHandler(IAppDbContext db, ITenantContext tenant, CatalogCommit commit)
    : IRequestHandler<ReorderServicesCommand, IReadOnlyList<ServiceDto>>
{
    public async Task<IReadOnlyList<ServiceDto>> Handle(ReorderServicesCommand request, CancellationToken cancellationToken)
    {
        var shopId = tenant.RequireShopId();
        var services = await db.Services.Where(s => s.ShopId == shopId).ToDictionaryAsync(s => s.Id, cancellationToken);

        if (request.Ids.Count != services.Count || request.Ids.Distinct().Count() != request.Ids.Count || !request.Ids.All(services.ContainsKey))
        {
            throw new CatalogUnprocessableException(
                "SERVICE_ORDER_INVALID", "/ids", "Danh sách phải gồm đúng mọi dịch vụ hiện có của shop, mỗi dịch vụ một lần.");
        }

        for (var i = 0; i < request.Ids.Count; i++)
        {
            services[request.Ids[i]].SetSortOrder(i);
        }

        await commit.SaveAsync(shopId, null, cancellationToken);
        return await ServiceReader.ListAsync(db, shopId, cancellationToken);
    }
}

/// <summary>Kết quả kiểm + chuẩn hoá trước khi ghi: slug cuối, mô tả đã sanitize, bản Library của ảnh (đã bảo đảm phái sinh).</summary>
internal sealed record PreparedService(string Slug, string? Description, Domain.Media.Entities.MediaAsset? Image);

/// <summary>
/// Luật ghi cần DB/sanitize. Gom MỌI lỗi theo field rồi ném một lần (422 <c>params.errors[]</c>). Ảnh kiểm SAU CÙNG và chỉ khi các field
/// khác đã hợp lệ — bảo đảm phái sinh có thể phải render file, không làm việc đó cho request sẽ bị từ chối.
/// </summary>
internal sealed class ServiceWriter(IAppDbContext db, IBusinessImageDerivatives images, IRichTextSanitizer sanitizer, Guid shopId)
{
    public static AppException? MapUnique(DbUpdateException ex) =>
        UniqueViolation.IsUniqueViolation(ex) ? SlugTaken() : null;

    private static CatalogUnprocessableException SlugTaken() =>
        new("SERVICE_SLUG_TAKEN", "/slug", "Slug này đã được dùng bởi một dịch vụ khác của shop.");

    public async Task<PreparedService> PrepareAsync(IServiceFields fields, Service? existing, CancellationToken ct)
    {
        var errors = new List<CatalogFieldError>();

        var slug = await ResolveSlugAsync(fields, existing, errors, ct);

        if (fields.PriceFrom is { } from && fields.PriceTo is { } to && from > to)
        {
            errors.Add(new("/priceTo", "SERVICE_PRICE_RANGE_INVALID", "Giá đến phải lớn hơn hoặc bằng giá từ."));
        }

        string? description = null;
        if (!string.IsNullOrWhiteSpace(fields.Description))
        {
            description = sanitizer.Sanitize(fields.Description, "basic").Clean;
            if (description.Length > Service.MaxDescriptionLength)
            {
                errors.Add(new("/description", "SERVICE_DESCRIPTION_TOO_LONG",
                    $"Mô tả tối đa {Service.MaxDescriptionLength} ký tự sau khi làm sạch."));
            }
            else if (description.Length == 0)
            {
                description = null;
            }
        }

        if (fields.GroupId is { } groupId && !await db.ShopServiceGroups.AnyAsync(g => g.Id == groupId && g.ShopId == shopId, ct))
        {
            errors.Add(new("/groupId", "SERVICE_GROUP_INVALID", "Nhóm không thuộc shop."));
        }

        // R3: chỉ trang Composable, chưa xoá mềm (Global Query Filter), cùng shop.
        if (fields.DetailPageId is { } pageId
            && !await db.Pages.AnyAsync(p => p.Id == pageId && p.ShopId == shopId && p.Kind == PageKind.Composable, ct))
        {
            errors.Add(new("/detailPageId", "SERVICE_DETAIL_PAGE_INVALID", "Trang chi tiết phải là một trang do shop dựng, chưa bị xoá."));
        }

        if (errors.Count > 0)
        {
            throw new CatalogUnprocessableException(errors);
        }

        Domain.Media.Entities.MediaAsset? image = null;
        if (fields.ImageAssetId is { } imageId)
        {
            image = await images.EnsureAsync(imageId, CatalogLimits.ServiceImageSource, ct)
                ?? throw new CatalogUnprocessableException("SERVICE_IMAGE_INVALID", "/imageAssetId", "Ảnh phải là ảnh trong thư viện của shop.");
        }

        return new PreparedService(slug, description, image);
    }

    public static void Apply(Service service, IServiceFields fields, PreparedService prepared)
    {
        service.SetGroup(fields.GroupId);
        service.SetDescriptions(fields.ShortDescription, prepared.Description);
        service.SetPrice(fields.PriceFrom, fields.PriceTo, fields.PriceNote);
        service.SetDuration(fields.DurationMinutes);
        service.SetImage(fields.ImageAssetId);
        service.SetDetailPage(fields.DetailPageId);
        service.SetStatus(fields.Status);
        service.SetFeatured(fields.IsFeatured);
    }

    private async Task<string> ResolveSlugAsync(IServiceFields fields, Service? existing, List<CatalogFieldError> errors, CancellationToken ct)
    {
        var exceptId = existing?.Id;
        if (fields.Slug is null && existing is not null)
        {
            return existing.Slug;
        }

        if (fields.Slug is not null)
        {
            if (fields.Slug != existing?.Slug
                && await db.Services.AnyAsync(s => s.ShopId == shopId && s.Slug == fields.Slug && s.Id != exceptId, ct))
            {
                errors.Add(SlugTaken().Details[0]);
            }

            return fields.Slug;
        }

        var baseSlug = CatalogSlugs.FromName(fields.Name, Service.MaxSlugLength, "dich-vu");
        var taken = await db.Services
            .Where(s => s.ShopId == shopId && s.Slug.StartsWith(baseSlug))
            .Select(s => s.Slug)
            .ToListAsync(ct);
        return CatalogSlugs.FirstFree(baseSlug, taken, Service.MaxSlugLength);
    }
}

/// <summary>Đọc dịch vụ thành DTO (một query ảnh cho cả danh sách).</summary>
internal static class ServiceReader
{
    public static async Task<IReadOnlyList<ServiceDto>> ListAsync(IAppDbContext db, Guid shopId, CancellationToken ct)
    {
        var services = await db.Services
            .Where(s => s.ShopId == shopId)
            .OrderBy(s => s.SortOrder).ThenBy(s => s.CreatedAt).ThenBy(s => s.Id)
            .ToListAsync(ct);
        var imageIds = services.Where(s => s.ImageId != null).Select(s => s.ImageId!.Value).Distinct().ToList();
        var images = imageIds.Count == 0
            ? []
            : await db.MediaAssets.Where(a => a.ShopId == shopId && imageIds.Contains(a.Id)).ToDictionaryAsync(a => a.Id, ct);
        return services
            .Select(s => ToDto(s, s.ImageId is { } id && images.TryGetValue(id, out var image) ? image : null))
            .ToList();
    }

    public static ServiceDto ToDto(Service s, Domain.Media.Entities.MediaAsset? image) => new(
        s.Id,
        s.GroupId,
        s.Name,
        s.Slug,
        s.ShortDescription,
        s.Description,
        s.PriceFrom,
        s.PriceTo,
        s.PriceNote,
        s.DurationMinutes,
        image is null ? null : MediaAssetDto.FromEntity(image),
        s.DetailPageId,
        s.Status,
        s.IsFeatured,
        s.SortOrder,
        s.CreatedAt,
        s.UpdatedAt);
}
