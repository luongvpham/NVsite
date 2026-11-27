using FluentValidation;
using MediatR;
using Microsoft.EntityFrameworkCore;
using Vsite.Application.Catalog.Dtos;
using Vsite.Application.Common.Interfaces;
using Vsite.Application.Media.Interfaces;
using Vsite.Domain.Abstractions;
using Vsite.Domain.Catalog.Entities;
using Vsite.Domain.Exceptions;

namespace Vsite.Application.Catalog.ServiceGroups;

// CATALOG-001 T3 — CRUD nhóm dịch vụ (Owner). ShopId chỉ từ ITenantContext (#21.4); mọi query lọc ShopId tường minh ngoài Global Query
// Filter (#21.3). Mọi ghi lưu qua CatalogCommit ⇒ xoá key bind cache SAU commit (R13).

/// <summary>Danh sách nhóm của shop theo <c>SortOrder</c> (không phân trang — trần 20).</summary>
public sealed record ListServiceGroupsQuery : IRequest<IReadOnlyList<ServiceGroupDto>>;

public sealed class ListServiceGroupsHandler(IAppDbContext db, ITenantContext tenant)
    : IRequestHandler<ListServiceGroupsQuery, IReadOnlyList<ServiceGroupDto>>
{
    public Task<IReadOnlyList<ServiceGroupDto>> Handle(ListServiceGroupsQuery request, CancellationToken cancellationToken) =>
        ServiceGroupReader.ListAsync(db, tenant.RequireShopId(), cancellationToken);
}

/// <summary>Tạo nhóm. <c>Slug</c> null ⇒ tự sinh từ tên. <c>ImageAssetId</c> là bản Library của shop.</summary>
public sealed record CreateServiceGroupCommand(
    string Name,
    string? Slug = null,
    string? Description = null,
    Guid? ImageAssetId = null,
    bool IsVisible = true) : IRequest<ServiceGroupDto>;

public sealed class CreateServiceGroupValidator : AbstractValidator<CreateServiceGroupCommand>
{
    public CreateServiceGroupValidator()
    {
        RuleFor(x => x.Name).NotEmpty().MaximumLength(ShopServiceGroup.MaxNameLength);
        RuleFor(x => x.Slug!).MaximumLength(ShopServiceGroup.MaxSlugLength).Matches(ServiceGroupWriteRules.SlugPattern).When(x => x.Slug is not null);
        RuleFor(x => x.Description).MaximumLength(ShopServiceGroup.MaxDescriptionLength);
    }
}

public sealed class CreateServiceGroupHandler(
    IAppDbContext db, ITenantContext tenant, IBusinessImageDerivatives images, CatalogCommit commit)
    : IRequestHandler<CreateServiceGroupCommand, ServiceGroupDto>
{
    public async Task<ServiceGroupDto> Handle(CreateServiceGroupCommand request, CancellationToken cancellationToken)
    {
        var shopId = tenant.RequireShopId();

        var count = await db.ShopServiceGroups.CountAsync(g => g.ShopId == shopId, cancellationToken);
        if (count >= CatalogLimits.MaxGroupsPerShop)
        {
            throw new CatalogUnprocessableException(
                "SERVICE_GROUP_LIMIT_REACHED", "", $"Mỗi shop có tối đa {CatalogLimits.MaxGroupsPerShop} nhóm dịch vụ.");
        }

        var slug = await ServiceGroupWriteRules.ResolveSlugAsync(db, shopId, request.Slug, request.Name, null, cancellationToken);
        await ServiceGroupWriteRules.EnsureImageAsync(images, request.ImageAssetId, cancellationToken);

        var lastSortOrder = await db.ShopServiceGroups.Where(g => g.ShopId == shopId).MaxAsync(g => (int?)g.SortOrder, cancellationToken);
        var group = ShopServiceGroup.Create(
            shopId, request.Name, slug, request.Description, request.ImageAssetId, (lastSortOrder ?? -1) + 1, request.IsVisible);
        db.ShopServiceGroups.Add(group);

        await commit.SaveAsync(shopId, ServiceGroupWriteRules.MapUnique, cancellationToken);
        return await ServiceGroupReader.ToDtoAsync(db, shopId, group, cancellationToken);
    }
}

/// <summary>Sửa toàn bộ field của nhóm. <c>Slug</c> null ⇒ giữ slug hiện tại.</summary>
public sealed record UpdateServiceGroupCommand(
    int Id,
    string Name,
    string? Slug,
    string? Description,
    Guid? ImageAssetId,
    bool IsVisible) : IRequest<ServiceGroupDto>;

