"use client";

import { useId } from "react";
import dynamic from "next/dynamic";
import { motion, useReducedMotion } from "motion/react";
import { BadgeCheck, Trophy } from "lucide-react";

type SkillCategory = {
  name: string;
  skills: readonly string[];
};

type Achievement = { title: string; description: string; year: string };
type Certification = { name: string; issuer: string; year: string };

const SKILL_CATEGORIES: readonly SkillCategory[] = [
  {
    name: "Languages",
    skills: [
      "Python", // TODO: replace
      "TypeScript", // TODO: replace
      "JavaScript", // TODO: replace
      "SQL", // TODO: replace
      "Dart", // TODO: replace
      "Bash", // TODO: replace
    ],
  },
  {
    name: "ML/AI",
    skills: [
      "PyTorch", // TODO: replace
      "TensorFlow", // TODO: replace
      "Computer Vision", // TODO: replace
      "Transformers", // TODO: replace
      "RAG", // TODO: replace
      "scikit-learn", // TODO: replace
    ],
  },
  {
    name: "Frameworks",
    skills: [
      "Next.js", // TODO: replace
      "React", // TODO: replace
      "Flutter", // TODO: replace
      "FastAPI", // TODO: replace
      "Express", // TODO: replace
      "Tailwind CSS", // TODO: replace
    ],
  },
  {
    name: "Tools",
    skills: [
      "Git", // TODO: replace
      "GitHub", // TODO: replace
      "Docker", // TODO: replace
      "Figma", // TODO: replace
      "Postman", // TODO: replace
      "Linux", // TODO: replace
    ],
  },
];

const ACHIEVEMENTS: readonly Achievement[] = [
  // TODO: replace with a real achievement, summary, and year.
  {
    title: "Solved 300+ DSA Problems",
    description: "Solved 300+ problems on Data Structure and Algorithms across differnt platforms",
    year: "2026",
  },
  // TODO: replace with a real achievement, summary, and year.
  // {
  //   title: "Made a ",
  //   description: "Acheived Amazon Web Services Foundational certificate on Cloud.",
  //   year: "20XX",
  // },
  // TODO: replace with a real achievement, summary, and year.
];

const CERTIFICATIONS: readonly Certification[] = [
  // TODO: replace with a real certification, issuer, and year.
  {
    name: "AWS AI Practitioner Certificate",
    issuer: "Amazon Web Services",
    year: "2026",
  },
  // TODO: replace with a real certification, issuer, and year.
  {
    name: "AWS Cloud Practitioner Certificate",
    issuer: "Amazon Web Services",
    year: "2026",
  },
  // TODO: replace with a real certification, issuer, and year.
  // {
  //   name: "Certification name 03",
  //   issuer: "Issuing organization",
  //   year: "20XX",
  // },
];

// TODO: replace this deterministic sample with real daily contribution counts.
const ACTIVITY_DATA: number[] = Array.from({ length: 26 * 7 }, (_, day) =>
  day % 7 > 4 ? day % 3 : (day * 7 + Math.floor(day / 7)) % 12,
);
const ACTIVITY_END_DATE = "2026-12-12"; // TODO: replace with the last real contribution date.

const COPY = {
  skillsLabel: "What i know my way around",
  activityLabel: "Activity",
  activityTitle: "Sample contributions", // TODO: replace once real activity data is connected.
  activityLoading: "Loading activity terrain",
  credentialsHeading: "Achievements & Certifications",
  achievementsLabel: "Achievements",
  certificationsLabel: "Certifications",
  credentialsRegion: "Achievements and certifications list",
} as const;

// Increasing contribution levels run from light to dark in both themes.
// The terrain already repaints when html[data-theme] changes.
const BENTO_THEME_CLASS = [
  "[--bento-contribution-0:#ebedf0] [--bento-contribution-1:#39d353]",
  "[--bento-contribution-2:#26a641] [--bento-contribution-3:#006d32] [--bento-contribution-4:#0e4429]",
  "[html[data-theme=light]_&]:[--bento-contribution-0:#ebedf0]",
  "[html[data-theme=light]_&]:[--bento-contribution-1:#9be9a8]",
  "[html[data-theme=light]_&]:[--bento-contribution-2:#40c463]",
  "[html[data-theme=light]_&]:[--bento-contribution-3:#30a14e]",
  "[html[data-theme=light]_&]:[--bento-contribution-4:#216e39]",
].join(" ");

const PANEL_CLASS =
  "min-w-0 overflow-hidden bg-background/10 p-5 font-nevera text-foreground backdrop-blur-sm sm:p-8";
