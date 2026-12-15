"use client";

import Lanyard from "@/components/About/lanyard";
import { useRef, useEffect, useState, useSyncExternalStore, type MouseEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { MagneticButton } from "@/components/magnetic-button";
import { useTransitionPanel } from "@/components/Transition/transition-panel";
import Highlight from "@/components/ui/blur-highlight";
import { useMediaQuery } from "@/lib/use-media-query";

// Placeholder content: replace with your own
const STATS = [
  { value: "7+", label: "Projects" },
  { value: "10+", label: "Hackathons" },
  { value: "2", label: "Papers" },
];

// The light front artwork is surrounded by transparent export padding.
const LIGHT_LANYARD_FRONT_CROP = { x: 639, y: 762, width: 4272, height: 6300 };
// Center the dark artwork without its uneven transparent export padding.
const DARK_LANYARD_FRONT_CROP = { x: 0, y: 186, width: 4272, height: 6300 };

const WV_W = 1440;
const WV_H = 200;
const WV_BASE = 105; // the centre line the waves oscillate around
const WV_AMP = 54; // wave height
const WV_LIFT = -38; // vertical gap between the gold and grey waves
const WV_STEPS = 64;

// Precompute static X prefixes, envelope, and base angle once
const WV_POINTS = Array.from({ length: WV_STEPS + 1 }, (_, i) => {
  const t = i / WV_STEPS;
  return {
    prefix: `${i ? "L" : "M"}${(t * WV_W).toFixed(1)} `,
    env: Math.pow(Math.sin(Math.PI * t), 0.6),
    angle: t * Math.PI * 2,
  };
});

const wvEase = (t: number) => t * t * (3 - 2 * t);

// One wave line. The envelope tapers it to flat at both screen edges
const wave = (amp: number, cycles: number, phase: number, lift = 0) => {
  let d = "";
  for (let i = 0; i <= WV_STEPS; i++) {
    const pt = WV_POINTS[i];
    const y =
      WV_BASE + lift + amp * pt.env * Math.sin(pt.angle * cycles + phase);
    d += pt.prefix + y.toFixed(1);
  }
  return d;
};

/** Two travelling waves at the bottom of the hero, which slide and settle as you scroll */
function WaveDivider({ animate }: { animate: boolean }) {
  const holderRef = useRef<HTMLDivElement>(null);
  const backRef = useRef<SVGPathElement>(null);
  const frontRef = useRef<SVGPathElement>(null);

  useEffect(() => {
    const section = holderRef.current?.parentElement;
    if (!section) return;

    let lastProgress = -1;

    // Writes straight to the DOM, so there are no re-renders while scrolling
    const paint = (progress: number) => {
      if (progress === lastProgress) return;
      lastProgress = progress;

      const p = wvEase(progress);
      const amp = WV_AMP * (1 - 0.55 * p); // calms down as you scroll
      const phase = p * Math.PI * 2.5; // the waves travel
      frontRef.current?.setAttribute("d", wave(amp, 1.5, phase));
      backRef.current?.setAttribute(
        "d",
        wave(amp * 0.7, 2, 1 - phase * 1.3, WV_LIFT),
      );
    };

    if (!animate) {
      paint(0);
      return;
    }

    let frame = 0;

    const update = () => {
      frame = 0;
      const rect = section.getBoundingClientRect();
      const progress = Math.min(
        1,
        Math.max(0, -rect.top / (rect.height * 0.7)),
      );
      paint(progress);
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [animate]);

  return (
    <div
      ref={holderRef}
      aria-hidden="true"
      className="pointer-events-none relative h-24 w-full shrink-0 md:h-40"
    >
      <svg
        viewBox={`0 0 ${WV_W} ${WV_H}`}
        preserveAspectRatio="none"
        className="block h-full w-full overflow-visible"
      >
        <path
          ref={backRef}
          d={wave(WV_AMP * 0.7, 2, 1, WV_LIFT)}
          fill="none"
          strokeWidth={1.5}
          vectorEffect="non-scaling-stroke"
          style={{ stroke: "#D4AF37" }}
        />
        <path
          ref={frontRef}
          d={wave(WV_AMP, 1.5, 0)}
          fill="none"
          strokeWidth={2}
          vectorEffect="non-scaling-stroke"
          style={{ stroke: "var(--muted-foreground)" }}
        />
      </svg>
    </div>
  );
}

function useIsLight() {
  const [isLight, setIsLight] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    const read = () => setIsLight(root.dataset.theme === "light");
    read();
    const observer = new MutationObserver(read);
    observer.observe(root, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });
    return () => observer.disconnect();
  }, []);

  return isLight;
}

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(onChange: () => void) {
  const query = window.matchMedia(REDUCED_MOTION);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

export default function About() {
  const isLight = useIsLight();
  const router = useRouter();
  const runTransition = useTransitionPanel();
  const prefersReduced = useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia(REDUCED_MOTION).matches,
    () => false,
  );
  const wide = useMediaQuery("(min-width: 48rem)");
  const mobile = useMediaQuery("(max-width: 47.999rem)");
  const motion = !prefersReduced && wide;

  useEffect(() => { router.prefetch("/about-more"); }, [router]);

  function openAboutMore(event: MouseEvent<HTMLAnchorElement>) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const bounds = event.currentTarget.getBoundingClientRect();
    const origin = event.detail === 0
      ? { x: bounds.left + bounds.width / 2, y: bounds.top + bounds.height / 2 }
      : { x: event.clientX, y: event.clientY };
    runTransition({ label: "Welcome", origin, update: () => router.push("/about-more") });
  }

  return (
    <section
      id="about"
      className="relative w-full overflow-hidden bg-transparent font-nevera text-foreground"
    >
      <div className="mx-auto grid w-full max-w-[1600px] grid-cols-1 items-stretch px-5 md:px-[2.9vw] xl:min-h-[100svh] xl:grid-cols-[minmax(0,1fr)_minmax(20rem,28.75rem)_minmax(0,1fr)] xl:gap-6">
        {/* Left column */}
        <div className="relative z-20 flex min-w-0 flex-col justify-center gap-8 pt-12 pb-10 xl:col-start-1 xl:py-24">
          <p className="inline-flex items-center gap-2 font-mono text-[14px] uppercase tracking-[0.08em] text-muted-foreground">
            <span className="inline-flex items-center md:justify-start rounded border border-current/30 bg-transparent px-1.5 py-0.5 leading-none">
              01
            </span>
            <span>About</span>
          </p>

          <h2 className="text-[clamp(1.875rem,6vw,2.25rem)] leading-[1.05] md:text-[clamp(2.25rem,4.3vw,3.75rem)]">
            The Machines make it fast. I Make it GOOD
          </h2>

          <div className="w-full space-y-3 text-[15px] font-uncut leading-relaxed text-muted-foreground xl:max-w-md">
            <Highlight
              className="text-[17px] leading-relaxed text-muted-foreground"
              text=" [[I'm Arya]], a part of GenZ. Part of a generation that's
            growing up alongside technology, sometimes struggling to keep up
            with it. People say AI will replace us. [[Will it replace me? Yes.]]
            So I build with it, and I work faster and deliver more. I'm
            an AI/ML engineer specializing in [[Agentic AI and RAG pipelines]]. I
            build systems that can see, understand, and reason about the world
            around them. 
          One of my major projects is [[SwinEVDNet]]. An uncertainty-aware deep learning model used for brain tumor segmentation in MRI scans."
            />
          </div>
          <dl className="grid w-full grid-cols-3 gap-3 border-t border-border pt-6 xl:max-w-md">
            {STATS.map((stat) => (
              <div key={stat.label}>
                <dt className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted-foreground">
                  {stat.label}
                </dt>
                <dd className="mt-1 text-[clamp(1.875rem,3vw,2.25rem)]">{stat.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Lanyard spans the section on wide screens, behind the side columns. */}
        <div className="relative z-15 order-first h-[clamp(22rem,70svh,35rem)] w-full xl:absolute xl:inset-0 xl:order-none xl:h-full">
          <Lanyard
            frontImage={isLight ? "/Me/light-theme-front.webp" : "/Me/dark-theme-front.webp"}
            backImage={isLight ? "/Me/light-theme-back.webp" : "/Me/dark-theme-back.webp"}
            frontImageCrop={isLight ? LIGHT_LANYARD_FRONT_CROP : DARK_LANYARD_FRONT_CROP}
            imageFit={isLight ? "cover" : "contain"}
            cardColor={isLight ? "#e8ecf2" : "#151515"}
            finish="matte"
            orientation="portrait"
            strapColor="#111111"
            metal="silver"
            anchor="center"
            size={mobile ? 0.62 : 0.45}
            strapLength={0.35}
          />
        </div>

        {/* Right column */}
        <div className="relative z-20 flex min-w-0 flex-col items-start gap-6 pb-12 text-left xl:col-start-3 xl:items-end xl:justify-start xl:gap-8 xl:py-24 xl:pl-6 xl:text-right">
          {/* Invisible copy of the left column's "01 About" label, so both headings start level */}
          <div aria-hidden className="invisible hidden xl:block">
            <p className="inline-flex items-center gap-2 font-mono text-[14px] uppercase tracking-[0.08em]">
              <span className="inline-flex items-center rounded border border-current/30 px-1.5 py-0.5 leading-none">
                01
              </span>
              <span>About</span>
            </p>
          </div>

          <h2 className="text-[clamp(1.875rem,6vw,2.25rem)] leading-[1.05] md:text-[clamp(2.25rem,4.3vw,3.75rem)] xl:mt-14">
            Want to see more of who I am?
          </h2>

          <MagneticButton
            href="/about-more"
            onClick={openAboutMore}
            strength={0.08}
            bounce={0}
            radius={8}
            labelDepth={0.05}
            fill="var(--about-button-fill)"
            fillText="var(--about-button-ink)"
            className="min-h-12 min-w-11 max-w-full border border-border px-5 py-3 font-mono text-xs tracking-[0.1em] text-foreground uppercase outline-none [--about-button-fill:#d4af37] [--about-button-ink:#171717] [html[data-theme=light]_&]:[--about-button-fill:#0b1f3a] [html[data-theme=light]_&]:[--about-button-ink:#ffffff] hover:border-[var(--about-button-fill)] focus-visible:border-[var(--about-button-fill)] focus-visible:bg-[var(--about-button-fill)] focus-visible:text-[var(--about-button-ink)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring active:bg-[var(--about-button-fill)] active:text-[var(--about-button-ink)] motion-reduce:[&>span:first-child]:transition-none"
            labelClassName="min-w-0 max-w-full gap-3 whitespace-normal text-left motion-reduce:transition-none"
          >
            <span className="min-w-0 break-words">More about me</span>
            <ArrowUpRight aria-hidden="true" size={16} className="shrink-0" />
          </MagneticButton>

          {/* Status pill, with extra space above it */}
          <div className="flex w-fit max-w-full items-center self-start gap-2.5 rounded-full border border-border px-3.5 py-1.5 xl:mt-20 xl:self-center">
            <span className="relative flex h-2 w-2 shrink-0">
              <span className="absolute inline-flex h-full w-full motion-safe:animate-ping rounded-full bg-primary opacity-60" />
              <span className="relative inline-flex h-2 w-3 rounded-full bg-primary" />
            </span>
            <span className="min-w-0 break-words font-mono text-[12px] uppercase tracking-[0.10em] text-muted-foreground backdrop-blur-lg">
              Open to internships and full-time opportunities
            </span>
          </div>
        </div>
      </div>
      <WaveDivider animate={motion} />
    </section>
  );
}
