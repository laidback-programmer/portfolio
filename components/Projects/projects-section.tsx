"use client";

import { useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import { serif } from "@/lib/serif";

const DESKTOP_QUERY = "(min-width: 1024px)";

function subscribeViewport(onChange: () => void) {
  const query = window.matchMedia(DESKTOP_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function getViewport() {
  return window.matchMedia(DESKTOP_QUERY).matches ? "desktop" : "compact";
}

function getServerViewport() {
  return "pending" as const;
}

function ProjectsLoading() {
  return (
    <div aria-busy="true" className="flex min-h-[32rem] w-full min-w-0 flex-col justify-center gap-8 px-5 py-16 text-foreground lg:h-[calc(100svh-var(--site-navbar-height))] lg:min-h-0 lg:px-16">
      <h2 id="selected-works" className="font-nevera text-[clamp(2rem,6vw,5rem)] leading-tight"><span className="lg:hidden">Selected Works</span><span className="hidden lg:inline">the journey so far <span aria-hidden="true" className={serif.className + " text-accent italic"}>~</span></span></h2>
      <div aria-hidden="true" className="grid grid-cols-1 gap-4 md:grid-cols-3 motion-safe:animate-pulse">
        {[0, 1, 2].map((index) => <div key={index} className="min-h-48 border-t border-border bg-muted/30" />)}
      </div>
      <span className="sr-only" role="status">Loading selected works</span>
    </div>
  );
}

const HorizontalProjects = dynamic(() => import("./horizontal-projects"), { loading: ProjectsLoading });
const Projects3 = dynamic(() => import("./Projects3"), { loading: ProjectsLoading });

export default function ProjectsSection() {
  // The server and first hydration render agree; only the chosen gallery mounts.
  const viewport = useSyncExternalStore(subscribeViewport, getViewport, getServerViewport);
  if (viewport === "pending") return <ProjectsLoading />;
  return viewport === "desktop" ? <HorizontalProjects /> : <Projects3 />;
}