const PANEL_LABEL_CLASS =
  "min-w-0 text-[0.6875rem] uppercase leading-relaxed tracking-[0.12em] text-muted-foreground";
const PANEL_HEADING_CLASS =
  "min-w-0 break-words text-[clamp(2rem,4.5vw,3.5rem)] leading-tight";

// Keep the original canvas renderer and its interactions unchanged.
const ActivityTerrain = dynamic(
  () => import("@/components/kokonutui/activity-terrain"),
  {
    ssr: false,
    loading: () => (
      <div
        role="status"
        aria-label={COPY.activityLoading}
        className="flex min-h-[24rem] w-full flex-col sm:min-h-[28rem] lg:min-h-[32rem] justify-center gap-4 motion-safe:animate-pulse"
      >
        <span className="sr-only">{COPY.activityLoading}</span>
        <div
          aria-hidden="true"
          className="min-h-2 w-1/3 rounded-full bg-muted"
        />
        <div
          aria-hidden="true"
          className="min-h-[14rem] w-full rounded-lg bg-muted/60"
        />
        <div
          aria-hidden="true"
          className="min-h-2 w-1/2 self-end rounded-full bg-muted"
        />
      </div>
    ),
  },
);

const TERRAIN_CLASS = [
  "mx-auto min-w-0 max-w-none! border-0! rounded-none! bg-transparent! font-nevera text-foreground!",
  "[--terrain-0:var(--bento-contribution-0)]! [--terrain-1:var(--bento-contribution-1)]!",
  "[--terrain-2:var(--bento-contribution-2)]! [--terrain-3:var(--bento-contribution-3)]!",
  "[--terrain-4:var(--bento-contribution-4)]! [--terrain-accent:var(--bento-contribution-4)]!",
  "[--terrain-text:var(--muted-foreground)]!",
  "[&_canvas]:min-h-[20rem] sm:[&_canvas]:min-h-[24rem] lg:[&_canvas]:min-h-[28rem]",
  "[&>div:first-child]:flex-wrap [&>div:first-child]:gap-3 [&>div:first-child]:p-0",
  "[&_p]:text-[0.875rem]! [&_p]:text-muted-foreground! [&>div:first-child_p:first-child]:text-foreground!",
  "[&>div:first-child>div:last-child]:bg-muted!",
  "[&_button]:min-h-11 [&_button]:min-w-11 [&_button]:bg-transparent!",
  "[&_button]:text-[0.75rem]! [&_button]:text-muted-foreground! [&_button]:shadow-none!",
  "[&_button[aria-pressed=true]]:bg-secondary! [&_button[aria-pressed=true]]:text-foreground!",
  "[&_button]:focus-visible:ring-ring! [&_canvas]:focus-visible:ring-ring!",
  "[&>div:last-child]:px-0 [&>div:last-child]:pb-0 [&>div:last-child]:text-[0.75rem]! [&>div:last-child]:text-muted-foreground!",
].join(" ");

