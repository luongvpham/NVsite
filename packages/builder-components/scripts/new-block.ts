/**
 * `pnpm new:block <Type>` (WEBSITE-010 T8, invariant 14): dựng khung một khối mới đúng luật khung (#124) —
 *
 *   registry/<kebab>.manifest.ts            stub có `...shellProps({ maxWidthDefault: 'xl' })`, mô tả giữ chỗ để người sửa
 *   src/<kebab>/<Type>01.tsx                gốc `BlockShell` + `BlockHeader`, rỗng ⇒ `EmptyBlockHint` (chỉ editor)
 *   src/<kebab>/<kebab>.fixtures.ts         ca `default` + `empty` (test + apps/lab cùng đọc)
 *   src/<kebab>/<kebab>.test.tsx            R1, gốc BlockShell, tiêu đề
 *
 * KHÔNG chạy `gen:registry`/`registry:lock` và KHÔNG sửa file có sẵn (kể cả `src/fixtures.ts`): thêm type vào Registry là
 * thay đổi contract, người duyệt (Gate 1). Script in các bước tiếp theo.
 * Tên sai hoặc type đã có ⇒ thoát mã 1, không ghi file nào. Đường dẫn qua `scripts/lib/paths.ts` (test chạy trên bản sao).
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { REGISTRY_DIR, SRC_DIR } from './lib/paths';

/** Chỉ chữ cái: variant key là `<Type>01` và phải khớp `/^[A-Z][a-zA-Z]*\d+$/` (manifest-schema). */
const PASCAL_CASE = /^[A-Z][a-zA-Z]*$/;
/** Type gốc của cây (không có manifest) — không được trùng. */
const RESERVED_TYPES = new Set(['Page']);

/** Cùng quy tắc với `toKebabCase` của `gen-registry.ts` (thư mục component `src/<kebab>/`). */
export const toKebabCase = (pascal: string) => pascal.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
const toCamelCase = (pascal: string) => pascal.charAt(0).toLowerCase() + pascal.slice(1);

/** Lỗi đầu tiên của tên, hoặc `null` nếu dùng được. */
export function validateTypeName(type: string, registryDir: string, srcDir: string): string | null {
  if (!PASCAL_CASE.test(type)) return `"${type}" không phải PascalCase chỉ gồm chữ cái (vd. PriceTable)`;
  if (RESERVED_TYPES.has(type)) return `"${type}" là type dành riêng của cây`;
  const kebab = toKebabCase(type);
  if (existsSync(path.join(registryDir, `${kebab}.manifest.ts`)))
    return `registry/${kebab}.manifest.ts đã tồn tại`;
  if (existsSync(path.join(srcDir, kebab))) return `src/${kebab}/ đã tồn tại`;
  const declared = readdirSync(registryDir)
    .filter((f) => f.endsWith('.manifest.ts'))
    .find((f) => readFileSync(path.join(registryDir, f), 'utf8').includes(`type: '${type}'`));
  if (declared) return `type '${type}' đã tồn tại ở registry/${declared}`;
  return null;
}

