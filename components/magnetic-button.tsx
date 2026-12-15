"use client";

import * as React from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

type Common = {
  children: React.ReactNode;
  /** How strongly the button follows the pointer (0–1). */
  strength?: number;
  /** How far outside the button the pull starts, in px. */
  radius?: number;
  /** How much further the label moves than the button, for a sense of depth. */
  labelDepth?: number;
  /** Springiness of the return: 0 = no overshoot, 1 = wobbly. */
  bounce?: number;
  /** Fill circle that grows from the pointer on hover. */
  fill?: string;
  /** Label colour while the fill covers the button. */
  fillText?: string;
  className?: string;
  labelClassName?: string;
};

export type MagneticButtonProps = Common &
  (({ href: string } & Omit<React.ComponentPropsWithoutRef<"a">, "children" | "className">) | ({ href?: undefined } & Omit<React.ComponentPropsWithoutRef<"button">, "children" | "className">));

function subscribeReducedMotion(callback: () => void) {
  const query = window.matchMedia("(prefers-reduced-motion: reduce)");
  query.addEventListener("change", callback);
  return () => query.removeEventListener("change", callback);
}

function useReducedMotion() {
  return React.useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
}

export function MagneticButton({ children, strength = 0.4, radius = 70, labelDepth = 0.5, bounce = 0.5, fill, fillText, className, labelClassName, ...props }: MagneticButtonProps) {
  const reduce = useReducedMotion();
  const ref = React.useRef<HTMLElement>(null);
  const labelRef = React.useRef<HTMLSpanElement>(null);
  const fillRef = React.useRef<HTMLSpanElement>(null);
  const opts = React.useRef({ strength, radius, labelDepth, bounce });
  React.useEffect(() => {
    opts.current = { strength, radius, labelDepth, bounce };
  }, [strength, radius, labelDepth, bounce]);

  React.useEffect(() => {
    const el = ref.current;
    if (!el || reduce) return;
    // A damped spring per axis: position, velocity and the target it's pulled toward.
    const s = { x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0 };
    let raf = 0;
    let running = false;
    let last = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.032, last ? (now - last) / 1000 : 1 / 60);
      last = now;
      const { bounce: b, labelDepth: depth } = opts.current;
      const k = 170;
      const c = 2 * Math.sqrt(k) * (1 - b * 0.75);
      s.vx += (-(s.x - s.tx) * k - s.vx * c) * dt;
      s.vy += (-(s.y - s.ty) * k - s.vy * c) * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      el.style.transform = `translate3d(${s.x.toFixed(2)}px, ${s.y.toFixed(2)}px, 0)`;
      if (labelRef.current) labelRef.current.style.transform = `translate3d(${(s.x * depth).toFixed(2)}px, ${(s.y * depth).toFixed(2)}px, 0)`;
      const settled = Math.abs(s.x - s.tx) + Math.abs(s.y - s.ty) + Math.abs(s.vx) + Math.abs(s.vy) < 0.02;
      if (settled) {
        running = false;
        last = 0;
      } else raf = requestAnimationFrame(tick);
    };
    const kick = () => {
      if (!running) {
        running = true;
        raf = requestAnimationFrame(tick);
      }
    };
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      // Measure the resting box (undo the current pull) so the field doesn't chase itself.
      const r = el.getBoundingClientRect();
      const cx = r.left + r.width / 2 - s.x;
      const cy = r.top + r.height / 2 - s.y;
      const dx = event.clientX - cx;
      const dy = event.clientY - cy;
      const { strength: st, radius: rad } = opts.current;
      const inside = Math.abs(dx) < r.width / 2 + rad && Math.abs(dy) < r.height / 2 + rad;
      const tx = inside ? dx * st : 0;
      const ty = inside ? dy * st : 0;
      if (tx !== s.tx || ty !== s.ty) {
        s.tx = tx;
        s.ty = ty;
        kick();
      }
    };
    const onLeaveWindow = () => {
      s.tx = 0;
      s.ty = 0;
      kick();
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeaveWindow);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeaveWindow);
    };
  }, [reduce]);

  // The fill grows from the side the pointer entered and leaves toward the side it exits.
  const sweep = (event: React.PointerEvent, on: boolean) => {
    const f = fillRef.current;
    if (!f || !fill) return;
    const r = event.currentTarget.getBoundingClientRect();
    f.style.left = `${event.clientX - r.left}px`;
    f.style.top = `${event.clientY - r.top}px`;
    f.style.transform = `translate(-50%, -50%) scale(${on ? 1 : 0})`;
    if (labelRef.current && fillText) labelRef.current.style.color = on ? fillText : "";
  };

  const inner = (
    <>
      {fill && (
        <span
          ref={fillRef}
          aria-hidden="true"
          className="pointer-events-none absolute aspect-square w-[250%] rounded-full transition-transform duration-500 ease-[cubic-bezier(.2,.8,.2,1)]"
          style={{ background: fill, transform: "translate(-50%, -50%) scale(0)", left: "50%", top: "50%" }}
        />
      )}
      <span ref={labelRef} className={cn("relative inline-flex items-center gap-2 transition-colors duration-300 will-change-transform", labelClassName)}>
        {children}
      </span>
    </>
  );
  const classes = cn("relative inline-flex cursor-pointer items-center justify-center overflow-hidden will-change-transform", className);
  const hover = {
    onPointerEnter: (event: React.PointerEvent) => sweep(event, true),
    onPointerLeave: (event: React.PointerEvent) => sweep(event, false),
  };

  if (props.href !== undefined) {
    const { href, ...rest } = props;
    return (
      <a ref={ref as React.Ref<HTMLAnchorElement>} href={href} className={classes} {...hover} {...rest}>
        {inner}
      </a>
    );
  }
  const { type = "button", ...rest } = props as React.ComponentPropsWithoutRef<"button">;
  return (
    <button ref={ref as React.Ref<HTMLButtonElement>} type={type} className={classes} {...hover} {...rest}>
      {inner}
    </button>
  );
}
