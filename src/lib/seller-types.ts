export const BUSINESS_TYPES = [
  { value: "farmer", label: "Farmer / Producer" },
  { value: "wholesaler", label: "Wholesaler" },
  { value: "warehouse", label: "Warehouse owner" },
  { value: "supplier", label: "Independent supplier" },
  { value: "other", label: "Other" },
] as const;

export const businessTypeLabel = (v: string) => BUSINESS_TYPES.find((b) => b.value === v)?.label ?? v;