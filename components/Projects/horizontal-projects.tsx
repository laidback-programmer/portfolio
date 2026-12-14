"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { useTransitionPanel } from "@/components/Transition/transition-panel";
import { serif } from "@/lib/serif";
import { ProjectActions } from "./project-actions";
import { projectHref, projects, type Project } from "./project-data";

type PublishedDate = { label: string; dateTime: string };
type GalleryProject = Project & { published?: PublishedDate };

// Confirmed project periods, keyed by the existing project slugs.
const PROJECT_DATES: Partial<Record<string, PublishedDate>> = {
  "swin-evdnet": { label: "May 2026- Present", dateTime: "2026-05" },
  tarang: { label: "September 2025-Present", dateTime: "2025-09" },
  contractguard: { label: "March 2026-Present", dateTime: "2026-03" },
};
const galleryProjects: readonly GalleryProject[] = projects.map((project) => ({
  ...project,
  published: PROJECT_DATES[project.slug],
}));

// The GitHub card participates in selection without becoming a fake project.
const MORE_WORK_INDEX = galleryProjects.length;
const CARD_COUNT = galleryProjects.length + 1;
// Flex weights keep the active card at 48% and share the remaining 52%
// between the other cards, so selection never creates horizontal overflow.
const ACTIVE_CARD_WEIGHT = ((CARD_COUNT - 1) * 0.48) / 0.52;
const CARD_CLASS =
  "relative isolate h-full min-h-0 min-w-0 basis-0 shrink grow overflow-hidden border-r border-border bg-background/10 backdrop-blur-sm motion-safe:transition-[flex-grow] motion-safe:duration-500 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)]";
const SELECTOR_CLASS =
  "absolute inset-0 z-0 cursor-pointer outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring";
const GITHUB_PROFILE = "https://github.com/laidback-programmer";
const ACTION_THEME = {
  "--works-ink": "var(--foreground)",
  "--works-muted": "var(--muted-foreground)",
  "--works-rule": "var(--border)",
  "--works-accent": "var(--accent)",
} as CSSProperties;
const controlClass =
  "inline-flex size-11 shrink-0 items-center justify-center border border-border text-foreground hover:border-foreground hover:bg-muted focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-30 motion-safe:transition-colors";
const number = (value: number) => String(value).padStart(2, "0");
const navbarInset = () =>
  Number.parseFloat(
    getComputedStyle(document.documentElement).scrollPaddingTop,
  ) || 0;

