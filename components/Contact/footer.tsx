import React from "react";

const socials = [
  { name: "GITHUB", href: "https://github.com/laidback-programmer" },
  { name: "LINKEDIN", href: "#" },
  { name: "INSTAGRAM", href: "#" },
  { name: "EMAIL", href: "mailto:your-email@example.com" },
];

export default function Footer() {
  return (
    <footer className="w-full min-w-0 bg-transparent pb-[env(safe-area-inset-bottom)] text-foreground [--footer-accent:var(--accent)] [html[data-theme=light]_&]:[--footer-accent:#a04b1d]">
      {/* BOTTOM FOOTER */}
      <div className="mx-5 grid min-w-0 grid-cols-1 items-center gap-6 py-4 md:mx-[3vw] md:py-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1.7fr)_auto] lg:gap-0">
        {/* NAME */}
        <div className="min-w-0">
          <h3 className="break-words font-serif text-[clamp(1.5rem,2.31vw,2.1rem)] tracking-tight">
            ARYA KANT RAJVANSHI
          </h3>

          <p className="mt-1.5 font-mono text-[0.6875rem] uppercase tracking-[0.08em] text-muted-foreground">
            Designing & building for the web.
          </p>
        </div>

        {/* SOCIAL LINKS */}
        <div className="flex min-w-0 flex-wrap items-center gap-x-[clamp(0.875rem,1.4vw,1.4rem)] gap-y-3 border-foreground/20 lg:border-l lg:py-3.5 lg:pl-[2.1vw]">
          {socials.map((social) => (
            <a
              key={social.name}
              href={social.href}
              target={social.name === "EMAIL" ? undefined : "_blank"}
              rel="noreferrer"
              className="group inline-flex min-h-11 min-w-11 items-center gap-1.5 font-mono text-xs tracking-[0.05em] hover:text-[var(--footer-accent)] focus-visible:text-[var(--footer-accent)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--footer-accent)] motion-safe:transition-colors motion-safe:duration-300"
            >
              {social.name}

              <span className="inline-block motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:-translate-y-1 motion-safe:group-hover:translate-x-1 motion-safe:group-focus-visible:-translate-y-1 motion-safe:group-focus-visible:translate-x-1">
                ↗
              </span>
            </a>
          ))}
        </div>

        {/* COPYRIGHT */}
        <div className="border-foreground/20 lg:border-l lg:py-2 lg:pl-[1.75vw]">
          <p className="font-mono text-xs tracking-[0.1em] text-muted-foreground">
            © 2026
          </p>

          <p className="mt-1.5 font-mono text-xs tracking-[0.08em] text-foreground/85">
            Made with pen, paper and code.
          </p>
        </div>
      </div>
    </footer>
  );
}
