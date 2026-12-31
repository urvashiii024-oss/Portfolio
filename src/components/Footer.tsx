"use client";

import { useState } from "react";
import { motion } from "framer-motion";

const EMAIL = "urvashiii024@gmail.com";

const socials = [
  {
    name: "Instagram",
    handle: "@whereisurvashi",
    href: "https://www.instagram.com/whereisurvashi",
    glyph: "IG",
    from: "#ff4fa3",
    to: "#fbbf24",
  },
  {
    name: "LinkedIn",
    handle: "in/urvashi-parmar-626a73378",
    href: "https://www.linkedin.com/in/urvashi-parmar-626a73378",
    glyph: "in",
    from: "#0a66c2",
    to: "#38bdf8",
  },
  {
    name: "Substack",
    handle: "@urvashi024",
    href: "https://substack.com/@urvashi024",
    glyph: "✉",
    from: "#fb923c",
    to: "#fbbf24",
  },
];

export default function Footer() {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {}
  };

  return (
    <footer id="contact" className="relative overflow-hidden border-t border-line">
      <div className="mx-auto max-w-[1600px] px-5 py-28 md:px-[6%] md:py-40">
        <motion.p
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="mb-4 font-mono text-[11px] tracking-[0.28em] uppercase text-muted"
        >
          <span className="mr-2 inline-block h-1.5 w-1.5 rounded-full bg-bubble align-middle" />
          03 — Say Hi
        </motion.p>

        <motion.h2
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.8, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-5xl font-display text-[12vw] leading-[0.95] tracking-[-0.01em] sm:text-[9vw] lg:text-[6vw]"
        >
          let&apos;s create something <span className="italic font-medium text-bubble">the internet can&apos;t ignore.</span>
        </motion.h2>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
          className="mt-14 flex flex-wrap items-center gap-4"
        >
          <a
            href={`mailto:${EMAIL}`}
            onClick={copy}
            className="group inline-flex items-center gap-3 rounded-full bg-fg px-7 py-3.5 font-mono text-[11px] font-medium tracking-[0.2em] uppercase text-bg transition-transform hover:scale-[1.04] active:scale-95"
          >
            {copied ? "Copied ✓" : EMAIL}
            <span className="text-muted transition-colors group-hover:text-bg/60">
              {copied ? "" : "⧉"}
            </span>
          </a>
          <div className="flex gap-4">
            {socials.map((s) => (
              <a
                key={s.name}
                href={s.href}
                target={s.href === "#" ? undefined : "_blank"}
                rel="noopener noreferrer"
                className="scroll-tilt group w-40 overflow-hidden rounded-2xl border border-line bg-card transition-transform duration-300 hover:-translate-y-1.5"
              >
                <div
                  className="flex aspect-[4/3] items-center justify-center"
                  style={{ background: `linear-gradient(135deg, ${s.from}, ${s.to})` }}
                >
                  <span className="font-display text-4xl italic text-white/90">
                    {s.glyph}
                  </span>
                </div>
                <div className="p-3">
                  <p className="font-mono text-[9px] tracking-[0.24em] uppercase text-muted">
                    {s.name}
                  </p>
                  <p className="mt-0.5 truncate font-mono text-[11px] text-fg">
                    {s.handle}
                  </p>
                </div>
              </a>
            ))}
          </div>
        </motion.div>
      </div>

      <div className="border-t border-line">
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-3 px-5 py-5 font-mono text-[10px] tracking-[0.2em] uppercase text-muted md:px-[6%]">
          <span>© MMXXVI Urvashi — Made with good vibes</span>
          <span>Built with Next.js · R3F · Lenis · too much coffee</span>
          <a href="#top" className="transition-colors hover:text-fg">
            Back to top ↑
          </a>
        </div>
      </div>
    </footer>
  );
}
