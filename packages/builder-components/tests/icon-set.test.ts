import { execSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import Ajv2020 from 'ajv/dist/2020';
import { describe, expect, it } from 'vitest';

/**
 * #123 — `kind: 'icon'` sinh enum đóng từ config/icon-set.json (Zod + JSON Schema, sinh độc lập — #60).
 * Chưa manifest thật nào dùng icon (FeatureGrid, R3) ⇒ đột biến trên BẢN SAO tạm của registry/ (TOOLING-001).
 */
const PKG_ROOT = path.resolve(import.meta.dirname, '..');
const REPO_ROOT = path.resolve(PKG_ROOT, '..', '..');
const REGISTRY_DIR = path.join(PKG_ROOT, 'registry');
const REAL_ICONS = (JSON.parse(readFileSync(path.join(REPO_ROOT, 'config', 'icon-set.json'), 'utf8')) as { icons: string[] }).icons;

const ICON_PROP = `props: {
    iconTest: { kind: 'icon', label: 'Icon', set: 'lucide', group: 'Nội dung', order: 99, editableInSystemPage: false, since: '1.0.0' },
    title: {`;

interface RunOptions {
  /** Nội dung file icon-set tạm; bỏ qua = dùng file thật. */
  iconSet?: string;
  /** Trỏ VSITE_ICON_SET_FILE tới file không tồn tại. */
  noIconSetFile?: boolean;
  addIconProp?: boolean;
  /** Sinh vào thư mục dưới package để import được Zod đã sinh (resolve `zod` từ package). */
  generatedUnderPkg?: boolean;
}

function run(opts: RunOptions): { code: number; stderr: string; generated: string; cleanup: () => void } {
  const tmp = mkdtempSync(path.join(tmpdir(), 'vsite-icon-'));
  const generated = opts.generatedUnderPkg ? mkdtempSync(path.join(PKG_ROOT, '.tmp-icon-gen-')) : path.join(tmp, 'generated');
  const registryCopy = path.join(tmp, 'registry');
  cpSync(REGISTRY_DIR, registryCopy, { recursive: true });
  // Manifest import thật `../meta/shell-props` (WEBSITE-010) ⇒ bản sao cần `meta/` cạnh `registry/` như trong repo.
  cpSync(path.join(PKG_ROOT, 'meta'), path.join(tmp, 'meta'), { recursive: true });
  cpSync(path.join(PKG_ROOT, 'registry.lock.json'), path.join(tmp, 'registry.lock.json'));
  if (opts.addIconProp) {
    const target = path.join(registryCopy, 'hero.manifest.ts');
    const original = readFileSync(target, 'utf8').replace(/\r\n/g, '\n');
    expect(original).toContain('props: {\n    title: {');
    writeFileSync(target, original.replace('props: {\n    title: {', ICON_PROP));
  }
  const env: NodeJS.ProcessEnv = {
    ...process.env,
    VSITE_REGISTRY_DIR: registryCopy,
    VSITE_GENERATED_DIR: generated,
    VSITE_REGISTRY_LOCK: path.join(tmp, 'registry.lock.json'),
  };
  if (opts.iconSet !== undefined || opts.noIconSetFile) {
    const file = path.join(tmp, 'icon-set.json');
    if (opts.iconSet !== undefined) writeFileSync(file, opts.iconSet);
    env.VSITE_ICON_SET_FILE = file;
  }
  mkdirSync(generated, { recursive: true });
  const cleanup = () => {
    rmSync(tmp, { recursive: true, force: true });
    if (opts.generatedUnderPkg) rmSync(generated, { recursive: true, force: true });
  };
  try {
    execSync('npx tsx scripts/gen-registry.ts', { cwd: PKG_ROOT, stdio: 'pipe', env });
    return { code: 0, stderr: '', generated, cleanup };
  } catch (error) {
    const e = error as { status: number | null; stderr?: Buffer };
    return { code: e.status ?? -1, stderr: e.stderr?.toString('utf8') ?? String(error), generated, cleanup };
  }
}

describe('icon prop → enum đóng (#123)', () => {
  it(
    'Zod từ chối icon lạ, nhận icon trong bộ; JSON Schema có cùng enum',
    async () => {
      const r = run({ addIconProp: true, generatedUnderPkg: true });
      try {
        expect(r.code, r.stderr).toBe(0);
        const zodModule = (await import(/* @vite-ignore */ toFileUrl(path.join(r.generated, 'props-schemas.ts')))) as {
          heroPropsSchema: { safeParse: (v: unknown) => { success: boolean } };
        };
        const zodOk = (icon: unknown) => zodModule.heroPropsSchema.safeParse({ iconTest: icon }).success;
        expect(zodOk(REAL_ICONS[0])).toBe(true);
        expect(zodOk('NotARealIcon')).toBe(false);
        expect(zodOk('sparkles')).toBe(false);
        expect(zodOk(42)).toBe(false);

        const json = JSON.parse(readFileSync(path.join(r.generated, 'props-schemas.json'), 'utf8')) as Record<string, unknown>;
        const heroSchema = findHeroSchema(json);
        const iconSchema = (heroSchema.properties as Record<string, { enum?: string[] }>).iconTest;
        expect(iconSchema?.enum).toEqual(REAL_ICONS);
        const validate = new Ajv2020({ strict: false }).compile(heroSchema);
        expect(validate({ iconTest: REAL_ICONS[0] })).toBe(true);
        expect(validate({ iconTest: 'NotARealIcon' })).toBe(false);
      } finally {
        r.cleanup();
      }
    },
    60_000,
  );

  it(
    'hard-fail khi icon-set.json trùng tên',
    () => {
      const r = run({ iconSet: JSON.stringify({ set: 'lucide', icons: ['Heart', 'Star', 'Heart'] }) });
      try {
        expect(r.code).not.toBe(0);
        expect(r.stderr).toContain('Heart');
      } finally {
        r.cleanup();
      }
    },
    60_000,
  );

  it(
    'hard-fail khi icon-set.json thiếu, rỗng, hỏng hoặc sai set',
    () => {
      const cases: RunOptions[] = [
        { noIconSetFile: true },
        { iconSet: JSON.stringify({ set: 'lucide', icons: [] }) },
        { iconSet: '{ not json' },
        { iconSet: JSON.stringify({ set: 'other', icons: ['Heart'] }) },
      ];
      for (const c of cases) {
        const r = run(c);
        try {
          expect(r.code, JSON.stringify(c)).not.toBe(0);
          expect(r.stderr, JSON.stringify(c)).toContain('icon-set');
        } finally {
          r.cleanup();
        }
      }
    },
    120_000,
  );
});

function toFileUrl(p: string): string {
  return new URL(`file:///${p.replace(/\\/g, '/')}`).href;
}

/** props-schemas.json: tìm schema của Hero (có iconTest + overlayOpacity) ở bất kỳ độ sâu nào. */
function findHeroSchema(json: Record<string, unknown>): { properties: Record<string, unknown> } {
  const stack: unknown[] = [json];
  while (stack.length > 0) {
    const cur = stack.pop() as Record<string, unknown> | null;
    if (cur && typeof cur === 'object') {
      const props = cur.properties as Record<string, unknown> | undefined;
      if (props && 'iconTest' in props && 'overlayOpacity' in props) return cur as { properties: Record<string, unknown> };
      stack.push(...Object.values(cur));
    }
  }
  throw new Error('không tìm thấy schema Hero có iconTest');
}
