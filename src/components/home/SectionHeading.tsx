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

export default function SectionHeading({
  eyebrow,
  title,
  subtitle,
  href,
  hrefLabel = "View all",
  center,
}: Props) {
  return (
    <div
      className={
        center
          ? "mx-auto max-w-2xl text-center"
          : "flex flex-col justify-between gap-4 sm:flex-row sm:items-end"
      }
    >
      <div>
        {eyebrow && (
          <span
            className={`inline-flex items-center rounded-full border border-primary-200/80 bg-primary-50/90 px-3 py-1 text-xs font-bold uppercase tracking-wider text-primary-700 ${
              center ? "mx-auto" : ""
            }`}
          >
            {eyebrow}
          </span>
        )}
        <h2 className="mt-2.5 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl lg:text-[2.1rem] lg:leading-tight">
          {title}
        </h2>
        {subtitle && (
          <p
            className={`mt-2 text-sm leading-relaxed text-ink-muted sm:text-base ${
              center ? "mx-auto max-w-xl" : "max-w-2xl"
            }`}
          >
            {subtitle}
          </p>
        )}
      </div>

      {href && (
        <Link
          href={href}
          className={`group inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-primary-200/80 bg-white px-4 py-2 text-sm font-semibold text-primary-700 shadow-sm transition-all duration-200 hover:border-primary-300 hover:bg-primary-50 hover:text-primary-800 ${
            center ? "mx-auto mt-5" : "self-start sm:self-auto"
          }`}
        >
          <span>{hrefLabel}</span>
          <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
        </Link>
      )}
    </div>
  );
}