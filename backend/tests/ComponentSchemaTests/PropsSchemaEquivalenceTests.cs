using System.Text.Json;
using System.Text.Json.Nodes;
using Json.Schema;

namespace ComponentSchemaTests;

/// <summary>
/// Quyết định #60 phía .NET: BE không port Zod, chỉ validate bằng JSON Schema sinh cùng nguồn
/// với manifest. Test này chứng minh <c>JsonSchema.Net</c> đọc được
/// <c>packages/builder-components/generated/props-schemas.json</c> và cho verdict đúng —
/// tương đương các case đã test ở phía TS (schema-equivalence.test.ts).
///
/// Yêu cầu: đã chạy `pnpm gen:registry` trước (props-schemas.json là generated, .gitignore).
/// </summary>
public sealed class PropsSchemaEquivalenceTests
{
    private static readonly Lazy<JsonObject> PropsSchemas = new(LoadPropsSchemas);

    [Theory]
    [MemberData(nameof(HeroCases))]
    public void Hero_ValidatesLikeZod(string caseName, string json, bool expectedValid)
    {
        var schema = GetSchema("Hero");
        var element = JsonDocument.Parse(json).RootElement;

        var result = schema.Evaluate(element);

        Assert.True(result.IsValid == expectedValid, $"case '{caseName}': mong đợi {expectedValid}, JsonSchema.Net trả {result.IsValid}");
    }

    public static IEnumerable<object[]> HeroCases()
    {
        yield return new object[] { "empty (mọi prop optional)", "{}", true };
        yield return new object[] { "valid full", """{"title":"x","image":{"imageId":"a"},"align":"center","overlayOpacity":40}""", true };
        yield return new object[] { "overlayOpacity string thay vì number", """{"overlayOpacity":"nhiều"}""", false };
        yield return new object[] { "title vượt maxLength 120", $$"""{"title":"{{new string('x', 121)}}"}""", false };
        yield return new object[] { "align không trong enum", """{"align":"diagonal"}""", false };
        yield return new object[] { "image thiếu imageId (required)", """{"image":{"alt":"x"}}""", false };
        yield return new object[] { "cta.target hợp lệ (external)", """{"cta":{"target":{"kind":"external","url":"https://x.com"}}}""", true };
        yield return new object[] { "cta.target sai kind", """{"cta":{"target":{"kind":"unknown","url":"x"}}}""", false };
    }

    [Theory]
    [MemberData(nameof(GalleryCases))]
    public void Gallery_ValidatesLikeZod(string caseName, string json, bool expectedValid)
    {
        var schema = GetSchema("Gallery");
        var element = JsonDocument.Parse(json).RootElement;

        var result = schema.Evaluate(element);

        Assert.True(result.IsValid == expectedValid, $"case '{caseName}': mong đợi {expectedValid}, JsonSchema.Net trả {result.IsValid}");
    }

    public static IEnumerable<object[]> GalleryCases()
    {
        yield return new object[] { "valid 1 item", """{"items":[{"image":{"imageId":"a"}}]}""", true };
        yield return new object[] { "items rỗng vi phạm minItems:1", """{"items":[]}""", false };
        yield return new object[] { "item thiếu imageId", """{"items":[{"image":{}}]}""", false };
        yield return new object[] { "columns ngoài min/max", """{"columns":10}""", false };
    }

    [Theory]
    [MemberData(nameof(ServiceGridBindingCases))]
    public void ServiceGrid_binding_ValidatesLikeZod(string caseName, string json, bool expectedValid)
    {
        var schema = GetSchema("ServiceGrid");
        var element = JsonDocument.Parse(json).RootElement;

        var result = schema.Evaluate(element);

        Assert.True(result.IsValid == expectedValid, $"case '{caseName}': mong đợi {expectedValid}, JsonSchema.Net trả {result.IsValid}");
    }

