namespace Vsite.Application.Catalog.Interfaces;

/// <summary>
/// Cache dữ liệu bind công khai của một shop (#119): Redis key <c>site:services:{shopId:N}</c>, TTL 60 giây. Mọi ghi nhóm/dịch vụ (và
/// xoá mềm trang làm <c>DetailPageId</c> về NULL) gọi <see cref="InvalidateAsync"/> <b>sau khi commit</b> (R4, R13) — xoá trước commit
/// thì một request đọc chen giữa có thể nạp lại bản cũ thêm 60 giây. Lỗi xoá chỉ log; TTL là lưới an toàn.
/// </summary>
public interface IServiceBindingCache
{
    Task InvalidateAsync(Guid shopId, CancellationToken cancellationToken);
}
