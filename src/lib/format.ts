export const taka = (n: number | string) =>
  "৳" + Number(n).toLocaleString("en-BD", { maximumFractionDigits: 2 });

const emojiMap: Record<string, string> = {
  "rice-grains": "🌾",
  vegetables: "🥬",
  fruits: "🍎",
  "fish-meat": "🐟",
  "dairy-eggs": "🥚",
  spices: "🌶️",
  "seeds-fertilizer": "🌱",
};
export const categoryEmoji = (slug?: string | null) => (slug && emojiMap[slug]) || "🛒";

export const formatDate = (d: string | Date) =>
  new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

export function deriveOrderStatus(statuses: string[]) {
  if (statuses.every((s) => s === "cancelled")) return "cancelled";
  const active = statuses.filter((s) => s !== "cancelled");
  if (active.every((s) => s === "delivered")) return "delivered";
  if (active.some((s) => s === "shipped" || s === "delivered")) return "shipped";
  if (active.some((s) => s === "confirmed")) return "confirmed";
  return "pending";
}