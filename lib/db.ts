import "server-only";
import { randomUUID } from "node:crypto";
import type { DoodleVote, DoodleVoteCounts } from "@/lib/doodle-votes";

export interface DoodleEntry {
  id: string;
  name: string;
  message: string | null;
  image_url: string;
}

export interface RankedDoodleEntry extends DoodleEntry {
  likes: number;
  dislikes: number;
  created_at: string;
}

function configuration() {
  const url = process.env.SUPABASE_URL?.trim();
  const key = process.env.SUPABASE_SECRET_KEY?.trim();
  if (!url || !key) throw new Error("Set SUPABASE_URL and SUPABASE_SECRET_KEY on the server.");
  const endpoint = new URL(url);
  if (endpoint.protocol !== "https:" || endpoint.username || endpoint.password || endpoint.pathname !== "/" || endpoint.search || endpoint.hash) {
    throw new Error("SUPABASE_URL must be an HTTPS project origin.");
  }
  return { origin: endpoint.origin, key };
}

async function request(path: string, init: RequestInit = {}) {
  const { origin, key } = configuration();
  const headers = new Headers(init.headers);
  headers.set("apikey", key);
  // Modern secret keys use apikey rather than a JWT bearer token.
  if (!key.startsWith("sb_secret_")) headers.set("Authorization", "Bearer " + key);
  const response = await fetch(origin + path, { ...init, headers, cache: "no-store", redirect: "error" });
  // Do not include upstream bodies or credentials in errors sent to logs.
  if (!response.ok) throw new Error("Supabase request failed (HTTP " + response.status + ").");
  return response;
}

const columns = "id,name,message,image_url";
const jsonHeaders = { "Content-Type": "application/json", Prefer: "return=representation" };

export async function insertDoodle(name: string, message: string | null, image_url: string): Promise<DoodleEntry> {
  const response = await request("/rest/v1/guestbook_entries?select=" + columns, {
    method: "POST", headers: jsonHeaders,
    body: JSON.stringify({ name, message, image_url, status: "pending" }),
  });
  const rows: DoodleEntry[] = await response.json();
  if (!rows[0]?.id) throw new Error("Doodle insert returned no entry.");
  return rows[0];
}

export async function reviewDoodle(id: string, status: "published" | "rejected"): Promise<DoodleEntry | undefined> {
  const response = await request("/rest/v1/guestbook_entries?id=eq." + encodeURIComponent(id) + "&status=eq.pending&select=" + columns, {
    method: "PATCH", headers: jsonHeaders,
    body: JSON.stringify({ status, reviewed_at: new Date().toISOString() }),
  });
  const rows: DoodleEntry[] = await response.json();
  return rows[0];
}

export async function listPublishedDoodles(limit: number): Promise<RankedDoodleEntry[]> {
  if (!Number.isInteger(limit) || limit < 1 || limit > 100) throw new Error("Invalid doodle limit.");
  const response = await request("/rest/v1/guestbook_entries?select=" + columns + ",likes,dislikes,created_at&status=eq.published&order=likes.desc,created_at.asc,id.asc&limit=" + limit);
  return response.json();
}

export async function getDoodleVotes(ids: string[], voterHash: string): Promise<{
  totals: DoodleVoteCounts[];
  votes: Record<string, DoodleVote>;
}> {
  if (!ids.length) return { totals: [], votes: {} };
  const filter = encodeURIComponent("(" + ids.join(",") + ")");
  const [totalsResponse, votesResponse] = await Promise.all([
    request("/rest/v1/guestbook_entries?select=id,likes,dislikes&status=eq.published&id=in." + filter),
    request("/rest/v1/guestbook_votes?select=doodle_id,kind&voter_hash=eq." + encodeURIComponent(voterHash) + "&doodle_id=in." + filter),
  ]);
  const totals: DoodleVoteCounts[] = await totalsResponse.json();
  const choices: { doodle_id: string; kind: DoodleVote }[] = await votesResponse.json();
  return { totals, votes: Object.fromEntries(choices.map(row => [row.doodle_id, row.kind])) };
}

export async function castDoodleVote(id: string, voterHash: string, kind: DoodleVote): Promise<(DoodleVoteCounts & { vote: DoodleVote }) | undefined> {
  const response = await request("/rest/v1/rpc/cast_doodle_vote", {
    method: "POST", headers: jsonHeaders,
    body: JSON.stringify({ p_doodle_id: id, p_voter_hash: voterHash, p_kind: kind }),
  });
  const rows: (DoodleVoteCounts & { vote: DoodleVote })[] = await response.json();
  return rows[0];
}

export async function uploadDoodleImage(bytes: Uint8Array): Promise<string> {
  const path = "/storage/v1/object/doodles/" + randomUUID() + ".png";
  await request(path, {
    method: "POST", headers: { "Content-Type": "image/png", "x-upsert": "false" },
    body: new Blob([new Uint8Array(bytes)], { type: "image/png" }),
  });
  return configuration().origin + path.replace("/object/", "/object/public/");
}

export async function removeDoodleImage(imageUrl: string): Promise<void> {
  const { origin } = configuration();
  const url = new URL(imageUrl);
  const prefix = "/storage/v1/object/public/doodles/";
  const filename = url.pathname.slice(prefix.length);
  if (url.origin !== origin || !url.pathname.startsWith(prefix) || !/^[0-9a-f-]{36}\.png$/.test(filename)) {
    throw new Error("Refusing to delete an image outside the doodles bucket.");
  }
  await request("/storage/v1/object/doodles", {
    method: "DELETE", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ prefixes: [filename] }),
  });
}
