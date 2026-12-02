import clsx from "clsx";

type Props = React.TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string };

export default function Textarea({ label, className, id, ...props }: Props) {
  const areaId = id ?? props.name;
  return (
    <div className="space-y-1.5">
      <label htmlFor={areaId} className="block text-sm font-medium text-ink">
        {label}
      </label>
      <textarea
        id={areaId}
        className={clsx(
          "w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm text-ink",
          "placeholder:text-ink-muted/60 focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-100",
          className
        )}
        {...props}
      />
    </div>
  );
}