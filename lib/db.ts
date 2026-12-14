import { neon, type NeonQueryFunction } from "@neondatabase/serverless";

let client: NeonQueryFunction<false, false> | undefined;

// Initialize when a query runs so callers can catch missing configuration.
// Importing this module must not break the page fallback or Discord's ping.
export function sql(strings: TemplateStringsArray, ...params: unknown[]) {
  const url = process.env.DATABASE_URL?.trim() || process.env.DATABASE_URL_DATABASE_URL?.trim();
  if (!url) throw new Error("Missing database connection string: set DATABASE_URL or DATABASE_URL_DATABASE_URL.");
  client ??= neon(url);
  return client(strings, ...params);
}
