"use client";

import { useRef, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTransitionPanel } from "./transition-panel";

type TransitionLinkProps = {
  href: string;
  label: string;
  className?: string;
  children: ReactNode;
};

export function TransitionLink({ href, label, className, children }: TransitionLinkProps) {
  const router = useRouter();
  const runTransition = useTransitionPanel();
  const origin = useRef<{ x: number; y: number } | undefined>(undefined);

  return (
    <Link
      href={href}
      className={className}
      onClick={event => {
        const bounds = event.currentTarget.getBoundingClientRect();
        origin.current = event.detail === 0
          ? { x: bounds.left + bounds.width / 2, y: bounds.top + bounds.height / 2 }
          : { x: event.clientX, y: event.clientY };
      }}
      onNavigate={event => {
        event.preventDefault();
        runTransition({ label, origin: origin.current, update: () => router.push(href) });
      }}
    >
      {children}
    </Link>
  );
}
