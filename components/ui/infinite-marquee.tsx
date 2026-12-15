"use client";

import * as React from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export type InfiniteMarqueeDirection = "left" | "right";
export type InfiniteMarqueeTextStyle = "solid" | "gradient" | "outline";

export interface InfiniteMarqueeProps extends Omit<
  React.ComponentPropsWithoutRef<"div">,
  "children"
> {
  /** one text, or an array of texts that are joined by the separator */
  text: string | string[];
  separator?: string;
  speed?: number;
  direction?: InfiniteMarqueeDirection;
  pauseOnHover?: boolean;
  /** how many times the whole set of texts repeats */
  repeatCount?: number;
  fontSize?: number;
  fontWeight?: number | string;
  fontFamily?: string;
  letterSpacing?: number;
  uppercase?: boolean;
  gap?: number;
  separatorGap?: number;
  textStyle?: InfiniteMarqueeTextStyle;
  textColor?: string;
  gradientFrom?: string;
  gradientTo?: string;
  gradientAngle?: number;
  strokeColor?: string;
  strokeWidth?: number;
  separatorColor?: string;
  doubleRow?: boolean;
  rowGap?: number;
  fadeEdges?: boolean;
  fadeWidth?: number;
  backgroundColor?: string;
  paddingTop?: number;
  paddingBottom?: number;
  borderRadius?: number;
}

