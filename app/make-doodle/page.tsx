import MakeDoodle from "@/components/doodle/make-doodle";
import { getPublishedDoodles } from "@/lib/guestbook";

export const revalidate = 60;

export default async function Page() {
  const rows = await getPublishedDoodles(40);
  const entries = rows.map((row) => ({
    id: row.id,
    name: row.name,
    message: row.message ?? "",
    artwork: { kind: "image" as const, src: row.image_url },
    likes: row.likes,
    dislikes: row.dislikes,
    createdAt: row.created_at,
  }));

  return <MakeDoodle entries={entries} />;
}