/** Nội dung 4 file, khoá theo đường dẫn tương đối với gốc package. */
export function blockFiles(type: string): Record<string, string> {
  const kebab = toKebabCase(type);
  const camel = toCamelCase(type);
  const variant = `${type}01`;
  return {
    [`registry/${kebab}.manifest.ts`]: `import type { ComponentManifest } from '../meta/manifest-schema';
import { shellProps } from '../meta/shell-props';

// Sinh bởi \`pnpm new:block ${type}\` — sửa label/description/category/icon (chỗ "…") trước khi gen:registry.
// Thêm type vào Registry là đổi contract: \`pnpm gen:registry\` + \`pnpm registry:lock\`, người duyệt (Gate 1).
export default {
  type: '${type}',
  category: 'Content',
  label: '${type}',
  description: 'Dùng khi … (tình huống shop nên chọn khối này). Không dùng khi … (khi nào chọn khối khác, nêu tên khối đó).',
  icon: 'Square',
  acceptsChildren: false,
  allowedChildTypes: null,
  allowedInPageKinds: ['Composable'],
  maxPerPage: null,
  aiSummary: '${type}: "{{heading}}"',
  since: '1.0.0',

  variants: [
    {
      key: '${variant}',
      label: 'Mặc định',
      description: 'Dùng khi … (bố cục này hợp với nội dung nào). Không dùng khi … (chọn variant/khối nào thay).',
      preview: '${kebab}/${variant.toLowerCase()}.webp',
      usesProps: ['heading', 'intro', 'background', 'paddingY', 'maxWidth'],
      requiresProps: ['heading'],
      since: '1.0.0',
    },
  ],

  props: {
    heading: {
      kind: 'text',
      label: 'Tiêu đề',
      maxLength: 120,
      multiline: false,
      group: 'Nội dung',
      order: 1,
      editableInSystemPage: false,
      since: '1.0.0',
    },
    intro: {
      kind: 'richText',
      label: 'Mô tả ngắn',
      profile: 'inline',
      maxLength: 300,
      group: 'Nội dung',
      order: 2,
      editableInSystemPage: false,
      since: '1.0.0',
    },
    // 3 prop khung chung (#124) — mọi khối có, nhóm "Khung". Đổi mặc định bề rộng: \`maxWidthDefault: 'full'\`.
    ...shellProps({ maxWidthDefault: 'xl' }),
  },
} satisfies ComponentManifest;
`,
    [`src/${kebab}/${variant}.tsx`]: `import type { ${type}Props } from '../../generated/component-types';
import { BlockHeader, BlockShell } from '../primitives';
import { EditorOnlyShell, shellOf } from '../shared/block-frame';
import { EmptyBlockHint } from '../shared/empty-block-hint';

/** Nhãn khối ở palette (\`manifest.label\`) — test so với manifest. */
const BLOCK_LABEL = '${type}';

/**
 * ${variant} — gốc là \`BlockShell\` (invariant 11); style chỉ qua primitives/\`vs-*\` (12); layout bên trong dùng container
 * query \`@xl:\`/\`@3xl:\`…, không \`md:\`/\`lg:\` (13). Rỗng: site không render gì, editor hiện gợi ý trong khung (R1).
 * Chỗ sửa trên trang (#136): \`BlockHeader\` tự khai \`heading\`/\`intro\`; prop mới thêm thì khai bằng \`EditableText\` hoặc \`edit\`.
 */
export default function ${variant}({ heading, intro, ...props }: ${type}Props) {
  const shell = shellOf(props);
  if (!heading?.trim()) {
    return (
      <EditorOnlyShell shell={shell}>
        <EmptyBlockHint label={BLOCK_LABEL} />
      </EditorOnlyShell>
    );
  }
  return (
    <BlockShell {...shell}>
      <BlockHeader heading={heading} intro={intro} />
    </BlockShell>
  );
}
`,
    [`src/${kebab}/${kebab}.fixtures.ts`]: `import type { ${type}Props } from '../../generated/component-types';
import type { Fixtures } from '../fixtures';

/** Dữ liệu mẫu (#126) — test + \`apps/lab\` cùng đọc qua \`src/fixtures.ts\`. Thêm ca biên (data-needs §3) khi dựng thật. */
export const ${camel}Fixtures = {
  default: {
    heading: 'Tiêu đề mẫu',
    intro: 'Giới thiệu <strong>ngắn</strong> cho khối.',
  },
  longText: {
    heading:
      'Tiêu đề rất dài để xem chữ xuống dòng đúng, không tràn ngang ở khung hẹp và không cắt mất dấu tiếng Việt',
    intro: 'Đoạn giới thiệu dài hơn bình thường, có <strong>chữ đậm</strong> và <em>chữ nghiêng</em>.',
  },
  empty: {},
} satisfies Fixtures<${type}Props>;
`,
    [`src/${kebab}/${kebab}.test.tsx`]: `import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { ${type}Props } from '../../generated/component-types';
import manifest from '../../registry/${kebab}.manifest';
import { RenderContextProvider } from '../context';
import { ${camel}Fixtures } from './${kebab}.fixtures';
import ${variant} from './${variant}';

const HINT = \`\${manifest.label} — thêm nội dung ở bảng bên phải\`;

const renderWith = (props: ${type}Props, editing = false, inlineEdit = false) =>
  render(
    <RenderContextProvider value={{ editing, inlineEdit }}>
      <${variant} {...props} />
    </RenderContextProvider>,
  );

describe('${variant}', () => {
  it('gốc là BlockShell (invariant 11)', () => {
    const root = renderWith(${camel}Fixtures.default).container.firstElementChild;
    expect(root?.hasAttribute('data-vs-shell')).toBe(true);
  });

  it('có tiêu đề ⇒ h2', () => {
    const { getByRole } = renderWith(${camel}Fixtures.default);
    expect(getByRole('heading', { level: 2 }).textContent).toBe(${camel}Fixtures.default.heading);
  });

  it('sửa trên trang: tiêu đề khai chỗ sửa (#136)', () => {
    const { container } = renderWith(${camel}Fixtures.default, true, true);
    expect(container.querySelector('[data-vs-edit="heading"]')?.textContent).toBe(${camel}Fixtures.default.heading);
  });

  it('rỗng: site không render gì (R1)', () => {
    expect(renderWith(${camel}Fixtures.empty).container.innerHTML).toBe('');
  });

  it('rỗng: editor hiện gợi ý theo nhãn khối, trong khung (R1)', () => {
    const { container, getByRole } = renderWith(${camel}Fixtures.empty, true);
    expect(getByRole('note').textContent).toBe(HINT);
    expect(container.firstElementChild?.hasAttribute('data-vs-shell')).toBe(true);
  });
});
`,
  };
}

