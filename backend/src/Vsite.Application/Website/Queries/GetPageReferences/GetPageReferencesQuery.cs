using MediatR;
using Microsoft.EntityFrameworkCore;
using Vsite.Application.Common.Interfaces;
using Vsite.Application.Website.Dtos;
using Vsite.Application.Website.Interfaces;
using Vsite.Domain.Abstractions;
using Vsite.Domain.Exceptions;

namespace Vsite.Application.Website.Queries.GetPageReferences;

/// <summary>Dữ liệu của module khác đang trỏ tới trang (CATALOG-001 T8) — gom mọi <see cref="IPageReferenceSource"/>.</summary>
public sealed record GetPageReferencesQuery(Guid PageId) : IRequest<PageReferencesDto>;

public sealed class GetPageReferencesHandler(IAppDbContext db, ITenantContext tenant, IEnumerable<IPageReferenceSource> sources)
    : IRequestHandler<GetPageReferencesQuery, PageReferencesDto>
{
    public async Task<PageReferencesDto> Handle(GetPageReferencesQuery request, CancellationToken cancellationToken)
    {
        var shopId = tenant.RequireShopId();
        if (!await db.Pages.AnyAsync(p => p.Id == request.PageId && p.ShopId == shopId, cancellationToken))
        {
            throw new NotFoundException("Page", request.PageId);
        }

        var references = new List<PageReferenceDto>();
        foreach (var source in sources)
        {
            references.AddRange(await source.FindAsync(request.PageId, cancellationToken));
        }

        return new PageReferencesDto(references);
    }
}