export default function HorizontalProjects() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [railPinned, setRailPinned] = useState(false);
  const activeRef = useRef(0);
  const hoverPosition = useRef<{ x: number; y: number } | null>(null);
  const sectionRef = useRef<HTMLDivElement>(null);
  const selectorRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const origin = useRef<{ x: number; y: number } | undefined>(undefined);
  const runTransition = useTransitionPanel();
  const router = useRouter();

  const selectProject = useCallback((requestedIndex: number, focus = false) => {
    const next = Math.max(0, Math.min(CARD_COUNT - 1, requestedIndex));
    activeRef.current = next;
    setActiveIndex(next);
    if (focus) selectorRefs.current[next]?.focus({ preventScroll: true });
  }, []);

  function hoverCard(index: number, event: PointerEvent<HTMLElement>) {
    if (event.pointerType === "touch" || event.buttons !== 0) return;
    const previous = hoverPosition.current;
    if (previous?.x === event.clientX && previous.y === event.clientY) return;
    hoverPosition.current = { x: event.clientX, y: event.clientY };
    if (activeRef.current !== index) selectProject(index);
  }

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    let frame = 0;
    const measure = () => {
      frame = 0;
      const bounds = section.getBoundingClientRect();
      const inset = navbarInset();
      setRailPinned(
        Math.abs(bounds.top - inset) <= 3 &&
          bounds.bottom >= window.innerHeight - 3,
      );
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    const observer = new IntersectionObserver(schedule);
    observer.observe(section);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    schedule();
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      cancelAnimationFrame(frame);
    };
  }, []);

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey)
      return;
    if (
      event.target instanceof Element &&
      event.target.closest("input, textarea, select, [contenteditable=true]")
    )
      return;
    const next =
      event.key === "ArrowRight"
        ? activeRef.current + 1
        : event.key === "ArrowLeft"
          ? activeRef.current - 1
          : event.key === "Home"
            ? 0
            : event.key === "End"
              ? CARD_COUNT - 1
              : null;
    if (next === null) return;
    event.preventDefault();
    selectProject(next, true);
  }

  return (
    <div className="w-full min-w-0 bg-transparent text-foreground">
      <header className="px-5 pt-[clamp(3rem,5vw,5rem)] pb-8 lg:pl-[calc(5rem+clamp(0.75rem,1.1vw,1.25rem))] lg:pr-8">
        <h2
          id="selected-works"
          className="flex flex-wrap items-baseline gap-x-4 font-nevera text-[clamp(2rem,4.5vw,4rem)] leading-tight tracking-tight"
        >
          the journey so far
          <span
            aria-hidden="true"
            className={
              serif.className + " text-[1.2em] leading-none text-accent italic"
            }
          >
            ~
          </span>
        </h2>
      </header>
      <div
        ref={sectionRef}
        role="region"
        aria-roledescription="interactive project gallery"
        aria-labelledby="selected-works"
        aria-describedby="horizontal-project-instructions"
        onKeyDown={onKeyDown}
        style={ACTION_THEME}
        className="relative isolate h-[calc(85svh-var(--site-navbar-height))] min-h-[36rem] w-full min-w-0 overflow-hidden border-y border-border bg-transparent text-foreground"
      >
        <p id="horizontal-project-instructions" className="sr-only">
          Hover or select a card to expand it. Use left and right arrow keys or
          previous and next buttons to navigate. All cards stay visible. Scroll
          vertically to continue through the page.
        </p>

        <aside
          aria-label="Project navigation"
          className={
            "z-40 flex w-20 flex-col items-center justify-between overflow-hidden border-r border-border bg-background/30 py-4 backdrop-blur-sm " +
            (railPinned
              ? "fixed top-[var(--site-navbar-height)] bottom-0 left-0"
              : "absolute inset-y-0 left-0")
          }
        >
          <div className="flex shrink-0 flex-col items-center gap-4">
            <span aria-hidden="true" className="h-10 w-px bg-foreground/30" />
            <span
              aria-hidden="true"
              className="inline-flex min-h-14 w-16 items-center justify-center border border-foreground/20 bg-muted/70 px-2 font-mono text-sm tracking-[0.08em] text-foreground/90"
            >
              {number(activeIndex + 1)}/{number(CARD_COUNT)}
            </span>
          </div>
          <div className="flex shrink-0 flex-col gap-2">
            <button
              type="button"
              className={controlClass}
              disabled={activeIndex === 0}
              aria-label="Previous card"
              onClick={() => selectProject(activeRef.current - 1)}
            >
              <ArrowLeft aria-hidden="true" size={18} strokeWidth={1.3} />
            </button>
            <button
              type="button"
              className={controlClass}
              disabled={activeIndex === CARD_COUNT - 1}
              aria-label="Next card"
              onClick={() => selectProject(activeRef.current + 1)}
            >
              <ArrowRight aria-hidden="true" size={18} strokeWidth={1.3} />
            </button>
          </div>
        </aside>

        <div className="ml-20 h-full min-h-0 w-[calc(100%-5rem)] min-w-0 overflow-hidden">
          <ol
            aria-label="Portfolio cards"
            className="flex h-full w-full min-w-0 list-none"
          >
            {galleryProjects.map((project, index) => {
              const active = activeIndex === index;
              const portrait = project.portraitImage ?? project.image;
              const titleId = project.slug + "-horizontal-title";
              const href = projectHref(project.slug);
              return (
                <li
                  key={project.slug}
                  data-active={active}
                  style={{ flexGrow: active ? ACTIVE_CARD_WEIGHT : 1 }}
                  className={CARD_CLASS + " group/project"}
                  onFocusCapture={() => selectProject(index)}
                  onPointerMove={(event) => hoverCard(index, event)}
                >
                  <button
                    ref={(node) => {
                      selectorRefs.current[index] = node;
                    }}
                    type="button"
                    aria-label={
                      "Select project " +
                      number(index + 1) +
                      ": " +
                      project.title
                    }
                    aria-pressed={active}
                    onClick={() => selectProject(index)}
                    className={SELECTOR_CLASS}
                  />
                  <div className="pointer-events-none relative z-10 grid h-full min-h-0 min-w-0 grid-rows-[auto_auto_minmax(5rem,1fr)_auto] gap-3 p-[clamp(0.75rem,1.1vw,1.25rem)]">
                    <header className="min-w-0 group-data-[active=true]/project:pl-[10%] motion-safe:transition-[padding] motion-safe:duration-500 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)]">
                      <span
                        aria-hidden="true"
                        className="font-display text-[clamp(3rem,4.5vw,6rem)] leading-none tracking-[-0.06em] text-muted-foreground/30 group-data-[active=true]/project:text-foreground motion-safe:transition-colors motion-safe:duration-500"
                      >
                        {number(index + 1)}
                      </span>
                      <p
                        aria-hidden={!active}
                        className="mt-2 max-h-0 max-w-[47ch] overflow-hidden font-uncut text-[clamp(0.75rem,0.85vw,0.900rem)] leading-relaxed text-muted-foreground opacity-0 group-data-[active=true]/project:max-h-64 group-data-[active=true]/project:opacity-100 motion-safe:transition-opacity motion-safe:duration-500"
                      >
                        {project.description}
                      </p>
                    </header>
                    <div className="min-w-0">
                      <p className="font-mono text-[0.625rem] tracking-wide text-muted-foreground">
                        {project.published ? (
                          <time dateTime={project.published.dateTime}>
                            {project.published.label}
                          </time>
                        ) : (
                          <span>Date not listed</span>
                        )}
                      </p>
                      <h3
                        id={titleId}
                        className="mt-2 min-w-0 font-juturu-regular text-[clamp(1rem,1.5vw,1.875rem)] leading-tight"
                      >
                        <Link
                          href={href}
                          className="pointer-events-auto flex min-h-11 w-full min-w-0 items-center justify-between gap-2 hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                          onClick={(event) => {
                            const bounds =
                              event.currentTarget.getBoundingClientRect();
                            origin.current =
                              event.detail === 0
                                ? {
                                    x: bounds.left + bounds.width / 2,
                                    y: bounds.top + bounds.height / 2,
                                  }
                                : { x: event.clientX, y: event.clientY };
                          }}
                          onNavigate={(event) => {
                            event.preventDefault();
                            runTransition({
                              label: project.title,
                              origin: origin.current,
                              update: () => router.push(href),
                            });
                          }}
                        >
                          <span className="min-w-0 [overflow-wrap:anywhere]">
                            {project.title}
                          </span>
                          <ArrowUpRight
                            aria-hidden="true"
                            className="size-4 shrink-0"
                            strokeWidth={1.3}
                          />
                        </Link>
                      </h3>
                      <p className="mt-1 font-mono text-[0.625rem] leading-relaxed tracking-wide text-muted-foreground uppercase">
                        {project.category}
                      </p>
                    </div>
                    <div className="relative min-h-0 w-full overflow-hidden border border-border bg-muted/30">
                      {/* Keep both sources mounted so switching cards can crossfade without replacing a loading image. */}
                      <Image
                        src={portrait.src}
                        alt={portrait.alt}
                        aria-hidden={active}
                        fill
                        sizes="18vw"
                        className="object-contain opacity-70 group-data-[active=true]/project:opacity-0 motion-safe:transition-opacity motion-safe:duration-500 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)]"
                      />
                      <Image
                        src={project.image.src}
                        alt={project.image.alt}
                        aria-hidden={!active}
                        fill
                        sizes="48vw"
                        className="object-contain opacity-0 group-data-[active=true]/project:opacity-100 motion-safe:transition-opacity motion-safe:duration-500 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)]"
                      />
                    </div>
                    <div className="pointer-events-auto min-w-0">
                      <ProjectActions project={project} />
                    </div>
                  </div>
                </li>
              );
            })}
            <li
              data-gallery-card="more-work"
              data-active={activeIndex === MORE_WORK_INDEX}
              style={{
                flexGrow:
                  activeIndex === MORE_WORK_INDEX ? ACTIVE_CARD_WEIGHT : 1,
              }}
              className={CARD_CLASS + " group/more"}
              onFocusCapture={() => selectProject(MORE_WORK_INDEX)}
              onPointerMove={(event) => hoverCard(MORE_WORK_INDEX, event)}
            >
              <button
                ref={(node) => {
                  selectorRefs.current[MORE_WORK_INDEX] = node;
                }}
                type="button"
                aria-label="Select more work card"
                aria-pressed={activeIndex === MORE_WORK_INDEX}
                onClick={() => selectProject(MORE_WORK_INDEX)}
                className={SELECTOR_CLASS}
              />
              <div className="pointer-events-none relative z-10 flex h-full min-h-0 min-w-0 flex-col justify-center p-[clamp(0.75rem,1.25vw,2rem)] opacity-70 group-data-[active=true]/more:opacity-100 motion-safe:transition-opacity motion-safe:duration-500">
                <p className="mt-4 max-w-[18ch] break-words font-nevera text-[clamp(1rem,1.2vw,1.5rem)] leading-snug group-data-[active=true]/more:text-[clamp(1.25rem,2.4vw,2.75rem)]">
                  To see more of my work, visit
                </p>
                <a
                  href={GITHUB_PROFILE}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pointer-events-auto mt-4 inline-flex min-h-11 w-fit max-w-full items-center gap-2 border-b border-foreground font-mono text-xs hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
                  aria-label="My GitHub profile (opens in a new tab)"
                >
                  GitHub
                  <ArrowUpRight
                    aria-hidden="true"
                    className="size-4 shrink-0"
                    strokeWidth={1.3}
                  />
                </a>
              </div>
            </li>
          </ol>
        </div>
        <p
          role="status"
          aria-live="polite"
          aria-atomic="true"
          className="sr-only"
        >
          {number(activeIndex + 1)} of {number(CARD_COUNT)}:{" "}
          {galleryProjects[activeIndex]?.title ?? "More work"}
        </p>
      </div>
    </div>
  );
}
