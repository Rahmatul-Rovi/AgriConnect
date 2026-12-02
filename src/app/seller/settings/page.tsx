import { getCurrentSeller } from "@/lib/seller";
import PageHeader from "@/components/seller/PageHeader";
import StoreSettingsForm from "@/components/seller/StoreSettingsForm";

export const dynamic = "force-dynamic";

export default async function SellerSettingsPage() {
  const seller = await getCurrentSeller();
  if (!seller) return null;

  return (
    <>
      <PageHeader title="Store settings" subtitle="Your store name, address and logo." />
      <StoreSettingsForm seller={seller} />
    </>
  );
}