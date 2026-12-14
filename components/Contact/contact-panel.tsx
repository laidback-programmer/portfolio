"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import { createPortal } from "react-dom";
import { useTransitionPanel } from "@/components/Transition/transition-panel";
import Contact from "./contact";

const ContactPanelContext = createContext<{
  isOpen: boolean;
  scrollRef: RefObject<HTMLDivElement | null>;
  openContact: () => void;
  closeContact: (navigate?: () => void) => void;
} | null>(null);

export function useContactPanel() {
  const panel = useContext(ContactPanelContext);
  if (!panel) throw new Error("useContactPanel requires a ContactPanelProvider");
  return panel;
}

export function ContactPanelProvider({ children }: { children: ReactNode }) {
  const [isOpen, setOpen] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const openerRef = useRef<HTMLElement>(null);
  const runTransition = useTransitionPanel();

  const openContact = useCallback(() => {
    const opener = document.activeElement;
    runTransition({
      label: "Contact",
      update: () => {
        openerRef.current = opener instanceof HTMLElement ? opener : null;
        setOpen(true);
      },
    });
  }, [runTransition]);

  const closeContact = useCallback((navigate?: () => void) => {
    runTransition({
      label: "Back",
      update: () => {
        if (navigate) openerRef.current = null;
        setOpen(false);
        navigate?.();
      },
    });
  }, [runTransition]);

  useEffect(() => {
    function openFromHash() {
      const { pathname, search, hash } = window.location;
      if (hash !== "#contact") return;
      window.history.replaceState(window.history.state, "", pathname + search);
      openContact();
    }

    openFromHash();
    window.addEventListener("hashchange", openFromHash);
    return () => window.removeEventListener("hashchange", openFromHash);
  }, [openContact]);

  useEffect(() => {
    if (!isOpen) return;

    const root = document.documentElement;
    const pages = Array.from(document.querySelectorAll<HTMLElement>("main")).map((page) => ({
      page,
      wasInert: page.inert,
    }));
    pages.forEach(({ page }) => { page.inert = true; });
    root.classList.add("contact-open");
    scrollRef.current?.focus({ preventScroll: true });

    function closeOnHistoryNavigation() {
      openerRef.current = null;
      setOpen(false);
    }

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") closeContact();
    }

    window.addEventListener("popstate", closeOnHistoryNavigation);
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      root.classList.remove("contact-open");
      pages.forEach(({ page, wasInert }) => { page.inert = wasInert; });
      window.removeEventListener("popstate", closeOnHistoryNavigation);
      window.removeEventListener("keydown", closeOnEscape);
      openerRef.current?.focus({ preventScroll: true });
      openerRef.current = null;
    };
  }, [isOpen, closeContact]);

  return (
    <ContactPanelContext value={{ isOpen, scrollRef, openContact, closeContact }}>
      {children}
      {isOpen && createPortal(
        <div
          id="contact-panel"
          ref={scrollRef}
          role="region"
          aria-labelledby="contact-heading"
          tabIndex={-1}
          className="fixed inset-0 z-[65] overflow-x-hidden overflow-y-auto overscroll-contain pt-[var(--site-navbar-height)] pb-[env(safe-area-inset-bottom)] outline-none"
        >
          <button
            type="button"
            onClick={() => closeContact()}
            className="fixed top-[calc(var(--site-navbar-height)+0.75rem)] left-[max(1.25rem,env(safe-area-inset-left))] z-10 inline-flex min-h-11 items-center gap-2.5 border border-foreground/30 bg-background px-4 font-mono text-xs tracking-wider text-foreground uppercase hover:border-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground sm:left-[max(2rem,env(safe-area-inset-left))] lg:left-[max(5vw,env(safe-area-inset-left),calc((100%-90rem)/2))]"
          >
            ← Back
          </button>
          <Contact />
        </div>,
        document.body,
      )}
    </ContactPanelContext>
  );
}
