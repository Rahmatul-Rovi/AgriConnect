import {
  getCategoriesWithCount,
  getLatestProducts,
  getFeaturedSellers,
  getSellerCount,
} from "@/lib/queries";
import Hero from "@/components/home/Hero";
import TrustStrip from "@/components/home/TrustStrip";
import CategoryGrid from "@/components/home/CategoryGrid";
import FreshArrivals from "@/components/home/FreshArrivals";
import FeaturedSellers from "@/components/home/FeaturedSellers";
import HowItWorks from "@/components/home/HowItWorks";
import FAQ from "@/components/home/FAQ";
import SellerCTA from "@/components/home/SellerCTA";
import ScrollReveal from "@/components/ui/ScrollReveal";
import ContactSection from "@/components/home/ContactSection";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [categories, products, sellers, sellerCount] = await Promise.all([
    getCategoriesWithCount(),
    getLatestProducts(8),
    getFeaturedSellers(3),
    getSellerCount(),
  ]);

  return (
    <main className="overflow-x-hidden">
      <Hero sellers={sellerCount} products={products.length} categories={categories.length} />

      <ScrollReveal delay={0.1}>
        <TrustStrip />
      </ScrollReveal>

      <ScrollReveal>
        <CategoryGrid categories={categories} />
      </ScrollReveal>

      <ScrollReveal>
        <FreshArrivals products={products} />
      </ScrollReveal>

      <ScrollReveal>
        <FeaturedSellers sellers={sellers} total={sellerCount} />
      </ScrollReveal>

      <ScrollReveal>
        <HowItWorks />
      </ScrollReveal>

      <ScrollReveal>
        <FAQ />
      </ScrollReveal>

      <ScrollReveal direction="up">
        <SellerCTA />
      </ScrollReveal>

      <ContactSection />
    </main>
  );
}