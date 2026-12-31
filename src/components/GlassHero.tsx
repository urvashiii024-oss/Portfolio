"use client";

import { motion } from "framer-motion";
import type { CSSProperties, ReactNode } from "react";

const ease = [0.22, 1, 0.36, 1] as const;

const reveal = {
  hidden: { opacity: 0, y: 40, filter: "blur(8px)" },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.9, delay: 0.15 + i * 0.12, ease },
  }),
};

function Sticker({
  className,
  children,
  fd = 6,
  r = 0,
  delay = 0,
}: {
  className?: string;
  children: ReactNode;
  fd?: number;
  r?: number;
  delay?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.6, rotate: r * 2 }}
      animate={{ opacity: 1, scale: 1, rotate: r }}
      transition={{ duration: 0.7, delay, ease }}
      className={`pointer-events-none absolute ${className ?? ""}`}
      style={{ "--r": `${r}deg`, "--fd": `${fd}s` } as CSSProperties}
    >
      <div className="floaty">{children}</div>
    </motion.div>
  );
}

const star = (
  <svg width="34" height="34" viewBox="0 0 40 40" fill="#ff4fa3">
    <path d="M20 2 L24 16 L38 20 L24 24 L20 38 L16 24 L2 20 L16 16 Z" />
  </svg>
);
const asterisk = (
  <svg width="30" height="30" viewBox="0 0 40 40" fill="none" stroke="#6fc3ff" strokeWidth="4" strokeLinecap="round">
    <path d="M20 6 L20 34 M8 14 L32 26 M32 14 L8 26" />
  </svg>
);
const arrow = (
  <svg width="44" height="26" viewBox="0 0 44 26" fill="none" stroke="#c9a7f5" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 20 Q16 4 30 14 T42 8" />
    <path d="M34 8 L42 8 L42 16" />
  </svg>
);
const plus = (
  <svg width="26" height="26" viewBox="0 0 30 30" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round">
    <path d="M15 4 L15 26 M4 15 L26 15" />
  </svg>
);
const flower = (
  <svg width="36" height="36" viewBox="0 0 40 40">
    {[0, 72, 144, 216, 288].map((a) => (
      <ellipse
        key={a}
        cx="20"
        cy="10"
        rx="4.5"
        ry="8"
        fill="#ff4fa3"
        transform={`rotate(${a} 20 20)`}
      />
    ))}
    <circle cx="20" cy="20" r="4.5" fill="#c9a7f5" />
  </svg>
);

