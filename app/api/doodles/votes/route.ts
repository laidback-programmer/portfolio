import { createHash, randomBytes } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { castDoodleVote, getDoodleVotes } from "@/lib/db";
import { DOODLE_ID } from "@/lib/doodle-votes";

const COOKIE = "doodle_voter";
const VOTER_ID = /^[0-9a-f]{64}$/;
const PRIVATE_HEADERS = { "Cache-Control": "private, no-store", Vary: "Cookie" };
const fail = (error: string, status: number) => NextResponse.json({ error }, { status, headers: PRIVATE_HEADERS });
const hash = (id: string) => createHash("sha256").update("doodle-voter:" + id).digest("hex");

export async function GET(req: NextRequest) {
  const ids = [...new Set((req.nextUrl.searchParams.get("ids") ?? "").split(",").filter(Boolean))];
  if (!ids.length || ids.length > 100 || ids.some(id => !DOODLE_ID.test(id))) return fail("Invalid doodle IDs.", 400);
  const cookie = req.cookies.get(COOKIE)?.value;
  const voterId = cookie && VOTER_ID.test(cookie) ? cookie : randomBytes(32).toString("hex");
  try {
    const snapshot = await getDoodleVotes(ids, hash(voterId));
    const response = NextResponse.json(snapshot, { headers: PRIVATE_HEADERS });
    response.cookies.set(COOKIE, voterId, {
      httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax",
      path: "/", maxAge: 60 * 60 * 24 * 400,
    });
    return response;
  } catch {
    console.error("Failed to load doodle votes.");
    return fail("Votes could not be loaded. Please try again.", 503);
  }
}

export async function POST(req: NextRequest) {
  if (req.headers.get("origin") !== req.nextUrl.origin) return fail("Invalid request origin.", 403);
  if (!req.headers.get("content-type")?.startsWith("application/json")) return fail("Expected a JSON vote.", 415);
  const voterId = req.cookies.get(COOKIE)?.value;
  if (!voterId || !VOTER_ID.test(voterId)) return fail("Load the voting controls before voting.", 409);
  const body = await req.text();
  if (body.length > 1024) return fail("Vote request is too large.", 413);
  let parsed: unknown;
  try { parsed = JSON.parse(body); } catch { return fail("Invalid vote.", 400); }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return fail("Invalid vote.", 400);
  const { id, kind } = parsed as { id?: unknown; kind?: unknown };
  if (typeof id !== "string" || !DOODLE_ID.test(id) || (kind !== "like" && kind !== "dislike")) return fail("Invalid vote.", 400);
  try {
    const result = await castDoodleVote(id, hash(voterId), kind);
    if (!result) return fail("This doodle is not published or no longer exists.", 404);
    revalidatePath("/");
    revalidatePath("/make-doodle");
    return NextResponse.json(result, { headers: PRIVATE_HEADERS });
  } catch {
    console.error("Failed to record doodle vote.");
    return fail("Your vote could not be confirmed. Retry to check its permanent status.", 503);
  }
}
