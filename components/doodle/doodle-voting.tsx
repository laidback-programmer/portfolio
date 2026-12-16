"use client";

import { Check, LoaderCircle, Medal } from "lucide-react";
import { FaThumbsDown, FaThumbsUp } from "react-icons/fa6";
import { cn } from "@/lib/utils";
import type { DoodleVote, DoodleVoteCounts } from "@/lib/doodle-votes";

const MEDALS = [
  { name: "Gold", place: "1st", color: "#d4af37" },
  { name: "Silver", place: "2nd", color: "#c0c0c0" },
  { name: "Bronze", place: "3rd", color: "#cd7f32" },
] as const;

export function DoodleMedal({ rank }: { rank: number }) {
  const medal = MEDALS[rank - 1];
  if (!medal) return null;
  const label = medal.place + " most-liked doodle — " + medal.name.toLowerCase() + " medal";
  return (
    <span title={label} className="pointer-events-none absolute top-2 right-2 z-10 inline-flex min-h-9 items-center gap-1.5 rounded-full border border-border bg-background/90 px-2.5 shadow-sm backdrop-blur-sm" style={{ color: medal.color }}>
      <Medal aria-hidden="true" size={21} strokeWidth={1.8} />
      <span aria-hidden="true" className="font-mono text-xs tabular-nums">{rank}</span>
      <span className="sr-only">{label}</span>
    </span>
  );
}

export function DoodleVoting({ entry, name, vote, ready, pending, error, onVote }: {
  entry: DoodleVoteCounts;
  name: string;
  vote?: DoodleVote;
  ready: boolean;
  pending?: boolean;
  error?: string;
  onVote: (id: string, kind: DoodleVote) => void;
}) {
  return (
    <div className="mt-3 min-w-0">
      <div role="group" aria-label={"Vote on " + name + "'s doodle. Votes cannot be changed."} aria-busy={!!pending} className="flex min-w-0 flex-wrap gap-1">
        {([
          { kind: "like", label: "Like", count: entry.likes, Icon: FaThumbsUp },
          { kind: "dislike", label: "Dislike", count: entry.dislikes, Icon: FaThumbsDown },
        ] as const).map(({ kind, label, count, Icon }) => (
          <button key={kind} type="button" disabled={!ready || !!vote || !!pending} aria-pressed={vote === kind} aria-label={label + " " + name + "'s doodle, " + count + " " + kind + "s" + (vote === kind ? ". Your permanent vote." : "")} title={vote ? "Your vote is permanent." : label + ". This cannot be undone."} onClick={() => onVote(entry.id, kind)} className={cn(
            "inline-flex min-h-11 min-w-11 items-center justify-center gap-2 px-2 font-mono text-xs tabular-nums text-muted-foreground outline-none enabled:hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-40 motion-safe:transition-colors",
            vote === kind && "text-primary disabled:opacity-100",
          )}>
            <Icon aria-hidden="true" size={15} className="shrink-0" />
            <span>{count}</span>
            {vote === kind && <Check aria-hidden="true" size={12} />}
          </button>
        ))}
        {pending && <LoaderCircle aria-hidden="true" size={16} className="self-center motion-safe:animate-spin" />}
      </div>
      <p role="status" aria-live="polite" className={cn("min-w-0 text-xs leading-relaxed", vote ? "sr-only" : "text-destructive")}>
        {vote ? "You " + (vote === "like" ? "liked" : "disliked") + " this doodle. Your vote cannot be changed." : error}
      </p>
    </div>
  );
}

export function DoodleVotingNotice({ error, onRetry }: { error: string | null; onRetry: () => void }) {
  return (
    <div className="mt-4 min-w-0 font-mono text-xs leading-relaxed text-muted-foreground">
      <p>Votes are permanent. Choose once per doodle.</p>
      {error && <div role="status" className="mt-2 flex flex-wrap items-center gap-2"><span>{error}</span><button type="button" onClick={onRetry} className="inline-flex min-h-11 min-w-11 items-center underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">Retry voting</button></div>}
    </div>
  );
}
