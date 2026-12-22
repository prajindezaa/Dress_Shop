import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { TrustStrip } from "@/components/TrustStrip";
import { CategoryTiles } from "@/components/CategoryTiles";
import { NewArrivalsCarousel } from "@/components/NewArrivalsCarousel";
import { EditorialBanner } from "@/components/EditorialBanner";
import { BestSellersGrid } from "@/components/BestSellersGrid";
import { BrandStory } from "@/components/BrandStory";
import { ShopTheLook } from "@/components/ShopTheLook";
import { NewsletterBlock } from "@/components/NewsletterBlock";
import { Footer } from "@/components/Footer";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#F5F0E6] text-[#14213D]">
      <Header />
      <main>
        <Hero />
        <TrustStrip />
        <CategoryTiles />
        <NewArrivalsCarousel />
        <EditorialBanner />
        <BestSellersGrid />
        <BrandStory />
        <ShopTheLook />
        <NewsletterBlock />
      </main>
      <Footer />
    </div>
  );
}
