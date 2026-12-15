const API = "https://discord.com/api/v10";

export type Review = "pending" | "published" | "rejected";
export type Entry = { id?: string; name: string; message: string | null; image_url: string };

export function buildEmbed(e: Entry, status: Review, reviewer?: string) {
  const color = { pending: 0xf4f1ea, published: 0x57f287, rejected: 0xed4245 }[status];
  const title = { pending: "New doodle", published: "Approved", rejected: "Rejected" }[status];
  return {
    title,
    color,
    fields: [
      { name: "Name", value: e.name },
      { name: "Message", value: e.message || "(none)" },
    ],
    image: { url: e.image_url },
    ...(reviewer && { footer: { text: `By ${reviewer}` } }),
  };
}

export class DiscordNotificationError extends Error {
  constructor(
    public readonly reason: "configuration" | "network" | "http",
    public readonly httpStatus: number | null = null,
    public readonly discordCode: number | null = null,
  ) {
    super("Discord notification failed.");
    this.name = "DiscordNotificationError";
  }
}

export async function sendReviewMessage(entry: Entry & { id: string }) {
  const channel = process.env.DISCORD_CHANNEL_ID;
  const token = process.env.DISCORD_BOT_TOKEN;
  if (!channel || !token) throw new DiscordNotificationError("configuration");
  const res = await fetch(`${API}/channels/${channel}/messages`, {
    method: "POST",
    headers: {
      Authorization: `Bot ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      embeds: [buildEmbed(entry, "pending")],
      components: [
        {
          type: 1,
          components: [
            { type: 2, style: 3, label: "Approve", custom_id: `approve:${entry.id}` },
            { type: 2, style: 4, label: "Reject", custom_id: `reject:${entry.id}` },
          ],
        },
      ],
    }),
  }).catch(() => {
    // Discard the original error: it can contain request details.
    throw new DiscordNotificationError("network");
  });
  if (!res.ok) {
    const body: unknown = await res.json().catch(() => null);
    const code = body && typeof body === "object" && "code" in body ? body.code : null;
    // Keep only the numeric API code; never log Discord's response body.
    const discordCode = typeof code === "number" && Number.isSafeInteger(code) ? code : null;
    throw new DiscordNotificationError("http", res.status, discordCode);
  }
}
