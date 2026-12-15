"use client";

// FallingPills.tsx
// npm i matter-js
// npm i -D @types/matter-js
//
// items can be strings or objects:
//   "React"
//   { text: "Flutter", variant: "accent" }          // variant: solid | outline | accent
//   { text: "Firebase", emoji: "🔥" }                // emoji + text
//   { image: "/logos/react.svg" }                    // logo only (round sticker)
//   { text: "Python", image: "/logos/python.svg" }   // logo + text
//   { text: "PyTorch", category: "AI/ML" }           // belongs to a category
//
// categories (optional), e.g. ["AI/ML", "DESIGN"]:
//   Each one becomes a bigger pill. It drops last (lands on top of the pile)
//   and is drawn above the other pills. Tap it and every item with the same
//   `category` is highlighted while the rest are dimmed. Tap it again to clear.
//   The highlight is controlled: pass `activeCategory` + `onCategoryChange`.
import Image from "next/image";
import { useEffect, useRef, type CSSProperties } from "react";
import Matter from "matter-js";
import { useMediaQuery } from "@/lib/use-media-query";

export type PillVariant = "solid" | "outline" | "accent";

export interface PillItemObject {
  text?: string;
  emoji?: string;
  image?: string;
  variant?: PillVariant;
  /** which category this pill belongs to (must match one of `categories`) */
  category?: string;
}

export type PillItem = string | PillItemObject;

export interface FallingPillsProps {
  items: PillItem[];
  /** names of the category pills, e.g. ["AI/ML", "DESIGN"] */
  categories?: string[];
  /** the category that is currently highlighted (null = none) */
  activeCategory?: string | null;
  /** called when a category pill is tapped (null = the active one was tapped again) */
  onCategoryChange?: (category: string | null) => void;
  /** colour per category, e.g. { "AI/ML": "#8b5cf6" }. Missing ones use accentColor */
  categoryColors?: Record<string, string>;
  height?: number | string;
  accentColor?: string;
  showRedrop?: boolean;
}

interface PillModel extends PillItemObject {
  isCategory: boolean;
}

interface PillBody extends Matter.Body {
  el: HTMLSpanElement;
  pillW: number;
  pillH: number;
  entered: boolean;
  isCategory: boolean;
  category?: string;
}

interface SimHandle {
  redrop: () => void;
}

// matter-js attaches these handlers to the Mouse object, but @types/matter-js doesn't declare them
type MatterMouse = Matter.Mouse & {
  mousewheel: EventListener;
  mousedown: EventListener;
  mousemove: EventListener;
  mouseup: EventListener;
};

const MAX_SPEED = 35; // px per step, stops pills from tunnelling through walls
const DROP_GAP = 70; // vertical gap between pills when they spawn above the box
const TAP_MAX_MOVE = 8; // px, a press that moves more than this is a drag, not a tap
const TAP_MAX_TIME = 600; // ms
const PAD = 8; // px, keeps pills off the box edges so the highlight ring isn't clipped

// only these properties animate. never "transform", the physics loop owns it
const TRANSITION =
  "opacity 0.25s ease, box-shadow 0.25s ease, background-color 0.25s ease, color 0.25s ease, border-color 0.25s ease";

const clamp = (v: number, lo: number, hi: number): number =>
  Math.min(Math.max(v, lo), hi);

// longhand border/background props on purpose: mixing shorthand and longhand
// across re-renders makes React warn
const variantStyle = (
  name: PillVariant | undefined,
  accent: string,
): CSSProperties => {
  if (name === "outline")
    return {
      backgroundColor: "transparent",
      color: "inherit",
      borderWidth: 1.5,
      borderStyle: "solid",
      borderColor: "currentColor",
    };
  if (name === "accent")
    return {
      backgroundColor: accent,
      color: "#fff",
      borderWidth: 1,
      borderStyle: "solid",
      borderColor: accent,
    };
  return {
    backgroundColor: "#111827",
    color: "#fff",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#111827",
  };
};

const categoryStyle = (accent: string): CSSProperties => ({
  backgroundColor: accent,
  color: "#fff",
  borderWidth: 1,
  borderStyle: "solid",
  borderColor: accent,
  fontSize: 15,
  fontWeight: 700,
  letterSpacing: "0.08em",
  padding: "12px 24px",
});

