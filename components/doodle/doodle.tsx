"use client";

import {
  useId, useRef,
  type KeyboardEvent, type MouseEvent,
} from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, ImagePlus, PenLine } from "lucide-react";
import { cn } from "@/lib/utils";
import { serif } from "@/lib/serif";
import { useTransitionPanel } from "@/components/Transition/transition-panel";
import type { DoodleRanking } from "@/lib/doodle-votes";
import { useDoodleVotes } from "./use-doodle-votes";
import { DoodleMedal, DoodleVoting, DoodleVotingNotice } from "./doodle-voting";

interface DoodleEntry extends DoodleRanking {
  name: string;
  caption?: string;
  artwork: { kind: "image"; src: string };
  status: "published";
}

interface DoodleProps {
  entries?: readonly DoodleEntry[];
  loading?: boolean;
}

const BUTTON_CLASS = "inline-flex min-h-11 min-w-11 items-center justify-center gap-2 border border-border px-3 font-mono text-xs text-foreground outline-none hover:border-foreground hover:bg-muted/50 active:border-foreground active:bg-muted/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50 motion-safe:transition-colors";
const DRAW_BUTTON_CLASS = cn(BUTTON_CLASS, "group border-foreground bg-foreground px-5 py-3 tracking-wide text-background uppercase hover:border-accent hover:bg-accent hover:text-accent-foreground active:border-accent active:bg-accent/90 active:text-accent-foreground max-sm:max-w-full");
const PAPER_CLASS = "relative aspect-square w-full overflow-hidden border border-border bg-[var(--highlight-background)] text-[var(--highlight-foreground)] [html[data-theme=light]_&]:bg-background [html[data-theme=light]_&]:text-foreground";
const CARD_CLASS = "min-w-0 shrink-0 basis-[82%] snap-start sm:basis-[44%] md:basis-[36%] lg:basis-[28%] 2xl:basis-[22%]";
const GALLERY_CLASS = "flex w-full min-w-0 snap-x snap-proximity gap-4 overflow-x-auto overscroll-x-contain pb-4 outline-none [scrollbar-color:var(--border)_transparent] [scrollbar-width:thin] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring motion-safe:scroll-smooth sm:gap-5 lg:gap-6";

const IMAGE_SIZES = "(min-width: 1536px) calc(min(22vw, 24.2rem) - 1.276vw), (min-width: 1024px) 26.376vw, (min-width: 768px) calc(36vw - 1.08rem), (min-width: 640px) calc(44vw - 1.32rem), calc(82vw - 1.64rem)";

function DoodleCard({ entry, rank, voting }: { entry: DoodleEntry; rank: number; voting: ReturnType<typeof useDoodleVotes<DoodleEntry>> }) {
  return (
    <li className={CARD_CLASS}>
      <figure className="min-w-0">
        <div className={PAPER_CLASS}>
          <Image src={entry.artwork.src} alt={entry.caption || "Doodle by " + entry.name} fill sizes={IMAGE_SIZES} loading="lazy" decoding="async" className="object-contain" />
          <DoodleMedal rank={rank} />
        </div>
        <figcaption className="min-w-0 pt-4">
          <div className="flex min-w-0 flex-wrap items-baseline justify-between gap-x-2 gap-y-1">
            <p className="min-w-0 break-words font-nevera text-sm leading-relaxed">{entry.name}</p>
          </div>
          {entry.caption && <p className="mt-1 min-w-0 break-words text-sm leading-relaxed text-muted-foreground">{entry.caption}</p>}
        </figcaption>
      </figure>
      <DoodleVoting entry={entry} name={entry.name} vote={voting.votes[entry.id]} ready={voting.ready} pending={voting.pending[entry.id]} error={voting.errors[entry.id]} onVote={voting.vote} />
    </li>
  );
}

function LoadingCards() {
  return (
    <ul aria-hidden="true" className={GALLERY_CLASS}>
      {[0, 1, 2, 3].map((item) => (
        <li key={item} className={cn(CARD_CLASS, "motion-safe:animate-pulse")}>
          <div className="aspect-square w-full border border-border bg-muted/50" />
          <div className="mt-4 h-[1.625em] w-1/3 bg-muted text-sm" />
          <div className="mt-1 h-[3.25em] w-4/5 bg-muted/60 text-sm" />
          <div className="mt-3 h-11 w-1/2 bg-muted/60" />
        </li>
      ))}
    </ul>
  );
}

