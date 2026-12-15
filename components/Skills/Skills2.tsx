// Skills.tsx
// Holds the skill data and the "which category is selected" state.
// The physics lives in FallingPills.tsx.
"use client"; // Next.js App Router: this file uses useState

import { useState } from "react";
import FallingPills, { type PillItem } from "./fallingpills";

const CATEGORIES = ["AI/ML", "DEVELOPMENT", "DESIGN", "CONCEPTS"];

// colour of each category pill (and of its skills when it is selected).
// keys must match CATEGORIES. The pill text is white, so pick mid-to-dark colours
const CATEGORY_COLORS: Record<string, string> = {
  "AI/ML": "#8b5cf6",
  DEVELOPMENT: "#3b82f6",
  DESIGN: "#e61f11",
  CONCEPTS: "#059669",
};

// placeholder skills, edit freely. `category` must match one of CATEGORIES above
const SKILLS: PillItem[] = [
  // AI/ML
  { text: "PyTorch", category: "AI/ML" },
  { text: "TensorFlow", category: "AI/ML" },
  { text: "Computer Vision", category: "AI/ML" },
  { text: "Transformers", category: "AI/ML" },
  { text: "scikit-learn", category: "AI/ML" },
  { text: "Medical Imaging", category: "AI/ML" },

  // DEVELOPMENT
  { text: "Flutter", category: "DEVELOPMENT" },
  { text: "React", category: "DEVELOPMENT" },
  { text: "TypeScript", category: "DEVELOPMENT" },
  { text: "Python", category: "DEVELOPMENT" },
  { text: "Firebase", category: "DEVELOPMENT" },
  { text: "Supabase", category: "DEVELOPMENT" },

  // DESIGN
  { text: "Figma", category: "DESIGN" },
  { text: "UI/UX", category: "DESIGN" },
  { text: "Responsive Design", category: "DESIGN" },
  { text: "Tailwind CSS", category: "DESIGN" },
  { text: "Prototyping", category: "DESIGN" },
  { text: "Design Systems", category: "DESIGN" },

  // CONCEPTS
  { text: "Data Structures", category: "CONCEPTS" },
  { text: "Algorithms", category: "CONCEPTS" },
  { text: "OOP", category: "CONCEPTS" },
  { text: "DBMS", category: "CONCEPTS" },
  { text: "Operating Systems", category: "CONCEPTS" },
  { text: "System Design", category: "CONCEPTS" },
];

// small "01 ABOUT" style label: boxed mono number + letter-spaced title.
// point --font-mono at your mono font if you have one, otherwise it falls back to the system mono
export function SectionLabel({
  index,
  title,
}: {
  index: string;
  title: string;
}) {
  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 8,
        fontFamily:
          "var(--font-mono, ui-monospace, SFMono-Regular, Menlo, Consolas, monospace)",
        fontSize: 12,
        lineHeight: 1,
        textTransform: "uppercase",
      }}
    >
      <span
        style={{
          padding: "4px 7px",
          color: "#9fb3d1",
          background: "rgba(148, 163, 184, 0.08)",
          border: "1px solid rgba(148, 163, 184, 0.3)",
          borderRadius: 4,
        }}
      >
        {index}
      </span>
      <span style={{ letterSpacing: "0.15em", color: "#9db4dd" }}>{title}</span>
    </div>
  );
}

export default function Skills() {
  const [active, setActive] = useState<string | null>(null);

  return (
    <section
      id="skills"
      className="mx-auto w-full min-w-0 max-w-[68.75rem] px-5 py-16 sm:px-6"
    >
      <SectionLabel index="03" title="Skills" />

      {/* big headline, uses your site's heading font (inherits it) */}
      <h2
        style={{
          margin: "24px 0 0",
          maxWidth: 720,
          fontFamily: "inherit",
          fontSize: "clamp(2rem, 6vw, 4rem)",
          fontWeight: 400,
          lineHeight: 1,
          textTransform: "uppercase",
        }}
      >
        What I know my way around
      </h2>

      <p style={{ opacity: 0.7, margin: "20px 0 32px" }}>
        Tap a category to highlight its skills.
      </p>

      <FallingPills
        items={SKILLS}
        categories={CATEGORIES}
        categoryColors={CATEGORY_COLORS}
        activeCategory={active}
        onCategoryChange={setActive}
        height="clamp(28rem, 65svh, 32.5rem)"
      />
    </section>
  );
}
