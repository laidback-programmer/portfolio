import { Suspense } from "react";
import About from "@/components/About/about";
import ContactStrip from "@/components/Contact/contact_strip";
import { FooterMarquee } from "@/components/Contact/footer_marquee";
import BentoGrid from "@/components/BentoGrid/bento-grid";
import Projects4 from "@/components/Projects/Projects4";
import Footer from "@/components/Contact/footer";
import { SectionDivider } from "@/components/ui/section-divider";
import Hero4 from "@/components/Hero/hero4";
import Doodle from "@/components/doodle/doodle";
import DoodleSection from "@/components/doodle/doodle-section";

export const revalidate = 60;

export default function Home() {
  return (
    <main className="relative w-full overflow-x-clip font-nevera text-foreground">
      {/* Hero and About render their own dividers at the bottom. */}
      <section id="hero">
        <Hero4 />
      </section>

      <About />

      <section id="projects" aria-labelledby="selected-works">
        <Projects4 />
      </section>

      <SectionDivider />

      <BentoGrid />

        <SectionDivider />

        <Suspense fallback={<Doodle loading />}>
          <DoodleSection />
        </Suspense>

        <SectionDivider />

      <ContactStrip />

      <SectionDivider />

      <FooterMarquee />

      <SectionDivider />

      <Footer />
    </main>
  );
}
