"use client";

import { useCallback, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useTransitionPanel } from "@/components/Transition/transition-panel";

type EmptyProps = {
  /** Called when the close button is clicked or Escape is pressed. */
  onClose?: () => void;
};

export default function Empty({ onClose }: EmptyProps) {
  const router = useRouter();
  const runTransition = useTransitionPanel();
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const closing = useRef(false);

  const close = useCallback((origin?: { x: number; y: number }) => {
    if (closing.current) return;
    closing.current = true;
    const finish = () => {
      if (onClose) onClose();
      else router.replace("/#about");
    };
    const bounds = closeButtonRef.current?.getBoundingClientRect();
    runTransition({
      label: "Welcome",
      origin: origin ?? (bounds ? { x: bounds.left + bounds.width / 2, y: bounds.top + bounds.height / 2 } : undefined),
      update: finish,
    });
  }, [onClose, router, runTransition]);

  useEffect(() => {
    router.prefetch("/");
  }, [router]);

  // Escape key = same as clicking the close button
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !e.defaultPrevented &&
          !document.documentElement.matches(".contact-open, .nav-open")) {
        e.preventDefault();
        close();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [close]);

  // Remember where the pointer enters/leaves so the reveal grows from that point
  const setOrigin = (e: React.PointerEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--x", `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty("--y", `${e.clientY - rect.top}px`);
  };

  return (
    <main className="relative flex min-h-[calc(100svh-var(--site-navbar-height))] w-full min-w-0 items-center justify-center overflow-hidden bg-white px-5 pt-24 pb-[max(4rem,env(safe-area-inset-bottom))] text-neutral-900 sm:px-6 sm:pt-28 sm:pb-28 [html:not([data-theme=light])_&]:bg-neutral-950 [html:not([data-theme=light])_&]:text-neutral-100">
      <style>{`
        @keyframes nv-drift { to { background-position: 48px 48px; } }
        @keyframes nv-load  { 0% { transform: translateX(-100%); } 100% { transform: translateX(260%); } }
        @keyframes nv-blink { 50% { opacity: 0; } }
        .nv-drift { animation: nv-drift 6s linear infinite; }
        .nv-load  { animation: nv-load 1.6s ease-in-out infinite; }
        .nv-blink { animation: nv-blink 1s steps(1) infinite; }
        @media (prefers-reduced-motion: reduce) {
          .nv-drift, .nv-load, .nv-blink { animation: none; }
        }
      `}</style>

      {/* Drifting grid background */}
      <div
        aria-hidden
        className="nv-drift pointer-events-none absolute inset-0
          bg-[linear-gradient(to_right,rgba(0,0,0,0.09)_1px,transparent_1px),linear-gradient(to_bottom,rgba(0,0,0,0.09)_1px,transparent_1px)]
          [html:not([data-theme=light])_&]:bg-[linear-gradient(to_right,rgba(255,255,255,0.09)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.09)_1px,transparent_1px)]
          bg-[size:48px_48px]
          [mask-image:radial-gradient(ellipse_at_center,black_35%,transparent_75%)]"
      />

      {/* Close button (top right) */}
      <button
        ref={closeButtonRef}
        type="button"
        onClick={event => close(event.detail === 0 ? undefined : { x: event.clientX, y: event.clientY })}
        onPointerEnter={setOrigin}
        onPointerLeave={setOrigin}
        aria-keyshortcuts="Escape"
        className="group absolute right-5 top-4 z-20 min-h-11 min-w-11 overflow-hidden rounded-none border border-neutral-900 bg-transparent font-nevera text-sm uppercase tracking-widest focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900 sm:right-6 sm:top-6 [html:not([data-theme=light])_&]:border-neutral-100 [html:not([data-theme=light])_&]:focus-visible:outline-neutral-100"
      >
        {/* Normal state */}
        <span className="flex min-h-11 items-center justify-center gap-3 px-4 py-2">
          Close
          <kbd className="rounded-none border border-current px-1.5 py-0.5 font-mono text-[10px] leading-none opacity-70">
            ESC
          </kbd>
        </span>

        {/* Inverted colors, revealed as an expanding circle on hover/focus */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 flex items-center gap-3 bg-neutral-900 px-4 py-2 text-white transition-[clip-path] duration-500 ease-out [clip-path:circle(0%_at_var(--x,50%)_var(--y,50%))] group-hover:[clip-path:circle(200%_at_var(--x,50%)_var(--y,50%))] group-focus-visible:[clip-path:circle(200%_at_var(--x,50%)_var(--y,50%))] [html:not([data-theme=light])_&]:bg-neutral-100 [html:not([data-theme=light])_&]:text-neutral-950"
        >
          Close
          <kbd className="rounded-none border border-current px-1.5 py-0.5 font-mono text-[10px] leading-none opacity-70">
            ESC
          </kbd>
        </span>
      </button>

      {/* Center card */}
      <section
        role="status"
        className="relative z-10 w-full min-w-0 max-w-xl border border-neutral-900 bg-white/80 p-5 backdrop-blur-sm sm:p-8 md:p-12 [html:not([data-theme=light])_&]:border-neutral-100 [html:not([data-theme=light])_&]:bg-neutral-950/80"
      >
        {/* Corner marks */}
        <span
          aria-hidden
          className="absolute -left-1.5 -top-1.5 h-3 w-3 border-l-2 border-t-2 border-current"
        />
        <span
          aria-hidden
          className="absolute -right-1.5 -top-1.5 h-3 w-3 border-r-2 border-t-2 border-current"
        />
        <span
          aria-hidden
          className="absolute -bottom-1.5 -left-1.5 h-3 w-3 border-b-2 border-l-2 border-current"
        />
        <span
          aria-hidden
          className="absolute -bottom-1.5 -right-1.5 h-3 w-3 border-b-2 border-r-2 border-current"
        />

        {/* Status label */}
        <div className="mb-8 flex flex-wrap items-center gap-2 font-mono text-xs uppercase tracking-[0.25em] opacity-70">
          <span className="nv-blink inline-block h-2 w-2 shrink-0 bg-current" />
          Under construction
        </div>

        <h1 className="break-words font-nevera text-[clamp(2rem,5.5vw,3.75rem)] leading-[1.05] tracking-tight">
          Work in progress.
          <span className="nv-blink ml-2 inline-block h-[0.75em] w-[0.4em] translate-y-[0.05em] bg-current" />
        </h1>

        <p className="mt-4 break-words font-nevera text-[clamp(1.125rem,3vw,1.5rem)] opacity-70">
          Please come back later.
        </p>

        {/* Indeterminate progress bar */}
        <div className="mt-10 h-2 w-full overflow-hidden border border-current">
          <div className="nv-load h-full w-1/3 bg-current" />
        </div>

        {/* Hazard stripe */}
        <div
          aria-hidden
          className="mt-3 h-3 w-full bg-[repeating-linear-gradient(-45deg,#111_0_10px,#facc15_10px_20px)]"
        />
      </section>
    </main>
  );
}
