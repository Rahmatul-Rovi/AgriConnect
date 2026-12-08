import {
  getCategoriesWithCount,
  getLatestProducts,
  getMarketStats,
  getFeaturedSellers,
} from "@/lib/queries";
import Hero from "@/components/home/Hero";
import TrustStrip from "@/components/home/TrustStrip";
import CategoryGrid from "@/components/home/CategoryGrid";
import FreshArrivals from "@/components/home/FreshArrivals";
import FeaturedSellers from "@/components/home/FeaturedSellers";
import HowItWorks from "@/components/home/HowItWorks";
import FAQ from "@/components/home/FAQ";
import SellerCTA from "@/components/home/SellerCTA";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [categories, products, stats, sellers] = await Promise.all([
    getCategoriesWithCount(),
    getLatestProducts(8),
    getMarketStats(),
    getFeaturedSellers(6),
  ]);

  return (
    <main>
      <Hero sellers={stats.sellers} products={stats.products} categories={categories.length} />
      <TrustStrip />
      <CategoryGrid categories={categories} />
      <FreshArrivals products={products} />
      <FeaturedSellers sellers={sellers} />
      <HowItWorks />
      <FAQ />
      <SellerCTA />
    </main>
  );
}