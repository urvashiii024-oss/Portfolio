"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useSpring,
} from "framer-motion";
import type { CSSProperties } from "react";
import { projectsByCategory, type Project } from "@/lib/projects";
import ProjectArt from "./ProjectArt";
import CaseFile from "./CaseFile";
import { ViewfinderCorners } from "./Viewfinder";

const GLYPHS = "!<>-_/[]{}=+*^?#·—";

const tickerItems = [
  "Photography",
  "Press & PR",
  "Writing",
  "Screenplay",
  "Short Film",
  "Field Notes",
  "Thrift Fits",
];

function Thumb({ project, className }: { project: Project; className?: string }) {
  return (
    <span
      className={`pointer-events-none relative block overflow-hidden rounded-lg border border-line ${className ?? ""}`}
    >
      {!project.file && (
        <ProjectArt project={project} className="absolute inset-0 h-full w-full" />
      )}
      {project.file ? (
        <span className="absolute inset-0 flex items-center justify-center bg-white/5 p-2">
          <img
            src={project.file.replace("/files/", "/files/thumbs/").replace(/\.pdf$/, ".png")}
            alt=""
            loading="lazy"
            className="max-h-full max-w-full rounded-sm object-contain shadow-md"
          />
        </span>
      ) : project.videos?.[0] ? (
        <>
          <video
            src={project.videos[0]}
            poster={project.videos[0].replace("/videos/", "/videos/posters/").replace(/\.[^.]+$/, ".jpg")}
            muted
            playsInline
            preload="metadata"
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full object-contain"
          />
          <span className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/90 shadow-md backdrop-blur-sm">
              <svg viewBox="0 0 24 24" className="ml-0.5 h-3.5 w-3.5 fill-[#2b1530]" aria-hidden="true">
                <path d="M8 5v14l11-7z" />
              </svg>
            </span>
          </span>
        </>
      ) : null}
      <span className="pointer-events-none absolute bottom-1.5 right-1.5 rounded-full bg-[#2b1530]/85 px-2 py-0.5 font-mono text-[8px] tracking-[0.18em] uppercase text-white">
        open ↗
      </span>
      <ViewfinderCorners />
    </span>
  );
}

function useScramble(text: string, active: boolean) {
  const [out, setOut] = useState(text);
  const frame = useRef(0);

  useEffect(() => {
    if (!active) {
      setOut(text);
      return;
    }
    let iteration = 0;
    const id = setInterval(() => {
      setOut(
        text
          .split("")
          .map((ch, i) => {
            if (ch === " ") return " ";
            if (i < iteration) return text[i];
            return GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
          })
          .join("")
      );
      if (iteration >= text.length) {
        clearInterval(id);
        setOut(text);
      }
      iteration += 1 / 2;
    }, 30);
    return () => clearInterval(id);
  }, [active, text]);

  return out;
}