    /// <summary>CATALOG-001 R1 — binding phẳng; cùng bộ case với schema-equivalence.test.ts.</summary>
    public static IEnumerable<object[]> ServiceGridBindingCases()
    {
        yield return new object[] { "binding đủ filter", """{"source":{"source":"Service","groupId":2,"sort":"PriceAsc","take":6}}""", true };
        yield return new object[] { "binding groupId null", """{"source":{"source":"ServiceGroup","groupId":null}}""", true };
        yield return new object[] { "binding thiếu source", """{"source":{"take":6}}""", false };
        yield return new object[] { "binding source rỗng {}", """{"source":{}}""", false };
        yield return new object[] { "binding source null", """{"source":{"source":null}}""", false };
        yield return new object[] { "binding source không khai", """{"source":{"source":"Product"}}""", false };
        yield return new object[] { "binding key lạ", """{"source":{"source":"Service","foo":1}}""", false };
        yield return new object[] { "binding dạng cũ filters", """{"source":{"source":"Service","filters":{"take":6}}}""", false };
        yield return new object[] { "binding take 13", """{"source":{"source":"Service","take":13}}""", false };
        yield return new object[] { "binding take 0", """{"source":{"source":"Service","take":0}}""", false };
        yield return new object[] { "binding take thập phân", """{"source":{"source":"Service","take":2.5}}""", false };
        yield return new object[] { "binding sort lạ", """{"source":{"source":"Service","sort":"x"}}""", false };
        yield return new object[] { "binding groupId chuỗi", """{"source":{"source":"Service","groupId":"2"}}""", false };
        yield return new object[] { "binding serviceId ngoài allowFilters", """{"source":{"source":"Service","serviceId":"3f2b8c1e-9a4d-4e6f-8b1a-2c3d4e5f6a7b"}}""", false };
    }

    [Theory]
    [MemberData(nameof(ServiceHighlightBindingCases))]
    public void ServiceHighlight_binding_ValidatesLikeZod(string caseName, string json, bool expectedValid)
    {
        var schema = GetSchema("ServiceHighlight");
        var element = JsonDocument.Parse(json).RootElement;

        var result = schema.Evaluate(element);

        Assert.True(result.IsValid == expectedValid, $"case '{caseName}': mong đợi {expectedValid}, JsonSchema.Net trả {result.IsValid}");
    }

    /// <summary>CATALOG-001 R2 — serviceId là uuid (pattern, không dùng format); cùng bộ case với schema-equivalence.test.ts.</summary>
    public static IEnumerable<object[]> ServiceHighlightBindingCases()
    {
        yield return new object[] { "rỗng", "{}", true };
        yield return new object[] { "serviceId uuid", """{"source":{"source":"Service","serviceId":"3f2b8c1e-9a4d-4e6f-8b1a-2c3d4e5f6a7b"}}""", true };
        yield return new object[] { "serviceId uuid hoa", """{"source":{"source":"Service","serviceId":"3F2B8C1E-9A4D-4E6F-8B1A-2C3D4E5F6A7B"}}""", true };
        yield return new object[] { "thiếu serviceId", """{"source":{"source":"Service"}}""", true };
        yield return new object[] { "serviceId không phải uuid", """{"source":{"source":"Service","serviceId":"abc"}}""", false };
        yield return new object[] { "serviceId uuid kèm rác cuối", """{"source":{"source":"Service","serviceId":"3f2b8c1e-9a4d-4e6f-8b1a-2c3d4e5f6a7bX"}}""", false };
        yield return new object[] { "serviceId số", """{"source":{"source":"Service","serviceId":42}}""", false };
        yield return new object[] { "nguồn ServiceGroup không khai", """{"source":{"source":"ServiceGroup"}}""", false };
        yield return new object[] { "filter take không khai", """{"source":{"source":"Service","take":6}}""", false };
    }

    private static JsonSchema GetSchema(string componentType)
    {
        var schemaNode = PropsSchemas.Value[componentType]
            ?? throw new InvalidOperationException($"Không tìm thấy schema cho '{componentType}' trong props-schemas.json");
        return JsonSchema.FromText(schemaNode.ToJsonString());
    }

    private static JsonObject LoadPropsSchemas()
    {
        var repoRoot = FindRepoRoot();
        var path = Path.Combine(repoRoot, "packages", "builder-components", "generated", "props-schemas.json");

        if (!File.Exists(path))
        {
            throw new FileNotFoundException(
                $"Không tìm thấy '{path}'. Chạy `pnpm gen:registry` trong packages/builder-components trước khi chạy test này.",
                path);
        }

        var json = File.ReadAllText(path);
        return JsonNode.Parse(json)?.AsObject()
            ?? throw new InvalidOperationException("props-schemas.json rỗng hoặc không parse được.");
    }

    private static string FindRepoRoot()
    {
        var dir = new DirectoryInfo(AppContext.BaseDirectory);
        while (dir is not null && !File.Exists(Path.Combine(dir.FullName, "pnpm-workspace.yaml")))
        {
            dir = dir.Parent;
        }

        return dir?.FullName ?? throw new InvalidOperationException("Không tìm thấy repo root (pnpm-workspace.yaml).");
    }
}
