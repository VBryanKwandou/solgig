import { Nav } from "@/components/landing/Nav";
import { Hero } from "@/components/landing/Hero";
import { ScrollProgress } from "@/components/motion";
import {
  ProofStrip,
  HowItWorks,
  AgentSection,
  SellersBuyers,
  TrustFlow,
  FeedPreview,
  FinalCta,
  Footer,
} from "@/components/landing/Sections";

export default function LandingPage() {
  return (
    // clip, not hidden: sideways reveal offsets must not widen the page on phones,
    // and a clip keeps the fixed nav and sticky children working.
    <main className="overflow-x-clip">
      <ScrollProgress />
      <Nav />
      <Hero />
      <ProofStrip />
      <HowItWorks />
      <AgentSection />
      <SellersBuyers />
      <TrustFlow />
      <FeedPreview />
      <FinalCta />
      <Footer />
    </main>
  );
}
