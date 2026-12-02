using Vsite.Domain.Exceptions;

namespace Vsite.Application.Catalog;

/// <summary>Một lỗi theo field trong <c>params.errors[]</c> — <c>Path</c> là JSON Pointer vào body (vd. <c>/slug</c>), cùng shape các module khác.</summary>
public sealed record CatalogFieldError(string Path, string Code, string Message);

/// <summary>Phần <c>params</c> của 422 Catalog.</summary>
public sealed record CatalogErrorParams(IReadOnlyList<CatalogFieldError> Errors);

/// <summary>
/// 422 Catalog có lỗi theo field (data-needs: "Lỗi 422 theo field — <c>params.errors[]</c> <c>{ path, code, message }</c>"). <c>error_code</c>
/// cấp problem = mã của lỗi đầu tiên; <c>errors</c> (từ điển, #19) điền theo path. Không bao giờ nói id ảnh/nhóm/trang "thuộc shop khác"
/// hay "không tồn tại" — cùng một mã cho mọi trường hợp (R2).
/// </summary>
public sealed class CatalogUnprocessableException : AppException
{
    public CatalogUnprocessableException(string code, string path, string message)
        : this([new CatalogFieldError(path, code, message)])
    {
    }

    public CatalogUnprocessableException(IReadOnlyList<CatalogFieldError> errors)
        : base(
            errors[0].Code,
            errors[0].Message,
            statusCode: 422,
            errors: errors
                .GroupBy(e => e.Path, StringComparer.Ordinal)
                .ToDictionary(g => g.Key, g => g.Select(e => $"{e.Code}: {e.Message}").ToArray()),
            errorParams: new CatalogErrorParams(errors))
    {
        Details = errors;
    }

    public IReadOnlyList<CatalogFieldError> Details { get; }
}
