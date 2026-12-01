import CategoryGrid from "@/components/home/CategoryGrid";
import FreshArrivals from "@/components/home/FreshArrivals";
import Hero from "@/components/home/Hero";
import HowItWorks from "@/components/home/HowItWorks";
import SellerCTA from "@/components/home/SellerCTA";
import TrustStrip from "@/components/home/TrustStrip";
import { getCategoriesWithCount, getLatestProducts, getMarketStats } from "@/lib/queries";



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