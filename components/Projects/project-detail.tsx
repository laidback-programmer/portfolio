import type { ReactNode } from "react";
import Image from "next/image";
import { TransitionLink } from "@/components/Transition/transition-link";
import { ArrowLeft } from "lucide-react";
import { serif } from "@/lib/serif";
import { PROJECTS_LINK } from "@/lib/scroll-to-projects";
import { ProjectActions } from "./project-actions";
import type { Project } from "./project-data";
import styles from "./selected-works.module.css";

type ProjectDetailProps = {
  project: Project;
  overview: ReactNode;
  techStack: readonly { layer: string; tools: string }[];
  children: ReactNode;
};

export function ProjectDetail({ project, overview, techStack, children }: ProjectDetailProps) {
  return (
    <main className={`${styles.theme} mx-auto w-full max-w-[110rem] px-[var(--works-gutter)] pt-8 pb-20 md:pt-12 md:pb-28`}>
      <TransitionLink
        href={PROJECTS_LINK}
        label="Selected Works"
        className="inline-flex min-h-11 items-center gap-2 font-mono text-xs tracking-widest uppercase hover:text-[var(--works-accent)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--works-accent)]"
      >
        <ArrowLeft size={16} aria-hidden="true" /> Selected Works
      </TransitionLink>

      <header className="mt-12 border-t border-[var(--works-rule)] pt-8 md:mt-16 md:pt-12">
        <p className="font-mono text-xs tracking-[0.14em] text-[var(--works-muted)] uppercase">
          {project.category}
        </p>
        <h1 className={`${serif.className} mt-5 text-[clamp(2.8rem,10vw,9.5rem)] leading-[0.92] tracking-[-0.075em] [overflow-wrap:anywhere]`}>
          {project.title}
        </h1>
        <p className="mt-5 max-w-[44ch] text-lg text-[var(--works-muted)] md:mt-7 md:text-2xl">
          {project.description}
        </p>
        <div className="mt-7">
          <ProjectActions project={project} />
        </div>
      </header>

      <Image
        src={project.image.src}
        alt={project.image.alt}
        width={project.image.width}
        height={project.image.height}
        sizes="(min-width: 1760px) 1600px, 92vw"
        className="mt-10 h-auto w-full border border-[var(--works-rule)] bg-[#101116] md:mt-14"
      />

      <div className="mt-10 grid gap-9 border-t border-[var(--works-rule)] pt-7 md:mt-14 md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] md:gap-12 md:pt-9">
        <section aria-labelledby="project-overview">
          <h2 id="project-overview" className={`${serif.className} text-3xl tracking-tight md:text-4xl`}>
            Overview
          </h2>
          <div className="mt-3 max-w-[62ch] space-y-4 text-base leading-relaxed text-[var(--works-muted)] md:text-lg">
            {overview}
          </div>
        </section>
        <section aria-labelledby="project-tech-stack">
          <h2 id="project-tech-stack" className={`${serif.className} text-3xl tracking-tight md:text-4xl`}>
            Tech stack
          </h2>
          <dl className="mt-3 divide-y divide-[var(--works-rule)]">
            {techStack.map(({ layer, tools }) => (
              <div key={layer} className="py-3 first:pt-0">
                <dt className="font-mono text-xs tracking-wide uppercase">{layer}</dt>
                <dd className="mt-1 text-sm leading-relaxed text-[var(--works-muted)]">{tools}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>

      {children}
    </main>
  );
}