function main(argv: string[]): number {
  const type = argv[0] ?? '';
  const error = validateTypeName(type, REGISTRY_DIR, SRC_DIR);
  if (error) {
    console.error(`[new:block] ${error}. Không ghi file nào.\nDùng: pnpm new:block <Type>   (vd. pnpm new:block PriceTable)`);
    return 1;
  }
  const kebab = toKebabCase(type);
  const files = blockFiles(type);
  const componentDir = path.join(SRC_DIR, kebab);
  const written: string[] = [];
  try {
    for (const [rel, content] of Object.entries(files)) {
      const target = rel.startsWith('registry/')
        ? path.join(REGISTRY_DIR, rel.slice('registry/'.length))
        : path.join(SRC_DIR, rel.slice('src/'.length));
      mkdirSync(path.dirname(target), { recursive: true });
      writeFileSync(target, content, { flag: 'wx' });
      written.push(target);
    }
  } catch (err) {
    // Tất cả hoặc không: một file lỗi (trùng do chạy đồng thời, quyền ghi) ⇒ gỡ những file đã ghi + thư mục mới tạo.
    for (const f of written) rmSync(f, { force: true });
    rmSync(componentDir, { recursive: true, force: true });
    console.error(`[new:block] Ghi file lỗi: ${(err as Error).message}. Đã gỡ các file vừa ghi.`);
    return 1;
  }
  for (const rel of Object.keys(files)) console.log(`  + ${rel}`);
  console.log(`
[new:block] Đã tạo khung khối ${type}. Tiếp theo:
  1. Sửa registry/${kebab}.manifest.ts: label, description (câu "Dùng khi … Không dùng khi …"), category, icon, prop thật.
  2. pnpm gen:registry          (sinh ${type}Props + registry-map; trước đó component chưa typecheck được)
  3. Thêm \`${type}: ${toCamelCase(type)}Fixtures\` vào FIXTURES ở src/fixtures.ts (TypeScript báo thiếu sau bước 2).
     Thêm '${type}' vào danh sách type viết tay ở tests/manifests.test.ts, tests/op-rules.test.ts (2 chỗ),
     tests/public-exports.test.ts — các test đó cố ý đỏ khi Registry có type mới chưa ai xác nhận.
  4. pnpm registry:lock         rồi commit manifest + registry.lock.json — đổi Registry cần người duyệt (Gate 1).
  5. Xem trong lab: pnpm --filter @vsite/lab dev → #/c/${type}/${type}01/default; chụp: node apps/lab/scripts/shoot.mjs --only ${type}
  6. Chụp ảnh xem trước: pnpm lab:previews --only ${type}   (ghi previews/, commit ảnh; tests/previews.test.ts đỏ khi thiếu)
`);
  return 0;
}

// Chỉ chạy khi gọi trực tiếp (test import các hàm thuần thì không).
if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(import.meta.filename)) {
  process.exitCode = main(process.argv.slice(2));
}
