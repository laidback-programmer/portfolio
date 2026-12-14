"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

// Lower wheelMultiplier for slower travel; increase dampingMs for a softer glide.
const SCROLL_OPTIONS = { wheelMultiplier: 0.7, dampingMs: 180 };

export default function SmoothScroll() {
  const pathname = usePathname();

  useEffect(() => {
    const root = document.documentElement;
    // The drawing page uses native page and panel scrolling, including anchors.
    if (pathname === "/make-doodle") {
      const previousBehavior = root.style.scrollBehavior;
      root.style.scrollBehavior = "auto";
      return () => { root.style.scrollBehavior = previousBehavior; };
    }

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let target = window.scrollY;
    let writtenY = window.scrollY;
    let lastTime = 0;

    const clamp = (position: number) =>
      Math.max(0, Math.min(position, root.scrollHeight - window.innerHeight));

    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      lastTime = 0;
      target = writtenY = window.scrollY;
    };

    const isLocked = () =>
      root.classList.contains("contact-open") ||
      root.classList.contains("nav-open") ||
      [root, document.body].some((element) =>
        /^(hidden|clip)$/.test(getComputedStyle(element).overflowY),
      );

    const tick = (time: number) => {
      if (reducedMotion.matches || isLocked() || document.hidden) {
        stop();
        return;
      }

      const elapsed = lastTime ? Math.min(time - lastTime, 64) : 16;
      lastTime = time;
      target = clamp(target);
      const current = window.scrollY;
      const distance = target - current;
      const next = Math.abs(distance) < 0.75
        ? target
        : current + distance * (1 - Math.exp(-elapsed / SCROLL_OPTIONS.dampingMs));

      // Avoid stacking the browser's CSS smooth scroll on top of this animation.
      window.scrollTo({ top: next, behavior: "instant" });
      writtenY = window.scrollY;
      if (Math.abs(target - writtenY) < 0.75 || writtenY === current) {
        window.scrollTo({ top: target, behavior: "instant" });
        stop();
      } else {
        frame = requestAnimationFrame(tick);
      }
    };

    const onWheel = (event: WheelEvent) => {
      if (
        event.defaultPrevented || !event.cancelable || reducedMotion.matches ||
        event.ctrlKey || event.metaKey || event.shiftKey ||
        Math.abs(event.deltaX) > Math.abs(event.deltaY) || !event.deltaY || isLocked()
      ) {
        stop();
        return;
      }

      // Let fields, dialogs, and nested scroll areas handle their own gestures.
      for (const element of event.composedPath()) {
        if (!(element instanceof HTMLElement) || element === root || element === document.body) continue;
        if (
          element.matches("input, textarea, select, [contenteditable], [data-native-scroll], [role='dialog']") ||
          (/(auto|scroll)/.test(getComputedStyle(element).overflowY) &&
            element.scrollHeight > element.clientHeight + 1)
        ) {
          stop();
          return;
        }
      }

      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? window.innerHeight : 1;
      const delta = event.deltaY * unit * SCROLL_OPTIONS.wheelMultiplier;
      // A reverse gesture responds immediately instead of fighting old momentum.
      if (!frame || Math.sign(delta) !== Math.sign(target - window.scrollY)) target = window.scrollY;
      const nextTarget = clamp(target + delta);
      if (nextTarget === window.scrollY && !frame) return;

      event.preventDefault();
      target = nextTarget;
      if (!frame) frame = requestAnimationFrame(tick);
    };

    const onScroll = () => {
      // Yield to anchor links, browser restoration, and other scroll animations.
      if (frame && Math.abs(window.scrollY - writtenY) > 2) stop();
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointerdown", stop, { passive: true });
    window.addEventListener("touchstart", stop, { passive: true });
    window.addEventListener("keydown", stop);
    window.addEventListener("hashchange", stop);
    window.addEventListener("resize", stop);
    document.addEventListener("visibilitychange", stop);
    reducedMotion.addEventListener("change", stop);

    return () => {
      stop();
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointerdown", stop);
      window.removeEventListener("touchstart", stop);
      window.removeEventListener("keydown", stop);
      window.removeEventListener("hashchange", stop);
      window.removeEventListener("resize", stop);
      document.removeEventListener("visibilitychange", stop);
      reducedMotion.removeEventListener("change", stop);
    };
  }, [pathname]);

  return null;
}
