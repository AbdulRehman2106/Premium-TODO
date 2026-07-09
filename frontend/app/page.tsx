import type { Metadata } from "next";
import { Hero3D } from "@/components/Hero3D";
import { Features } from "@/components/Features";
import { Navbar } from "@/components/Navbar";
import { HomepageTODO } from "@/components/HomepageTODO";
import { WorkflowSection } from "@/components/WorkflowSection";
import { ShowcaseSection } from "@/components/ShowcaseSection";
import { DifferenceSection } from "@/components/DifferenceSection";
import { TestimonialsSection } from "@/components/TestimonialsSection";
import { FAQSection } from "@/components/FAQSection";
import { AIInsightsTeaser } from "@/components/AIInsightsTeaser";
import { Footer } from "@/components/Footer";
import ScrollSectionIndicator from '@/components/three/ScrollSectionIndicator';

export const metadata: Metadata = {
  title: "Premium TODO | Master Your Momentum",
  description: "Cinematic AI‑powered productivity suite reimagined in 3D",
};

export default function Home() {
  return (
    <main className="min-h-screen text-white relative z-10">
      <Navbar />
      <Hero3D />
      <ShowcaseSection />
      <DifferenceSection />
      <WorkflowSection />
      <HomepageTODO />
      <AIInsightsTeaser />
      <Features />
      <TestimonialsSection />
      <FAQSection />
      <Footer />
      <ScrollSectionIndicator sections={[
  { id: 'hero-section', label: 'Hero' },
  { id: 'showcase-section', label: 'Showcase' },
  { id: 'difference-section', label: 'Difference' },
  { id: 'workflow-section', label: 'Workflow' },
  { id: 'todo-section', label: 'TODO' },
  { id: 'ai-insights-section', label: 'AI' },
  { id: 'features-section', label: 'Features' },
  { id: 'testimonials-section', label: 'Testimonials' },
  { id: 'faq-section', label: 'FAQ' },
]} />
    </main>
  );
}

