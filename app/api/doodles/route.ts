import { NextResponse } from "next/server";
import { del, put } from "@vercel/blob";
import { sql } from "@/lib/db";
import { sendReviewMessage } from "@/lib/discord";

const MAX_BYTES = 2 * 1024 * 1024;
const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

const fail = (error: string, status = 400) => NextResponse.json({ error }, { status });

export async function POST(req: Request) {
  const form = await req.formData().catch(() => null);
  if (!form) return fail("Invalid request.");

  const nameField = form.get("name");
  const messageField = form.get("message");
  if (typeof nameField !== "string" || (messageField !== null && typeof messageField !== "string")) return fail("Invalid name or message.");
  const name = nameField.trim();
  const message = (messageField ?? "").trim();
  const file = form.get("image");

  if (!name || name.length > 40) return fail("Please enter a name (max 40 characters).");
  if ((messageField ?? "").length > 280) return fail("Message is too long (max 280 characters).");
  if (!(file instanceof File)) return fail("Drawing is missing.");
  if (file.size === 0 || file.size > MAX_BYTES) return fail("Drawing must be 2 MB or smaller.");

  let uploadedUrl: string | undefined;
  let entryStored = false;
  try {
    const buf = Buffer.from(await file.arrayBuffer());
    if (!buf.subarray(0, 8).equals(PNG_MAGIC)) return fail("Drawing must be a PNG.");
    const blob = await put("doodles/doodle.png", buf, {
      access: "public",
      contentType: "image/png",
      addRandomSuffix: true,
    });
    uploadedUrl = blob.url;

    const rows = await sql`
      insert into guestbook_entries (name, message, image_url, status)
      values (${name}, ${message || null}, ${blob.url}, 'pending')
      returning id, name, message, image_url`;
    const entry = rows[0] as { id: string; name: string; message: string | null; image_url: string };
    if (!entry?.id) throw new Error("Doodle insert returned no entry.");
    entryStored = true;

    // Visitor still succeeds if Discord is down; the row stays "pending".
    await sendReviewMessage(entry).catch(() => console.error("Discord notify failed; doodle remains pending."));

    return NextResponse.json({ id: entry.id });
  } catch {
    if (uploadedUrl && !entryStored) {
      await del(uploadedUrl).catch(() => console.error("Could not clean up a doodle upload after a failed insert."));
    }
    console.error("Failed to create doodle.");
    return fail("Something went wrong. Please try again.", 500);
  }
}
