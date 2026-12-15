"use client";

import { motion, type Variants } from "motion/react";

export interface Footer15Link {
  label: string;
  href: string;
}

export interface Footer15Props {
  socialsTitle?: string;
  socials?: Footer15Link[];
  heroBrandName?: string;
}

const defaultSocials: Footer15Link[] = [
  { label: "GitHub", href: "#" },
  { label: "LinkedIn", href: "#" },
  { label: "Instagram", href: "#" },
  { label: "Email", href: "mailto:your-email@example.com" },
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
  visible: {
    transition: { staggerChildren: 0.04 },
  },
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



export function Footer2({
  socialsTitle = "Find me elsewhere",
  socials = defaultSocials,
  heroBrandName = "ARYAN RAJ",
}: Footer15Props) {
  return (
    <footer className="group relative isolate w-full overflow-hidden rounded-t-4xl border-t border-white/15 bg-[#0B0D12] text-[#EAE8E4] antialiased sm:rounded-t-[2.5rem] md:rounded-t-[3rem]">
      {/* Decorative dotted element */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-[28%] top-8 hidden h-40 w-40 rounded-full opacity-50 md:block [background-image:radial-gradient(circle,rgba(234,232,228,0.35)_1.5px,transparent_2px)] [background-size:22px_22px] [mask-image:radial-gradient(circle,black_25%,transparent_72%)]"
      >
        <span className="absolute left-1/2 top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#EAE8E4]" />
      </div>

      {/* Social links */}
      <motion.div
        variants={staggerContainer}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.1 }}
        className="relative z-10 flex min-h-[230px] items-start justify-between px-5 pt-10 sm:min-h-[260px] sm:px-8 sm:pt-14 md:px-[2.9vw] md:pt-16"
      >
        <motion.nav variants={riseItem} aria-label="Social links">
          <h3 className="font-mono text-[11px] uppercase tracking-[0.12em] text-white/40">
            {socialsTitle}
          </h3>

          <motion.ul
            variants={linkStagger}
            className="mt-5 flex flex-col gap-4"
          >
            {socials.map((link) => (
              <motion.li key={link.label} variants={linkItem}>
                <a
                  href={link.href}
                  target={
                    link.label.toLowerCase() === "email" ? undefined : "_blank"
                  }
                  rel="noreferrer"
                  className="group/link inline-flex items-center gap-2 font-mono text-[13px] uppercase tracking-[0.04em] text-[#EAE8E4] transition-colors duration-300 hover:text-[#E9A15C] sm:text-sm"
                >
                  {link.label}

                  <span className="inline-block text-[#E9A15C] opacity-0 transition-all duration-300 group-hover/link:translate-x-1 group-hover/link:-translate-y-1 group-hover/link:opacity-100">
                    ↗
                  </span>
                </a>
              </motion.li>
            ))}
          </motion.ul>
        </motion.nav>

        {/* Small decorative label */}
        <motion.div
          variants={riseItem}
          className="hidden items-center gap-2 font-mono text-[10px] uppercase tracking-[0.12em] text-white/35 sm:flex"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-[#E9A15C]" />
          Made with intention
        </motion.div>
      </motion.div>

      {/* Oversized overlapping brand typography */}
      <motion.div
        variants={heroBrandVariant}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.15 }}
        className="relative z-10 flex items-end justify-center overflow-hidden px-5 pt-10 sm:pt-14 md:px-[2.9vw] md:pt-20"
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
            className="fill-[#EAE8E4] font-sans font-semibold text-shadow-sm"
            fontSize="160"
          >
            {heroBrandName}
          </text>
        </svg>
      </motion.div>
    </footer>
  );
}