function Row({
  project,
  i,
  onOpen,
  onHover,
}: {
  project: Project;
  i: number;
  onOpen: (p: Project) => void;
  onHover: (p: Project | null) => void;
}) {
  const [hovered, setHovered] = useState(false);
  const scrambled = useScramble(project.title, hovered);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [unrolled, setUnrolled] = useState(false);
  const vars = {
    "--acc": project.accent,
    "--accSoft": project.accentSoft,
    "--ud": `${i * 0.07}s`,
  } as CSSProperties;

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setUnrolled(true);
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -12% 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={wrapRef}
      className={`prow-wrap border-t border-line last:border-b ${unrolled ? "unrolled" : ""}`}
      style={vars}
    >
      <button
        onClick={() => onOpen(project)}
        aria-label={`${project.title} — ${project.field}. Open case file`}
        onMouseEnter={() => {
          setHovered(true);
          onHover(project);
        }}
        onMouseLeave={() => {
          setHovered(false);
          onHover(null);
        }}
        className="prow group relative grid w-full grid-cols-[auto_1fr_auto] items-center gap-x-4 gap-y-1 px-3 py-6 text-left transition-colors duration-300 sm:px-5 md:grid-cols-[88px_1fr_190px_auto] md:gap-x-6 md:px-8 md:py-8"
        style={vars}
      >
        {/* index tile */}
        <span className="prow-tile flex h-11 w-11 -rotate-3 items-center justify-center rounded-lg border border-line font-mono text-[11px] tracking-[0.15em] sm:h-12 sm:w-12">
          {project.index}
        </span>

        {/* title + mobile thumb */}
        <div className="min-w-0">
          <span className="prow-title block font-display text-4xl leading-[1] tracking-[-0.01em] sm:text-5xl md:text-6xl">
            {scrambled}
          </span>
          <span className="mt-2 block font-mono text-[10px] tracking-[0.26em] uppercase text-muted">
            {project.field}
          </span>
          <Thumb project={project} className="mt-3 aspect-[10/7] w-full max-w-52 md:hidden" />
        </div>

        {/* persistent art thumbnail — the actual "file" */}
        <Thumb project={project} className="hidden aspect-[10/7] w-full transition-transform duration-300 group-hover:-rotate-2 group-hover:scale-[1.04] md:block" />

        {/* meta + arrow */}
        <span className="flex items-center gap-5">
          <span className="hidden text-right font-mono text-[10px] leading-relaxed tracking-[0.2em] uppercase text-muted lg:block">
            {project.year}
            <br />
            {project.field}
          </span>
          <span className="prow-arrow font-mono text-xl md:text-3xl">↗</span>
        </span>

        {/* field sticker — the whimsy */}
        <span className="prow-sticker pointer-events-none absolute right-4 top-4 hidden rotate-6 rounded-full border border-line bg-card px-3 py-1 font-mono text-[9px] tracking-[0.22em] uppercase text-muted shadow-sm md:right-8 md:top-6 md:block md:text-[10px]">
          {project.field.split(" ")[0]} ✦
        </span>
      </button>
    </div>
  );
}