public sealed class UpdateServiceGroupValidator : AbstractValidator<UpdateServiceGroupCommand>
{
    public UpdateServiceGroupValidator()
    {
        RuleFor(x => x.Name).NotEmpty().MaximumLength(ShopServiceGroup.MaxNameLength);
        RuleFor(x => x.Slug!).MaximumLength(ShopServiceGroup.MaxSlugLength).Matches(ServiceGroupWriteRules.SlugPattern).When(x => x.Slug is not null);
        RuleFor(x => x.Description).MaximumLength(ShopServiceGroup.MaxDescriptionLength);
    }
}

public sealed class UpdateServiceGroupHandler(
    IAppDbContext db, ITenantContext tenant, IBusinessImageDerivatives images, CatalogCommit commit)
    : IRequestHandler<UpdateServiceGroupCommand, ServiceGroupDto>
{
    public async Task<ServiceGroupDto> Handle(UpdateServiceGroupCommand request, CancellationToken cancellationToken)
    {
        var shopId = tenant.RequireShopId();
        var group = await db.ShopServiceGroups.FirstOrDefaultAsync(g => g.Id == request.Id && g.ShopId == shopId, cancellationToken)
            ?? throw new NotFoundException("ServiceGroup", request.Id);

        var slug = request.Slug is null || request.Slug == group.Slug
            ? group.Slug
            : await ServiceGroupWriteRules.ResolveSlugAsync(db, shopId, request.Slug, request.Name, group.Id, cancellationToken);
        await ServiceGroupWriteRules.EnsureImageAsync(images, request.ImageAssetId, cancellationToken);

        group.Update(request.Name, slug, request.Description, request.ImageAssetId, request.IsVisible);

        await commit.SaveAsync(shopId, ServiceGroupWriteRules.MapUnique, cancellationToken);
        return await ServiceGroupReader.ToDtoAsync(db, shopId, group, cancellationToken);
    }
}

/// <summary>
/// Xoá CỨNG nhóm (người chốt 2026-11-27). FK <c>service.(group_id, shop_id)</c> là <c>SET NULL (group_id)</c> ⇒ dịch vụ về "không nhóm",
/// không bị xoá. Khối có <c>binding.groupId</c> trỏ nhóm này thành rỗng và ẩn trên site (R12) — cảnh báo trước khi xoá ở <c>…/usages</c> (T8).
/// </summary>
public sealed record DeleteServiceGroupCommand(int Id) : IRequest;

public sealed class DeleteServiceGroupHandler(IAppDbContext db, ITenantContext tenant, CatalogCommit commit)
    : IRequestHandler<DeleteServiceGroupCommand>
{
    public async Task Handle(DeleteServiceGroupCommand request, CancellationToken cancellationToken)
    {
        var shopId = tenant.RequireShopId();
        var group = await db.ShopServiceGroups.FirstOrDefaultAsync(g => g.Id == request.Id && g.ShopId == shopId, cancellationToken)
            ?? throw new NotFoundException("ServiceGroup", request.Id);

        db.ShopServiceGroups.Remove(group);
        await commit.SaveAsync(shopId, null, cancellationToken);
    }
}

/// <summary>Sắp lại nhóm: <c>Ids</c> phải là ĐÚNG tập id nhóm hiện có của shop (không thiếu, không thừa, không trùng).</summary>
public sealed record ReorderServiceGroupsCommand(IReadOnlyList<int> Ids) : IRequest<IReadOnlyList<ServiceGroupDto>>;

public sealed class ReorderServiceGroupsValidator : AbstractValidator<ReorderServiceGroupsCommand>
{
    public ReorderServiceGroupsValidator()
    {
        RuleFor(x => x.Ids).NotNull();
    }
}

public sealed class ReorderServiceGroupsHandler(IAppDbContext db, ITenantContext tenant, CatalogCommit commit)
    : IRequestHandler<ReorderServiceGroupsCommand, IReadOnlyList<ServiceGroupDto>>
{
    public async Task<IReadOnlyList<ServiceGroupDto>> Handle(ReorderServiceGroupsCommand request, CancellationToken cancellationToken)
    {
        var shopId = tenant.RequireShopId();
        var groups = await db.ShopServiceGroups.Where(g => g.ShopId == shopId).ToDictionaryAsync(g => g.Id, cancellationToken);

        if (request.Ids.Count != groups.Count || request.Ids.Distinct().Count() != request.Ids.Count || !request.Ids.All(groups.ContainsKey))
        {
            throw new CatalogUnprocessableException(
                "SERVICE_GROUP_ORDER_INVALID", "/ids", "Danh sách phải gồm đúng mọi nhóm hiện có của shop, mỗi nhóm một lần.");
        }

        for (var i = 0; i < request.Ids.Count; i++)
        {
            groups[request.Ids[i]].SetSortOrder(i);
        }

        await commit.SaveAsync(shopId, null, cancellationToken);
        return await ServiceGroupReader.ListAsync(db, shopId, cancellationToken);
    }
}
