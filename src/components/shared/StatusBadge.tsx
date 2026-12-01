import clsx from "clsx";

const styles: Record<string, string> = {
  pending: "bg-amber-50 text-amber-700 ring-amber-200",
  confirmed: "bg-blue-50 text-blue-700 ring-blue-200",
  shipped: "bg-indigo-50 text-indigo-700 ring-indigo-200",
  delivered: "bg-primary-50 text-primary-700 ring-primary-200",
  cancelled: "bg-red-50 text-red-700 ring-red-200",
};

export default function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={clsx(
        "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold capitalize ring-1 ring-inset",
        styles[status] ?? "bg-gray-50 text-gray-700 ring-gray-200"
      )}
    >
      {status}
    </span>
  );
}