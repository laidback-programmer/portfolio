// components/ui/big-word.tsx

// TODO: cut the `const sans = ...` (next/font) line out of hero3.tsx and paste it here,
// with its import. If hero3.tsx still uses `sans` elsewhere, add `export` to it
// and import it back there.

const sans = Inter_Tight({ subsets: ["latin"], weight: ["400", "500"] });
import { Inter_Tight } from "next/font/google";

// components/ui/big-word.tsx

import { useLayoutEffect, useRef, useState } from "react";

// TODO: cut the `const sans = ...` (next/font) line out of hero3.tsx and paste it here,
// with its import. If hero3.tsx still uses `sans` elsewhere, add `export` to it
// and import it back there.

// The original word: stretched to `width`, exactly as before
export function BigWord({
  text,
  width,
  className = "",
}: {
  text: string;
  width: number;
  className?: string;
}) {
  return (
    <svg
      viewBox={`0 -3 ${width} 128`}
      className={`pointer-events-none block h-auto overflow-visible fill-current ${className}`}
      aria-hidden="true"
    >
      <text
        x="0"
        y="122"
        fontSize="167"
        fontWeight="500"
        textLength={width}
        lengthAdjust="spacingAndGlyphs"
        className={sans.className}
      >
        {text}
      </text>
    </svg>
  );
}

// Any other word: natural width, no stretching.
// `refWidth` is the width the original word uses, so the height stays identical.
export function NaturalBigWord({
  text,
  refWidth,
  className = "",
}: {
  text: string;
  refWidth: number;
  className?: string;
}) {
  const textRef = useRef<SVGTextElement>(null);
  const [measured, setMeasured] = useState<number | null>(null);

  useLayoutEffect(() => {
    const el = textRef.current;
    if (!el) return;
    let cancelled = false;
    const measure = () => {
      if (!cancelled) setMeasured(el.getComputedTextLength());
    };
    measure();
    document.fonts?.ready.then(measure); // re-measure once the font has loaded
    return () => {
      cancelled = true;
    };
  }, [text]);

  const w = measured ?? refWidth;

  return (
    <svg
      viewBox={`0 -3 ${w} 128`}
      style={{
        width: `${(w / refWidth) * 100}%`,
        maxWidth: "100%",
        opacity: measured === null ? 0 : 1,
      }}
      className={`pointer-events-none block h-auto overflow-visible fill-current ${className}`}
      aria-hidden="true"
    >
      <text
        ref={textRef}
        x="0"
        y="122"
        fontSize="167"
        fontWeight="500"
        className={sans.className}
      >
        {text}
      </text>
    </svg>
  );
}
