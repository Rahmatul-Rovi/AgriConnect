import clsx from "clsx";
import {
  Wheat,
  Carrot,
  Apple,
  Fish,
  Milk,
  Flame,
  Sprout,
  Bean,
  ShoppingBasket,
  Droplet,
  type LucideIcon,
} from "lucide-react";

interface Style {
  icon: LucideIcon;
  box: string;
  glow: string;
}

const styles: Record<string, Style> = {
  "rice-grains": {
    icon: Wheat,
    box: "bg-gradient-to-br from-amber-100 via-amber-50 to-yellow-100 text-amber-700 border border-amber-200/80 shadow-sm shadow-amber-500/10",
    glow: "group-hover:shadow-amber-500/20",
  },
  vegetables: {
    icon: Carrot,
    box: "bg-gradient-to-br from-orange-100 via-orange-50 to-amber-100 text-orange-700 border border-orange-200/80 shadow-sm shadow-orange-500/10",
    glow: "group-hover:shadow-orange-500/20",
  },
  fruits: {
    icon: Apple,
    box: "bg-gradient-to-br from-rose-100 via-pink-50 to-red-100 text-rose-700 border border-rose-200/80 shadow-sm shadow-rose-500/10",
    glow: "group-hover:shadow-rose-500/20",
  },
  "fish-meat": {
    icon: Fish,
    box: "bg-gradient-to-br from-sky-100 via-cyan-50 to-blue-100 text-sky-700 border border-sky-200/80 shadow-sm shadow-sky-500/10",
    glow: "group-hover:shadow-sky-500/20",
  },
  "dairy-eggs": {
    icon: Milk,
    box: "bg-gradient-to-br from-indigo-100 via-violet-50 to-blue-100 text-indigo-700 border border-indigo-200/80 shadow-sm shadow-indigo-500/10",
    glow: "group-hover:shadow-indigo-500/20",
  },
  spices: {
    icon: Flame,
    box: "bg-gradient-to-br from-red-100 via-orange-50 to-rose-100 text-red-700 border border-red-200/80 shadow-sm shadow-red-500/10",
    glow: "group-hover:shadow-red-500/20",
  },
  "seeds-fertilizer": {
    icon: Sprout,
    box: "bg-gradient-to-br from-emerald-100 via-green-50 to-teal-100 text-emerald-700 border border-emerald-200/80 shadow-sm shadow-emerald-500/10",
    glow: "group-hover:shadow-emerald-500/20",
  },
  pulses: {
    icon: Bean,
    box: "bg-gradient-to-br from-yellow-100 via-amber-50 to-lime-100 text-yellow-800 border border-yellow-200/80 shadow-sm shadow-yellow-500/10",
    glow: "group-hover:shadow-yellow-500/20",
  },
  honey: {
    icon: Droplet,
    box: "bg-gradient-to-br from-amber-100 via-yellow-50 to-orange-100 text-amber-700 border border-amber-300/70 shadow-sm shadow-amber-500/10",
    glow: "group-hover:shadow-amber-500/25",
  },
};

const fallback: Style = {
  icon: ShoppingBasket,
  box: "bg-gradient-to-br from-primary-100 via-primary-50 to-emerald-100 text-primary-700 border border-primary-200/80 shadow-sm shadow-primary-500/10",
  glow: "group-hover:shadow-primary-500/20",
};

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
  const { icon: Icon, box, glow } = getCategoryStyle(slug);

  return (
    <span
      className={clsx(
        "relative flex shrink-0 items-center justify-center transition-all duration-300 group-hover:shadow-md",
        box,
        glow,
        {
          "h-11 w-11 rounded-2xl": size === "sm",
          "h-16 w-16 rounded-2xl": size === "md",
          "h-24 w-24 rounded-3xl": size === "lg",
        },
        className
      )}
    >
      <Icon
        strokeWidth={2}
        className={clsx({
          "h-5 w-5": size === "sm",
          "h-8 w-8": size === "md",
          "h-12 w-12": size === "lg",
        })}
      />
    </span>
  );
}