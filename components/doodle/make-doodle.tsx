"use client";

import {
  memo, useCallback, useEffect, useId, useImperativeHandle, useRef, useState,
  type FormEvent, type KeyboardEvent as ReactKeyboardEvent, type PointerEvent as ReactPointerEvent, type ReactNode, type RefObject,
} from "react";
import Image from "next/image";
import { TransitionLink } from "@/components/Transition/transition-link";
import { ArrowLeft, ArrowRight, Check, Eraser, LoaderCircle, PenLine, Redo2, Sparkle, Trash2, Undo2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { serif } from "@/lib/serif";
import type { DoodleRanking } from "@/lib/doodle-votes";
import { useDoodleVotes } from "./use-doodle-votes";
import { DoodleMedal, DoodleVoting, DoodleVotingNotice } from "./doodle-voting";

const PAPER = "#f4f1ea";
const INK = "#171717";
const EXPORT_SIZE = 800;
const MAX_IMAGE_BYTES = 2 * 1024 * 1024;
const MAX_HISTORY = 100;
const MAX_STROKES = 100;
const MAX_POINTS = 2048;
const MAX_NAME = 40;
const MAX_MESSAGE = 280;
const BUTTON_CLASS = "inline-flex min-h-11 min-w-11 items-center justify-center gap-2 border border-border px-3 font-mono text-xs text-foreground outline-none hover:border-foreground hover:bg-muted/50 active:border-foreground active:bg-muted/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50 motion-safe:transition-colors";
const FIELD_CLASS = "block min-h-11 w-full min-w-0 rounded-none border border-border bg-background px-3 py-2.5 font-sans text-base text-foreground outline-none placeholder:text-muted-foreground focus:border-foreground focus-visible:ring-1 focus-visible:ring-ring disabled:opacity-60";
const RANGE_CLASS = "h-11 min-w-0 flex-1 cursor-pointer appearance-none bg-transparent outline-none focus-visible:outline-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50 [&::-moz-range-thumb]:size-11 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border [&::-moz-range-thumb]:border-border [&::-moz-range-thumb]:bg-background [&::-moz-range-track]:h-1 [&::-moz-range-track]:bg-border [&::-webkit-slider-runnable-track]:h-1 [&::-webkit-slider-runnable-track]:bg-border [&::-webkit-slider-thumb]:-mt-5 [&::-webkit-slider-thumb]:size-11 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border [&::-webkit-slider-thumb]:border-border [&::-webkit-slider-thumb]:bg-background";

type SketchVariant = "cat" | "planet" | "flower" | "smile" | "mountains" | "star" | "ghost" | "crown";
interface WallEntry extends Partial<Omit<DoodleRanking, "id">> {
  id: string;
  name: string;
  message: string;
  artwork: { kind: "sketch"; variant: SketchVariant } | { kind: "image"; src: string };
}
const WALL_ENTRIES: readonly WallEntry[] = [
  { id: "cat", name: "Aryan", message: "Meow!", artwork: { kind: "sketch", variant: "cat" } },
  { id: "planet", name: "Riya", message: "Keep creating!", artwork: { kind: "sketch", variant: "planet" } },
  { id: "flower", name: "Devansh", message: "Have a great day!", artwork: { kind: "sketch", variant: "flower" } },
  { id: "smile", name: "Sneha", message: "Stay awesome :)", artwork: { kind: "sketch", variant: "smile" } },
  { id: "mountains", name: "Karan", message: "Dream bigger.", artwork: { kind: "sketch", variant: "mountains" } },
  { id: "star", name: "Ishita", message: "Good vibes!", artwork: { kind: "sketch", variant: "star" } },
  { id: "ghost", name: "Rohan", message: "You're amazing!", artwork: { kind: "sketch", variant: "ghost" } },
  { id: "crown", name: "Diya", message: "Keep going!", artwork: { kind: "sketch", variant: "crown" } },
];

const SKETCHES: Record<SketchVariant, ReactNode> = {
  cat: <g transform="translate(3 7) rotate(-5 120 120)"><path d="M31 167Q120 163 207 169M67 165L64 84L91 103Q119 93 146 103L175 80L173 167M83 137Q92 130 101 138M139 136Q148 128 157 137M113 148L125 146L121 154M120 155L114 162M120 155L128 160M52 142L79 147M49 155L79 154M161 147L191 139M162 156L195 154" /></g>,
  planet: <g transform="translate(-3 2) rotate(-18 120 120)"><path d="M76 94C98 63 153 70 169 107C186 147 148 179 113 171C76 169 53 124 76 94ZM67 111C15 131 45 163 125 143C205 123 219 88 168 99M65 123C37 138 68 149 122 136C170 123 195 105 176 102M91 95L104 89M138 153L151 145M176 43L175 64M166 54L187 55M50 62L49 76M42 69L57 69M184 187L183 203M175 195L192 196" /></g>,
  flower: <g transform="translate(5 -4) rotate(8 120 120)"><path d="M118 142C112 163 127 187 118 209M118 178C91 151 78 170 112 188M124 174C149 149 164 170 128 187M107 96C65 77 67 117 95 122C63 150 106 166 115 139C131 175 159 146 139 125C180 131 170 89 143 99C150 58 106 58 107 96ZM102 117C102 96 132 93 139 113C147 134 111 140 102 117ZM111 114L112 116M129 113L130 115M113 124Q122 131 131 122" /></g>,
  smile: <g transform="translate(0 1) rotate(-8 120 120)"><path d="M66 81C97 49 154 61 176 99C202 145 165 187 120 188C76 189 43 154 54 112C57 99 60 89 66 81ZM53 108L184 106M67 108L74 133L105 134L115 110M128 109L136 133L165 130L172 108M116 111L128 110M88 149Q121 177 153 146M76 85L89 79" /><path d="M76 114L81 128L101 128L108 114M138 114L142 127L161 124L165 113" /></g>,
  mountains: <g transform="translate(-5 10) scale(1.03)"><path d="M30 178L90 76L143 176M102 176L155 99L213 177M69 113L89 122L104 105M136 125L155 139L169 119M25 182Q120 175 215 183M146 62C144 41 175 37 181 57C187 78 153 87 146 62M163 22L163 31M199 43L191 47M197 84L189 79M134 37L140 44" /></g>,
  star: <g transform="translate(1 -3) rotate(8 120 120)"><path d="M120 42L141 94L199 97L155 133L169 192L120 159L70 191L85 134L40 98L99 94ZM111 74L126 90M101 98L143 140M77 108L144 174M89 137L115 163M131 110L160 139M152 105L171 121M77 156L92 173M45 54L53 63M191 58L183 68M39 170L51 164M195 170L184 163" /></g>,
  ghost: <g transform="translate(5 0) rotate(-5 120 120)"><path d="M61 189L65 106C63 39 171 35 176 104L182 192L158 176L140 194L119 176L97 193L80 176ZM95 111L96 121M139 109L140 119M113 137Q122 145 130 136M184 70C171 55 187 40 198 56C211 39 228 57 212 72L199 84Z" /></g>,
  crown: <g transform="translate(-3 4) rotate(5 120 120)"><path d="M61 157L42 84L89 111L119 57L151 110L198 83L180 158ZM62 169L180 170L180 186L63 184ZM81 144L80 146M119 137L120 139M159 144L160 146M37 75L42 70L48 76L43 82ZM114 47L120 40L127 47L120 54ZM193 74L199 68L205 75L199 82ZM103 207Q120 211 138 205" /></g>,
};

function WallSketch({ variant, label }: { variant: SketchVariant; label: string }) {
  return <svg role="img" aria-label={label} viewBox="0 0 240 240" width={240} height={240} fill="none" stroke={INK} strokeWidth={2.8} strokeLinecap="round" strokeLinejoin="round" className="h-full w-full p-[clamp(0.5rem,1.1vw,1rem)]">{SKETCHES[variant]}</svg>;
}

type RankedWallEntry = WallEntry & DoodleRanking;

const DoodleCard = memo(function DoodleCard({ entry, rank, voting }: { entry: RankedWallEntry; rank: number; voting: ReturnType<typeof useDoodleVotes<RankedWallEntry>> }) {
  return (
    <li className="group min-w-0 overflow-hidden border border-border [contain-intrinsic-size:auto_18rem] [content-visibility:auto] hover:border-foreground/50 motion-safe:transition-colors motion-safe:duration-200">
      <figure className="min-w-0">
        <div className="relative aspect-square min-w-0 overflow-hidden" style={{ backgroundColor: PAPER }}>
          <div className="h-full w-full motion-safe:transition-transform motion-safe:duration-200 motion-safe:group-hover:scale-[1.025]">
            {entry.artwork.kind === "sketch" ? <WallSketch variant={entry.artwork.variant} label={entry.name + ": " + entry.message} /> : (
              <Image src={entry.artwork.src} alt={entry.message || "Doodle by " + entry.name} width={400} height={400} loading="lazy" decoding="async" sizes="(min-width: 1280px) 16vw, (min-width: 1024px) 20vw, (min-width: 768px) 28vw, 50vw" className="aspect-square h-full w-full object-contain" />
            )}
          </div>
          {entry.artwork.kind === "image" && <DoodleMedal rank={rank} />}
        </div>
        <figcaption className="min-h-24 min-w-0 border-t border-border bg-muted/30 p-3 font-sans">
          <p className="min-w-0 break-words text-sm font-medium text-foreground">{entry.name}</p>
          <p className="mt-1 line-clamp-2 min-w-0 break-words text-sm leading-relaxed text-muted-foreground">{entry.message}</p>
          {entry.artwork.kind === "image" && <DoodleVoting entry={entry} name={entry.name} vote={voting.votes[entry.id]} ready={voting.ready} pending={voting.pending[entry.id]} error={voting.errors[entry.id]} onVote={voting.vote} />}
        </figcaption>
      </figure>
    </li>
  );
});

const GuestbookWall = memo(function GuestbookWall({ entries }: { entries: readonly WallEntry[] }) {
  const id = useId();
  const voting = useDoodleVotes(entries.map(entry => ({ ...entry, likes: entry.likes ?? 0, dislikes: entry.dislikes ?? 0, createdAt: entry.createdAt ?? "" })));
  return (
    <section aria-labelledby={id} className="min-w-0">
      <header className="min-w-0">
        <h1 id={id} className={cn(serif.className, "border-b border-border pb-4 text-[clamp(2rem,3.5vw,3.5rem)] leading-tight tracking-tight")}>{"DOODLE NOTEBOOK"}</h1>
        <p className="mt-5 max-w-[40ch] break-words font-mono text-[clamp(1rem,1.6vw,1.4rem)] leading-relaxed">Doodles left behind by people who passed through.</p>
      </header>
      <div role="region" aria-label="Doodle wall, scroll to explore" tabIndex={0} data-native-scroll className="mt-[clamp(1.5rem,3vw,2.5rem)] max-h-[60svh] min-w-0 overflow-x-hidden overflow-y-scroll overscroll-y-contain scroll-auto pr-2 outline-none [scrollbar-color:var(--muted-foreground)_var(--muted)] [scrollbar-gutter:stable] [scrollbar-width:thin] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring sm:max-h-[min(60svh,42rem)] [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-thumb]:bg-muted-foreground/60 [&::-webkit-scrollbar-track]:bg-muted/30">
        <ul className="grid min-w-0 grid-cols-2 gap-[clamp(0.75rem,1.2vw,1.25rem)] lg:grid-cols-3 xl:grid-cols-4">
          {voting.entries.map((entry, index) => <DoodleCard key={entry.id} entry={entry} rank={index + 1} voting={voting} />)}
        </ul>
      </div>
      {entries.some(entry => entry.artwork.kind === "image") && <DoodleVotingNotice error={voting.error} onRetry={voting.refresh} />}
      <footer className="mt-6 flex min-w-0 flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-border pt-3 font-mono text-xs text-muted-foreground">
        <p className="flex min-w-0 items-center gap-2"><Sparkle aria-hidden="true" size={15} className="shrink-0" /><span className="min-w-0 break-words">A growing collection of doodles...</span></p>
      </footer>
    </section>
  );
});

type Tool = "pen" | "eraser";
interface Point { x: number; y: number }
interface Stroke { tool: Tool; color: string; size: number; points: Point[] }
interface ActiveStroke { stroke: Stroke; pointerId: number; painted: number; capped: boolean }
interface HistoryStatus { canUndo: boolean; canRedo: boolean; hasDrawing: boolean }
interface DrawingState { strokes: Stroke[]; past: Stroke[][]; future: Stroke[][]; active: ActiveStroke | null }
interface CanvasController {
  undo: () => void;
  redo: () => void;
  clear: () => void;
  reset: () => void;
  focus: () => void;
  setLocked: (locked: boolean) => void;
  exportPng: () => Promise<Blob>;
}
interface DrawingCanvasProps {
  apiRef: RefObject<CanvasController | null>;
  tool: Tool;
  color: string;
  size: number;
  disabled: boolean;
  onHistoryChange: (status: HistoryStatus) => void;
  onError: (message: string) => void;
}

function setStrokeStyle(ctx: CanvasRenderingContext2D, stroke: Stroke, width: number) {
  ctx.strokeStyle = stroke.tool === "eraser" ? PAPER : stroke.color;
  ctx.fillStyle = ctx.strokeStyle;
  ctx.lineWidth = stroke.size * width;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
}

// The exact same midpoint segments paint the live canvas and the exported PNG.
function paintSegments(ctx: CanvasRenderingContext2D, stroke: Stroke, width: number, height: number, from: number, finish = false) {
  if (!stroke.points.length) return;
  setStrokeStyle(ctx, stroke, width);
  const points = stroke.points;
  if (from === 0) {
    ctx.beginPath();
    ctx.arc(points[0].x * width, points[0].y * height, ctx.lineWidth / 2, 0, Math.PI * 2);
    ctx.fill();
  }
  for (let index = Math.max(1, from); index < points.length; index += 1) {
    const prev = points[index - 1], point = points[index], before = points[index - 2] || prev;
    ctx.beginPath();
    ctx.moveTo((index === 1 ? prev.x : (before.x + prev.x) / 2) * width, (index === 1 ? prev.y : (before.y + prev.y) / 2) * height);
    ctx.quadraticCurveTo(prev.x * width, prev.y * height, (prev.x + point.x) / 2 * width, (prev.y + point.y) / 2 * height);
    ctx.stroke();
  }
  if (finish && points.length > 1) {
    const last = points[points.length - 1], prev = points[points.length - 2];
    ctx.beginPath();
    ctx.moveTo((prev.x + last.x) / 2 * width, (prev.y + last.y) / 2 * height);
    ctx.lineTo(last.x * width, last.y * height);
    ctx.stroke();
  }
}

function paintDrawing(ctx: CanvasRenderingContext2D, strokes: readonly Stroke[], width: number, height: number) {
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, width, height);
  for (const stroke of strokes) paintSegments(ctx, stroke, width, height, 0, true);
}