export default function Doodle({ entries = [], loading = false }: DoodleProps = {}) {
  const id = useId();
  const galleryRef = useRef<HTMLUListElement>(null);
  const router = useRouter();
  const runTransition = useTransitionPanel();
  const origin = useRef<{ x: number; y: number } | undefined>(undefined);
  const voting = useDoodleVotes(entries);

  function rememberOrigin(event: MouseEvent<HTMLAnchorElement>) {
    const bounds = event.currentTarget.getBoundingClientRect();
    origin.current = event.detail === 0
      ? { x: bounds.left + bounds.width / 2, y: bounds.top + bounds.height / 2 }
      : { x: event.clientX, y: event.clientY };
  }

  function navigateToDrawing(event: { preventDefault: () => void }) {
    event.preventDefault();
    runTransition({ label: "Draw your doodle", origin: origin.current, update: () => router.push("/make-doodle") });
  }

  function onGalleryKeyDown(event: KeyboardEvent<HTMLUListElement>) {
    if (event.target !== event.currentTarget || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const gallery = galleryRef.current;
    if (!gallery) return;
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      gallery.scrollBy({ left: gallery.clientWidth * 0.85 * (event.key === "ArrowLeft" ? -1 : 1), behavior: "auto" });
    } else if (event.key === "Home" || event.key === "End") {
      event.preventDefault();
      gallery.scrollTo({ left: event.key === "Home" ? 0 : gallery.scrollWidth, behavior: "auto" });
    }
  }

  return (
    <section aria-labelledby={id + "-heading"} aria-busy={loading} className="mx-auto w-full min-w-0 max-w-[110rem] px-4 py-[clamp(3rem,6vw,6rem)] font-sans text-foreground sm:px-6 lg:px-[2.9vw]">
      <header>
        <div className="flex min-w-0 flex-wrap items-baseline justify-between gap-3">
          <h2 id={id + "-heading"} className={cn(serif.className, "text-[clamp(1.875rem,3.5vw,2.5rem)] leading-tight tracking-tight max-sm:min-w-0 max-sm:break-words")}>{"DOODLE NOTEBOOK"}</h2>
          <p className="font-mono text-[0.625rem] tracking-wider text-muted-foreground">{loading ? "—" : entries.length} doodles</p>
        </div>
        <div className="mt-4 flex min-w-0 flex-col items-start justify-between gap-4 border-t border-border pt-4 sm:flex-row sm:items-end sm:gap-6">
          <p className="max-w-[32ch] text-[clamp(1.125rem,2.2vw,1.75rem)] leading-snug">Doodles left behind by people who passed through.</p>
          <Link href="/make-doodle" onClick={rememberOrigin} onNavigate={navigateToDrawing} className={cn(DRAW_BUTTON_CLASS, "shrink-0 whitespace-nowrap max-sm:whitespace-normal")}><PenLine aria-hidden="true" size={15} /><span>Draw your doodle</span><ArrowRight aria-hidden="true" size={15} className="motion-safe:transition-transform motion-safe:group-hover:translate-x-1 motion-safe:group-focus-visible:translate-x-1" /></Link>
        </div>
      </header>
      <div className="mt-6 sm:mt-8">
        {loading ? <LoadingCards /> : entries.length ? (
          <ul ref={galleryRef} tabIndex={0} aria-label="Doodle gallery" aria-describedby={id + "-scroll-help"} onKeyDown={onGalleryKeyDown} className={GALLERY_CLASS}>
            {voting.entries.map((entry, index) => <DoodleCard key={entry.id} entry={entry} rank={index + 1} voting={voting} />)}
          </ul>
        ) : (
          <div className="flex min-h-64 flex-col items-start justify-center gap-4 border border-border p-5 sm:p-8">
            <ImagePlus aria-hidden="true" className="size-8 text-muted-foreground" strokeWidth={1.25} />
            <p className={cn(serif.className, "text-2xl")}>No doodles yet.</p>
            <p className="text-sm text-muted-foreground">Leave the first little hello.</p>
            <Link href="/make-doodle" onClick={rememberOrigin} onNavigate={navigateToDrawing} className={DRAW_BUTTON_CLASS}><PenLine aria-hidden="true" size={15} /><span>Draw your doodle</span><ArrowRight aria-hidden="true" size={15} className="motion-safe:transition-transform motion-safe:group-hover:translate-x-1 motion-safe:group-focus-visible:translate-x-1" /></Link>
          </div>
        )}
      </div>
      {!loading && entries.length > 0 && <DoodleVotingNotice error={voting.error} onRetry={voting.refresh} />}
      <div className="mt-3 flex flex-wrap items-start justify-between gap-x-6 gap-y-3 text-xs leading-relaxed text-muted-foreground">
        <p id={id + "-scroll-help"} className="inline-flex items-center gap-2 font-mono text-[0.625rem] sm:ml-auto"><span className="sm:hidden">Swipe to explore</span><span className="hidden sm:inline">Scroll sideways · Shift + wheel</span><ArrowRight aria-hidden="true" size={14} /></p>
      </div>
      <p className="sr-only" role="status">{loading ? "Loading doodles" : ""}</p>
    </section>
  );
}
