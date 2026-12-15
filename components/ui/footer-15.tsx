"use client";

import { motion, type Variants } from "motion/react";

export interface Footer15Link {
  label: string;
  href: string;
}

export interface Footer15Props {
  /** Heading above the social links */
  socialsTitle?: string;
  socials?: Footer15Link[];
  /** Large brand text in the bottom hero section */
  heroBrandName?: string;
}

const defaultSocials: Footer15Link[] = [
  { label: "Twitter", href: "#" },
  { label: "Linkedin", href: "#" },
  { label: "Instagram", href: "#" },
  { label: "Discord", href: "#" },
];

const staggerContainer: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.09,
      delayChildren: 0.05,
    },
  },
};

const riseItem: Variants = {
  hidden: { opacity: 0, y: 18, filter: "blur(6px)" },
  visible: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { type: "spring", duration: 0.6, bounce: 0 },
  },
};

const linkStagger: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.04 } },
};

const linkItem: Variants = {
  hidden: { opacity: 0, y: 5 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: "spring", duration: 0.4, bounce: 0 },
  },
};

const heroBrandVariant: Variants = {
  hidden: { opacity: 0, y: 40, filter: "blur(12px)" },
  visible: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { type: "spring", duration: 1.1, bounce: 0 },
  },
};

export function Footer15({
  socialsTitle = "Social",
  socials = defaultSocials,
  heroBrandName = "aryakantrajvanshi",
}: Footer15Props) {
  return (
    <footer className="w-full overflow-hidden rounded-t-4xl border-t border-foreground/10 bg-foreground/[0.04] antialiased sm:rounded-t-[2.5rem] md:rounded-t-[3rem]">
      <motion.div
        variants={staggerContainer}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.1 }}
        className="px-5 pt-10 sm:pt-14 md:px-[2.9vw] lg:pt-16"
      >
        <motion.nav variants={riseItem} aria-label="Social links">
          <h3 className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted-foreground">
            {socialsTitle}
          </h3>
          <motion.ul
            variants={linkStagger}
            className="mt-4 flex flex-col gap-3"
          >
            {socials.map((link) => (
              <motion.li key={link.label} variants={linkItem}>
                <a
                  href={link.href}
                  className="inline-block text-sm leading-none text-foreground transition-colors duration-200 hover:text-[var(--accent)]"
                >
                  {link.label}
                </a>
              </motion.li>
            ))}
          </motion.ul>
        </motion.nav>
      </motion.div>

      <motion.div
        variants={heroBrandVariant}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.15 }}
        className="relative flex items-end justify-center overflow-hidden px-5 pt-10 sm:pt-14 md:px-[2.9vw] md:pt-20"
      >
        <svg
          className="h-auto w-full translate-y-2 select-none md:translate-y-6"
          viewBox={`0 0 ${Math.max(heroBrandName.length * 90, 400)} 110`}
          preserveAspectRatio="xMidYMid meet"
          aria-label={heroBrandName}
        >
          <text
            x="50%"
            y="100%"
            dominantBaseline="alphabetic"
            textAnchor="middle"
            textLength="95%"
            lengthAdjust="spacing"
            className="fill-foreground font-sans font-semibold text-shadow-sm"
            fontSize="160"
          >
            {heroBrandName}
          </text>
        </svg>
      </motion.div>
    </footer>
  );
}
