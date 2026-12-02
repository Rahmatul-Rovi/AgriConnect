import clsx from "clsx";

type Props = React.SelectHTMLAttributes<HTMLSelectElement> & { label: string };

export default function Select({ label, className, id, children, ...props }: Props) {
  const selectId = id ?? props.name;
  return (
    <div className="space-y-1.5">
      <label htmlFor={selectId} className="block text-sm font-medium text-ink">
        {label}
      </label>
      <select
        id={selectId}
        className={clsx(
          "w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm text-ink",
          "focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-100",
          className
        )}
        {...props}
      >
        {children}
      </select>
    </div>
  );
}