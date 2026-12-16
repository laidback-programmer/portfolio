import "server-only";
import { listPublishedDoodles, type RankedDoodleEntry } from "@/lib/db";

export async function getPublishedDoodles(limit: number): Promise<RankedDoodleEntry[]> {
  try {
    return await listPublishedDoodles(limit);
  } catch {
    console.error("Failed to load published doodles; displaying an empty notebook.");
    return [];
  }
}
