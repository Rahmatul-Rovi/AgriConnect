import { Clock, Ban } from "lucide-react";
import { getCurrentSeller } from "@/lib/seller";
import SellerSidebar from "@/components/seller/SellerSidebar";

export default async function SellerLayout({ children }: { children: React.ReactNode }) {
  const seller = await getCurrentSeller();

  if (!seller) {
    return (
      <div className="flex min-h-screen items-center justify-center p-6 text-center">
        <p className="text-ink-muted">Seller profile not found. Please contact support.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[264px_1fr]">
      <SellerSidebar storeName={seller.store_name} logoUrl={seller.logo_url} />

      <div className="min-w-0">
        {seller.status === "pending" && (
          <div className="flex items-start gap-3 border-b border-amber-200 bg-amber-50 px-6 py-3.5 text-sm text-amber-900">
            <Clock className="mt-0.5 h-5 w-5 shrink-0" />
            <p>
              <span className="font-semibold">Waiting for admin approval.</span> You can set up your store profile now.
              You can add products and receive orders once your store is approved.
            </p>
          </div>
        )}
        {seller.status === "suspended" && (
          <div className="flex items-start gap-3 border-b border-red-200 bg-red-50 px-6 py-3.5 text-sm text-red-900">
            <Ban className="mt-0.5 h-5 w-5 shrink-0" />
            <p>
              <span className="font-semibold">Your store is suspended.</span> Your products are hidden from the
              marketplace. Please contact the admin.
            </p>
          </div>
        )}

        <main className="mx-auto max-w-6xl p-4 sm:p-8">{children}</main>
      </div>
    </div>
  );
}