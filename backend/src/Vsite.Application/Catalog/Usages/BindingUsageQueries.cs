using MediatR;
using Microsoft.EntityFrameworkCore;
using Vsite.Application.Common.Interfaces;
using Vsite.Application.Website.Interfaces;
using Vsite.Domain.Abstractions;
using Vsite.Domain.Exceptions;

namespace Vsite.Application.Catalog.Usages;

// CATALOG-001 T8 (#120, #121) — cảnh báo trước khi xoá: khối bind đang trỏ tới dịch vụ/nhóm (draft trang còn sống + bản publish current).
// Không chặn xoá. Id phải thuộc shop hiện tại (404 nếu không) — port của Website cũng chỉ quét trang của shop hiện tại (R1).

public sealed record GetServiceUsagesQuery(Guid ServiceId) : IRequest<IReadOnlyList<BindingUsageDto>>;

public sealed class GetServiceUsagesHandler(IAppDbContext db, ITenantContext tenant, IServiceBindingUsageFinder finder)
    : IRequestHandler<GetServiceUsagesQuery, IReadOnlyList<BindingUsageDto>>
{
    public async Task<IReadOnlyList<BindingUsageDto>> Handle(GetServiceUsagesQuery request, CancellationToken cancellationToken)
    {
        var shopId = tenant.RequireShopId();
        if (!await db.Services.AnyAsync(s => s.Id == request.ServiceId && s.ShopId == shopId, cancellationToken))
        {
            throw new NotFoundException("Service", request.ServiceId);
        }

        return await finder.FindByServiceAsync(request.ServiceId, cancellationToken);
    }
}

public sealed record GetServiceGroupUsagesQuery(int GroupId) : IRequest<IReadOnlyList<BindingUsageDto>>;

public sealed class GetServiceGroupUsagesHandler(IAppDbContext db, ITenantContext tenant, IServiceBindingUsageFinder finder)
    : IRequestHandler<GetServiceGroupUsagesQuery, IReadOnlyList<BindingUsageDto>>
{
    public async Task<IReadOnlyList<BindingUsageDto>> Handle(GetServiceGroupUsagesQuery request, CancellationToken cancellationToken)
    {
        var shopId = tenant.RequireShopId();
        if (!await db.ShopServiceGroups.AnyAsync(g => g.Id == request.GroupId && g.ShopId == shopId, cancellationToken))
        {
            throw new NotFoundException("ServiceGroup", request.GroupId);
        }

        return await finder.FindByGroupAsync(request.GroupId, cancellationToken);
    }
}
