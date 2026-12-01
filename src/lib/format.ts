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