function hasVisiblePixels(ctx: CanvasRenderingContext2D, width: number, height: number) {
  const pixels = ctx.getImageData(0, 0, width, height).data;
  const needed = Math.ceil(width * height * 0.003);
  let changed = 0;
  for (let index = 0; index < pixels.length; index += 4) {
    if (Math.abs(pixels[index] - 244) > 8 || Math.abs(pixels[index + 1] - 241) > 8 || Math.abs(pixels[index + 2] - 234) > 8) {
      changed += 1;
      if (changed >= needed) return true;
    }
  }
  return false;
}

const DrawingCanvas = memo(function DrawingCanvas({ apiRef, tool, color, size, disabled, onHistoryChange, onError }: DrawingCanvasProps) {
  const id = useId();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const controllerRef = useRef<CanvasController | null>(null);
  const settingsRef = useRef({ tool, color, size, disabled });
  const stateRef = useRef<DrawingState>({ strokes: [], past: [], future: [], active: null });
  const [empty, setEmpty] = useState(true);

  useEffect(() => { settingsRef.current = { tool, color, size, disabled }; }, [tool, color, size, disabled]);
  useImperativeHandle(apiRef, () => ({
    undo: () => controllerRef.current?.undo(),
    redo: () => controllerRef.current?.redo(),
    clear: () => controllerRef.current?.clear(),
    reset: () => controllerRef.current?.reset(),
    focus: () => canvasRef.current?.focus(),
    setLocked: locked => controllerRef.current?.setLocked(locked),
    exportPng: () => controllerRef.current?.exportPng() ?? Promise.reject(new Error("The drawing canvas is not ready. Please try again.")),
  }), []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      const frame = requestAnimationFrame(() => onError("Your browser could not start the drawing canvas. Please reload or try another browser."));
      return () => cancelAnimationFrame(frame);
    }
    const drawing = stateRef.current;
    let rect: DOMRect | null = null;
    let width = 0, height = 0;
    let paintFrame = 0, resizeFrame = 0, rectFrame = 0;

    const notify = () => {
      const hasDrawing = drawing.strokes.length > 0;
      setEmpty(drawing.strokes.length === 0 && !drawing.active);
      onHistoryChange({ canUndo: drawing.past.length > 0, canRedo: drawing.future.length > 0, hasDrawing });
    };
    const redraw = () => {
      if (!width || !height) return;
      paintDrawing(ctx, drawing.strokes, width, height);
      if (drawing.active) {
        paintSegments(ctx, drawing.active.stroke, width, height, 0);
        drawing.active.painted = drawing.active.stroke.points.length;
      }
    };
    const refreshRect = () => { rect = canvas.getBoundingClientRect(); };
    const resize = () => {
      resizeFrame = 0;
      refreshRect();
      if (!rect || rect.width <= 0 || rect.height <= 0) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const pixelWidth = Math.max(1, Math.round(rect.width * dpr));
      const pixelHeight = Math.max(1, Math.round(rect.height * dpr));
      if (width === rect.width && height === rect.height && canvas.width === pixelWidth && canvas.height === pixelHeight) return;
      width = rect.width; height = rect.height;
      canvas.width = pixelWidth; canvas.height = pixelHeight;
      ctx.setTransform(pixelWidth / width, 0, 0, pixelHeight / height, 0, 0);
      redraw();
    };
    const scheduleResize = () => { if (!resizeFrame) resizeFrame = requestAnimationFrame(resize); };
    const onScroll = () => {
      if (!rectFrame) rectFrame = requestAnimationFrame(() => { rectFrame = 0; refreshRect(); });
    };
    const paintActive = () => {
      paintFrame = 0;
      const active = drawing.active;
      if (!active || !width) return;
      paintSegments(ctx, active.stroke, width, height, active.painted);
      active.painted = active.stroke.points.length;
    };
    const schedulePaint = () => { if (!paintFrame) paintFrame = requestAnimationFrame(paintActive); };
    const releasePointer = (pointerId: number) => {
      if (canvas.hasPointerCapture(pointerId)) canvas.releasePointerCapture(pointerId);
    };
    const remember = (next: Stroke[]) => {
      drawing.past.push(drawing.strokes);
      if (drawing.past.length > MAX_HISTORY) drawing.past.shift();
      drawing.strokes = next;
      drawing.future = [];
    };
    const finish = () => {
      const active = drawing.active;
      if (!active) return;
      cancelAnimationFrame(paintFrame); paintFrame = 0;
      paintSegments(ctx, active.stroke, width, height, active.painted, true);
      remember([...drawing.strokes, active.stroke]);
      drawing.active = null;
      releasePointer(active.pointerId);
      notify();
      if (active.capped) onError("That stroke reached its point limit. Lift your pointer and continue with a new stroke.");
    };
    const cancel = () => {
      const active = drawing.active;
      if (!active) return;
      drawing.active = null;
      cancelAnimationFrame(paintFrame); paintFrame = 0;
      releasePointer(active.pointerId);
      redraw(); notify();
    };
    const append = (event: PointerEvent) => {
      const active = drawing.active;
      if (!active || !rect) return;
      const points = active.stroke.points;
      if (points.length >= MAX_POINTS) { active.capped = true; return; }
      const point = { x: Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width)), y: Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height)) };
      const last = points[points.length - 1];
      if (last && Math.hypot((point.x - last.x) * width, (point.y - last.y) * height) < 1) return;
      points.push(point);
    };
    const onDown = (event: PointerEvent) => {
      if (!event.isPrimary || event.button !== 0 || settingsRef.current.disabled || drawing.active) return;
      if (drawing.strokes.length >= MAX_STROKES) { onError("This doodle has reached 100 strokes. Undo a stroke or clear the canvas to keep drawing."); return; }
      if (resizeFrame) { cancelAnimationFrame(resizeFrame); resizeFrame = 0; }
      resize(); refreshRect();
      if (!width || !rect) return;
      event.preventDefault();
      canvas.focus({ preventScroll: true });
      const settings = settingsRef.current;
      drawing.active = { pointerId: event.pointerId, painted: 0, capped: false, stroke: { tool: settings.tool, color: settings.color, size: settings.size / width, points: [] } };
      append(event);
      canvas.setPointerCapture(event.pointerId);
      setEmpty(false);
      schedulePaint();
    };
    // This hot path mutates refs and schedules paint only: zero React state updates.
    const onMove = (event: PointerEvent) => {
      if (!event.isPrimary || event.pointerId !== drawing.active?.pointerId || settingsRef.current.disabled) return;
      const samples = event.getCoalescedEvents?.() || [];
      for (const sample of samples.length ? samples : [event]) append(sample);
      schedulePaint();
    };
    const onUp = (event: PointerEvent) => {
      if (!event.isPrimary || event.pointerId !== drawing.active?.pointerId) return;
      append(event); finish();
    };
    const onCancel = (event: PointerEvent) => { if (event.pointerId === drawing.active?.pointerId) cancel(); };
    const undo = () => {
      if (settingsRef.current.disabled) return;
      cancel();
      const previous = drawing.past.pop();
      if (!previous) return;
      drawing.future.push(drawing.strokes); drawing.strokes = previous;
      redraw(); notify();
    };
    const redo = () => {
      if (settingsRef.current.disabled) return;
      cancel();
      const next = drawing.future.pop();
      if (!next) return;
      drawing.past.push(drawing.strokes); drawing.strokes = next;
      redraw(); notify();
    };
    const clear = () => {
      if (settingsRef.current.disabled) return;
      cancel();
      if (!drawing.strokes.length) return;
      remember([]); redraw(); notify();
    };
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.target !== canvas || settingsRef.current.disabled || event.altKey || !(event.ctrlKey || event.metaKey)) return;
      const key = event.key.toLowerCase();
      if (key === "z") { event.preventDefault(); if (event.shiftKey) redo(); else undo(); }
      else if (key === "y" && !event.shiftKey) { event.preventDefault(); redo(); }
    };
    controllerRef.current = {
      undo, redo, clear,
      focus: () => canvas.focus(),
      setLocked: locked => { if (locked) finish(); settingsRef.current.disabled = locked; },
      reset: () => {
        cancel(); drawing.strokes = []; drawing.past = []; drawing.future = [];
        settingsRef.current.disabled = false; redraw(); notify();
      },
      exportPng: async () => {
        finish();
        if (!drawing.strokes.some(stroke => stroke.tool === "pen")) throw new Error("Draw something first.");
        // Export only on submit; normalized vector data survives every live resize.
        const output = document.createElement("canvas");
        output.width = EXPORT_SIZE; output.height = EXPORT_SIZE;
        const outputContext = output.getContext("2d", { willReadFrequently: true });
        if (!outputContext) throw new Error("Could not prepare your image. Please try again.");
        paintDrawing(outputContext, drawing.strokes, EXPORT_SIZE, EXPORT_SIZE);
        if (!hasVisiblePixels(outputContext, EXPORT_SIZE, EXPORT_SIZE)) throw new Error("Draw something first.");
        const blob = await new Promise<Blob>((resolve, reject) => output.toBlob(image => image ? resolve(image) : reject(new Error("Could not create your PNG. Please try again.")), "image/png"));
        if (blob.size > MAX_IMAGE_BYTES) throw new Error("Your PNG is larger than 2 MB. Simplify the drawing and try again.");
        return blob;
      },
    };
    const observer = new ResizeObserver(scheduleResize);
    observer.observe(canvas);
    scheduleResize();
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove, { passive: true });
    canvas.addEventListener("pointerup", onUp, { passive: true });
    canvas.addEventListener("pointercancel", onCancel, { passive: true });
    canvas.addEventListener("lostpointercapture", onCancel, { passive: true });
    canvas.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", scheduleResize, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true, capture: true });
    return () => {
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onCancel);
      canvas.removeEventListener("lostpointercapture", onCancel);
      canvas.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", scheduleResize);
      window.removeEventListener("scroll", onScroll, true);
      observer.disconnect();
      cancelAnimationFrame(paintFrame); cancelAnimationFrame(resizeFrame); cancelAnimationFrame(rectFrame);
      if (drawing.active) { const pointerId = drawing.active.pointerId; drawing.active = null; releasePointer(pointerId); }
      controllerRef.current = null;
    };
  }, [onHistoryChange, onError]);

  return (
    <div className="relative min-w-0 overflow-hidden border border-border [contain:layout_paint]" style={{ backgroundColor: PAPER }}>
      <canvas ref={canvasRef} width={EXPORT_SIZE} height={EXPORT_SIZE} tabIndex={disabled ? -1 : 0} role="img" aria-label="Doodle drawing canvas. Draw with your mouse, touch, or stylus." aria-describedby={id} className="block aspect-square h-auto w-full min-w-0 touch-none outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring" style={{ cursor: disabled ? "wait" : tool === "eraser" ? "cell" : "crosshair" }}>
        Your browser needs Canvas support to draw a doodle.
      </canvas>
      {empty && <p aria-hidden="true" className="pointer-events-none absolute inset-0 grid place-items-center font-mono text-sm" style={{ color: INK }}>Draw here</p>}
      <p id={id} className="sr-only">With this canvas focused, use Control or Command Z to undo, Shift Z to redo, or Control Y to redo. Drawing requires a pointer; all tools are keyboard accessible.</p>
    </div>
  );
});