export default function BentoGrid() {
  const id = useId();
  const skillsHeadingId = id + "-skills";
  const activityHeadingId = id + "-activity";
  const credentialsHeadingId = id + "-credentials";
  const reduceMotion = useReducedMotion();
  const renderCategories = () => (
    <div className="grid min-w-0 grid-cols-1 gap-x-6 gap-y-7 pb-3 md:grid-cols-2 lg:grid-cols-4">
      {SKILL_CATEGORIES.map((category, index) => {
        const categoryId = id + "-category-" + index;
        return (
          <section
            key={category.name}
            aria-labelledby={categoryId}
            className="min-w-0"
          >
            <h3
              id={categoryId}
              className={PANEL_LABEL_CLASS + " mb-3"}
            >
              {category.name}
            </h3>
            <ul className="flex min-w-0 flex-wrap gap-2">
              {category.skills.map((skill) => (
                <li
                  key={skill}
                  className="max-w-full rounded-full border border-foreground/20 bg-background/30 px-3 py-2 text-xs leading-relaxed text-foreground [overflow-wrap:anywhere] hover:border-primary "
                >
                  {skill}
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );

  const entrance = (index: number) => ({
    initial: reduceMotion ? (false as const) : { opacity: 0, y: 12 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.12 },
    transition: {
      duration: reduceMotion ? 0 : 0.4,
      delay: reduceMotion ? 0 : index * 0.08,
    },
  });

  const credentialGroups = [
    {
      id: id + "-achievements",
      label: COPY.achievementsLabel,
      Icon: Trophy,
      items: ACHIEVEMENTS.map(({ title, description, year }) => ({
        title,
        detail: description,
        year,
      })),
    },
    {
      id: id + "-certifications",
      label: COPY.certificationsLabel,
      Icon: BadgeCheck,
      items: CERTIFICATIONS.map(({ name, issuer, year }) => ({
        title: name,
        detail: issuer,
        year,
      })),
    },
  ];

  return (
    <section
      id="skills"
      aria-labelledby={skillsHeadingId}
      className={
        "relative isolate w-full min-w-0 bg-transparent font-nevera text-foreground " +
        BENTO_THEME_CLASS
      }
    >
      <div className="mx-auto w-full min-w-0 max-w-[120rem] px-3 py-[clamp(3rem,5vw,5.5rem)] sm:px-5 lg:px-6 2xl:px-8">
        <div className="grid min-w-0 grid-cols-1 gap-y-6 md:grid-cols-2 md:gap-0 lg:grid-cols-[1.2fr_1fr]">
          <motion.section
            initial={false}
            aria-labelledby={skillsHeadingId}
            className="relative min-w-0 overflow-hidden bg-background/10 font-nevera text-foreground backdrop-blur-sm md:col-span-2 lg:min-h-[20rem]"
          >
            <div className="min-w-0 p-5 sm:p-8">
              <header className="relative mb-8 min-w-0">
                <h2
                  id={skillsHeadingId}
                  className={PANEL_HEADING_CLASS + " flex min-h-7 items-center"}
                >
                  {COPY.skillsLabel}
                </h2>
              </header>
              {renderCategories()}
            </div>
          </motion.section>

          <motion.section
            {...entrance(1)}
            aria-labelledby={activityHeadingId}
            className={
              PANEL_CLASS +
              " relative border-t border-border lg:min-h-[32rem] md:rounded-tr-[2rem] md:border-r"
            }
          >
            <h2 id={activityHeadingId} className="sr-only">
              {COPY.activityLabel}
            </h2>
            <div className="relative min-h-[24rem] w-full min-w-0 overflow-hidden sm:min-h-[28rem] lg:min-h-[32rem]">
              <ActivityTerrain
                data={ACTIVITY_DATA}
                endDate={ACTIVITY_END_DATE}
                title={COPY.activityTitle}
                className={TERRAIN_CLASS}
              />
            </div>
          </motion.section>

          <motion.section
            {...entrance(2)}
            aria-labelledby={credentialsHeadingId}
            className={
              PANEL_CLASS +
              " flex flex-col gap-6 border-t border-border lg:min-h-[32rem] md:rounded-tl-[2rem]"
            }
          >
            <header className="min-w-0">
              <h2
                id={credentialsHeadingId}
                className="min-w-0 break-words text-[clamp(1.125rem,2vw,1.5rem)] leading-snug"
              >
                {COPY.credentialsHeading}
              </h2>
            </header>
            <div className="relative min-h-[20rem] min-w-0 flex-1">
              <div
                role="region"
                aria-label={COPY.credentialsRegion}
                tabIndex={0}
                className="absolute inset-0 min-w-0 space-y-1 overflow-x-hidden overflow-y-auto overscroll-contain pr-2 outline-none focus-visible:rounded-md focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring [&::-webkit-scrollbar]:w-1 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-muted-foreground/60"
                style={{
                  scrollbarWidth: "thin",
                  scrollbarColor: "var(--muted-foreground) transparent",
                }}
              >
                {credentialGroups.map(({ id: groupId, label, Icon, items }) => (
                  <section key={groupId} aria-labelledby={groupId}>
                    <h3 id={groupId} className="sr-only">
                      {label}
                    </h3>
                    <ul className="space-y-1">
                      {items.map((item) => (
                        <li
                          key={item.title}
                          className="flex min-w-0 items-start gap-3 py-3"
                        >
                          <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-full border border-border text-muted-foreground">
                            <Icon aria-hidden="true" className="size-4" />
                          </span>
                          <div className="min-w-0 flex-1">
                            <p
                              title={item.title}
                              className="truncate text-[0.8125rem] leading-relaxed text-foreground"
                            >
                              {item.title}
                            </p>
                            <p
                              title={item.detail}
                              className="mt-1 truncate text-[0.6875rem] leading-relaxed text-muted-foreground"
                            >
                              {item.detail}
                            </p>
                          </div>
                          <span className="shrink-0 self-center text-[0.6875rem] text-muted-foreground">
                            {item.year}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </section>
                ))}
              </div>
            </div>
          </motion.section>
        </div>
      </div>
    </section>
  );
}
