using System.Text.RegularExpressions;

namespace Vsite.Domain.Catalog.Entities;

/// <summary>Khuôn slug của nhóm/dịch vụ — cùng khuôn với <c>Page</c>: <c>^[a-z0-9]+(-[a-z0-9]+)*$</c>.</summary>
internal static partial class CatalogSlug
{
    [GeneratedRegex(@"\A[a-z0-9]+(-[a-z0-9]+)*\z")]
    private static partial Regex Pattern();

    public static bool IsWellFormed(string? slug, int maxLength) =>
        slug is { Length: > 0 } && slug.Length <= maxLength && Pattern().IsMatch(slug);
}
