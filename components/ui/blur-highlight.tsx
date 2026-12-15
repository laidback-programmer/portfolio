"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties } from "react";

type HighlightProps = {
  // Wrap the phrases you want highlighted in [[double brackets]]
  text: string;
  className?: string;
  highlightColor?: string;
  highlightTextColor?: string;
  delay?: number; // ms before the first highlight starts
  stagger?: number; // ms between one highlight and the next
};

type Part = { marked: boolean; text: string; order: number };

function parse(text: string): Part[] {
  let order = 0;

  return text
    .split(/(\[\[.*?\]\])/g)
    .filter(Boolean)
    .map((part) => {
      const marked = part.startsWith("[[") && part.endsWith("]]");
      return {
        marked,
        text: marked ? part.slice(2, -2) : part,
        order: marked ? order++ : -1,
      };
    });
}

export default function Highlight({
  text,
  className = "",
  highlightColor = "var(--highlight-background)",
  highlightTextColor = "var(--highlight-foreground)",
  delay = 200,
  stagger = 250,
}: HighlightProps) {
  const ref = useRef<HTMLParagraphElement>(null);
  const [visible, setVisible] = useState(false);
  const parts = useMemo(() => parse(text), [text]);

  // Play once, when the paragraph scrolls into view
  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.4 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <p
      ref={ref}
      data-visible={visible}
      className={`bh ${className}`.trim()}
      style={
        {
          "--bh-color": highlightColor,
          "--bh-text": highlightTextColor,
        } as CSSProperties
      }
    >
      {parts.map((part, i) =>
        part.marked ? (
          <span
            key={i}
            className="bh-mark"
            style={
              { "--d": `${delay + part.order * stagger}ms` } as CSSProperties
            }
          >
            <span aria-hidden className="bh-bg" />
            {part.text}
          </span>
        ) : (
          <span key={i}>{part.text}</span>
        ),
      )}
    </p>
  );
}
