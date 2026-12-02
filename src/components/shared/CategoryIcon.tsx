import clsx from "clsx";
import { Wheat, Carrot, Apple, Fish, Milk, Flame, Sprout, Bean, ShoppingBasket, type LucideIcon, Droplet } from "lucide-react";

interface Style {
  icon: LucideIcon;
  box: string; // background + text color
}

const styles: Record<string, Style> = {
  "rice-grains": { icon: Wheat, box: "bg-amber-50 text-amber-600" },
  vegetables: { icon: Carrot, box: "bg-orange-50 text-orange-600" },
  fruits: { icon: Apple, box: "bg-rose-50 text-rose-600" },
  "fish-meat": { icon: Fish, box: "bg-sky-50 text-sky-600" },
  "dairy-eggs": { icon: Milk, box: "bg-indigo-50 text-indigo-600" },
  spices: { icon: Flame, box: "bg-red-50 text-red-600" },
  "seeds-fertilizer": { icon: Sprout, box: "bg-primary-50 text-primary-600" },
  pulses: { icon: Bean, box: "bg-yellow-50 text-yellow-700" },
  honey: { icon: Droplet, box: "bg-yellow-50 text-yellow-600" },
};

const fallback: Style = { icon: ShoppingBasket, box: "bg-primary-50 text-primary-600" };

export function getCategoryStyle(slug?: string | null): Style {
  return (slug && styles[slug]) || fallback;
}

export default function CategoryIcon({
  slug,
  size = "md",
  className,
}: {
  slug?: string | null;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const { icon: Icon, box } = getCategoryStyle(slug);

  return (
    <span
      className={clsx(
        "flex shrink-0 items-center justify-center",
        box,
        {
          "h-10 w-10 rounded-xl": size === "sm",
          "h-16 w-16 rounded-2xl": size === "md",
          "h-24 w-24 rounded-3xl": size === "lg",
        },
        className
      )}
    >
      <Icon
        strokeWidth={1.75}
        className={clsx({ "h-5 w-5": size === "sm", "h-8 w-8": size === "md", "h-12 w-12": size === "lg" })}
      />
    </span>
  );
}