interface HsvColor { h: number; s: number; v: number }

function hexToHsv(hex: string): HsvColor {
  const rgb = [1, 3, 5].map(index => parseInt(hex.slice(index, index + 2), 16) / 255);
  const [r, g, b] = rgb;
  const max = Math.max(...rgb), min = Math.min(...rgb), delta = max - min;
  let h = 0;
  if (delta) {
    h = max === r ? (g - b) / delta : max === g ? (b - r) / delta + 2 : (r - g) / delta + 4;
    h = ((h * 60) % 360 + 360) % 360;
  }
  return { h, s: max ? delta / max : 0, v: max };
}

function hsvToHex({ h, s, v }: HsvColor) {
  const sector = ((h % 360) + 360) % 360 / 60;
  const chroma = v * s, x = chroma * (1 - Math.abs(sector % 2 - 1)), offset = v - chroma;
  const rgb = sector < 1 ? [chroma, x, 0] : sector < 2 ? [x, chroma, 0] : sector < 3 ? [0, chroma, x] : sector < 4 ? [0, x, chroma] : sector < 5 ? [x, 0, chroma] : [chroma, 0, x];
  return "#" + rgb.map(channel => Math.round((channel + offset) * 255).toString(16).padStart(2, "0")).join("");
}

interface ColorPaletteProps {
  value: string;
  disabled: boolean;
  onSelect: (value: string) => void;
}

