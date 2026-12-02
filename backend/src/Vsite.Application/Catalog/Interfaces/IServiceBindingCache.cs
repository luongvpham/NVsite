using Vsite.Application.Catalog.Dtos;

namespace Vsite.Application.Catalog.Interfaces;

/// <summary>Giá trị cache: payload + ETag tính từ payload. KHÔNG chứa trạng thái shop (đọc sống mỗi request, R9).</summary>
public sealed record CachedServiceBindingData(string ETag, ServiceBindingDataDto Payload);

/// <summary>
/// Cache dữ liệu bind công khai của một shop (#119): Redis key <c>site:services:{shopId:N}</c>, TTL 60 giây. Mọi ghi nhóm/dịch vụ (và
/// xoá mềm trang làm <c>DetailPageId</c> về NULL) gọi <see cref="InvalidateAsync"/> <b>sau khi commit</b> (R4, R13) — xoá trước commit
/// thì một request đọc chen giữa có thể nạp lại bản cũ thêm 60 giây. Lỗi xoá chỉ log; TTL là lưới an toàn.
/// </summary>
public interface IServiceBindingCache
{
    /// <summary>Null khi hụt hoặc giá trị hỏng.</summary>
    Task<CachedServiceBindingData?> GetAsync(Guid shopId, CancellationToken cancellationToken);

    Task SetAsync(Guid shopId, CachedServiceBindingData data, CancellationToken cancellationToken);

    Task InvalidateAsync(Guid shopId, CancellationToken cancellationToken);
}
