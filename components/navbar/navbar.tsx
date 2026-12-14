"use client";

import { useEffect, useRef, useState } from "react";
import { Menu, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useContactPanel } from "@/components/Contact/contact-panel";
import { PROJECTS_LINK, scrollToProjects } from "@/lib/scroll-to-projects";

const NAV_LINKS = [
  { label: "About", href: "/#about" },
  { label: "Skills", href: "/#skills" },
  { label: "Projects", href: PROJECTS_LINK },
];

const linkClass =
  "inline-flex min-h-11 min-w-11 items-center hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground";

export function Navbar() {
  const { isOpen, scrollRef, openContact, closeContact } = useContactPanel();
  const headerRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const router = useRouter();

  useEffect(() => {
    if (!menuOpen) return;
    const body = document.body;
    const menuButton = menuButtonRef.current;
    const previousOverflow = body.style.overflow;
    body.style.overflow = "hidden";
    document.documentElement.classList.add("nav-open");
    const desktop = window.matchMedia("(min-width: 48rem)");
    const close = () => setMenuOpen(false);
    const focusables = () => [
      menuButtonRef.current,
      ...Array.from(navRef.current?.querySelectorAll<HTMLElement>("a[href], button:not([disabled])") ?? []),
    ].filter((element): element is HTMLElement => !!element && element.getClientRects().length > 0);
    navRef.current?.querySelector<HTMLElement>("a[href]")?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopImmediatePropagation();
        close();
      }
      if (event.key !== "Tab") return;
      const elements = focusables();
      const first = elements[0];
      const last = elements.at(-1);
      if ((!event.shiftKey && document.activeElement === last) ||
          (event.shiftKey && document.activeElement === first) ||
          !elements.includes(document.activeElement as HTMLElement)) {
        event.preventDefault();
        (event.shiftKey ? last : first)?.focus();
      }
    };
    const containFocus = (event: FocusEvent) => {
      if (!focusables().includes(event.target as HTMLElement)) focusables()[0]?.focus();
    };
    desktop.addEventListener("change", close);
    document.addEventListener("keydown", onKeyDown, true);
    document.addEventListener("focusin", containFocus);
    return () => {
      body.style.overflow = previousOverflow;
      document.documentElement.classList.remove("nav-open");
      desktop.removeEventListener("change", close);
      document.removeEventListener("keydown", onKeyDown, true);
      document.removeEventListener("focusin", containFocus);
      if (menuButton?.getClientRects().length) menuButton.focus();
    };
  }, [menuOpen]);

  useEffect(() => {
    const panel = isOpen ? scrollRef.current : null;
    const scrollTarget = panel ?? window;
    const update = () => {
      headerRef.current?.toggleAttribute("data-scrolled", (panel?.scrollTop ?? window.scrollY) > 0);
    };

    update();
    scrollTarget.addEventListener("scroll", update, { passive: true });
    return () => scrollTarget.removeEventListener("scroll", update);
  }, [isOpen, scrollRef]);

  function navigate(event: { preventDefault: () => void }, href: string) {
    const projectsOnLanding = href === PROJECTS_LINK && window.location.pathname === "/";
    if (!isOpen && !projectsOnLanding) return;

    event.preventDefault();

    const followLink = () => {
      if (projectsOnLanding) {
        const instant = isOpen || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (scrollToProjects(instant ? "instant" : "auto")) return;
      }
      router.push(href);
    };

    if (isOpen) closeContact(followLink);
    else followLink();
  }

  return (
    <header
      ref={headerRef}
      className="fixed inset-x-0 top-0 z-[70] h-[var(--site-navbar-height)] border-b border-transparent bg-transparent pt-[calc(0.75rem+env(safe-area-inset-top))] font-nevera text-foreground data-[scrolled]:border-foreground/10 data-[scrolled]:bg-background/75 data-[scrolled]:backdrop-blur-md motion-safe:transition-[background-color,border-color,backdrop-filter] motion-safe:duration-200"
    >
      <div className="grid h-full grid-cols-[minmax(0,1fr)_auto] content-center items-center gap-x-3 px-[max(1.25rem,env(safe-area-inset-left))] pr-[max(1.25rem,env(safe-area-inset-right))] md:grid-cols-1 lg:grid-cols-[1fr_auto_1fr] lg:gap-x-5 lg:px-[max(2.9vw,env(safe-area-inset-left))] lg:pr-[max(2.9vw,env(safe-area-inset-right))]">
        <Link
          href="/"
          onClick={() => setMenuOpen(false)}
          onNavigate={(event) => navigate(event, "/")}
          className="inline-flex min-h-11 min-w-0 w-fit items-center text-[clamp(1rem,4.3vw,1.625rem)] leading-tight focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground lg:col-start-2 lg:row-start-1"
        >
          Arya Kant Rajvanshi
        </Link>
        <button
          ref={menuButtonRef}
          type="button"
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={menuOpen}
          aria-controls="main-navigation"
          onClick={() => setMenuOpen((open) => !open)}
          className="inline-grid size-11 place-items-center justify-self-end focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground md:hidden"
        >
          {menuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </button>
        <nav
          id="main-navigation"
          ref={navRef}
          aria-label="Main"
          className={`${menuOpen ? "flex" : "hidden"} fixed inset-x-0 top-[var(--site-navbar-height)] bottom-0 flex-col items-stretch gap-4 overflow-y-auto overscroll-contain bg-background px-[max(1.25rem,env(safe-area-inset-left))] pr-[max(1.25rem,env(safe-area-inset-right))] pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-6 text-[clamp(1rem,4vw,1.5rem)] tracking-[0.08em] uppercase underline-offset-4 md:static md:flex md:flex-row md:items-center md:gap-x-[clamp(0.625rem,3vw,1.75rem)] md:gap-y-0 md:overflow-visible md:bg-transparent md:p-0 md:text-[clamp(0.625rem,1.3vw,0.8125rem)] lg:col-start-1 lg:row-start-1`}
        >
          {NAV_LINKS.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className={linkClass}
              onClick={() => setMenuOpen(false)}
              onNavigate={(event) => navigate(event, href)}
            >
              {label}
            </Link>
          ))}
          <Link
            href="/#contact"
            aria-expanded={isOpen}
            aria-controls={isOpen ? "contact-panel" : undefined}
            className={linkClass}
            onClick={() => setMenuOpen(false)}
            onNavigate={(event) => {
              event.preventDefault();
              if (menuOpen) menuButtonRef.current?.focus();
              if (isOpen) closeContact();
              else openContact();
            }}
          >
            Contact
          </Link>
        </nav>
        <div className="hidden justify-self-end lg:col-start-3 lg:row-start-1 lg:block">
          <a
            href="/My_CV.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center px-5 py-2.5 text-sm tracking-[0.1em] text-foreground uppercase underline-offset-4 hover:underline focus-visible:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-foreground md:px-[clamp(1.25rem,1.6vw,2rem)] md:py-[clamp(0.6rem,0.8vw,1rem)] md:text-[clamp(0.85rem,0.95vw,1.15rem)]"
          >
            Resume
          </a>
        </div>
      </div>
    </header>
  );
}
