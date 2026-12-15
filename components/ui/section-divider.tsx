"use client";

import { motion } from "motion/react";

export function SectionDivider() {
  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none mx-5 grid h-4 place-items-center md:mx-[2.9vw]"
      initial="rest"
      whileInView="drawn"
      viewport={{ once: true, amount: 0.5 }}
    >
      <div className="relative h-0.5 w-full bg-linear-to-r from-transparent via-foreground/30 to-transparent">
        <motion.span
          className="absolute inset-0 origin-center bg-linear-to-r from-transparent via-accent to-transparent motion-reduce:hidden"
          variants={{
            rest: { scaleX: 0.12, opacity: 0 },
            drawn: { scaleX: 1, opacity: 1 },
          }}
          transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>
    </motion.div>
  );
}
