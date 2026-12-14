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

export async function sendReviewMessage(entry: Entry & { id: string }) {
  const channel = process.env.DISCORD_CHANNEL_ID;
  const token = process.env.DISCORD_BOT_TOKEN;
  if (!channel || !token) throw new Error("Missing DISCORD_CHANNEL_ID or DISCORD_BOT_TOKEN.");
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
  });
  if (!res.ok) throw new Error(`Discord notification failed (HTTP ${res.status}).`);
}