const ColorPalette = memo(function ColorPalette({ value, disabled, onSelect }: ColorPaletteProps) {
  const id = useId();
  const [picker, setPicker] = useState(() => ({ source: value, hsv: hexToHsv(value) }));
  const drag = useRef<{ pointerId: number; rect: DOMRect } | null>(null);
  // Retain hue/saturation at black or white, while accepting external resets.
  // Adjust only when the controlled value changes, without a synchronization effect.
  if (picker.source !== value) {
    setPicker({ source: value, hsv: hexToHsv(value) });
  }

  function select(hsv: HsvColor) {
    const next = hsvToHex(hsv);
    setPicker({ source: next, hsv });
    onSelect(next);
  }
  function fromPointer(event: ReactPointerEvent<HTMLDivElement>) {
    if (disabled || event.pointerId !== drag.current?.pointerId) return;
    const rect = drag.current.rect;
    if (!rect.width || !rect.height) return;
    select({ ...picker.hsv, s: Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width)), v: 1 - Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height)) });
  }
  function endDrag(event: ReactPointerEvent<HTMLDivElement>) {
    if (event.pointerId !== drag.current?.pointerId) return;
    drag.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
  }
  function onPaletteKey(event: ReactKeyboardEvent<HTMLDivElement>) {
    if (disabled) return;
    const step = event.shiftKey ? 0.1 : 0.01;
    const next = { ...picker.hsv };
    if (event.key === "ArrowLeft") next.s = Math.max(0, next.s - step);
    else if (event.key === "ArrowRight") next.s = Math.min(1, next.s + step);
    else if (event.key === "ArrowUp") next.v = Math.min(1, next.v + step);
    else if (event.key === "ArrowDown") next.v = Math.max(0, next.v - step);
    else if (event.key === "Home") next.s = 0;
    else if (event.key === "End") next.s = 1;
    else return;
    event.preventDefault();
    select(next);
  }
  return (
    <div role="group" aria-label="Full color palette" className="mt-3 min-w-0 border-t border-border pt-3">
      <p className="mb-2 font-mono text-xs text-muted-foreground">Ink color</p>
      <div
        role="slider"
        aria-label="Color saturation and brightness"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(picker.hsv.s * 100)}
        aria-valuetext={"Saturation " + Math.round(picker.hsv.s * 100) + "%, brightness " + Math.round(picker.hsv.v * 100) + "%, " + value}
        aria-describedby={id + "-help"}
        aria-disabled={disabled}
        tabIndex={disabled ? -1 : 0}
        onPointerDown={event => {
          if (disabled || !event.isPrimary || event.button !== 0 || drag.current) return;
          event.preventDefault();
          drag.current = { pointerId: event.pointerId, rect: event.currentTarget.getBoundingClientRect() };
          event.currentTarget.setPointerCapture(event.pointerId);
          event.currentTarget.focus({ preventScroll: true });
          fromPointer(event);
        }}
        onPointerMove={fromPointer}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onLostPointerCapture={endDrag}
        onKeyDown={onPaletteKey}
        className={cn("relative aspect-[6/1] w-full min-w-0 touch-none overflow-hidden border border-border outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring", disabled ? "cursor-not-allowed opacity-50" : "cursor-crosshair")}
        style={{ backgroundColor: `hsl(${picker.hsv.h} 100% 50%)`, backgroundImage: "linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, transparent)" }}
      >
        <span aria-hidden="true" className="pointer-events-none absolute size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-[0_0_0_1px_#171717]" style={{ left: `${picker.hsv.s * 100}%`, top: `${(1 - picker.hsv.v) * 100}%` }} />
      </div>
      <p id={id + "-help"} className="mt-2 font-uncut text-[0.865rem] leading-relaxed text-muted-foreground">Drag to pick. Arrow keys adjust saturation and brightness; Shift makes larger steps.</p>
      <div className="mt-2 min-w-0">
        <label htmlFor={id + "-hue"} className="font-mono text-xs text-muted-foreground">Hue</label>
        <input id={id + "-hue"} type="range" min={0} max={360} step={1} value={Math.round(picker.hsv.h)} disabled={disabled} onChange={event => select({ ...picker.hsv, h: Number(event.target.value) })} className={cn(RANGE_CLASS, "w-full flex-none [&::-moz-range-track]:bg-transparent [&::-webkit-slider-runnable-track]:bg-transparent")} style={{ backgroundImage: "linear-gradient(to right, #f00, #ff0, #0f0, #0ff, #00f, #f0f, #f00)", backgroundSize: "100% 0.5rem", backgroundRepeat: "no-repeat", backgroundPosition: "center" }} />
      </div>
    </div>
  );
});

