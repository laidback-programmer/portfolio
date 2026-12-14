"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  useTransition,
  type ReactNode,
} from "react";
import { motion } from "motion/react";
import { serif } from "@/lib/serif";

type TransitionRequest = {
  label: string;
  update: () => void;
  origin?: { x: number; y: number };
  /** Keep this page above the destination, then slide it up to uncover it. */
  outgoingPage?: HTMLElement;
};

type Panel = TransitionRequest & {
  phase: "in" | "covered" | "out";
  source: string;
  snapshot?: { element: HTMLElement; background: string };
};

const TransitionContext = createContext<
  ((request: TransitionRequest) => void) | null
>(null);

export function useTransitionPanel() {
  const run = useContext(TransitionContext);
  if (!run) throw new Error("useTransitionPanel requires a TransitionPanelProvider");
  return run;
}

export function TransitionPanelProvider({ children }: { children: ReactNode }) {
  const [panel, setPanel] = useState<Panel | null>(null);
  const [isPending, startTransition] = useTransition();
  const busy = useRef(false);

  const run = useCallback((request: TransitionRequest) => {
    if (busy.current) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      request.update();
      return;
    }

    busy.current = true;
    let snapshot: Panel["snapshot"];
    if (request.outgoingPage) {
      const page = request.outgoingPage;
      const bounds = page.getBoundingClientRect();
      const element = page.cloneNode(true) as HTMLElement;
      element.inert = true;
      Object.assign(element.style, {
        position: "absolute",
        top: `${bounds.top}px`,
        left: `${bounds.left}px`,
        width: `${bounds.width}px`,
        height: `${bounds.height}px`,
        margin: "0",
      });
      snapshot = { element, background: getComputedStyle(page).backgroundColor };
    }
    setPanel({
      ...request,
      phase: snapshot ? "covered" : "in",
      source: window.location.pathname,
      snapshot,
    });
    // The snapshot lives in this persistent layout while the route underneath changes.
    if (snapshot) startTransition(request.update);
  }, [startTransition]);

  // Keep the cover up while React commits the new route or contact view.
  useEffect(() => {
    if (panel?.phase !== "covered" || isPending) return;

    const frame = requestAnimationFrame(() => setPanel({ ...panel, phase: "out" }));
    return () => cancelAnimationFrame(frame);
  }, [panel, isPending]);

  function completeAnimation() {
    if (panel?.phase === "in") {
      setPanel({ ...panel, phase: "covered" });
      if (panel.source === window.location.pathname) startTransition(panel.update);
    } else if (panel?.phase === "out") {
      busy.current = false;
      setPanel(null);
    }
  }

  const origin = panel?.origin;
  const center = origin ? `${origin.x}px ${origin.y}px` : undefined;
  const covered = origin ? { clipPath: `circle(150vmax at ${center})` } : { y: "0%" };
  const radialHidden = { clipPath: `circle(0vmax at ${center})` };
  const before = origin ? radialHidden : { y: "100%" };
  const after = origin ? radialHidden : { y: "-100%" };
  const snapshot = panel?.snapshot;

  return (
    <TransitionContext value={run}>
      {children}
      {snapshot ? (
        <div aria-hidden="true" className="fixed inset-0 z-[66] overflow-hidden">
          <motion.div
            className="absolute inset-0 overflow-hidden"
            style={{ backgroundColor: snapshot.background }}
            initial={{ y: "0%" }}
            animate={{ y: panel?.phase === "out" ? "-100%" : "0%" }}
            transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
            onAnimationComplete={completeAnimation}
          >
            <div ref={(node) => { node?.replaceChildren(snapshot.element); }} />
          </motion.div>
        </div>
      ) : panel && (
        <div aria-hidden="true" className="fixed inset-0 z-[80] overflow-hidden">
          <motion.div
            className="absolute inset-0 grid place-items-center bg-foreground px-4 text-center text-background"
            initial={before}
            animate={panel.phase === "out" ? after : covered}
            transition={{ duration: 0.65, ease: [0.76, 0, 0.24, 1] }}
            onAnimationComplete={completeAnimation}
          >
            <span className={`${serif.className} min-w-0 max-w-full break-words italic ${origin ? "text-[clamp(2.25rem,9vw,4.5rem)]" : "text-[clamp(3rem,6vw,4.5rem)]"}`}>
              {panel.label}
            </span>
          </motion.div>
        </div>
      )}
    </TransitionContext>
  );
}
