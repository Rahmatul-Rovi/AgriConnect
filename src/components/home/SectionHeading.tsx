import Link from "next/link";
import { ArrowRight } from "lucide-react";

interface Props {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  href?: string;
  hrefLabel?: string;
  center?: boolean;
}

export default function SectionHeading({ eyebrow, title, subtitle, href, hrefLabel = "View all", center }: Props) {
  return (
    <div className={center ? "text-center" : "flex items-end justify-between gap-4"}>
      <div>
        {eyebrow && (
          <p className="text-sm font-semibold uppercase tracking-wider text-primary-600">{eyebrow}</p>
        )}
        <h2 className="mt-1 text-2xl font-bold tracking-tight text-ink sm:text-3xl">{title}</h2>
        {subtitle && <p className="mt-1.5 text-ink-muted">{subtitle}</p>}
      </div>
      {href && (
        <Link
          href={href}
          className="flex shrink-0 items-center gap-1 text-sm font-semibold text-primary-700 hover:gap-2 hover:underline"
        >
          {hrefLabel} <ArrowRight className="h-4 w-4" />
        </Link>
      )}
    </div>
  );
}