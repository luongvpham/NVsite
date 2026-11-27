using Microsoft.EntityFrameworkCore;
using Vsite.Application.Website.Interfaces;
using Vsite.Domain.Abstractions;
using Vsite.Infrastructure.Persistence;

namespace Vsite.Infrastructure.Website;

/// <summary>
/// <see cref="IServiceBindingUsageFinder"/> — tìm NGAY TRONG SQL bằng <c>jsonb_path_exists</c> (plan T8: không nạp mọi draft lên bộ nhớ). Hai
/// nguồn: <c>page_draft.tree</c> của trang chưa xoá mềm, và <c>snapshot.pages[*].tree</c> của bản publish current. Mọi câu lọc
/// <c>shop_id</c> tường minh từ <see cref="ITenantContext"/> (SQL thô không có Global Query Filter, #21.2).
/// <para>Alias cột viết snake_case: <c>SqlQuery</c> của kiểu không map cũng đi qua NamingConventions của <c>AppDbContext</c>. JSONPath dựng từ <c>Guid</c>/<c>int</c> đã kiểu hoá (chỉ hex, gạch, chữ số) rồi truyền làm THAM SỐ <c>jsonpath</c> — không nối
/// chuỗi người dùng vào SQL. <c>serviceId</c> so bằng <c>like_regex … flag "i"</c> vì khuôn uuid của Registry cho phép chữ hoa.</para>
/// </summary>
public sealed class ServiceBindingUsageFinder(AppDbContext db, ITenantContext tenant) : IServiceBindingUsageFinder
{
    public Task<IReadOnlyList<BindingUsageDto>> FindByServiceAsync(Guid serviceId, CancellationToken ct) =>
        FindAsync($"$.** ? (@.serviceId like_regex \"^{serviceId:D}$\" flag \"i\")", ct);

    public Task<IReadOnlyList<BindingUsageDto>> FindByGroupAsync(int groupId, CancellationToken ct) =>
        FindAsync($"$.** ? (@.groupId == {groupId})", ct);

    private async Task<IReadOnlyList<BindingUsageDto>> FindAsync(string jsonPath, CancellationToken ct)
    {
        var shopId = tenant.ShopId ?? throw new InvalidOperationException("Không có tenant để tìm khối bind.");

        var drafts = await db.Database.SqlQuery<Row>($"""
            SELECT p.id AS page_id, p.title AS page_title, p.sort_order AS sort_order
            FROM page_draft d
            JOIN page p ON p.id = d.page_id AND p.shop_id = d.shop_id
            WHERE d.shop_id = {shopId} AND NOT p.is_deleted
              AND jsonb_path_exists(d.tree, CAST({jsonPath} AS jsonpath))
            """).ToListAsync(ct);

        var published = await db.Database.SqlQuery<Row>($"""
            SELECT CAST(pg ->> 'id' AS uuid) AS page_id, pg ->> 'title' AS page_title, 0 AS sort_order
            FROM website w
            JOIN site_publication sp ON sp.id = w.current_publication_id AND sp.shop_id = w.shop_id
            CROSS JOIN LATERAL jsonb_array_elements(sp.snapshot -> 'pages') AS pg
            WHERE w.shop_id = {shopId} AND NOT w.is_deleted
              AND jsonb_path_exists(pg -> 'tree', CAST({jsonPath} AS jsonpath))
            """).ToListAsync(ct);

        return drafts.OrderBy(r => r.SortOrder).ThenBy(r => r.PageTitle, StringComparer.Ordinal)
            .Select(r => new BindingUsageDto(r.PageId, r.PageTitle, BindingUsageWhere.Draft))
            .Concat(published.OrderBy(r => r.PageTitle, StringComparer.Ordinal)
                .Select(r => new BindingUsageDto(r.PageId, r.PageTitle, BindingUsageWhere.Published)))
            .ToList();
    }

    private sealed record Row(Guid PageId, string PageTitle, int SortOrder);
}
