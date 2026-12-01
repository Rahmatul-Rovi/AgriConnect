import CategoryGrid from "@/src/components/home/CategoryGrid";
import FreshArrivals from "@/src/components/home/FreshArrivals";
import Hero from "@/src/components/home/Hero";
import HowItWorks from "@/src/components/home/HowItWorks";
import SellerCTA from "@/src/components/home/SellerCTA";
import TrustStrip from "@/src/components/home/TrustStrip";
import { getCategoriesWithCount, getLatestProducts, getMarketStats } from "@/src/lib/queries";


export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [categories, products, stats] = await Promise.all([
    getCategoriesWithCount(),
    getLatestProducts(8),
    getMarketStats(),
  ]);

  return (
    <main>
      <Hero sellers={stats.sellers} products={stats.products} categories={categories.length} />
      <TrustStrip />
      <CategoryGrid categories={categories} />
      <FreshArrivals products={products} />
      <HowItWorks />
      <SellerCTA />
    </main>
  );
}