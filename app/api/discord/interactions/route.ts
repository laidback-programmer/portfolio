import { after, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { del } from "@vercel/blob";
import { verifyKey } from "discord-interactions";
import { sql } from "@/lib/db";
import { buildEmbed } from "@/lib/discord";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const ephemeral = (content: string) =>
  NextResponse.json({ type: 4, data: { content, flags: 64 } });

type DiscordUser = { id?: string; username?: string };
type Interaction = {
  type?: number;
  member?: { user?: DiscordUser };
  user?: DiscordUser;
  data?: { custom_id?: unknown };
};

export async function POST(req: Request) {
  const body = await req.text();
  const signature = req.headers.get("x-signature-ed25519") ?? "";
  const timestamp = req.headers.get("x-signature-timestamp") ?? "";

  const publicKey = process.env.DISCORD_PUBLIC_KEY;
  if (!publicKey) return new NextResponse("Discord verification is not configured.", { status: 503 });
  const valid = signature && timestamp && await verifyKey(body, signature, timestamp, publicKey);
  if (!valid) return new NextResponse("Bad signature", { status: 401 });

  let parsed: unknown;
  try { parsed = JSON.parse(body); }
  catch { return new NextResponse("Invalid interaction.", { status: 400 }); }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return new NextResponse("Invalid interaction.", { status: 400 });
  const interaction = parsed as Interaction;

  if (interaction.type === 1) return NextResponse.json({ type: 1 });

  if (interaction.type === 3) {
    const user = interaction.member?.user ?? interaction.user;
    const owner = process.env.DISCORD_OWNER_ID;
    if (!owner || !user?.id || user.id !== owner) return ephemeral("Only the owner can review.");

    const customId = interaction.data?.custom_id;
    if (typeof customId !== "string") return ephemeral("Invalid action.");
    const parts = customId.split(":");
    const [action, id] = parts;
    if (parts.length !== 2 || !UUID.test(id) || !["approve", "reject"].includes(action)) return ephemeral("Invalid action.");

    const status = action === "approve" ? "published" : "rejected";
    try {
      const rows = await sql`
        update guestbook_entries
        set status = ${status}, reviewed_at = now()
        where id = ${id} and status = 'pending'
        returning name, message, image_url`;

      if (!rows.length) return ephemeral("Already reviewed.");
      const entry = rows[0] as { name: string; message: string | null; image_url: string };

      if (status === "published") {
        revalidatePath("/make-doodle");
        revalidatePath("/");
      }
      else after(async () => {
        try {
          await del(entry.image_url);
        } catch {
          console.error("Doodle rejected, but Blob cleanup failed; manual cleanup is required.");
        }
      });

      return NextResponse.json({
        type: 7,
        data: {
          embeds: [buildEmbed(entry, status, user.username ?? user.id)],
          components: [],
        },
      });
    } catch {
      console.error("Failed to review doodle.");
      return ephemeral("Could not review this doodle. Please try again.");
    }
  }

  return new NextResponse("Unhandled", { status: 400 });
}