interface ToolbarProps {
  tool: Tool;
  color: string;
  size: number;
  history: HistoryStatus;
  disabled: boolean;
  onTool: (tool: Tool) => void;
  onColor: (color: string) => void;
  onSize: (size: number) => void;
  onUndo: () => void;
  onRedo: () => void;
  onClear: () => void;
}
const Toolbar = memo(function Toolbar({ tool, color, size, history, disabled, onTool, onColor, onSize, onUndo, onRedo, onClear }: ToolbarProps) {
  const id = useId();
  return (
    <div className="min-w-0 border-x border-b border-border">
      <div className="min-w-0 p-2">
        <div role="group" aria-label="Drawing tools and ink colors" className="flex min-w-0 flex-wrap items-center gap-1">
          <button type="button" aria-label="Pen" aria-pressed={tool === "pen"} disabled={disabled} onClick={() => onTool("pen")} className={cn(BUTTON_CLASS, "px-0", tool === "pen" && "border-foreground outline-1 outline-offset-[-4px] outline-foreground")}><PenLine aria-hidden="true" size={17} /></button>
          <button type="button" aria-label="Eraser" aria-pressed={tool === "eraser"} disabled={disabled} onClick={() => onTool("eraser")} className={cn(BUTTON_CLASS, "px-0", tool === "eraser" && "border-foreground outline-1 outline-offset-[-4px] outline-foreground")}><Eraser aria-hidden="true" size={17} /></button>
          <span aria-hidden="true" className="mx-1 h-6 border-l border-border" />
        </div>
        <ColorPalette value={color} disabled={disabled} onSelect={onColor} />
        <div className="mt-2 flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
          <label htmlFor={id} className="min-w-0 font-mono text-xs text-muted-foreground">Brush <output htmlFor={id} className="tabular-nums text-foreground">{size}</output></label>
          <input id={id} type="range" min={2} max={24} step={1} value={size} disabled={disabled} onChange={event => onSize(Number(event.target.value))} className={RANGE_CLASS} />
          <span aria-hidden="true" className="grid size-11 shrink-0 place-items-center"><span className="rounded-full border border-border" style={{ width: size, height: size, backgroundColor: tool === "eraser" ? PAPER : color }} /></span>
        </div>
      </div>
      <div role="group" aria-label="Drawing history" className="grid min-w-0 grid-cols-3 gap-2 border-t border-border p-2">
        <button type="button" aria-label="Undo" title="Undo (Ctrl/Cmd+Z)" disabled={disabled || !history.canUndo} onClick={onUndo} className={cn(BUTTON_CLASS, "gap-1 px-1.5")}><Undo2 aria-hidden="true" size={16} /><span className="sr-only">Undo</span></button>
        <button type="button" aria-label="Redo" title="Redo (Ctrl/Cmd+Shift+Z)" disabled={disabled || !history.canRedo} onClick={onRedo} className={cn(BUTTON_CLASS, "gap-1 px-1.5")}><Redo2 aria-hidden="true" size={16} /><span className="sr-only">Redo</span></button>
        <button type="button" disabled={disabled || !history.hasDrawing} onClick={onClear} className={cn(BUTTON_CLASS, "gap-1 px-1.5")}><Trash2 aria-hidden="true" size={14} />Clear</button>
      </div>
    </div>
  );
});

