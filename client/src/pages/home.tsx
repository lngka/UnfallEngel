import Hero from "@/components/home/hero";
import ValueProps from "@/components/home/value-props";
import FAQ from "@/components/home/faq";
import CTASection from "@/components/home/cta-section";

export default function Home() {
  return (
    <div className="animate-fadeIn py-12 md:py-20">
      <Hero />
      <ValueProps />
      <FAQ />
      <CTASection />
    </div>
  );
}
