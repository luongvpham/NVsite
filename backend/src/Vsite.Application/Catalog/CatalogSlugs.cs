using System.Text;

namespace Vsite.Application.Catalog;

/// <summary>
/// Slug tự sinh từ tên (data-needs câu #7): bỏ dấu tiếng Việt, chữ thường, ký tự khác <c>[a-z0-9]</c> thành <c>-</c>, gộp/cắt gạch.
/// Viết riêng trong Catalog vì <c>SlugRules</c> của Website là luật route trang (locale, trang hệ thống, reserved) chứ không có hàm
/// sinh slug. Bảng dấu viết tay thay vì <c>string.Normalize(FormD)</c>: API chạy <c>InvariantGlobalization=true</c>.
/// </summary>
public static class CatalogSlugs
{
    private const string Accented =
        "àáảãạăằắẳẵặâầấẩẫậèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵđ";

    private const string Plain =
        "aaaaaaaaaaaaaaaaaeeeeeeeeeeeiiiiiooooooooooooooooouuuuuuuuuuuyyyyyd";

    /// <summary>Slug từ <paramref name="name"/>, dài tối đa <paramref name="maxLength"/>. Không còn ký tự nào ⇒ <paramref name="fallback"/>.</summary>
    public static string FromName(string name, int maxLength, string fallback)
    {
        var builder = new StringBuilder(name.Length);
        var pendingDash = false;
        foreach (var raw in name)
        {
            var c = char.ToLowerInvariant(raw);
            var index = Accented.IndexOf(c);
            if (index >= 0)
            {
                c = Plain[index];
            }

            if (c is (>= 'a' and <= 'z') or (>= '0' and <= '9'))
            {
                if (pendingDash && builder.Length > 0)
                {
                    builder.Append('-');
                }

                builder.Append(c);
                pendingDash = false;
            }
            else
            {
                pendingDash = true;
            }
        }

        var slug = builder.ToString();
        if (slug.Length > maxLength)
        {
            slug = slug[..maxLength].TrimEnd('-');
        }

        return slug.Length == 0 ? fallback : slug;
    }

    /// <summary>
    /// Slug tự sinh còn trống trong shop: <paramref name="baseSlug"/>, rồi <c>-2</c>, <c>-3</c>… (cắt gốc để vừa <paramref name="maxLength"/>).
    /// <paramref name="taken"/> = mọi slug đang dùng có cùng gốc. Slug người nhập tay KHÔNG đi qua đây — trùng thì 422.
    /// </summary>
    public static string FirstFree(string baseSlug, IReadOnlyCollection<string> taken, int maxLength)
    {
        if (!taken.Contains(baseSlug))
        {
            return baseSlug;
        }

        for (var n = 2; ; n++)
        {
            var suffix = $"-{n}";
            var head = baseSlug.Length + suffix.Length > maxLength
                ? baseSlug[..(maxLength - suffix.Length)].TrimEnd('-')
                : baseSlug;
            var candidate = head + suffix;
            if (!taken.Contains(candidate))
            {
                return candidate;
            }
        }
    }
}
