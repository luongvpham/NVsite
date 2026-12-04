import { execSync } from 'node:child_process';
import { cpSync, existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { componentManifestSchema } from '../meta/manifest-schema';

/**
 * `pnpm new:block <Type>` (WEBSITE-010 T8). Chạy script thật (tsx) trên BẢN SAO tạm của `registry/` + `src/` qua
 * `VSITE_REGISTRY_DIR`/`VSITE_SRC_DIR` (`scripts/lib/paths.ts`) — không bao giờ ghi vào package thật (invariant 2).
 */
const PKG_ROOT = path.resolve(import.meta.dirname, '..');
/** Tên thăm dò — không phải khối thật nào (Registry có type này thì đổi tên ở đây). */
const PROBE = 'NewBlockProbe';
const temps: string[] = [];

function sandbox() {
  const tmp = mkdtempSync(path.join(tmpdir(), 'vsite-new-block-'));
  temps.push(tmp);
  cpSync(path.join(PKG_ROOT, 'registry'), path.join(tmp, 'registry'), { recursive: true });
  // Manifest sinh ra import `../meta/shell-props` ⇒ `meta/` phải nằm cạnh `registry/` như trong repo.
  cpSync(path.join(PKG_ROOT, 'meta'), path.join(tmp, 'meta'), { recursive: true });
  cpSync(path.join(PKG_ROOT, 'src', 'faq'), path.join(tmp, 'src', 'faq'), { recursive: true });
  // Package thật là ESM — bản sao cũng vậy, để tsx nạp manifest như gen-registry.
  writeFileSync(path.join(tmp, 'package.json'), '{ "type": "module" }');
  return tmp;
}

function run(tmp: string, ...args: string[]): { code: number; out: string } {
  try {
    const out = execSync(`npx tsx scripts/new-block.ts ${args.join(' ')}`, {
      cwd: PKG_ROOT,
      stdio: 'pipe',
      encoding: 'utf8',
      env: {
        ...process.env,
        VSITE_REGISTRY_DIR: path.join(tmp, 'registry'),
        VSITE_SRC_DIR: path.join(tmp, 'src'),
      },
    });
    return { code: 0, out };
  } catch (error) {
    const e = error as { status: number; stdout: string; stderr: string };
    return { code: e.status, out: `${e.stdout}${e.stderr}` };
  }
}

/** Danh sách file (đường dẫn tương đối) trong thư mục tạm — để khẳng định "không ghi file". */
function snapshot(tmp: string): string[] {
  return readdirSync(tmp, { recursive: true, encoding: 'utf8' }).sort();
}

afterEach(() => {
  for (const t of temps.splice(0)) rmSync(t, { recursive: true, force: true });
});

// Mỗi ca spawn tsx (2–7 s/lần khi máy bận) — cùng quy ước timeout với tests/gen-registry.test.ts.
describe('new:block', { timeout: 60_000 }, () => {
  it('sinh đủ 4 file; manifest qua componentManifestSchema, có 3 prop khung + mô tả giữ chỗ', () => {
    const tmp = sandbox();
    const { code, out } = run(tmp, PROBE);
    expect(code, out).toBe(0);

    const files = [
      'registry/new-block-probe.manifest.ts',
      'src/new-block-probe/NewBlockProbe01.tsx',
      'src/new-block-probe/new-block-probe.fixtures.ts',
      'src/new-block-probe/new-block-probe.test.tsx',
    ];
    for (const f of files) expect(existsSync(path.join(tmp, f)), f).toBe(true);

    const manifestFile = path.join(tmp, 'registry/new-block-probe.manifest.ts');
    // Nạp bằng tsx như gen-registry (vitest không import được module ngoài cây dự án); manifest là dữ liệu thuần ⇒ JSON.
    const json = execSync(
      `npx tsx --eval "import(require('node:url').pathToFileURL(process.argv[1]).href).then((m) => process.stdout.write(JSON.stringify(m.default)))" "${manifestFile}"`,
      { cwd: PKG_ROOT, encoding: 'utf8' },
    );
    const parsed = componentManifestSchema.safeParse(JSON.parse(json));
    expect(parsed.success, JSON.stringify(parsed.error?.issues)).toBe(true);
    const manifest = parsed.data as {
      type: string;
      description: string;
      variants: { key: string; usesProps: string[]; description: string }[];
      props: Record<string, unknown>;
    };
    expect(manifest.type).toBe(PROBE);
    expect(manifest.variants.map((v) => v.key)).toEqual(['NewBlockProbe01']);
    for (const p of ['background', 'paddingY', 'maxWidth']) {
      expect(manifest.props).toHaveProperty(p);
      expect(manifest.variants[0]?.usesProps).toContain(p);
    }
    expect(readFileSync(manifestFile, 'utf8')).toContain("...shellProps({ maxWidthDefault: 'xl' })");
    for (const d of [manifest.description, manifest.variants[0]?.description ?? '']) {
      expect(d).toMatch(/^Dùng khi .+ Không dùng khi .+/);
    }

    const component = readFileSync(path.join(tmp, 'src/new-block-probe/NewBlockProbe01.tsx'), 'utf8');
    for (const s of ['BlockShell', 'BlockHeader', 'EmptyBlockHint', 'NewBlockProbeProps'])
      expect(component).toContain(s);
    const fixtures = readFileSync(path.join(tmp, 'src/new-block-probe/new-block-probe.fixtures.ts'), 'utf8');
    expect(fixtures).toMatch(/export const newBlockProbeFixtures = \{\s*default:/);
    expect(out).toContain('src/fixtures.ts');
    expect(out).toContain('gen:registry');
  });

  it.each([
    ['không PascalCase', 'newBlockProbe'],
    ['có gạch', 'New-Block'],
    ['có số', 'Probe2'],
    ['thiếu tên', ''],
    ['tên gốc cây', 'Page'],
  ])('%s ⇒ thoát lỗi, không ghi file', (_label, name) => {
    const tmp = sandbox();
    const before = snapshot(tmp);
    const { code } = run(tmp, name);
    expect(code).not.toBe(0);
    expect(snapshot(tmp)).toEqual(before);
  });

  it('type đã có (manifest hoặc thư mục) ⇒ thoát lỗi, không ghi file', () => {
    const tmp = sandbox();
    const before = snapshot(tmp);
    const byManifest = run(tmp, 'Faq');
    expect(byManifest.code).not.toBe(0);
    expect(byManifest.out).toMatch(/đã tồn tại/);
    expect(snapshot(tmp)).toEqual(before);
  });
});
