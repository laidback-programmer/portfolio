"use client";

export default function ThemeInit({ html }: { html: string }) {
  return (
    <script
      id="theme-init"
      // Execute while parsing server HTML; stay inert during client renders.
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
