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

    [Theory]
    [MemberData(nameof(C1BlockCases))]
    public void C1Blocks_ValidateLikeZod(string componentType, string caseName, string json, bool expectedValid)
    {
        var schema = GetSchema(componentType);
        var element = JsonDocument.Parse(json).RootElement;

        var result = schema.Evaluate(element);

        Assert.True(result.IsValid == expectedValid, $"{componentType} case '{caseName}': mong đợi {expectedValid}, JsonSchema.Net trả {result.IsValid}");
    }

    /// <summary>WEBSITE-009 R3 — khối C1 + Hero eyebrow/cta2; icon đóng (#123) qua FeatureGrid. Cùng bộ case với schema-equivalence.test.ts.</summary>
    public static IEnumerable<object[]> C1BlockCases()
    {
        yield return new object[] { "Hero", "eyebrow hợp lệ", """{"eyebrow":"Spa thảo dược"}""", true };
        yield return new object[] { "Hero", "eyebrow vượt maxLength 60", $$"""{"eyebrow":"{{new string('x', 61)}}"}""", false };
        yield return new object[] { "Hero", "cta2 hợp lệ", """{"cta2":{"label":"Xem bảng giá","target":{"kind":"anchor","nodeId":"c_price1"}}}""", true };
        yield return new object[] { "Hero", "cta2.target sai kind", """{"cta2":{"target":{"kind":"productCategory","categoryId":"x"}}}""", false };
        yield return new object[] { "FeatureGrid", "rỗng", "{}", true };
        yield return new object[] { "FeatureGrid", "icon trong bộ", """{"items":[{"title":"Sạch sẽ","icon":"Sparkles"}]}""", true };
        yield return new object[] { "FeatureGrid", "icon lạ (ngoài config/icon-set.json)", """{"items":[{"title":"Sạch sẽ","icon":"NotARealIcon"}]}""", false };
        yield return new object[] { "FeatureGrid", "icon sai hoa thường", """{"items":[{"icon":"sparkles"}]}""", false };
        yield return new object[] { "FeatureGrid", "icon số", """{"items":[{"icon":1}]}""", false };
        yield return new object[] { "FeatureGrid", "columns 3", """{"columns":"3"}""", true };
        yield return new object[] { "FeatureGrid", "columns 5 ngoài enum", """{"columns":"5"}""", false };
        yield return new object[] { "FeatureGrid", "columns số 3 (select là chuỗi)", """{"columns":3}""", false };
        yield return new object[] { "FeatureGrid", "items rỗng", """{"items":[]}""", false };
        yield return new object[] { "FeatureGrid", "items 13 vượt maxItems", "{\"items\":[" + string.Join(",", Enumerable.Repeat("{}", 13)) + "]}", false };
        yield return new object[] { "ImageText", "hợp lệ", """{"body":"<p>x</p>","image":{"imageId":"a"},"imagePosition":"right"}""", true };
        yield return new object[] { "ImageText", "imagePosition lạ", """{"imagePosition":"top"}""", false };
        yield return new object[] { "Steps", "items 9 vượt maxItems", "{\"items\":[" + string.Join(",", Enumerable.Repeat("{}", 9)) + "]}", false };
        yield return new object[] { "CtaBand", "hợp lệ", """{"heading":"Đặt lịch","cta":{"label":"Gọi ngay"},"cta2":{"label":"Nhắn tin"},"image":{"imageId":"a"}}""", true };
        yield return new object[] { "CtaBand", "image thiếu imageId", """{"image":{}}""", false };
        yield return new object[] { "Testimonials", "quote vượt 500", $$"""{"items":[{"quote":"{{new string('x', 501)}}"}]}""", false };
        yield return new object[] { "Testimonials", "hợp lệ", """{"items":[{"quote":"Rất hài lòng","name":"Lan","avatar":{"imageId":"a"}}]}""", true };
        yield return new object[] { "Stats", "value số", """{"items":[{"value":98}]}""", false };
        yield return new object[] { "Stats", "items 7 vượt maxItems", "{\"items\":[" + string.Join(",", Enumerable.Repeat("{}", 7)) + "]}", false };
        yield return new object[] { "Faq", "hợp lệ", """{"items":[{"question":"Có cần đặt trước?","answer":"<p>Nên</p>"}]}""", true };
        yield return new object[] { "Faq", "items 31 vượt maxItems", "{\"items\":[" + string.Join(",", Enumerable.Repeat("{}", 31)) + "]}", false };
    }

    [Theory]
    [MemberData(nameof(ShellPropCases))]
    public void ShellProps_ValidateLikeZod(string componentType, string caseName, string json, bool expectedValid)
    {
        var schema = GetSchema(componentType);
        var element = JsonDocument.Parse(json).RootElement;

        var result = schema.Evaluate(element);

        Assert.True(result.IsValid == expectedValid, $"{componentType} case '{caseName}': mong đợi {expectedValid}, JsonSchema.Net trả {result.IsValid}");
    }

    /// <summary>
    /// WEBSITE-010 T3 (#124) — 3 prop khung background/paddingY/maxWidth ở MỌI type, cùng bộ case với
    /// schema-equivalence.test.ts. Giá trị mới (paddingY none/md, maxWidth md/full) hợp lệ; giá trị lạ bị từ chối.
    /// </summary>
    public static IEnumerable<object[]> ShellPropCases()
    {
        string[] types =
        [
            "Hero", "Section", "RichText", "Gallery", "ServiceGrid", "ServiceHighlight", "FeatureGrid",
            "ImageText", "Steps", "CtaBand", "Testimonials", "Stats", "Faq", "LogoStrip",
        ];
        (string Name, string Json, bool Valid)[] cases =
        [
            ("paddingY none", """{"paddingY":"none"}""", true),
            ("paddingY md", """{"paddingY":"md"}""", true),
            ("maxWidth md", """{"maxWidth":"md"}""", true),
            ("maxWidth full", """{"maxWidth":"full"}""", true),
            ("đủ 3 prop", """{"background":"surface","paddingY":"lg","maxWidth":"xl"}""", true),
            ("paddingY huge", """{"paddingY":"huge"}""", false),
            ("maxWidth xxl", """{"maxWidth":"xxl"}""", false),
            ("paddingY số", """{"paddingY":1}""", false),
            ("background số", """{"background":7}""", false),
        ];
        foreach (var type in types)
        {
            foreach (var (name, json, valid) in cases)
            {
                yield return new object[] { type, name, json, valid };
            }
        }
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