export default function GlassHero() {
  return (
    <section id="top" className="relative flex min-h-svh flex-col overflow-hidden">
      {/* blueprint grid — masked to fade at the edges, behind all content */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-grid bg-grid-fade" />
      {/* sticker field */}
      <Sticker className="left-[6%] top-[24%] hidden lg:block" fd={7} r={-12} delay={0.9}>
        {star}
      </Sticker>
      <Sticker className="right-[10%] top-[18%] hidden lg:block" fd={8} r={10} delay={1.1}>
        {asterisk}
      </Sticker>
      <Sticker className="left-[14%] bottom-[22%] hidden lg:block" fd={6} r={8} delay={1.3}>
        {arrow}
      </Sticker>
      <Sticker className="right-[22%] bottom-[30%] hidden text-fg lg:block" fd={9} r={-6} delay={1.5}>
        {plus}
      </Sticker>
      <Sticker className="bottom-[18%] right-[38%] hidden lg:block" fd={6.5} r={14} delay={1.7}>
        {flower}
      </Sticker>

      {/* Y2K blob field — right side */}
      <div className="pointer-events-none absolute right-[2%] top-1/2 hidden h-[80vh] w-[48vw] -translate-y-1/2 md:block">
        <div className="blob floaty left-[8%] top-[10%] h-[42vh] w-[30vw] bg-[#ff4fa3]" style={{ "--r": "8deg", "--fd": "9s" } as CSSProperties} />
        <div className="blob floaty right-[4%] top-[30%] h-[46vh] w-[26vw] bg-[#6fc3ff]" style={{ "--r": "-10deg", "--fd": "11s" } as CSSProperties} />
        <div className="blob floaty bottom-[4%] left-[26%] h-[38vh] w-[24vw] bg-[#c9a7f5]" style={{ "--r": "6deg", "--fd": "8s" } as CSSProperties} />
        <div className="blob floaty right-[30%] top-[6%] h-[26vh] w-[16vw] bg-[#ffb3d1]" style={{ "--r": "-14deg", "--fd": "10s" } as CSSProperties} />
      </div>

      {/* headline block */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1600px] flex-1 flex-col justify-center px-5 pb-24 pt-28 md:pl-[6%]">
        <motion.p
          variants={reveal}
          initial="hidden"
          animate="show"
          custom={0}
          className="mb-6 flex items-center gap-3 font-mono text-[11px] tracking-[0.28em] uppercase text-muted"
        >
          <span className="h-px w-10 bg-bubble" />
          Urvashi ✿ PR · Photography · Writing
        </motion.p>

        <h1 className="max-w-[11ch] font-display text-[14vw] leading-[0.95] tracking-[-0.01em] sm:text-[11.5vw] lg:text-[8vw]">
          {["Making content", "people can't", "scroll past."].map((line, i) => (
            <span key={line} className="block overflow-hidden pb-1">
              <motion.span
                variants={reveal}
                initial="hidden"
                animate="show"
                custom={i + 1}
                className={`block ${i === 1 ? "text-bubble dark:text-bubble" : ""}`}
              >
                {line}
              </motion.span>
            </span>
          ))}
          <span className="block overflow-hidden pb-1">
            <motion.span
              variants={reveal}
              initial="hidden"
              animate="show"
              custom={4}
              className="block italic font-medium text-muted"
            >
              period.
            </motion.span>
          </span>
        </h1>

        <motion.p
          variants={reveal}
          initial="hidden"
          animate="show"
          custom={5}
          className="mt-8 max-w-md text-[15px] leading-relaxed text-muted"
        >
          Visual stories, edits &amp; social content with actual personality —
          shot, scripted and cut with intent. Based in Ahmedabad, looking for
          roles in media production, marketing &amp; remote social media management.
        </motion.p>

        <motion.div
          variants={reveal}
          initial="hidden"
          animate="show"
          custom={6}
          className="mt-6"
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-line bg-card/70 px-4 py-1.5 font-mono text-[10px] tracking-[0.22em] uppercase text-muted backdrop-blur-sm">
            <span className="h-1.5 w-1.5 rounded-full bg-bubble pulse-dot" />
            open for roles • ahmedabad, in
          </span>
        </motion.div>

        <motion.div
          variants={reveal}
          initial="hidden"
          animate="show"
          custom={7}
          className="mt-10 flex flex-wrap items-center gap-4"
        >
          <a
            href="#work"
            className="group inline-flex items-center gap-2 rounded-full bg-bubble px-6 py-3 font-mono text-[11px] font-medium tracking-[0.2em] uppercase text-[#2b1530] shadow-[0_10px_30px_-10px_rgba(255,79,163,0.7)] transition-transform hover:scale-[1.04] active:scale-95"
          >
            View work
            <span className="transition-transform group-hover:translate-y-0.5">↓</span>
          </a>
          <a
            href="#contact"
            className="inline-flex items-center gap-2 rounded-full border border-line px-6 py-3 font-mono text-[11px] tracking-[0.2em] uppercase transition-colors hover:border-fg/50"
          >
            Get in touch
          </a>
        </motion.div>
      </div>

      {/* coordinates footnote */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.6, duration: 1 }}
        className="absolute bottom-8 left-5 font-mono text-[10px] tracking-[0.2em] text-muted/70"
      >
        19.0760° N — 72.8777° E
      </motion.div>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.7, duration: 1 }}
        className="absolute bottom-8 right-5 hidden font-mono text-[10px] tracking-[0.2em] text-muted/70 md:block"
      >
        EST. MMXXIV — THE GIRLY ISSUES
      </motion.div>
    </section>
  );
}
