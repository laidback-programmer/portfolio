"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { useMediaQuery } from "@/lib/use-media-query";
import {IBM_Plex_Mono } from "next/font/google";
// top of the file: delete the old BigWord function and add

import { RotatingBigWord } from "@/components/ui/rotating-bigword";

// Change to { Socials } / { MusicPlayer } if your files use named exports
import { MagneticButton } from "@/components/magnetic-button";
import type { IconType } from "react-icons";
import { FaLinkedin } from "react-icons/fa6";
import { SiGithub, SiHackerrank, SiInstagram, SiLeetcode, SiX } from "react-icons/si";
import { MusicPlayer } from "@/components/Music/music_player";
const mono = IBM_Plex_Mono({ subsets: ["latin"], weight: "400" });

type Hero4Social = {
  label: string;
  icon: IconType;
  href: string;
  /** Magnetic hover fill: any CSS color or gradient. Edit here to recolor it. */
  color: string;
  /** Icon color used only over the hover fill, to keep the logo legible. */
  iconColor: string;
};

// These settings belong only to Hero4. Hero3 keeps its original socials.
export const HERO4_SOCIALS: Hero4Social[] = [
  {
    label: "LinkedIn",
    icon: FaLinkedin,
    href: "https://www.linkedin.com/in/arya-kant-rajvanshi-141bbb28a",
    color: "#0a66c2",
    iconColor: "#FFFFFF",
  },
  {
    label: "GitHub",
    icon: SiGithub,
    href: "https://github.com/laidback-programmer",
    color: "#464545",
    iconColor: "#FFFFFF",
  },
  {
    label: "Instagram",
    icon: SiInstagram,
    href: "https://instagram.com/YOUR_USERNAME",
    color: "linear-gradient(135deg, #833AB4, #E1306C, #FCAF45)",
    iconColor: "#FFFFFF",
  },
  {
    label: "LeetCode",
    icon: SiLeetcode,
    href: "https://leetcode.com/u/YOUR_USERNAME",
    color: "#FFA116",
    iconColor: "#181717",
  },
  {
    label: "HackerRank",
    icon: SiHackerrank,
    href: "https://www.hackerrank.com/profile/YOUR_USERNAME",
    color: "#00EA64",
    iconColor: "#181717",
  },
  {
    label: "Twitter",
    icon: SiX,
    href: "https://x.com/aryarajishere",
    // Resume has no platform logo; use an editable neutral document color.
    color: "#64748B",
    iconColor: "#FFFFFF",
  },
];

export const HERO4_MAGNETIC_OPTIONS = {
  strength: 0.8, // Very small pull; set to 0 to disable movement entirely.
  bounce: 0.2,
  radius: 8,
  labelDepth: 0,
};

