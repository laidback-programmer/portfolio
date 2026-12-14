"use client";

import { useLayoutEffect, useSyncExternalStore } from "react";
import DotGrid from "./DotGrid";
import { initializeTheme } from "@/lib/theme";
import { useMediaQuery } from "@/lib/use-media-query";

/** Re-renders when <html data-theme="..."> changes */
function subscribeTheme(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
  return () => observer.disconnect();
}

// DotGrid only accepts hex colours, so these mirror your globals.css palette
const THEMES = {
  dark: { base: "#090708", active: "#d7dbdd" }, // --border / --primary
  light: { base: "#ebeef2", active: "#D4AF37" },
} as const;

export default function SiteBackground() {
  const small = useMediaQuery("(max-width: 47.999rem)");
  const reduced = useMediaQuery("(prefers-reduced-motion: reduce)");
  // Restore the attribute before paint if a development remount clears it.
  useLayoutEffect(initializeTheme, []);

  const light = useSyncExternalStore(
    subscribeTheme,
    () => document.documentElement.dataset.theme === "light",
    () => false, // server: dark is the default
  );

  const colors = light ? THEMES.light : THEMES.dark;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10">
      <DotGrid
        baseColor={colors.base}
        activeColor={colors.active}
        dotSize={4}
        gap={20}
        proximity={140}
        glow={light ? 0.15 : 0.5}
        opacity={light ? 0.9 : 1}
        dpr={small ? 1 : undefined}
        intro={!small && !reduced}
        mouseInteraction={!small && !reduced}
        clickShock={!reduced}
        tension={small ? 0 : 0.4}
      />
    </div>
  );
}
