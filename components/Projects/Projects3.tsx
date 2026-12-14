"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { useTransitionPanel } from "@/components/Transition/transition-panel";
import { serif } from "@/lib/serif";
import { ProjectActions } from "./project-actions";
import { projectHref, projects } from "./project-data";
import styles from "./selected-works.module.css";

export default function Projects3() {
  const router = useRouter();
  const runTransition = useTransitionPanel();
  const origin = useRef<{ x: number; y: number }>(undefined);
  const GITHUB_URL = "https://github.com/laidback-programmer";

  return (
    <div className={`${styles.theme} ${styles.section}`}>
      <header className={styles.header}>
        <h2
          id="selected-works"
          className={`${serif.className} ${styles.heading}`}
        >
          Selected <span>Works</span>
        </h2>
        <p className={styles.intro}>A collection of things I’ve built.</p>
        <p className={styles.count}>
          {String(projects.length).padStart(2, "0")} projects
        </p>
      </header>

      <ol role="list" aria-labelledby="selected-works" className={`${styles.list} grid auto-rows-fr grid-cols-1 gap-x-6 gap-y-8 md:grid-cols-2 lg:grid-cols-3 xl:gap-x-8`}>
        {projects.map((project, index) => {
          const href = projectHref(project.slug);
          const titleId = `${project.slug}-title`;
          const descriptionId = `${project.slug}-description`;

          return (
            <li key={project.slug} className={styles.row}>
              <Link
                href={href}
                aria-labelledby={titleId}
                aria-describedby={descriptionId}
                className={styles.rowLink}
                onClick={(event) => {
                  if (event.detail === 0) {
                    const rect = event.currentTarget.getBoundingClientRect();
                    origin.current = {
                      x: rect.left + rect.width / 3,
                      y: rect.top + rect.height / 2,
                    };
                  } else {
                    origin.current = { x: event.clientX, y: event.clientY };
                  }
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
                <div className={styles.summary}>
                  <span className={styles.index} aria-hidden="true">
                    {String(index + 1).padStart(2, "0")}
                  </span>

                  <div className={styles.copy}>
                    <h3
                      id={titleId}
                      className={`font-montserrat ${styles.title}`}
                    >
                      {project.title}
                    </h3>
                    <p className={styles.category}>{project.category}</p>
                    <p id={descriptionId} className={styles.description}>
                      {project.description}
                    </p>
                  </div>

                  <ArrowUpRight
                    className={styles.rowArrow}
                    strokeWidth={1.45}
                    aria-hidden="true"
                  />
                </div>

                <div
                  className={`${styles.previewPosition} ${styles.screenshot}`}
                >
                  <Image
                    src={project.image.src}
                    alt={project.image.alt}
                    sizes="(min-width: 1760px) 512px, (min-width: 1024px) 29vw, (min-width: 768px) 44vw, calc(100vw - 2.5rem)"
                    fill
                    className={styles.previewImage}
                  />
                </div>
              </Link>
              <div
                className={`${styles.previewPosition} ${styles.actionsDock}`}
              >
                <ProjectActions project={project} />
              </div>
            </li>
          );
        })}
        
      </ol>
      <div className={styles.moreStrip}>
        <p className={styles.moreText}>To see more of my work, visit</p>

        <ArrowRight
          className={styles.moreArrow}
          strokeWidth={1.45}
          aria-hidden="true"
        />

        <a
          href={GITHUB_URL}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="My GitHub profile (opens in a new tab)"
          className={styles.githubLink}
        >
          <svg
            viewBox="0 0 24 24"
            fill="currentColor"
            className={styles.githubIcon}
            aria-hidden="true"
          >
            <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
          </svg>
        </a>
      </div>
    </div>
  );
}