export default function ProjectIndex() {
  const [active, setActive] = useState<Project | null>(null);
  const [preview, setPreview] = useState<Project | null>(null);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 180, damping: 24, mass: 0.6 });
  const sy = useSpring(my, { stiffness: 180, damping: 24, mass: 0.6 });

  useEffect(() => {
    const move = (e: MouseEvent) => {
      mx.set(e.clientX + 28);
      my.set(e.clientY - 110);
    };
    window.addEventListener("mousemove", move, { passive: true });
    return () => window.removeEventListener("mousemove", move);
  }, [mx, my]);

  return (
    <section id="work" className="relative mx-auto max-w-[1600px] px-5 py-24 md:px-[6%] md:py-32">
      <div className="mb-12 flex items-end justify-between">
        <div>
          <p className="mb-3 font-mono text-[11px] tracking-[0.28em] uppercase text-muted">
            <span className="mr-2 inline-block h-1.5 w-1.5 rounded-full bg-sky align-middle" />
            01 — Selected Work
          </p>
          <h2 className="font-display text-5xl tracking-[-0.01em] md:text-6xl">
            The index.
          </h2>
          <svg className="spin-slow ml-3 inline-block h-8 w-8 text-bubble" viewBox="0 0 40 40" fill="currentColor" aria-hidden="true">
            <path d="M20 2 L24 16 L38 20 L24 24 L20 38 L16 24 L2 20 L16 16 Z" />
          </svg>
        </div>
        <p className="hidden max-w-[220px] text-right font-mono text-[10px] leading-relaxed tracking-[0.14em] uppercase text-muted md:block">
          Hover for preview — click to open the case file
        </p>
      </div>

      {/* discipline marquee — sits inside the section so it curves with the page */}
      <div className="marquee my-12 overflow-hidden border-y border-line py-3">
        <div className="marquee-track flex w-max items-center gap-8 whitespace-nowrap font-mono text-[11px] tracking-[0.3em] uppercase text-muted">
          {[...tickerItems, ...tickerItems].map((t, i) => (
            <span key={i} className="flex items-center gap-8">
              {t}
              <span className="text-bubble">✦</span>
            </span>
          ))}
        </div>
      </div>

      {/* floating doodles */}
      <div className="pointer-events-none absolute right-[4%] top-16 hidden opacity-70 lg:block floaty" style={{ "--r": "14deg", "--fd": "7s" } as CSSProperties}>
        <svg width="40" height="40" viewBox="0 0 40 40" fill="#ff4fa3"><path d="M20 2 L24 16 L38 20 L24 24 L20 38 L16 24 L2 20 L16 16 Z" /></svg>
      </div>
      <div className="pointer-events-none absolute left-[3%] top-[46%] hidden opacity-60 lg:block floaty" style={{ "--r": "-10deg", "--fd": "8.5s" } as CSSProperties}>
        <svg width="34" height="34" viewBox="0 0 40 40" fill="none" stroke="#6fc3ff" strokeWidth="4" strokeLinecap="round"><path d="M20 6 L20 34 M8 14 L32 26 M32 14 L8 26" /></svg>
      </div>
      <div className="pointer-events-none absolute bottom-[12%] right-[16%] hidden opacity-60 lg:block floaty" style={{ "--r": "6deg", "--fd": "9s" } as CSSProperties}>
        <svg width="44" height="26" viewBox="0 0 44 26" fill="none" stroke="#c9a7f5" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M3 20 Q16 4 30 14 T42 8" /><path d="M34 8 L42 8 L42 16" /></svg>
      </div>

      <div>
        {projectsByCategory.map(({ category, items }, gi) => (
          <section key={category.id} className="cat-folder">
            {/* folder header */}
            <div
              className="cat-head relative mb-2 mt-14 flex flex-wrap items-end justify-between gap-x-6 gap-y-2 border-b-2 border-dashed px-3 pb-5 sm:px-5 md:px-8"
              style={{ borderColor: `${category.accent}55` }}
            >
              <div className="flex items-center gap-4">
                <span
                  className="-rotate-2 rounded-t-xl border border-b-0 px-4 py-1.5 font-mono text-[10px] tracking-[0.24em] uppercase"
                  style={{
                    borderColor: category.accent,
                    color: category.accent,
                    backgroundColor: category.accentSoft,
                  }}
                >
                  folder_{String(gi + 1).padStart(2, "0")}
                </span>
                <h3
                  className="font-display text-4xl tracking-[-0.01em] md:text-5xl"
                  style={{ color: category.accent }}
                >
                  {category.title}
                </h3>
              </div>
              <div className="text-right">
                <p className="font-mono text-[10px] tracking-[0.22em] uppercase text-muted">
                  {items.length} {items.length === 1 ? "file" : "files"}
                </p>
                <p className="mt-1 max-w-[240px] text-[12px] italic text-muted">
                  {category.blurb}
                </p>
              </div>
            </div>

            {items.map((p) => (
              <Row
                key={p.id}
                project={p}
                i={gi * 10 + parseInt(p.index, 10)}
                onOpen={setActive}
                onHover={setPreview}
              />
            ))}
          </section>
        ))}
      </div>

      {/* cursor-following preview card */}
      {mounted && createPortal(
      <AnimatePresence>
        {preview && (
          <motion.div
            key={preview.id}
            initial={{ opacity: 0, scale: 0.85, rotate: -4 }}
            animate={{ opacity: 1, scale: 1, rotate: -2 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            aria-hidden="true"
            className="pointer-events-none fixed left-0 top-0 z-40 hidden w-[380px] overflow-hidden rounded-xl border-2 bg-card lg:block"
            style={{
              x: sx,
              y: sy,
              borderColor: preview.accent,
              boxShadow: `0 24px 60px -12px ${preview.accentSoft.replace("0.12", "0.35")}, 0 8px 24px rgba(0,0,0,.15)`,
            }}
          >
            <ProjectArt project={preview} className="block w-full" />
            <div className="flex items-center justify-between px-3 py-2 font-mono text-[9px] tracking-[0.2em] uppercase">
              <span className="text-muted">{preview.field}</span>
              <span style={{ color: preview.palette[0] }}>{preview.year}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>,
      document.body
      )}

      <CaseFile project={active} onClose={() => setActive(null)} />
    </section>
  );
}
