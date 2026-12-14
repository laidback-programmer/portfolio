import "server-only";
import { sql } from "@/lib/db";

interface PublishedDoodle {
  id: string;
  name: string;
  message: string | null;
  image_url: string;
}

export async function getPublishedDoodles(limit: number): Promise<PublishedDoodle[]> {
  try {
    const rows = await sql`
      select id, name, message, image_url
      from guestbook_entries
      where status = 'published'
      order by created_at desc
      limit ${limit}`;
    return rows as PublishedDoodle[];
  } catch {
    console.error("Failed to load published doodles; displaying an empty notebook.");
    return [];
  }
}
