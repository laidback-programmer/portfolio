"use client";

// components/ui/rotating-big-word.tsx

import { useEffect, useRef, useState } from "react";
import { useMediaQuery } from "@/lib/use-media-query";
import { AnimatePresence, motion, MotionConfig } from "motion/react";

import { BigWord, NaturalBigWord } from "@/components/ui/big-word";

interface RotatingBigWordProps {
  /** first word is your original one, the rest rotate in after it */
  words: string[];
  /** the width you already use for the first word (804 for SOFTWARE, 841 for DEVELOPER) */
  baseWidth: number;
  /** ms each word stays on screen */
  duration?: number;
  /** ms offset, so one row can rotate after another */
  startDelay?: number;
  /** layout classes, the same ones you passed to BigWord */
  className?: string;
}

export function RotatingBigWord({
  words,
  baseWidth,
  duration = 3000,
  startDelay = 0,
  className = "",
}: RotatingBigWordProps) {
  const [index, setIndex] = useState(0);
  const holderRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const reduced = useMediaQuery("(prefers-reduced-motion: reduce)");
  const small = useMediaQuery("(max-width: 47.999rem)");

  useEffect(() => {
    const element = holderRef.current;
    if (!element) return;
    let inView = false;
    const update = () => setVisible(inView && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      update();
    });
    observer.observe(element);
    document.addEventListener("visibilitychange", update);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, []);

  useEffect(() => {
    if (reduced || !visible) return;
    let interval: ReturnType<typeof setInterval> | undefined;
    const timeout = setTimeout(() => {
      setIndex((i) => (i + 1) % words.length);
      interval = setInterval(
        () => setIndex((i) => (i + 1) % words.length),
        duration,
      );
    }, startDelay + duration);

    return () => {
      clearTimeout(timeout);
      if (interval) clearInterval(interval);
    };
  }, [words.length, duration, startDelay, reduced, visible]);

  const text = words[index];

  return (
    <div ref={holderRef} className={`min-w-0 overflow-hidden ${className}`}>
      <MotionConfig reducedMotion="user">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={text}
            initial={{ opacity: 0, y: small || reduced ? 0 : "-100%" }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: small || reduced ? 0 : "100%" }}
            transition={{ duration: 0.3, ease: "easeOut" }}
          >
            {index === 0 ? (
              <BigWord text={text} width={baseWidth} className="w-full" />
            ) : (
              <NaturalBigWord text={text} refWidth={baseWidth} />
            )}
          </motion.div>
        </AnimatePresence>
      </MotionConfig>
    </div>
  );
}
