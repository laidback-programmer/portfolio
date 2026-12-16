export type DoodleVote = "like" | "dislike";

export interface DoodleVoteCounts {
  id: string;
  likes: number;
  dislikes: number;
}

export interface DoodleRanking extends DoodleVoteCounts {
  createdAt: string;
}

export const DOODLE_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Match the database's deterministic order, including when totals are tied.
export function rankDoodles<T extends DoodleRanking>(entries: readonly T[]): T[] {
  return [...entries].sort((a, b) => b.likes - a.likes ||
    a.createdAt.localeCompare(b.createdAt) || a.id.localeCompare(b.id));
}