function FloatingSocials({ className = "" }: { className?: string }) {
  return (
    <nav aria-label="Social links" className={`w-full max-w-xl ${className}`}>
      <ul className="grid w-full grid-cols-6 items-center gap-x-0 min-[375px]:gap-x-2 sm:gap-x-6.5 md:gap-x-0 lg:gap-x-2.5">
        {HERO4_SOCIALS.map(({ label, icon: Icon, href, color, iconColor }) => (
          <li key={label} className="min-w-0">
            <MagneticButton
              {...HERO4_MAGNETIC_OPTIONS}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={label}
              title={label}
              fill={color}
              fillText={iconColor}
              className="mx-auto flex aspect-square min-h-11 min-w-11 w-full max-w-16 rounded-full border border-background bg-transparent text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-foreground md:max-w-20"
              labelClassName="h-full w-full justify-center"
            >
              <Icon aria-hidden="true" className="h-auto w-[50%] max-w-14" />
            </MagneticButton>
          </li>
        ))}
      </ul>
    </nav>
  );
}

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(onChange: () => void) {
  const query = window.matchMedia(REDUCED_MOTION);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

/** Re-renders when <html data-theme="..."> changes */
function subscribeTheme(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
  return () => observer.disconnect();
}

/** SVG text keeps the same proportions on every screen size */

const VB_W = 1440;
const VB_H = 160;
const BASE = 80; // the flat line the curve passes through while flipping
const CURVE_DEPTH = 70; // how far the curve bends each way (keep it under BASE)

// d > 0 is a dome, d = 0 is flat, d < 0 is a bowl (open lines, no fill)
const frontLine = (d: number) =>
  `M0 ${BASE + d} Q${VB_W / 2} ${BASE - 3 * d} ${VB_W} ${BASE + d}`;

const backLine = (d: number) =>
  `M0 ${BASE + d * 0.6 - 14} C480 ${BASE - d * 2.6 - 14} 960 ${BASE + d * 2.2 - 14} ${VB_W} ${BASE + d - 14}`;

const smooth = (t: number) => t * t * (3 - 2 * t);

/** Curved line at the bottom of the hero that flips upside down as you scroll */
function CurveDivider({ animate }: { animate: boolean }) {
  const holderRef = useRef<HTMLDivElement>(null);
  const backRef = useRef<SVGPathElement>(null);
  const frontRef = useRef<SVGPathElement>(null);

  useEffect(() => {
    const section = holderRef.current?.parentElement;
    if (!section) return;

    // Writes straight to the DOM, so there are no re-renders while scrolling
    const paint = (progress: number) => {
      const d = CURVE_DEPTH * (1 - 2 * smooth(progress));
      backRef.current?.setAttribute("d", backLine(d));
      frontRef.current?.setAttribute("d", frontLine(d));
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
    window.addEventListener("resize", onScroll);

    return () => {
      cancelAnimationFrame(frame);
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
        viewBox={`0 0 ${VB_W} ${VB_H}`}
        preserveAspectRatio="none"
        className="block h-full w-full overflow-visible"
      >
        <path
          ref={backRef}
          d={backLine(CURVE_DEPTH)}
          fill="none"
          strokeWidth={1.5}
          vectorEffect="non-scaling-stroke"
          style={{ stroke: "#D4AF37" }}
        />
        <path
          ref={frontRef}
          d={frontLine(CURVE_DEPTH)}
          fill="none"
          strokeWidth={2}
          vectorEffect="non-scaling-stroke"
          style={{ stroke: "var(--muted-foreground)" }}
        />
      </svg>
    </div>
  );
}

export default function Hero4() {
  // Respect the user's "reduce motion" system setting
  const prefersReduced = useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia(REDUCED_MOTION).matches, // browser
    () => false, // server
  );
  const motion = !prefersReduced; // true = animations on, false = off
  const desktopMotion = useMediaQuery("(min-width: 48rem) and (hover: hover) and (pointer: fine)") && motion;
  const sectionRef = useRef<HTMLElement>(null);

  // true = light theme. Read straight from <html data-theme>, no copy in state
  const knob = useSyncExternalStore(
    subscribeTheme,
    () => document.documentElement.dataset.theme === "light",
    () => false, // server: dark is the default
  );

  const dotRef = useRef<HTMLDivElement>(null);
  const tailRef = useRef<HTMLDivElement>(null);

  const toggleTheme = (event: React.MouseEvent<HTMLButtonElement>) => {
    const root = document.documentElement;
    const next = root.dataset.theme === "light" ? "dark" : "light";
    const applyTheme = () => {
      root.dataset.theme = next;
      try {
        localStorage.setItem("theme", next);
      } catch {}
    };

    const doc = document as Document & {
      startViewTransition?: (update: () => void) => {
        ready: Promise<void>;
        finished: Promise<void>;
      };
    };

    if (!doc.startViewTransition || window.matchMedia(REDUCED_MOTION).matches) {
      applyTheme();
      return;
    }

    const rect = event.currentTarget.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const radius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y),
    );

    try {
      const transition = doc.startViewTransition(applyTheme);
      void transition.ready.then(() => {
        root.animate(
          {
            clipPath: [
              `circle(${Math.min(rect.width, rect.height) / 2}px at ${x}px ${y}px)`,
              `circle(${radius}px at ${x}px ${y}px)`,
            ],
          },
          {
            duration: 400,
            easing: "ease-out",
            pseudoElement: "::view-transition-new(root)",
          },
        );
      }).catch(() => {});
      void transition.finished.catch(() => {});
    } catch {
      applyTheme();
    }
  };

  // Cursor dot (updates the DOM directly, so no re-renders)
  useEffect(() => {
    if (!desktopMotion) return;

    let targetX = 0;
    let targetY = 0;
    let lagX = 0;
    let lagY = 0;

    let dotVisible = false;
    let tailVisible = false;
    let rafId = 0;
    let lastTime = 0;

    const TAIL_MAX_PX = 28;
    const TAIL_HALF_H = 3; // Half of tail height (6px)
    const DOT_HALF = 6; // Half of dot size (12px)
    const DECAY = 18; // Higher = shorter, snappier tail

    const hideAll = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      if (dotVisible && dotRef.current) {
        dotRef.current.style.opacity = "0";
        dotVisible = false;
      }
      if (tailVisible && tailRef.current) {
        tailRef.current.style.opacity = "0";
        tailVisible = false;
      }
    };

    const tick = (now: number) => {
      const tail = tailRef.current;
      if (!tail) {
        rafId = 0;
        return;
      }

      // Clamp dt so switching tabs doesn't cause a huge jump
      const dt = lastTime ? Math.min((now - lastTime) * 0.001, 0.05) : 1 / 60;
      lastTime = now;

      // Frame-rate–independent exponential smoothing
      const alpha = 1 - Math.exp(-DECAY * dt);
      lagX += (targetX - lagX) * alpha;
      lagY += (targetY - lagY) * alpha;

      const dx = targetX - lagX;
      const dy = targetY - lagY;
      const distSq = dx * dx + dy * dy;

      if (distSq < 0.0625) {
        // Settled (< 0.25px): snap, hide tail, and stop the loop until next move
        lagX = targetX;
        lagY = targetY;
        if (tailVisible) {
          tail.style.opacity = "0";
          tailVisible = false;
        }
        rafId = 0;
        lastTime = 0;
        return;
      }

      const dist = Math.sqrt(distSq);
      const angle = Math.atan2(dy, dx);
      const scaleX = dist < TAIL_MAX_PX ? dist / TAIL_MAX_PX : 1;

      if (!tailVisible) {
        tail.style.opacity = "1";
        tailVisible = true;
      }

      tail.style.transform =
        `translate3d(${targetX - TAIL_MAX_PX}px, ${targetY - TAIL_HALF_H}px, 0) ` +
        `rotate(${angle}rad) scaleX(${scaleX})`;

      rafId = requestAnimationFrame(tick);
    };

    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || !visible || document.hidden) return;

      targetX = e.clientX;
      targetY = e.clientY;

      const dot = dotRef.current;
      if (dot) {
        if (!dotVisible) {
          lagX = targetX;
          lagY = targetY;
          dot.style.opacity = "1";
          dotVisible = true;
        }
        dot.style.transform = `translate3d(${targetX - DOT_HALF}px, ${targetY - DOT_HALF}px, 0)`;
      }

      if (!rafId) {
        lastTime = 0;
        rafId = requestAnimationFrame(tick);
      }
    };

    let visible = true;
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (!visible) hideAll();
    });
    if (sectionRef.current) observer.observe(sectionRef.current);
    document.addEventListener("visibilitychange", hideAll);
    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("mouseleave", hideAll);
    window.addEventListener("blur", hideAll);

    return () => {
      window.removeEventListener("pointermove", move);
      document.removeEventListener("mouseleave", hideAll);
      window.removeEventListener("blur", hideAll);
      document.removeEventListener("visibilitychange", hideAll);
      observer.disconnect();
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [desktopMotion]);

  return (
    <section ref={sectionRef} className="relative isolate flex min-h-[calc(100svh-var(--site-navbar-height))] w-full min-w-0 flex-col overflow-hidden font-nevera text-hero-fg">
      {/* Faint sparkle above the toggle */}
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="pointer-events-none absolute bottom-[calc(10rem+6rem)] right-[6%] hidden h-12 w-12 md:block"
        style={{
          color: "var(--hero-sparkle)",
          filter: "drop-shadow(0 0 10px var(--hero-sparkle-glow))",
        }}
      >
        <path
          d="M12 0c.8 6.6 5.4 11.2 12 12-6.6.8-11.2 5.4-12 12-.8-6.6-5.4-11.2-12-12C6.6 11.2 11.2 6.6 12 0z"
          fill="currentColor"
        />
      </svg>

      {desktopMotion && (
        <>
          <div
            ref={tailRef}
            aria-hidden="true"
            className="pointer-events-none fixed left-0 top-0 z-[9999] h-1.5 w-7 origin-right rounded-full bg-gradient-to-l from-current to-transparent opacity-0 will-change-[transform,opacity] [contain:layout_style]"
          />
          <div
            ref={dotRef}
            aria-hidden="true"
            className="pointer-events-none fixed left-0 top-0 z-[9999] h-3 w-3 rounded-full bg-current opacity-0 will-change-[transform,opacity] [contain:layout_style]"
          />
        </>
      )}

      {/* Hero content */}
      <div className="flex flex-1 flex-col justify-center gap-6 px-5 py-12 md:gap-[2.6vw] md:px-0 md:py-35">
        <h1 className="sr-only">Software Developer</h1>

        {/* Row 1: SOFTWARE + socials */}
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:gap-0 md:pl-[2.9vw] md:pr-[3.2vw]">
          <RotatingBigWord
            words={["SOFTWARE", "AI/ML"]}
            baseWidth={804}
            className="w-full md:w-[53.1vw]"
          />
          <div className="flex min-w-0 flex-1 items-center justify-start md:justify-center md:pl-[3vw]">
            <FloatingSocials />
          </div>
        </div>

        {/* Row 2: music player + DEVELOPER */}
        <div className="flex flex-col gap-8 md:flex-row md:items-center md:justify-between md:gap-0 md:pr-[3.2vw]">
          <div className="order-2 w-full min-w-0 max-w-md md:order-1 md:ml-[3vw] md:w-[34vw] md:max-w-none lg:ml-[6vw] lg:w-[29.4vw]">
            <MusicPlayer />
          </div>
          {/* Row 2 */}
          <RotatingBigWord
            words={["DEVELOPER", "ENGINEER"]}
            baseWidth={841}
            startDelay={0} // both rotate together; use 1500 for one after the other
            className="order-1 w-full md:order-2 md:w-[55.5vw]"
          />
        </div>
      </div>

      {/* Footer */}
      <footer className="flex flex-wrap items-end justify-between gap-4 px-5 pb-7 md:px-[2.9vw]">
        <p
          className={`${mono.className} text-[11px] uppercase leading-[15px] tracking-[0.08em] text-hero-muted`}
        >
          Pursuing my bachelor in CSE(AIML) from MIET
          <br />
          UP, India
        </p>

        <div className="flex flex-col items-end gap-5">
          {/* Light / dark theme switch */}
          <button
            type="button"
            role="switch"
            aria-checked={knob}
            aria-label="Toggle light and dark theme"
            onClick={toggleTheme}
            className="relative touch-manipulation h-11 w-[54px] rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-hero-fg"
          >
            <span aria-hidden="true" className="absolute inset-x-0 top-1/2 h-[29px] -translate-y-1/2 rounded-full border border-hero-muted bg-hero-surface shadow-md transition-shadow duration-150 hover:shadow-lg motion-reduce:transition-none">
            <span
              className={`absolute left-[3px] top-[2px] h-[23px] w-[23px] rounded-full bg-[radial-gradient(circle_at_35%_30%,var(--hero-knob-hi),var(--hero-knob-lo)_60%)] shadow-sm transition-transform duration-150 ease-out motion-reduce:transition-none ${
                knob
                  ? "translate-x-[23px] scale-105"
                  : "translate-x-0 scale-100"
              }`}
            />
            </span>
          </button>

          <a
            href="#about"
            className={`${mono.className} flex min-h-11 min-w-11 items-center gap-2 text-[11px] uppercase tracking-wide text-hero-muted`}
          >
            Scroll
            {/* <span aria-hidden="true" className={motion ? "animate-bounce" : ""}>
              ↓
            </span> */}
          </a>
        </div>
      </footer>
      <CurveDivider animate={desktopMotion} />
    </section>
  );
}
