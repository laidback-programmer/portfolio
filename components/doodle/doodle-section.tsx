import Doodle from "@/components/doodle/doodle";
import { getPublishedDoodles } from "@/lib/guestbook";

export default async function DoodleSection() {
  const rows = await getPublishedDoodles(16);
  const entries = rows.map((row) => ({
    id: row.id,
    name: row.name,
    caption: row.message || undefined,
    artwork: { kind: "image" as const, src: row.image_url },
    likes: 0,
    dislikes: 0,
    status: "published" as const,
  }));

  return <Doodle entries={entries} />;
}
