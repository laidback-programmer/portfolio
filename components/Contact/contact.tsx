"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowUpRight, Check, Copy, Mail } from "lucide-react";
import { serif } from "@/lib/serif";
import styles from "./contact.module.css";

const EMAIL = "atwork.arya@gmail.com";
const LOCATION = "India";
const ENDPOINT = process.env.NEXT_PUBLIC_FORM_ENDPOINT;

type Status = "idle" | "sending" | "sent" | "error";

const labelClass = "block font-mono text-xs tracking-widest uppercase";
const fieldClass =
  "mt-2 block w-full min-w-0 rounded-none border border-[var(--contact-rule)] bg-background/55 px-3.5 py-3 text-base leading-normal text-foreground outline-none placeholder:text-[var(--contact-muted)]/75 focus:border-[var(--contact-accent)] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--contact-accent)]";

export function Contact({ className = "" }: { className?: string }) {
  const [status, setStatus] = useState<Status>("idle");
  const [copied, setCopied] = useState(false);
  const copyTimers = useRef(new Set<ReturnType<typeof setTimeout>>());

  useEffect(() => {
    const timers = copyTimers.current;
    return () => {
      timers.forEach(clearTimeout);
      timers.clear();
    };
  }, []);

  async function handleCopyEmail() {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      const timer = setTimeout(() => {
        copyTimers.current.delete(timer);
        setCopied(false);
      }, 2000);
      copyTimers.current.add(timer);
    } catch {
      window.location.href = `mailto:${EMAIL}`;
    }
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending") return;

    const form = event.currentTarget;
    const data = new FormData(form);
    if (data.get("company")) return;

    if (!ENDPOINT) {
      const name = String(data.get("name") ?? "");
      const email = String(data.get("email") ?? "");
      const message = String(data.get("message") ?? "");
      const subject = encodeURIComponent(`Message from ${name}`);
      const body = encodeURIComponent(`${message}\n\n${name}\n${email}`);
      window.location.href = `mailto:${EMAIL}?subject=${subject}&body=${body}`;
      return;
    }

    setStatus("sending");
    try {
      const response = await fetch(ENDPOINT, {
        method: "POST",
        headers: { Accept: "application/json" },
        body: data,
      });
      if (!response.ok) throw new Error("Request failed");
      form.reset();
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  }

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className={`${styles.contact} min-h-[calc(100svh-var(--site-navbar-height))] w-full min-w-0 px-[max(1.25rem,env(safe-area-inset-left))] pr-[max(1.25rem,env(safe-area-inset-right))] pt-17 pb-12 font-sans text-foreground sm:px-[max(2rem,env(safe-area-inset-left))] sm:pr-[max(2rem,env(safe-area-inset-right))] sm:pb-16 lg:px-[max(5vw,env(safe-area-inset-left))] lg:pr-[max(5vw,env(safe-area-inset-right))] lg:pt-22 ${className}`}
    >
      <div className="mx-auto grid w-full max-w-[90rem] items-start gap-9 sm:gap-12 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-[6vw]">
        <header className="min-w-0">
          <h2
            id="contact-heading"
            className={`${serif.className} text-[clamp(3.6rem,10vw,9.5rem)] leading-[0.88] tracking-[-0.075em]`}
          >
            Get in{" "}
            <em className="block text-[var(--contact-accent)] sm:inline lg:block">touch.</em>
          </h2>
          <p className="mt-5 max-w-[35ch] text-base leading-relaxed text-[var(--contact-muted)] sm:mt-7 sm:text-lg">
            I’m open to AI/ML engineering roles and project collaborations.
          </p>

          <dl className="mt-7 max-w-lg divide-y divide-[var(--contact-rule)] border-y border-[var(--contact-rule)] sm:mt-10">
            <div className="py-3.5">
              <dt className={`${labelClass} text-[var(--contact-muted)]`}>Direct email</dt>
              <dd className="mt-1 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                <a
                  href={`mailto:${EMAIL}`}
                  className="inline-flex min-h-11 min-w-0 items-center text-base underline decoration-[var(--contact-rule)] underline-offset-4 [overflow-wrap:anywhere] hover:text-[var(--contact-accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--contact-accent)] sm:text-lg"
                >
                  {EMAIL}
                </a>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  aria-label={copied ? "Email address copied" : "Copy email address"}
                  className="inline-flex min-h-11 shrink-0 items-center gap-2 border border-[var(--contact-rule)] px-3 font-mono text-xs uppercase hover:border-[var(--contact-accent)] hover:text-[var(--contact-accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--contact-accent)]"
                >
                  {copied ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
                  <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
                </button>
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-4 py-3.5">
              <dt className={`${labelClass} text-[var(--contact-muted)]`}>Location</dt>
              <dd>{LOCATION}</dd>
            </div>
          </dl>
        </header>

        <form
          onSubmit={onSubmit}
          aria-labelledby="contact-form-heading"
          className={`${styles.formSheet} min-w-0 border border-t-2 border-[var(--contact-rule)] border-t-[var(--contact-accent)] p-4 sm:p-7 xl:p-9`}
        >
          <div className="mb-5 flex items-center justify-between gap-3 border-b border-[var(--contact-rule)] pb-4 sm:mb-6">
            <h3 id="contact-form-heading" className={`${serif.className} text-[clamp(1.875rem,3.5vw,2.25rem)] tracking-tight`}>
              Send a note
            </h3>
            <Mail className="size-5 shrink-0 text-[var(--contact-accent)] sm:size-6" strokeWidth={1.4} aria-hidden="true" />
          </div>

          <div className="grid gap-4 sm:grid-cols-2 sm:gap-5">
            <label className="min-w-0">
              <span className={labelClass}>Name</span>
              <input
                type="text"
                name="name"
                required
                autoComplete="name"
                placeholder="Your name"
                className={fieldClass}
              />
            </label>
            <label className="min-w-0">
              <span className={labelClass}>Email</span>
              <input
                type="email"
                name="email"
                required
                autoComplete="email"
                placeholder="you@example.com"
                className={fieldClass}
              />
            </label>
            <label className="min-w-0 sm:col-span-2">
              <span className={labelClass}>Message</span>
              <textarea
                name="message"
                required
                rows={5}
                placeholder="Tell me what you’re working on."
                className={`${fieldClass} min-h-28 resize-y`}
              />
            </label>
          </div>

          <input type="text" name="company" tabIndex={-1} autoComplete="off" aria-hidden="true" className="sr-only" />

          <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-3 sm:mt-6">
            <button
              type="submit"
              disabled={status === "sending"}
              className="group inline-flex min-h-12 items-center justify-between gap-4 bg-foreground px-4 text-left font-mono text-xs tracking-wide text-background uppercase hover:bg-[var(--contact-accent)] hover:text-[var(--contact-accent-ink)] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--contact-accent)] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {status === "sending" ? "Sending…" : (ENDPOINT ? "Send message" : "Open email draft")}
              <ArrowUpRight className="size-4 shrink-0 motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5" aria-hidden="true" />
            </button>
            <p role="status" className={`text-sm ${status === "error" ? "text-destructive" : "text-[var(--contact-muted)]"}`}>
              {status === "sent" && "Message sent. Thanks for reaching out."}
              {status === "error" && "Your message couldn’t be sent. Try the email link."}
            </p>
          </div>
        </form>
      </div>
    </section>
  );
}

export default Contact;
