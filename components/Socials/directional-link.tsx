"use client";

import type { ComponentPropsWithoutRef, PointerEvent } from "react";
import { cn } from "@/lib/utils";
import styles from "./directional-sweep.module.css";

type DirectionalLinkProps = ComponentPropsWithoutRef<"a"> & {
  fillColor?: string;
  fillTextColor?: string;
};

export function setSweepSide(event: PointerEvent<HTMLElement>) {
  if (event.pointerType === "touch") return;

  const { left, top, width, height } = event.currentTarget.getBoundingClientRect();
  const x = (event.clientX - left) / width - 0.5;
  const y = (event.clientY - top) / height - 0.5;

  event.currentTarget.dataset.sweepSide = Math.abs(x) > Math.abs(y)
    ? (x < 0 ? "left" : "right")
    : (y < 0 ? "top" : "bottom");
}

export function DirectionalLink({
  children,
  className,
  fillColor,
  fillTextColor,
  onPointerEnter,
  style,
  ...props
}: DirectionalLinkProps) {
  return (
    <a
      {...props}
      className={cn(styles.sweep, "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent", className)}
      style={{
        ...style,
        ...(fillColor && { "--sweep-fill": fillColor }),
        ...(fillTextColor && { "--sweep-text": fillTextColor }),
      }}
      onPointerEnter={(event) => {
        setSweepSide(event);
        onPointerEnter?.(event);
      }}
    >
      <span className={styles.label}>{children}</span>
    </a>
  );
}