interface Submission { name: string; message: string; image: Blob }
async function submitDoodle(
  { name, message, image }: Submission,
  signal?: AbortSignal,
): Promise<{ id: string }> {
  if (!name || message.length > MAX_MESSAGE || !image.size) {
    throw new Error("Your doodle could not be prepared. Please try again.");
  }

  const body = new FormData();
  body.append("name", name);
  body.append("message", message);
  body.append("image", image, "doodle.png");

  let res: Response;
  try {
    res = await fetch("/api/doodles", { method: "POST", body, signal });
  } catch (error) {
    // Cancelled by the component (e.g. unmount): let the caller handle it silently.
    if (error instanceof Error && error.name === "AbortError")
      throw error;
    throw new Error(
      "We could not reach the server. Your drawing is safe here; please try again.",
    );
  }

  const data = (await res.json().catch(() => null)) as {
    id?: string;
    error?: string;
  } | null;

  if (!res.ok || !data?.id) {
    throw new Error(
      data?.error ??
        "We could not submit your doodle. Your drawing is safe here; please try again.",
    );
  }
  return { id: data.id };
}

interface FormError { field: "name" | "message" | "drawing" | "submit"; message: string }
interface Success { id: string; name: string; preview: string }
const EMPTY_HISTORY: HistoryStatus = { canUndo: false, canRedo: false, hasDrawing: false };

