"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { PROJECTS_HASH, scrollToProjects } from "@/lib/scroll-to-projects";

export default function ScrollReset() {
  const pathname = usePathname();

  useEffect(() => {
    if ("scrollRestoration" in history) {
      history.scrollRestoration = "manual";
    }
    if (!window.location.hash) window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    if (pathname !== "/") return;

    let frame = 0;
    function restoreSection() {
      const hash = window.location.hash;
      if (hash !== PROJECTS_HASH && hash !== "#about") return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (window.location.hash !== hash) return;
        if (hash === PROJECTS_HASH) {
          scrollToProjects();
          return;
        }

        const section = document.getElementById("about");
        if (!section) return;
        section.scrollIntoView({ block: "start", behavior: "instant" });
        // Keep the section in view without making refresh return to its anchor.
        window.history.replaceState(
          window.history.state,
          "",
          window.location.pathname + window.location.search,
        );
      });
    }

    restoreSection();
    window.addEventListener("hashchange", restoreSection);
    window.addEventListener("popstate", restoreSection);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("hashchange", restoreSection);
      window.removeEventListener("popstate", restoreSection);
    };
  }, [pathname]);

  return null;
}
