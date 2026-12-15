import { NextResponse } from "next/server";
import { insertDoodle, uploadDoodleImage, removeDoodleImage } from "@/lib/db";
import { DiscordNotificationError, sendReviewMessage } from "@/lib/discord";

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
    uploadedUrl = await uploadDoodleImage(buf);
    const entry = await insertDoodle(name, message || null, uploadedUrl);
    entryStored = true;

    // Visitor still succeeds if Discord is down; the row stays "pending".
    await sendReviewMessage(entry).catch((error: unknown) => {
      const diagnostics = error instanceof DiscordNotificationError
        ? { reason: error.reason, httpStatus: error.httpStatus, discordCode: error.discordCode }
        : { reason: "unknown" };
      console.error("Discord notify failed; doodle remains pending.", diagnostics);
    });

    return NextResponse.json({ id: entry.id });
  } catch {
    if (uploadedUrl && !entryStored) {
      await removeDoodleImage(uploadedUrl).catch(() => console.error("Could not clean up a doodle upload after a failed insert."));
    }
    console.error("Failed to create doodle.");
    return fail("Something went wrong. Please try again.", 500);
  }
}
