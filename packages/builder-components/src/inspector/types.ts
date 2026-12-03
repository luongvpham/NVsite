export interface PropertyPanelField {
  name: string;
  kind: string;
  control: string;
  label: string;
  group: string;
  order: number;
  editableInSystemPage: boolean;
  help?: string;
  maxLength?: number;
  multiline?: boolean;
  profile?: string;
  min?: number;
  max?: number;
  step?: number;
  options?: Array<{ value: string; label: string }>;
  preset?: string;
  allowKinds?: string[];
  sources?: string[];
  allowFilters?: string[];
  /** Chỉ `repeater`: tên một item ("+ Thêm {itemLabel}") và giới hạn số item của manifest. */
  itemLabel?: string;
  minItems?: number;
  maxItems?: number;
  itemFields?: PropertyPanelField[];
  fields?: PropertyPanelField[];
}
