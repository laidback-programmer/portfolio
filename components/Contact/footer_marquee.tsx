// components/sections/footer-marquee.tsx
import { InfiniteMarquee } from "@/components/ui/infinite-marquee";
import type { CSSProperties } from "react";

export function FooterMarquee() {
  return (
    <section
      aria-label="Footer ticker"
      className="w-full"
    >
      <InfiniteMarquee
        text={[
          "Open for AI Engineering Roles",
          "Open for GenAI Engineering Roles",
          "Open for ML Roles",
        ]}
        separator="✦"
        fontFamily="font-uncut"
        repeatCount={3}
        direction="left"
        fontSize={18}
        style={{ "--marquee-font-size": "clamp(0.875rem, 2.1vw, 1.125rem)" } as CSSProperties}
        fontWeight={400}
        letterSpacing={-0.7}
        gap={22}
        separatorGap={22}
        paddingTop={14}
        paddingBottom={14}
        textColor="var(--foreground)"
        separatorColor="var(--muted-foreground)"
        backgroundColor="transparent"
        fadeEdges
        fadeWidth={70}
      />
    </section>
  );
}
