import clsx from "clsx";

type Props = React.InputHTMLAttributes<HTMLInputElement> & {
  label: string;
};

export default function Input({ label, className, id, ...props }: Props) {
  const inputId = id ?? props.name;
  return (
    <div className="space-y-1.5">
      <label htmlFor={inputId} className="block text-sm font-medium text-ink">
        {label}
      </label>
      <input
        id={inputId}
        className={clsx(
          "w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm text-ink",
          "placeholder:text-ink-muted/60 transition-colors",
          "focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-100",
          className
        )}
        {...props}
      />
    </div>
  );
}