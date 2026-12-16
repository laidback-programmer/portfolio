"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { DOODLE_ID, rankDoodles, type DoodleRanking, type DoodleVote, type DoodleVoteCounts } from "@/lib/doodle-votes";

interface VoteSnapshot {
  totals: DoodleVoteCounts[];
  votes: Record<string, DoodleVote>;
}

const UPDATED = "doodle-vote-updated";

export function useDoodleVotes<T extends DoodleRanking>(entries: readonly T[]) {
  const router = useRouter();
  const ids = entries.map(entry => entry.id).filter(id => DOODLE_ID.test(id)).sort().join(",");
  const [snapshot, setSnapshot] = useState<VoteSnapshot & { ids: string; error: string | null }>({ totals: [], votes: {}, ids: "", error: null });
  const [pending, setPending] = useState<Record<string, boolean>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const busy = useRef(new Set<string>());
  const mounted = useRef(false);
  const requests = useRef(new Set<AbortController>());
  const loading = useRef<AbortController | null>(null);

  const refresh = useCallback(async () => {
    if (!ids) return;
    loading.current?.abort();
    const controller = new AbortController();
    loading.current = controller;
    requests.current.add(controller);
    try {
      const response = await fetch("/api/doodles/votes?ids=" + encodeURIComponent(ids), {
        cache: "no-store", credentials: "same-origin", signal: controller.signal,
      });
      if (!response.ok) throw new Error("Votes could not be loaded.");
      const data = await response.json() as VoteSnapshot;
      if (!Array.isArray(data.totals) || !data.votes || typeof data.votes !== "object") throw new Error("Invalid vote response.");
      if (!controller.signal.aborted) setSnapshot({ ...data, ids, error: null });
    } catch {
      if (!controller.signal.aborted) setSnapshot(current => ({ ...current, error: "Voting is unavailable. Please try again." }));
    } finally {
      requests.current.delete(controller);
    }
  }, [ids]);

  useEffect(() => {
    mounted.current = true;
    const controllers = requests.current;
    void refresh();
    const update = () => { if (!document.hidden) void refresh(); };
    const onStorage = (event: StorageEvent) => { if (event.key === UPDATED) update(); };
    window.addEventListener(UPDATED, update);
    window.addEventListener("storage", onStorage);
    document.addEventListener("visibilitychange", update);
    return () => {
      mounted.current = false;
      controllers.forEach(controller => controller.abort());
      controllers.clear();
      window.removeEventListener(UPDATED, update);
      window.removeEventListener("storage", onStorage);
      document.removeEventListener("visibilitychange", update);
    };
  }, [refresh]);

  const ready = snapshot.ids === ids && !snapshot.error;

  async function vote(id: string, kind: DoodleVote) {
    if (!ready || snapshot.votes[id] || busy.current.has(id) || !DOODLE_ID.test(id)) return;
    busy.current.add(id);
    setPending(current => ({ ...current, [id]: true }));
    setErrors(current => ({ ...current, [id]: "" }));
    const controller = new AbortController();
    requests.current.add(controller);
    try {
      const response = await fetch("/api/doodles/votes", {
        method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, kind }), signal: controller.signal,
      });
      const result = await response.json() as DoodleVoteCounts & { vote?: DoodleVote; error?: string };
      if (!response.ok || result.id !== id || (result.vote !== "like" && result.vote !== "dislike")) {
        throw new Error(result.error ?? "Your vote could not be confirmed. Please try again.");
      }
      if (controller.signal.aborted) return;
      const confirmed = result.vote;
      setSnapshot(current => ({
        ...current,
        totals: [...current.totals.filter(item => item.id !== id), result],
        votes: { ...current.votes, [id]: confirmed },
      }));
      // Restore the same permanent choice in other open tabs and on both pages.
      try { localStorage.setItem(UPDATED, crypto.randomUUID()); } catch {}
      window.dispatchEvent(new Event(UPDATED));
      router.refresh();
    } catch (error) {
      if (!controller.signal.aborted) {
        setErrors(current => ({ ...current, [id]: error instanceof Error ? error.message : "Your vote could not be confirmed. Please try again." }));
        // A lost response can still mean a successful insert. Reconcile first;
        // the database also makes a subsequent retry idempotent.
        await refresh();
      }
    } finally {
      requests.current.delete(controller);
      busy.current.delete(id);
      if (mounted.current) setPending(current => ({ ...current, [id]: false }));
    }
  }

  const totals = new Map(snapshot.totals.map(item => [item.id, item]));
  const ranked = rankDoodles(entries.map(entry => {
    const latest = totals.get(entry.id);
    return latest ? { ...entry, likes: Math.max(entry.likes, latest.likes), dislikes: Math.max(entry.dislikes, latest.dislikes) } : entry;
  }));

  return { entries: ranked, votes: snapshot.votes, ready, pending, errors, error: snapshot.error, refresh, vote };
}
