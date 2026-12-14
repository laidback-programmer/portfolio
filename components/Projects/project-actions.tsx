import { ArrowUpRight } from "lucide-react";
import type { Project } from "./project-data";
import styles from "./selected-works.module.css";

export function ProjectActions({ project }: { project: Project }) {
  const { demo, github, title } = project;
  const demoLabel = `Live Demo for ${title}${demo?.context ? ` (${demo.context})` : ""}`;

  return (
    <div className={styles.actions}>
      {demo ? (
        <a
          className={`${styles.action} ${styles.primaryAction}`}
          href={demo.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={demoLabel}
          title={demo.context}
        >
          Live Demo <ArrowUpRight size={14} aria-hidden="true" />
        </a>
      ) : (
        <button
          className={`${styles.action} ${styles.primaryAction}`}
          type="button"
          aria-label={`${demoLabel} is unavailable`}
          title="Live demo unavailable"
          disabled
        >
          Live Demo <ArrowUpRight size={14} aria-hidden="true" />
        </button>
      )}
      <a
        className={styles.action}
        href={github}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`GitHub repository for ${title}`}
      >
        GitHub <ArrowUpRight size={14} aria-hidden="true" />
      </a>
    </div>
  );
}