function MarqueeRow({
  displayTexts,
  separator,
  items,
  isReverse,
  speed,
  isPaused,
  computedTextStyle,
  sepStyle,
  itemGap,
  separatorGap,
}: {
  displayTexts: string[];
  separator?: string;
  items: number[];
  isReverse: boolean;
  speed: number;
  isPaused: boolean;
  computedTextStyle: React.CSSProperties;
  sepStyle: React.CSSProperties;
  itemGap: number;
  separatorGap: number;
}) {
  const innerRef = React.useRef<HTMLDivElement>(null);
  const [duration, setDuration] = React.useState(10);
  const textsKey = displayTexts.join("\u0000"); // stable dependency for the array

  React.useLayoutEffect(() => {
    const element = innerRef.current;
    if (!element) return;
    const measure = () => {
      const halfWidth = element.scrollWidth / 2;
      if (halfWidth > 0) setDuration(halfWidth / Math.max(1, speed));
    };
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    measure();
    return () => observer.disconnect();
  }, [textsKey, separator, itemGap, separatorGap, items.length, speed]);

  return (
    <div className="w-full overflow-hidden">
      <div
        ref={innerRef}
        aria-hidden
        className="im-track inline-flex items-center will-change-transform"
        style={{
          animationName: isReverse ? "im-marquee-rtl" : "im-marquee-ltr",
          animationDuration: `${duration}s`,
          animationTimingFunction: "linear",
          animationIterationCount: "infinite",
          animationPlayState: isPaused ? "paused" : "running",
        }}
      >
        {[...items, ...items].map((_, idx) => (
          <React.Fragment key={idx}>
            {displayTexts.map((t, i) => (
              <span
                key={i}
                className="inline-flex items-center whitespace-nowrap"
                style={{ gap: itemGap }}
              >
                <span style={computedTextStyle}>{t}</span>
                {separator && (
                  <span style={{ ...sepStyle, marginRight: separatorGap }}>
                    {separator}
                  </span>
                )}
              </span>
            ))}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
}

export function InfiniteMarquee({
  text,
  separator = "✦",
  speed = 80,
  direction = "left",
  pauseOnHover = false,
  repeatCount = 6,
  fontSize = 48,
  fontWeight = 700,
  fontFamily = "Inter, sans-serif",
  letterSpacing = -1,
  uppercase = true,
  gap = 32,
  separatorGap = 32,
  textStyle = "solid",
  // theme-aware defaults: they follow your light / dark CSS variables
  textColor = "var(--foreground)",
  gradientFrom = "var(--accent)",
  gradientTo = "var(--foreground)",
  gradientAngle = 90,
  strokeColor = "var(--foreground)",
  strokeWidth = 1.5,
  separatorColor = "var(--accent)",
  doubleRow = false,
  rowGap = 0,
  fadeEdges = false,
  fadeWidth = 100,
  backgroundColor = "var(--background)",
  paddingTop = 20,
  paddingBottom = 20,
  borderRadius = 0,
  className,
  ...props
}: InfiniteMarqueeProps) {
  const [isPaused, setIsPaused] = React.useState(false);
  const [isInView, setIsInView] = React.useState(true);
  const [documentVisible, setDocumentVisible] = React.useState(true);
  const containerRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!containerRef.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => setIsInView(entry.isIntersecting),
      { threshold: 0 },
    );
    observer.observe(containerRef.current);
    const update = () => setDocumentVisible(!document.hidden);
    document.addEventListener("visibilitychange", update);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, []);

  const isReverse = direction === "right";

  // always work with an array, so one text and many texts use the same code
  const displayTexts = React.useMemo(
    () =>
      (Array.isArray(text) ? text : [text]).map((t) =>
        uppercase ? t.toUpperCase() : t,
      ),
    [text, uppercase],
  );

  const items = React.useMemo(
    () => Array.from({ length: Math.max(repeatCount, 2) }, (_, i) => i),
    [repeatCount],
  );

  const computedTextStyle: React.CSSProperties = React.useMemo(() => {
    const base: React.CSSProperties = {
      fontSize: `var(--marquee-font-size, ${fontSize}px)`,
      fontWeight,
      fontFamily,
      letterSpacing,
      lineHeight: 1,
    };
    if (textStyle === "gradient") {
      return {
        ...base,
        background: `linear-gradient(${gradientAngle}deg, ${gradientFrom}, ${gradientTo})`,
        WebkitBackgroundClip: "text",
        backgroundClip: "text",
        WebkitTextFillColor: "transparent",
        color: "transparent",
      };
    }
    if (textStyle === "outline") {
      return {
        ...base,
        WebkitTextStroke: `${strokeWidth}px ${strokeColor}`,
        WebkitTextFillColor: "transparent",
        color: "transparent",
      };
    }
    return { ...base, color: textColor };
  }, [
    fontSize,
    fontWeight,
    fontFamily,
    letterSpacing,
    textColor,
    textStyle,
    strokeColor,
    gradientFrom,
    gradientTo,
    gradientAngle,
    strokeWidth,
  ]);

  const sepStyle: React.CSSProperties = React.useMemo(
    () => ({
      color: separatorColor,
      fontSize: `calc(var(--marquee-font-size, ${fontSize}px) * 0.7)`,
      lineHeight: 1,
      flexShrink: 0,
      fontFamily,
    }),
    [separatorColor, fontSize, fontFamily],
  );

  const maskImage = fadeEdges
    ? `linear-gradient(to right, transparent 0%, black ${fadeWidth}px, black calc(100% - ${fadeWidth}px), transparent 100%)`
    : undefined;

  const rowProps = {
    displayTexts,
    separator,
    items,
    speed,
    isPaused: isPaused || !isInView || !documentVisible,
    computedTextStyle,
    sepStyle,
    itemGap: gap,
    separatorGap,
  };

  // screen-reader label covers all texts
  const srLabel = displayTexts
    .map((t) => `${t}${separator ? " " + separator : ""}`)
    .join(" ");

  return (
    <div
      ref={containerRef}
      className={cn("flex w-full flex-col items-center", className)}
      {...props}
    >
      <style>{`
        @keyframes im-marquee-ltr { from { transform: translateX(0); } to { transform: translateX(-50%); } }
        @keyframes im-marquee-rtl { from { transform: translateX(-50%); } to { transform: translateX(0); } }
        @media (prefers-reduced-motion: reduce) {
          .im-track { animation: none !important; }
        }
      `}</style>
      <div
        role="marquee"
        aria-label={srLabel}
        tabIndex={pauseOnHover ? 0 : undefined}
        className="box-border flex w-full flex-col overflow-hidden"
        style={{
          backgroundColor,
          paddingTop,
          paddingBottom,
          borderRadius,
          gap: doubleRow ? rowGap : 0,
          cursor: pauseOnHover ? "pointer" : "default",
          WebkitMaskImage: maskImage,
          maskImage,
        }}
        onMouseEnter={() => pauseOnHover && setIsPaused(true)}
        onMouseLeave={() => pauseOnHover && setIsPaused(false)}
        onFocus={() => pauseOnHover && setIsPaused(true)}
        onBlur={() => pauseOnHover && setIsPaused(false)}
        onPointerDown={(event) => pauseOnHover && event.pointerType === "touch" && setIsPaused((paused) => !paused)}
      >
        <span className="sr-only">{srLabel}</span>
        <MarqueeRow {...rowProps} isReverse={isReverse} />
        {doubleRow && <MarqueeRow {...rowProps} isReverse={!isReverse} />}
      </div>
    </div>
  );
}
