"use client";

import { serif } from "@/lib/serif";
import { useContactPanel } from "./contact-panel";

type ContactStripProps = {
  note?: string;
  lead?: string;
  accent?: string;
  accentColor?: string;
  className?: string;
};

export default function ContactStrip({
  note = "Usual response time : 2 working days",
  lead = "Let's make",
  accent = "something.",
  accentColor = "var(--accent)",
  className = "",
}: ContactStripProps) {
  const { isOpen, openContact } = useContactPanel();

  return (
    <div className={`w-full px-5 md:px-[2.9vw] ${className}`}>
      <button
        type="button"
        onClick={openContact}
        aria-expanded={isOpen}
        aria-label={`${lead} ${accent} Open the contact section`}
        className="group block w-full py-2 text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-foreground md:py-2"
      >
        <p className="font-mono text-[0.6875rem] uppercase tracking-[0.08em] text-white/40">
          {note}
        </p>

        <div className="mt-3 flex min-w-0 flex-col items-start gap-4 sm:flex-row sm:items-center md:gap-8">
          <h2
            className={`${serif.className} min-w-0 max-w-full break-words leading-none text-foreground`}
            style={{ fontSize: "clamp(2rem, 4.9vw, 4.9rem)" }}
          >
            {lead}{" "}
            <span className="italic" style={{ color: accentColor }}>
              {accent}
            </span>
          </h2>

          {/* Long arrow: nudges forward on hover and keyboard focus */}
          <svg
            aria-hidden
            viewBox="0 0 110 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-4.5 w-12 shrink-0 text-foreground motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-out motion-safe:group-hover:translate-x-3 motion-safe:group-focus-visible:translate-x-3 md:w-20"
          >
            <path d="M2 12H107" />
            <path d="M96 2L107 12L96 22" />
          </svg>
        </div>
      </button>
    </div>
  );
}
