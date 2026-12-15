import { ChevronsDown } from "lucide-react";
import { Socials } from "../socials";
import "@/components/css/hero.css";

export function Hero() {
  return (
    <section className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-6 py-6 text-center">
      <h1 className="hero-title font-nevera text-4xl font-semibold tracking-tight sm:text-7xl">
        Hi, I&apos;m Arya Kant Rajvanshi
      </h1>

      <p
        className="hero-fade mt-6 font-nevera text-2xl font-medium text-primary sm:text-4xl"
        style={{ animationDelay: "0.3s" }}
      >
        AI Engineer
      </p>

      <Socials />

      {/* wrapper keeps the fade-in separate from the bounce */}
      <div className="hero-fade mt-16" style={{ animationDelay: "0.9s" }}>
        <a
          href="#me"
          aria-label="Scroll to about section"
          className="flex h-11 w-11 animate-bounce items-center justify-center rounded-full bg-primary text-primary-foreground transition-transform hover:scale-105"
        >
          <ChevronsDown className="h-5 w-5" />
        </a>
      </div>
    </section>
  );
}