export default function FallingPills({
  items,
  categories = [],
  activeCategory = null,
  onCategoryChange,
  categoryColors,
  height = 420,
  accentColor = "#6366f1",
  showRedrop = true,
}: FallingPillsProps) {
  const boxRef = useRef<HTMLDivElement | null>(null);
  const pillRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const sim = useRef<SimHandle | null>(null);
  const small = useMediaQuery("(max-width: 47.999rem)");
  const reduced = useMediaQuery("(prefers-reduced-motion: reduce)");
  const staticLayout = small || reduced;

  // the physics effect reads these, so a highlight change never restarts the simulation
  const activeRef = useRef<string | null>(activeCategory);
  const changeRef = useRef(onCategoryChange);
  useEffect(() => {
    activeRef.current = activeCategory;
    changeRef.current = onCategoryChange;
  });

  const list: PillModel[] = [
    ...items.map(
      (it): PillModel => ({
        ...(typeof it === "string" ? { text: it } : it),
        isCategory: false,
      }),
    ),
    // categories go last, so they drop last and land on top of the pile
    ...categories.map(
      (c): PillModel => ({ text: c, category: c, isCategory: true }),
    ),
  ];
  const signature = JSON.stringify(list); // restart the simulation if items change

  useEffect(() => {
    if (staticLayout) return;
    const {
      Engine,
      Runner,
      Bodies,
      Body,
      Composite,
      Events,
      Mouse,
      MouseConstraint,
      Query,
    } = Matter;

    const box = boxRef.current;
    if (!box) return;

    const els = pillRefs.current.slice(0, list.length);
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const engine = Engine.create();
    const runner = Runner.create();
    let w = box.clientWidth;
    let h = box.clientHeight;
    let walls: Matter.Body[] = [];
    let bodies: PillBody[] = [];
    let mouse: MatterMouse | null = null;
    let started = false;
    let running = false;
    let inView = false;

    // ---------- walls (thick, so fast pills can't pass through) ----------
    const makeWalls = () => {
      Composite.remove(engine.world, walls);
      const t = 200;
      const wall = (x: number, y: number, ww: number, hh: number) =>
        Bodies.rectangle(x, y, ww, hh, { isStatic: true });
      walls = [
        wall(w / 2, h - PAD + t / 2, w + t * 2, t), // floor
        wall(PAD - t / 2, h / 2, t, h * 10), // left
        wall(w - PAD + t / 2, h / 2, t, h * 10), // right
      ];
      Composite.add(engine.world, walls);
    };

    // ---------- put every pill above the box with random tilt ----------
    const drop = () => {
      bodies.forEach((b, i) => {
        b.entered = false;
        Body.setPosition(b, {
          x: PAD + b.pillW / 2 + Math.random() * Math.max(0, w - b.pillW - PAD * 2),
          y: -b.pillH - i * DROP_GAP,
        });
        Body.setVelocity(b, { x: 0, y: 0 });
        Body.setAngle(b, (Math.random() - 0.5) * 1.2);
        Body.setAngularVelocity(b, 0);
      });
    };

    // ---------- keep pills inside the box and moving the right way ----------
    const guard = () => {
      bodies.forEach((b) => {
        const { x, y } = b.position;
        const halfH = b.pillH / 2;

        // 1) cap speed
        const { x: vx, y: vy } = b.velocity;
        const speed = Math.hypot(vx, vy);
        if (speed > MAX_SPEED) {
          Body.setVelocity(b, {
            x: (vx * MAX_SPEED) / speed,
            y: (vy * MAX_SPEED) / speed,
          });
        }

        // 2) once a pill has entered the box, it can never leave through the top
        if (!b.entered && y - halfH > 0) b.entered = true;
        if (b.entered && y < halfH) {
          Body.setPosition(b, { x, y: halfH });
          Body.setVelocity(b, {
            x: b.velocity.x,
            y: Math.max(0, b.velocity.y),
          });
        }

        // 3) if it somehow escaped the sides or the floor, put it back inside
        if (b.entered && (x < 0 || x > w || y > h)) {
          Body.setPosition(b, {
            x: clamp(x, PAD + b.pillW / 2, w - PAD - b.pillW / 2),
            y: y > h ? halfH : clamp(y, halfH, h - PAD - halfH),
          });
          Body.setVelocity(b, { x: 0, y: 0 });
        }
      });
    };

    // ---------- copy physics positions to the DOM ----------
    const render = () => {
      bodies.forEach((b) => {
        b.el.style.visibility = "inherit";
        b.el.style.transform = `translate(${b.position.x - b.pillW / 2}px, ${
          b.position.y - b.pillH / 2
        }px) rotate(${b.angle}rad)`;
      });
    };

    const onAfterUpdate = () => {
      guard();
      render();
    };
    Events.on(engine, "afterUpdate", onAfterUpdate);

    // ---------- run / pause ----------
    const play = () => {
      if (running || reduceMotion || !started || !inView || document.hidden || document.documentElement.matches(".contact-open, .nav-open")) return;
      Runner.run(runner, engine);
      running = true;
    };
    const pause = () => {
      if (!running) return;
      Runner.stop(runner);
      running = false;
    };

    // reduced motion: simulate off-screen and show the settled pile
    const settle = () => {
      drop();
      for (let i = 0; i < 600; i++) Engine.update(engine, 1000 / 60);
    };

    // ---------- tap on a category pill ----------
    // plain pointer events + Query.point, so taps also work on touch screens
    // and with reduced motion (where there is no drag handling at all)
    const toLocal = (e: PointerEvent) => {
      const r = box.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const hit = (p: Matter.Vector): PillBody | null => {
      const hits = Query.point(bodies, p) as PillBody[];
      return hits.find((b) => b.isCategory) ?? hits[0] ?? null;
    };

    let down: { x: number; y: number; t: number; body: PillBody } | null = null;
    const onPointerDown = (e: PointerEvent) => {
      const p = toLocal(e);
      const body = hit(p);
      down =
        body && body.isCategory
          ? { x: p.x, y: p.y, t: performance.now(), body }
          : null;
    };
    const onPointerUp = (e: PointerEvent) => {
      const d = down;
      down = null;
      if (!d) return;
      const p = toLocal(e);
      const moved = Math.hypot(p.x - d.x, p.y - d.y);
      if (moved > TAP_MAX_MOVE || performance.now() - d.t > TAP_MAX_TIME) return;
      const cat = d.body.category ?? null;
      changeRef.current?.(activeRef.current === cat ? null : cat);
    };
    const onPointerCancel = () => {
      down = null;
    };
    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      box.style.cursor = hit(toLocal(e))?.isCategory ? "pointer" : "grab";
    };
    box.addEventListener("pointerdown", onPointerDown);
    box.addEventListener("pointerup", onPointerUp);
    box.addEventListener("pointercancel", onPointerCancel);
    box.addEventListener("pointermove", onPointerMove);

    // ---------- first start (when the section is visible) ----------
    const start = () => {
      if (started) return;
      started = true;

      bodies = els.flatMap((el, i) => {
        const model = list[i];
        if (!el || !model) return [];
        const pw = el.offsetWidth;
        const ph = el.offsetHeight;
        const b = Bodies.rectangle(0, 0, pw, ph, {
          chamfer: { radius: Math.min(pw, ph) / 2 - 1 }, // pill / circle shape
          restitution: 0.4,
          friction: 0.2,
          frictionAir: 0.01,
        }) as PillBody;
        b.el = el;
        b.pillW = pw;
        b.pillH = ph;
        b.entered = false;
        b.isCategory = model.isCategory;
        b.category = model.category;
        return [b];
      });

      makeWalls();
      Composite.add(engine.world, bodies);

      if (!reduceMotion) {
        // drag & throw (mouse only, so touch users can still scroll the page)
        const m = Mouse.create(box) as MatterMouse;
        mouse = m;
        box.removeEventListener("wheel", m.mousewheel);
        box.removeEventListener("DOMMouseScroll", m.mousewheel);
        box.removeEventListener("touchstart", m.mousedown);
        box.removeEventListener("touchmove", m.mousemove);
        box.removeEventListener("touchend", m.mouseup);
        const mc = MouseConstraint.create(engine, { mouse: m });
        mc.constraint.stiffness = 0.2;
        Composite.add(engine.world, mc);
        drop();
      } else {
        settle();
      }
    };

    sim.current = {
      redrop: () => {
        if (!started) { start(); play(); return; }
        if (reduceMotion) settle();
        else {
          drop();
          play();
        }
      },
    };

    // start when 40% visible, pause when fully off-screen
    const io = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        if (entry.intersectionRatio >= 0.4) {
          start();
          play();
        } else if (!entry.isIntersecting) {
          pause();
        }
      },
      { threshold: [0, 0.4] },
    );
    io.observe(box);

    // keep walls matching the container size
    const ro = new ResizeObserver(() => {
      w = box.clientWidth;
      h = box.clientHeight;
      if (started) {
        makeWalls();
        bodies.forEach((body) => {
          if (!body.entered) return;
          Body.setPosition(body, {
            x: clamp(body.position.x, PAD + body.pillW / 2, w - PAD - body.pillW / 2),
            y: clamp(body.position.y, body.pillH / 2, h - PAD - body.pillH / 2),
          });
        });
        render();
        if (reduceMotion) settle();
      }
    });
    ro.observe(box);
    const mo = new MutationObserver(() => {
      if (document.documentElement.matches(".contact-open, .nav-open")) pause();
      else play();
    });
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    const onVisibility = () => {
      if (document.hidden) pause();
      else play();
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      io.disconnect();
      ro.disconnect();
      mo.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      pause();
      box.removeEventListener("pointerdown", onPointerDown);
      box.removeEventListener("pointerup", onPointerUp);
      box.removeEventListener("pointercancel", onPointerCancel);
      box.removeEventListener("pointermove", onPointerMove);
      if (mouse) {
        box.removeEventListener("mousemove", mouse.mousemove);
        box.removeEventListener("mousedown", mouse.mousedown);
        box.removeEventListener("mouseup", mouse.mouseup);
      }
      Events.off(engine, "afterUpdate", onAfterUpdate);
      Composite.clear(engine.world, false);
      Engine.clear(engine);
      sim.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signature, staticLayout]);

  // each category can have its own colour, anything without one uses accentColor
  const colorOf = (cat?: string) =>
    (cat && categoryColors?.[cat]) || accentColor;
  const ring = (c: string) => `0 0 0 3px ${c}, 0 10px 24px rgba(0, 0, 0, 0.3)`;
  const categoryRing = (c: string) =>
    `0 0 0 3px #fff, 0 0 0 6px ${c}, 0 10px 24px rgba(0, 0, 0, 0.3)`;

  return (
    <div style={{ width: "100%" }}>
      <div
        ref={boxRef}
        className={staticLayout ? "flex flex-wrap content-start items-start gap-3 p-2" : undefined}
        style={{
          position: "relative",
          width: "100%",
          height: staticLayout ? "auto" : height,
          overflow: "hidden",
          touchAction: "pan-y",
          cursor: "grab",
        }}
      >
        {list.map((it, i) => {
          const iconOnly = !it.text;
          const iconSize = iconOnly ? 40 : 24;

          // highlight: the active category pill + its items stand out, everything else fades
          const color = colorOf(it.category);
          const hasActive = activeCategory !== null;
          const selected = hasActive && it.category === activeCategory;
          let emphasis: CSSProperties = {};
          if (selected) {
            emphasis = it.isCategory
              ? { boxShadow: categoryRing(color) }
              : {
                  backgroundColor: color,
                  color: "#fff",
                  borderColor: color,
                  boxShadow: ring(color),
                };
          } else if (hasActive) {
            emphasis = { opacity: it.isCategory ? 0.5 : 0.2 };
          }

          return (
            <span
              key={`${it.isCategory ? "cat" : "pill"}-${it.text || it.emoji || it.image}-${i}`}
              ref={(el) => {
                pillRefs.current[i] = el;
              }}
              role={it.isCategory ? "button" : undefined}
              tabIndex={it.isCategory ? 0 : undefined}
              aria-pressed={it.isCategory ? selected : undefined}
              onClick={staticLayout && it.isCategory ? () => onCategoryChange?.(selected ? null : it.category ?? null) : undefined}
              onKeyDown={it.isCategory ? (event) => {
                if (event.key !== "Enter" && event.key !== " ") return;
                event.preventDefault();
                onCategoryChange?.(selected ? null : it.category ?? null);
              } : undefined}
              className="max-w-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-foreground"
              style={{
                position: staticLayout ? "relative" : "absolute",
                top: 0,
                left: 0,
                visibility: staticLayout ? "inherit" : "hidden",
                transform: staticLayout ? "none" : undefined,
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
                borderRadius: 999,
                fontSize: 16,
                whiteSpace: "nowrap",
                userSelect: "none",
                pointerEvents: staticLayout && it.isCategory ? "auto" : "none",
                cursor: it.isCategory ? "pointer" : undefined,
                minHeight: 44,
                minWidth: 44,
                willChange: staticLayout ? "auto" : "transform",
                zIndex: it.isCategory ? 2 : 1, // category pills are drawn above the rest
                transition: reduced ? "none" : TRANSITION,
                ...(iconOnly
                  ? { width: 68, height: 68, padding: 0 }
                  : { padding: "10px 20px" }),
                ...(it.isCategory
                  ? categoryStyle(color)
                  : variantStyle(it.variant, color)),
                ...emphasis,
              }}
            >
              {it.image && (
                <Image
                  src={it.image}
                  alt=""
                  width={iconSize}
                  height={iconSize}
                  sizes={`${iconSize}px`}
                  draggable={false}
                  style={{ objectFit: "contain" }}
                />
              )}
              {it.emoji && (
                <span style={{ fontSize: iconOnly ? 32 : 18, lineHeight: 1 }}>
                  {it.emoji}
                </span>
              )}
              {it.text}
            </span>
          );
        })}
      </div>

      {showRedrop && (
        <div style={{ textAlign: "right", marginTop: 8 }}>
          <button
            type="button"
            disabled={staticLayout}
            onClick={() => sim.current?.redrop()}
            style={{
              padding: "6px 14px",
              minHeight: 44,
              minWidth: 44,
              borderRadius: 999,
              border: "1px solid currentColor",
              background: "transparent",
              color: "inherit",
              cursor: "pointer",
            }}
          >
            ↻ Re-drop
          </button>
        </div>
      )}
    </div>
  );
}