const DrawingPanel = memo(function DrawingPanel() {
  const id = useId();
  const canvasApi = useRef<CanvasController | null>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const mounted = useRef(false);
  const submittingRef = useRef(false);
  const successRef = useRef(false);
  const requestRef = useRef<AbortController | null>(null);
  const previewRef = useRef<string | null>(null);
  const focusFrame = useRef(0);
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [tool, setTool] = useState<Tool>("pen");
  const [color, setColor] = useState<string>(INK);
  const [size, setSize] = useState(4);
  const [history, setHistory] = useState<HistoryStatus>(EMPTY_HISTORY);
  const [error, setError] = useState<FormError | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState<Success | null>(null);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      requestRef.current?.abort();
      cancelAnimationFrame(focusFrame.current);
      if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    };
  }, []);
  useEffect(() => { if (success) headingRef.current?.focus(); }, [success]);

  const onHistoryChange = useCallback((next: HistoryStatus) => {
    setHistory(current => current.canUndo === next.canUndo && current.canRedo === next.canRedo && current.hasDrawing === next.hasDrawing ? current : next);
  }, []);
  const onCanvasError = useCallback((text: string) => setError({ field: "drawing", message: text }), []);
  const chooseTool = useCallback((next: Tool) => setTool(next), []);
  const chooseColor = useCallback((next: string) => { setColor(next); setTool("pen"); }, []);
  const chooseSize = useCallback((next: number) => setSize(next), []);
  const undo = useCallback(() => canvasApi.current?.undo(), []);
  const redo = useCallback(() => canvasApi.current?.redo(), []);
  const clear = useCallback(() => canvasApi.current?.clear(), []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submittingRef.current || successRef.current) return;
    const cleanName = name.trim(), cleanMessage = message.trim();
    if (!cleanName || cleanName.length > MAX_NAME) {
      setError({ field: "name", message: "Enter your name (1–40 characters)." });
      nameRef.current?.focus();
      return;
    }
    if (cleanMessage.length > MAX_MESSAGE) { setError({ field: "message", message: "Keep your message within 280 characters." }); return; }
    const api = canvasApi.current;
    if (!api) { setError({ field: "drawing", message: "The canvas is not ready. Please try again." }); return; }
    submittingRef.current = true;
    api.setLocked(true);
    setSubmitting(true); setError(null);
    const request = new AbortController();
    requestRef.current = request;
    try {
      const image = await api.exportPng();
      if (!mounted.current || request.signal.aborted) return;
      const result = await submitDoodle({ name: cleanName, message: cleanMessage, image }, request.signal);
      if (!mounted.current || request.signal.aborted) return;
      const preview = URL.createObjectURL(image);
      previewRef.current = preview;
      successRef.current = true;
      setSuccess({ ...result, name: cleanName, preview });
    } catch (reason) {
      if (!mounted.current || request.signal.aborted || (reason instanceof Error && reason.name === "AbortError")) return;
      const text = reason instanceof Error ? reason.message : "Something went wrong. Your drawing is still here; please try again.";
      setError({ field: text === "Draw something first." ? "drawing" : "submit", message: text });
      if (text === "Draw something first.") api.focus();
    } finally {
      if (mounted.current) {
        submittingRef.current = false;
        setSubmitting(false);
        if (!successRef.current) api.setLocked(false);
        requestRef.current = null;
      }
    }
  }

  function drawAnother() {
    if (!successRef.current) return;
    if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    previewRef.current = null;
    successRef.current = false;
    canvasApi.current?.reset();
    setName(""); setMessage(""); setTool("pen"); setColor(INK); setSize(4);
    setError(null); setHistory(EMPTY_HISTORY); setSuccess(null);
    cancelAnimationFrame(focusFrame.current);
    focusFrame.current = requestAnimationFrame(() => nameRef.current?.focus());
  }

  return (
    <section aria-labelledby={id + (success ? "-thanks" : "-title")} data-native-scroll className="min-w-0 self-start border border-border bg-background p-[clamp(1.25rem,2.5vw,2rem)] lg:sticky lg:top-[calc(var(--site-navbar-height)+1rem)] lg:max-h-[calc(100svh-var(--site-navbar-height)-2rem-env(safe-area-inset-bottom))] lg:overflow-y-auto lg:overscroll-contain scroll-auto md:border-r-0 [scrollbar-width:thin]">
      {/* Keep the hidden form mounted so history is reset only by DRAW ANOTHER. */}
      <form hidden={!!success} inert={!!success} noValidate onSubmit={submit} aria-busy={submitting} className="min-w-0">
        <header className="min-w-0">
          <h2 id={id + "-title"} className={cn(serif.className, "break-words text-[clamp(1.625rem,2.5vw,2rem)] leading-tight tracking-tight")}>{"LEAVE SOMETHING BEHIND"}</h2>
          <p className="mt-3 break-words font-mono text-xs leading-relaxed text-muted-foreground">Draw something, leave a message, make it yours.</p>
        </header>
        <div className="mt-6 min-w-0">
          <label htmlFor={id + "-name"} className="font-sans text-sm">Your Name <span aria-hidden="true" className="text-destructive">*</span></label>
          <input ref={nameRef} id={id + "-name"} name="name" required autoComplete="nickname" maxLength={MAX_NAME} value={name} onChange={event => { setName(event.target.value); setError(current => current?.field === "name" ? null : current); }} placeholder="e.g. Alex" disabled={submitting} aria-invalid={error?.field === "name"} aria-describedby={error?.field === "name" ? id + "-error" : undefined} className={cn(FIELD_CLASS, "mt-2")} />
        </div>
        <div className="mt-4 min-w-0">
          <div className="flex min-w-0 flex-wrap items-baseline justify-between gap-2">
            <label htmlFor={id + "-message"} className="min-w-0 font-sans text-sm">Message <span className="text-muted-foreground">(optional)</span></label>
            <span id={id + "-count"} className="min-w-0 font-mono text-[0.625rem] tabular-nums text-muted-foreground">{message.length}/{MAX_MESSAGE}</span>
          </div>
          <textarea id={id + "-message"} name="message" rows={1} maxLength={MAX_MESSAGE} value={message} onChange={event => { setMessage(event.target.value); setError(current => current?.field === "message" ? null : current); }} placeholder="A little note..." disabled={submitting} aria-invalid={error?.field === "message"} aria-describedby={id + "-count" + (error?.field === "message" ? " " + id + "-error" : "")} className={cn(FIELD_CLASS, "mt-2 max-h-32 resize-y")} />
        </div>
        <div className="mt-5 min-w-0" aria-describedby={error?.field === "drawing" ? id + "-error" : undefined}>
          <DrawingCanvas apiRef={canvasApi} tool={tool} color={color} size={size} disabled={submitting || !!success} onHistoryChange={onHistoryChange} onError={onCanvasError} />
          <Toolbar tool={tool} color={color} size={size} history={history} disabled={submitting} onTool={chooseTool} onColor={chooseColor} onSize={chooseSize} onUndo={undo} onRedo={redo} onClear={clear} />
        </div>
        <div id={id + "-error"} role="alert" aria-atomic="true" className={cn("min-w-0 break-words text-sm leading-relaxed text-destructive", error && "mt-3")}>{error?.message}</div>
        <button type="submit" disabled={submitting} className={cn(BUTTON_CLASS, "mt-3 w-full border-foreground px-2 py-3 tracking-wider")}>
          {submitting ? <><LoaderCircle aria-hidden="true" size={16} className="shrink-0 motion-safe:animate-spin" /><span className="min-w-0">SUBMITTING...</span></> : <><span className="min-w-0">SUBMIT DOODLE</span><ArrowRight aria-hidden="true" size={16} className="shrink-0" /></>}
        </button>
        <p className="mt-3 min-w-0 break-words font-mono text-[0.625rem] leading-relaxed text-muted-foreground">Doodles are reviewed before appearing in the public notebook.</p>
      </form>
      {success && (
        <div className="flex min-w-0 flex-col items-center py-[clamp(1rem,2vw,2rem)] text-center">
          <span className="grid size-11 shrink-0 place-items-center border border-border motion-safe:transition-[opacity,scale] motion-safe:duration-200 motion-safe:starting:scale-95 motion-safe:starting:opacity-0"><Check aria-hidden="true" size={22} strokeWidth={1.5} /></span>
          <h2 ref={headingRef} id={id + "-thanks"} tabIndex={-1} className={cn(serif.className, "mt-6 min-w-0 break-words text-[clamp(1.5rem,2vw,2.25rem)] uppercase leading-tight outline-none [overflow-wrap:anywhere]")}>Thank you, {success.name}!</h2>
          <p className="mt-3 min-w-0 break-words font-sans text-sm leading-relaxed">Your doodle has been received.</p>
          <p className="mt-1 min-w-0 break-words font-sans text-sm leading-relaxed text-muted-foreground">Your doodle is waiting for approval.</p>
          <Image src={success.preview} alt={"Submitted doodle by " + success.name} width={EXPORT_SIZE} height={EXPORT_SIZE} unoptimized sizes="(min-width: 768px) 256px, 80vw" className="mt-6 aspect-square h-auto w-full max-w-64 min-w-0 border border-border object-contain" style={{ backgroundColor: PAPER }} />
          <button type="button" onClick={drawAnother} className={cn(BUTTON_CLASS, "mt-6 w-full px-2")}>DRAW ANOTHER</button>
          <p className="mt-4 min-w-0 break-words font-mono text-[0.625rem] leading-relaxed text-muted-foreground">Your doodle is pending approval and will appear in the notebook after review.</p>
        </div>
      )}
      <p role="status" aria-live="polite" className="sr-only">{success ? "Doodle received. Thank you, " + success.name + "." : submitting ? "Submitting your doodle." : ""}</p>
    </section>
  );
});

