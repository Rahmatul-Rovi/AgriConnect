import { redirect } from "next/navigation";

export default async function OrderRedirect({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ placed?: string }>;
}) {
  const { id } = await params;
  const sp = await searchParams;
  redirect(`/dashboard/orders/${id}${sp.placed ? `?placed=${sp.placed}` : ""}`);
}