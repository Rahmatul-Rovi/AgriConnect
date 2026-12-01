export interface CommissionRule {
  seller_id: number | null; // null = global rule
  type: "percentage" | "fixed";
  value: string | number;
}

export const round2 = (n: number) => Math.round(n * 100) / 100;

export function calcCommission(subtotal: number, sellerId: number, rules: CommissionRule[]) {
  const rule = rules.find((r) => r.seller_id === sellerId) ?? rules.find((r) => r.seller_id === null);
  if (!rule) return 0;
  const value = Number(rule.value);
  const amount = rule.type === "percentage" ? (subtotal * value) / 100 : value;
  return round2(Math.min(amount, subtotal));
}