export default function MakeDoodle({ entries }: { entries?: WallEntry[] }) {
  const list = entries ?? WALL_ENTRIES;
  return (
    <main className="mx-auto min-w-0 w-full max-w-[110rem] bg-background pt-[clamp(2rem,5vw,5rem)] pb-[max(clamp(3rem,6vw,6rem),env(safe-area-inset-bottom))] pl-[max(clamp(1rem,2.9vw,4rem),env(safe-area-inset-left))] pr-[max(clamp(1rem,2.9vw,4rem),env(safe-area-inset-right))] font-sans text-foreground">
      <nav
        aria-label="Doodle notebook navigation"
        className="mb-[clamp(1.5rem,3vw,2.5rem)] min-w-0"
      >
        <TransitionLink
          href="/"
          label="Portfolio"
          className={cn(BUTTON_CLASS, "group w-fit px-4 uppercase")}
        >
          <ArrowLeft
            aria-hidden="true"
            size={15}
            className="motion-safe:transition-transform motion-safe:group-hover:-translate-x-1 motion-safe:group-focus-visible:-translate-x-1"
          />
          <span>Back to portfolio</span>
        </TransitionLink>
      </nav>
      <div className="grid min-w-0 grid-cols-1 items-start gap-[clamp(2.5rem,4vw,3.5rem)] md:grid-cols-[minmax(0,55fr)_minmax(0,45fr)] md:gap-[clamp(1.5rem,3vw,2.5rem)] lg:grid-cols-[minmax(0,65fr)_minmax(0,35fr)] lg:gap-[clamp(2.5rem,4vw,3.5rem)]">
        <GuestbookWall entries={list} />
        <DrawingPanel />
      </div>
    </main>
  );
}
