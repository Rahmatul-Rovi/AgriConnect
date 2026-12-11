import clsx from "clsx";

const sizes = {
  xs: "h-8 w-8 text-xs",
  sm: "h-9 w-9 text-sm",
  md: "h-11 w-11 text-base",
  lg: "h-16 w-16 text-xl",
  xl: "h-24 w-24 text-3xl",
};

const palette = [
  "from-primary-500 to-primary-800",
  "from-amber-400 to-orange-600",
  "from-sky-400 to-blue-700",
  "from-rose-400 to-red-600",
  "from-violet-400 to-purple-700",
  "from-teal-400 to-cyan-700",
];

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function hash(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

export default function Avatar({
  name,
  src,
  size = "sm",
  className,
}: {
  name: string;
  src?: string | null;
  size?: keyof typeof sizes;
  className?: string;
}) {
  const base = clsx("shrink-0 overflow-hidden rounded-full", sizes[size], className);

  if (src) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={src} alt={name} referrerPolicy="no-referrer" className={clsx(base, "object-cover ring-1 ring-black/5")} />
    );
  }

  return (
    <span
      className={clsx(
        base,
        "flex items-center justify-center bg-gradient-to-br font-bold text-white",
        palette[hash(name) % palette.length]
      )}
    >
      {initials(name)}
    </span>
  );
}