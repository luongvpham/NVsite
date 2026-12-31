import { componentManifests, opRules, propertyPanel, type PropertyPanelField } from '@vsite/builder-components';
import { PageKind } from '@vsite/builder-core';

const panels = propertyPanel as Record<string, PropertyPanelField[]>;
const rules = opRules as unknown as Record<string, { editableInSystemPageProps: readonly string[] }>;

/** `usesProps` theo `type` → `variant` (manifest). */
const usesPropsByVariant = new Map(
  componentManifests.map((m) => [m.type, new Map(m.variants.map((v) => [v.key, new Set<string>(v.usesProps)]))]),
);

/** Mọi prop cấp đầu của một loại khối. Type lạ ⇒ rỗng. */
export const propFields = (type: string): readonly PropertyPanelField[] =>
  Object.hasOwn(panels, type) ? (panels[type] ?? []) : [];

/** Tên prop mà variant dùng tới. Variant lạ ⇒ `undefined` (không biết ⇒ đừng ẩn gì). */
export const usedProps = (type: string, variant: string | undefined): ReadonlySet<string> | undefined =>
  variant === undefined ? undefined : usesPropsByVariant.get(type)?.get(variant);

/** Prop cấp đầu có sửa được ở loại trang này không. Chỉ là UI — Engine vẫn tự từ chối op. */
export function isPropEditable(type: string, name: string, pageKind: PageKind): boolean {
  if (pageKind !== PageKind.System) return true;
  return Object.hasOwn(rules, type) && (rules[type]?.editableInSystemPageProps ?? []).includes(name);
}
