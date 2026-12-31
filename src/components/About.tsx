"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import type { CSSProperties, PointerEvent as ReactPointerEvent, ReactNode } from "react";
import { projects } from "@/lib/projects";
import { ViewfinderCorners } from "./Viewfinder";

const ease = [0.22, 1, 0.36, 1] as const;

/* ---------- tiny pop-culture sticker icons ---------- */
const icons: Record<string, ReactNode> = {
  smiley: (
    <svg width="44" height="44" viewBox="0 0 44 44">
      <circle cx="22" cy="22" r="19" fill="#ffd93d" stroke="#2b1530" strokeWidth="2.5" />
      <circle cx="15" cy="18" r="2.6" fill="#2b1530" />
      <circle cx="29" cy="18" r="2.6" fill="#2b1530" />
      <path d="M13 27 Q22 35 31 27" fill="none" stroke="#2b1530" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="10" cy="24" r="3" fill="#ff8fb3" opacity=".8" />
      <circle cx="34" cy="24" r="3" fill="#ff8fb3" opacity=".8" />
    </svg>
  ),
  cherry: (
    <svg width="40" height="44" viewBox="0 0 40 44">
      <path d="M20 6 Q24 18 18 30" fill="none" stroke="#2b1530" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M20 6 Q26 16 30 26" fill="none" stroke="#2b1530" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="17" cy="34" r="8" fill="#ff4fa3" stroke="#2b1530" strokeWidth="2.2" />
      <circle cx="29" cy="32" r="7" fill="#e11d63" stroke="#2b1530" strokeWidth="2.2" />
      <path d="M20 6 Q26 2 30 6 Q24 10 20 6Z" fill="#5eead4" stroke="#2b1530" strokeWidth="1.6" />
    </svg>
  ),
  bolt: (
    <svg width="36" height="44" viewBox="0 0 36 44">
      <path d="M20 2 L6 24 L16 24 L12 42 L30 18 L18 18 Z" fill="#ffd93d" stroke="#2b1530" strokeWidth="2.4" strokeLinejoin="round" />
    </svg>
  ),
  star: (
    <svg width="42" height="42" viewBox="0 0 40 40" fill="#ff4fa3" stroke="#2b1530" strokeWidth="2">
      <path d="M20 3 L24.5 15.5 L38 16 L27 24.5 L31 37.5 L20 30 L9 37.5 L13 24.5 L2 16 L15.5 15.5 Z" />
    </svg>
  ),
  heart: (
    <svg width="38" height="38" viewBox="0 0 40 40">
      <path d="M20 35 C8 26 3 19 3 12 a8.5 8.5 0 0 1 17-1 a8.5 8.5 0 0 1 17 1 c0 7-5 14-17 23Z" fill="#ff8fb3" stroke="#2b1530" strokeWidth="2.2" />
    </svg>
  ),
  flower: (
    <svg width="40" height="40" viewBox="0 0 40 40">
      {[0, 72, 144, 216, 288].map((a) => (
        <ellipse key={a} cx="20" cy="10" rx="4.5" ry="8" fill="#c9a7f5" stroke="#2b1530" strokeWidth="1.6" transform={`rotate(${a} 20 20)`} />
      ))}
      <circle cx="20" cy="20" r="4.5" fill="#ffd93d" stroke="#2b1530" strokeWidth="1.6" />
    </svg>
  ),
  arrow: (
    <svg width="46" height="30" viewBox="0 0 44 26" fill="none" stroke="#6fc3ff" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 20 Q16 4 30 14 T42 8" />
      <path d="M34 8 L42 8 L42 16" />
    </svg>
  ),
  omg: (
    <svg width="58" height="30" viewBox="0 0 58 30">
      <rect x="2" y="3" width="54" height="24" rx="12" fill="#a855f7" stroke="#2b1530" strokeWidth="2" />
      <text x="29" y="20" textAnchor="middle" fontFamily="var(--font-plex-mono), monospace" fontSize="12" fontWeight="600" fill="#fff" letterSpacing="1">OMG ✿</text>
    </svg>
  ),
  yin: (
    <svg width="38" height="38" viewBox="0 0 40 40">
      <circle cx="20" cy="20" r="17" fill="#5eead4" stroke="#2b1530" strokeWidth="2.2" />
      <path d="M20 3 a17 17 0 0 1 0 34 a8.5 8.5 0 0 1 0-17 a8.5 8.5 0 0 0 0-17Z" fill="#2b1530" />
      <circle cx="20" cy="11.5" r="2" fill="#5eead4" />
      <circle cx="20" cy="28.5" r="2" fill="#2b1530" />
    </svg>
  ),
};

const stickers = [
  { icon: "smiley", label: "chaotic neutral", bg: "#fff3b0", r: -8, fd: 6 },
  { icon: "cherry", label: "main character", bg: "#ffd6e8", r: 7, fd: 7 },
  { icon: "bolt", label: "y2k survivor", bg: "#d6f4ff", r: -5, fd: 8 },
  { icon: "star", label: "delulu? maybe", bg: "#e7d4ff", r: 9, fd: 6.5 },
  { icon: "heart", label: "group chat meme", bg: "#ffe3ec", r: -7, fd: 7.5 },
  { icon: "flower", label: "indie sleaze", bg: "#f3e8ff", r: 5, fd: 8.5 },
  { icon: "arrow", label: "it's giving", bg: "#dff7ff", r: -9, fd: 6 },
  { icon: "omg", label: "no thoughts just vibes", bg: "#ffffff", r: 4, fd: 7 },
  { icon: "yin", label: "balanced", bg: "#dcfff4", r: -6, fd: 9 },
];

const hobbies = [
  { t: "creating things", d: "every spare hour becomes a project — zines, edits, moodboards, things that probably shouldn't exist" },
  { t: "photography", d: "film & phone alike — portraits, streets, moods, that one perfect light" },
  { t: "recording things", d: "video diaries, campus films, whatever happens to be moving" },
  { t: "traveling", d: "collecting places, train windows, and questionable airport food" },
  { t: "styling friends", d: "unofficial stylist of the group — fits decided by committee" },
  { t: "fashion", d: "thrifted, layered, a little chaotic — always intentional" },
];

const clips = [
  { src: "/videos/clip1.mp4", poster: "/videos/posters/clip1.jpg", cap: "clip 01 — wherever i was" },
  { src: "/videos/clip2.mp4", poster: "/videos/posters/clip2.jpg", cap: "clip 02 — things i record" },
  { src: "/videos/clip3.mp4", poster: "/videos/posters/clip3.jpg", cap: "clip 03 — styling session" },
];

const memories = [
  "/photos/mem-01.jpg",
  "/photos/mem-02.jpg",
  "/photos/mem-03.jpg",
  "/photos/mem-04.jpg",
  "/photos/mem-06.jpg",
];

/* hand-drawn white + pink chalk loop traced around each photo */
const chalkOutline = (
  <svg className="chalk" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
    <path d="M11 15 C 24 7, 76 6, 89 12 C 96 32, 95 68, 88 85 C 75 94, 27 95, 12 88 C 5 66, 6 34, 11 15 Z" fill="none" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" opacity="0.85" />
    <path d="M14 18 C 26 11, 74 10, 85 15 C 91 33, 90 65, 84 81 C 72 88, 31 89, 17 83 C 10 63, 11 37, 14 18 Z" fill="none" stroke="#ff4fa3" strokeWidth="2" strokeLinecap="round" opacity="0.8" />
  </svg>
);

/* glossy Y2K star sticker */
const starSticker = (
  <svg viewBox="0 0 40 40" aria-hidden="true">
    <path d="M20 3 L24.2 15.4 L37 15.6 L27 23.4 L31 36 L20 28.4 L9 36 L13 23.4 L3 15.6 L15.8 15.4 Z" fill="#ffd23f" stroke="#2b1530" strokeWidth="2" strokeLinejoin="round" />
    <circle cx="20" cy="20.5" r="4.2" fill="#fffdf2" opacity="0.85" />
  </svg>
);

/* hand-drawn sunflower sticker */
const sunflowerSticker = (
  <svg viewBox="0 0 60 60" aria-hidden="true">
    {[0, 45, 90, 135, 180, 225, 270, 315].map((r) => (
      <ellipse key={r} cx="30" cy="17" rx="6.5" ry="12" fill="#ffd23f" stroke="#2b1530" strokeWidth="1.6" transform={`rotate(${r} 30 30)`} />
    ))}
    <circle cx="30" cy="30" r="11" fill="#8a5a2b" stroke="#2b1530" strokeWidth="2" />
    <circle cx="26" cy="28" r="1.4" fill="#5d3a1a" /><circle cx="32" cy="27" r="1.4" fill="#5d3a1a" /><circle cx="29" cy="33" r="1.4" fill="#5d3a1a" /><circle cx="34" cy="32" r="1.4" fill="#5d3a1a" />
  </svg>
);

const EMAIL = "urvashiii024@gmail.com";

const twinkles = Array.from({ length: 26 }, (_, i) => ({
  left: `${(i * 37 + 11) % 96}%`,
  top: `${(i * 53 + 7) % 90}%`,
  size: 8 + ((i * 13) % 14),
  delay: (i * 0.37) % 3,
  dur: 2.4 + ((i * 7) % 20) / 10,
  char: ["✦", "✧", "✩", "·"][i % 4],
  color: ["#ff4fa3", "#6fc3ff", "#c9a7f5", "#a855f7"][i % 4],
}));

const crosshairs = [
  { left: "11%", top: "16%" }, { left: "47%", top: "10%" }, { left: "83%", top: "28%" },
  { left: "5%", top: "50%" }, { left: "56%", top: "57%" }, { left: "89%", top: "64%" },
  { left: "18%", top: "76%" }, { left: "63%", top: "83%" },
];

const columns = [
  { h: "listening to", items: ["hyperpop at 2am", "the same 3 albums", "lofi for editing"] },
  { h: "watching", items: ["Y2K documentaries", "whatever's trending", "the same comfort film"] },
  { h: "reading", items: ["group chat screenshots", "moodboards for fun", "the captions"] },
];

const skills = [
  "Press Releases", "Photography", "Writing", "Screenplay",
  "Copywriting", "Editing", "PR", "Set Styling", "Figma", "Premiere", "CapCut", "Chaos Management",
];

export default function About() {
  const hostRef = useRef<HTMLElement>(null);
  const [brokenClips, setBrokenClips] = useState<Record<number, boolean>>({});
  const [playingClips, setPlayingClips] = useState<Record<number, boolean>>({});
  const [copied, setCopied] = useState(false);
  const [arrange, setArrange] = useState(false);
  const [layoutCopied, setLayoutCopied] = useState(false);
  const glowRef = useRef<HTMLDivElement>(null);
  const arrangeRef = useRef(false);
  const sel = useRef<HTMLElement | null>(null);
  const drag = useRef<{ el: HTMLElement; sx: number; sy: number; bx: number; by: number } | null>(null);

  arrangeRef.current = arrange;

  /* persist manual collage layout */
  const saveLayout = useCallback(() => {
    const field = document.querySelector(".cf-field");
    if (!field) return;
    const out: Record<string, [number, number]> = {};
    Array.from(field.children).forEach((el, i) => {
      const t = (el as HTMLElement).dataset;
      if (t?.tx || t?.ty) out[String(i)] = [parseFloat(t.tx || "0"), parseFloat(t.ty || "0")];
    });
    try { localStorage.setItem("about-collage-v1", JSON.stringify(out)); } catch { /* private mode */ }
  }, []);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("about-collage-v1");
      if (!raw) return;
      const map = JSON.parse(raw) as Record<string, [number, number]>;
      const field = document.querySelector(".cf-field");
      if (!field) return;
      Object.entries(map).forEach(([i, [x, y]]) => {
        const el = field.children[Number(i)] as HTMLElement | undefined;
        if (!el) return;
        el.style.translate = `${x}px ${y}px`;
        el.dataset.tx = String(x);
        el.dataset.ty = String(y);
      });
    } catch { /* ignore corrupt layout */ }
  }, []);

  const copyLayout = useCallback(async () => {
    const field = document.querySelector(".cf-field");
    if (!field) return;
    const out = Array.from(field.children).map((el, i) => {
      const t = (el as HTMLElement).dataset;
      return { i, x: parseFloat(t?.tx || "0"), y: parseFloat(t?.ty || "0") };
    }).filter((o) => o.x !== 0 || o.y !== 0);
    try {
      await navigator.clipboard.writeText(JSON.stringify(out));
      setLayoutCopied(true);
      setTimeout(() => setLayoutCopied(false), 2000);
    } catch { /* clipboard unavailable */ }
  }, []);

  const resetLayout = useCallback(() => {
    const field = document.querySelector(".cf-field");
    if (!field) return;
    Array.from(field.children).forEach((el) => {
      const h = el as HTMLElement;
      h.style.translate = "";
      delete h.dataset.tx;
      delete h.dataset.ty;
    });
    try { localStorage.removeItem("about-collage-v1"); } catch { /* noop */ }
  }, []);

  /* cursor spotlight — soft pink glow trailing the pointer over the grid */
  const onGlowMove = (e: ReactPointerEvent<HTMLElement>) => {
    const el = glowRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - r.left}px`);
    el.style.setProperty("--my", `${e.clientY - r.top}px`);
  };

  /* draggable collage stickers — desktop pointers; arrange mode unlocks every child */
  const onDragDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch" && !arrangeRef.current) return;
    const el = (e.target as HTMLElement).closest<HTMLElement>(
      arrangeRef.current ? ".cf-field > *" : "[data-drag]"
    );
    if (!el || el.classList.contains("cf-field") || el.classList.contains("arrange-bar")) return;
    e.preventDefault();
    const bx = parseFloat(el.dataset.tx ?? "") || 0;
    const by = parseFloat(el.dataset.ty ?? "") || 0;
    drag.current = { el, sx: e.clientX, sy: e.clientY, bx, by };
    el.setPointerCapture(e.pointerId);
    el.style.zIndex = "40";
    sel.current = el;
    el.classList.add("arrange-sel");
  };
  const onDragMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    const dx = d.bx + e.clientX - d.sx;
    const dy = d.by + e.clientY - d.sy;
    d.el.style.translate = `${dx}px ${dy}px`;
    d.el.dataset.tx = String(dx);
    d.el.dataset.ty = String(dy);
  };
  const onDragEnd = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    drag.current = null;
    try { d.el.releasePointerCapture(e.pointerId); } catch { /* already released */ }
    d.el.style.zIndex = "";
    saveLayout();
  };

  /* arrow-key nudging for the selected collage item (arrange mode) */
  useEffect(() => {
    if (!arrange) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setArrange(false); return; }
      const el = sel.current;
      if (!el || !["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key)) return;
      e.preventDefault();
      const step = e.shiftKey ? 24 : 8;
      const dx = parseFloat(el.dataset.tx || "0") + (e.key === "ArrowLeft" ? -step : e.key === "ArrowRight" ? step : 0);
      const dy = parseFloat(el.dataset.ty || "0") + (e.key === "ArrowUp" ? -step : e.key === "ArrowDown" ? step : 0);
      el.style.translate = `${dx}px ${dy}px`;
      el.dataset.tx = String(dx);
      el.dataset.ty = String(dy);
      saveLayout();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [arrange, saveLayout]);

  const copyEmail = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard unavailable — mailto link still works */
    }
  }, []);

  /* click sparkles — tiny pop of joy wherever you click */
  const onClick = useCallback((e: React.MouseEvent) => {
    const host = hostRef.current;
    if (!host) return;
    const chars = ["✦", "✧", "✩", "♡", "✿"];
    const colors = ["#ff4fa3", "#6fc3ff", "#c9a7f5", "#a855f7", "#5eead4"];
    for (let i = 0; i < 7; i++) {
      const s = document.createElement("span");
      s.className = "click-spark";
      s.textContent = chars[Math.floor(Math.random() * chars.length)];
      s.style.left = `${e.clientX}px`;
      s.style.top = `${e.clientY}px`;
      s.style.color = colors[Math.floor(Math.random() * colors.length)];
      s.style.fontSize = `${10 + Math.random() * 14}px`;
      s.style.setProperty("--sx", `${(Math.random() * 120 - 60)}px`);
      s.style.setProperty("--sy", `${(-20 - Math.random() * 80)}px`);
      document.body.appendChild(s);
      setTimeout(() => s.remove(), 950);
    }
  }, []);

  return (
    <>
    <main ref={hostRef} onClick={onClick} onPointerMove={onGlowMove} className="bg-grid relative overflow-hidden pt-24 md:pt-28">
      {/* twinkling starfield */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        {twinkles.map((t, i) => (
          <span
            key={i}
            className="twinkle absolute font-mono"
            style={{
              left: t.left, top: t.top, fontSize: t.size,
              color: t.color,
              "--td": `${t.dur}s`,
              "--depth": 0.35 + (i % 4) * 0.22,
              animationDelay: `${t.delay}s`,
            } as CSSProperties}
          >
            {t.char}
          </span>
        ))}
      </div>

      {/* cursor spotlight — desktop only */}
      <div
        ref={glowRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 hidden md:block"
        style={{
          background:
            "radial-gradient(560px circle at var(--mx, 50%) var(--my, 35%), rgba(255,79,163,0.09), transparent 65%)",
        }}
      />

      {/* grid crosshair markers — desktop only */}
      <div className="pointer-events-none absolute inset-0 hidden md:block" aria-hidden="true">
        {crosshairs.map((c, i) => (
          <span
            key={i}
            className="absolute font-mono text-[11px] leading-none text-bubble/30"
            style={{ left: c.left, top: c.top }}
          >
            +
          </span>
        ))}
      </div>

      {/* hero */}
      <section className="relative mx-auto max-w-[1600px] px-5 pb-16 md:px-[6%] md:pb-24">
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease }}
          className="mb-4 flex items-center gap-3 font-mono text-[11px] tracking-[0.28em] uppercase text-muted"
        >
          <span className="h-px w-10 bg-bubble" />
          02 — The Lore
        </motion.p>
        <h1 className="font-display text-[16vw] leading-[0.92] tracking-[-0.01em] sm:text-[12vw] lg:text-[8vw]">
          <motion.span
            initial={{ opacity: 0, y: 50, filter: "blur(8px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ duration: 0.9, delay: 0.1, ease }}
            className="block"
          >
            hi, i&apos;m <span className="italic text-bubble">urvashi</span> ✿
          </motion.span>
        </h1>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.35, ease }}
          className="mt-8 max-w-xl text-[15px] leading-relaxed text-muted"
        >
          Ahmedabad-based photographer, writer &amp; filmmaker who treats every
          story like a mini movie — strong hook, clear message, enough
          personality to be remembered. When I&apos;m not editing films, I&apos;m
          thrift-shopping fits, collecting film cameras, or planning the next
          trip. this is the lore.
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.5, ease }}
          className="mt-8 flex flex-wrap gap-4"
        >
          <a href="/work#work" className="inline-flex items-center gap-2 rounded-full bg-fg px-6 py-3 font-mono text-[11px] font-medium tracking-[0.2em] uppercase text-bg transition-transform hover:scale-[1.04]">
            ← Back to the index
          </a>
          <a href="/work#contact" className="inline-flex items-center gap-2 rounded-full border border-line px-6 py-3 font-mono text-[11px] tracking-[0.2em] uppercase transition-colors hover:border-fg/50">
            Say hi ✿
          </a>
        </motion.div>

        {/* transparent cutout collage */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.7 }}
          className={`cf-field pointer-events-none mt-14${arrange ? " arrange" : ""}`}
          aria-hidden="true"
          onPointerDown={onDragDown}
          onPointerMove={onDragMove}
          onPointerUp={onDragEnd}
          onPointerCancel={onDragEnd}
        >
          <div className="ec-graffiti" data-drag style={{ "--depth": 0.8 } as CSSProperties}>ME!!!</div>
          <span className="ec-spark floaty" style={{ left: "7%", top: "9%", "--r": "-10deg", "--fd": "5s", "--depth": 0.6 } as CSSProperties}>✦</span>
          <span className="ec-spark s2 floaty" style={{ left: "20%", top: "4%", "--r": "14deg", "--fd": "6.5s", "--depth": 0.9 } as CSSProperties}>✧</span>
          <span className="ec-spark s3 floaty" style={{ right: "30%", top: "5%", "--r": "-8deg", "--fd": "4.5s", "--depth": 0.5 } as CSSProperties}>✦</span>
          <span className="ec-spark s4 floaty" style={{ right: "8%", top: "38%", "--r": "10deg", "--fd": "5.8s", "--depth": 1 } as CSSProperties}>✧</span>
          <span className="ec-spark floaty" style={{ left: "34%", bottom: "4%", "--r": "6deg", "--fd": "6s", "--depth": 0.7 } as CSSProperties}>✦</span>
          <span className="ec-spark s3 floaty" style={{ left: "2%", top: "55%", "--r": "-14deg", "--fd": "5.2s", "--depth": 0.85 } as CSSProperties}>✧</span>
          {/* hero formal portrait — big taped print at centre stage */}
          <span className="cf-wrap cf-hero" data-drag>
            <img src="/photos/mem-07.jpg" alt="" draggable={false} />
            {chalkOutline}
            <i className="tape tl" /><i className="tape tr" />
          </span>
          <span className="cf-wrap cf3" data-drag>
            <img src="/photos/cutout3.png" alt="" draggable={false} />
            {chalkOutline}
            <i className="tape tl" />
          </span>
          <span className="cf-wrap cf4" data-drag>
            <img src="/photos/cutout4-v2.png" alt="" draggable={false} />
            {chalkOutline}
            <i className="tape br" />
          </span>
          <span className="cf-wrap cf2" data-drag>
            <img src="/photos/cutout2.png" alt="" draggable={false} />
            {chalkOutline}
            <i className="tape tr" />
          </span>
          <span className="cf-wrap cf1" data-drag>
            <img src="/photos/cutout1.png" alt="" draggable={false} />
            {chalkOutline}
            <i className="tape tl" />
          </span>
          <svg className="ec-arrow" viewBox="0 0 24 24" fill="#2b1530" style={{ "--depth": 0.75 } as CSSProperties}><path d="M4 2 L4 19 L8.5 15.5 L11.5 21 L14 19.8 L11 14.5 L17 14 Z" /></svg>
          <div className="ec-note ec-n1" data-drag style={{ "--depth": 1 } as CSSProperties}>this one!! ↴</div>
          <div className="ec-note ec-n2" data-drag style={{ "--depth": 0.9 } as CSSProperties}>iconic.</div>
          <div className="ec-scrib" data-drag style={{ "--depth": 0.7 } as CSSProperties}>urvashi ✿ est. mmxxiv</div>
          <div className="ec-word ec-w-pink ec-wo" data-drag style={{ "--depth": 1.1 } as CSSProperties}>professional<br />overthinker</div>
          <div className="ec-word ec-w-teal ec-wc" data-drag style={{ "--depth": 0.8 } as CSSProperties}>camera roll menace</div>
          <div className="ec-word ec-w-green ec-wd" data-drag style={{ "--depth": 0.95 } as CSSProperties}>deadline<br />survivor</div>

          {/* hand-drawn zine scribbles */}
          <svg className="ec-extra ec-scrib-a" viewBox="0 0 220 90" fill="none" aria-hidden="true">
            <path d="M14 52 C 30 30, 70 22, 112 26 C 160 30, 196 40, 208 58 C 200 74, 150 82, 100 78 C 60 75, 26 68, 14 52 Z" stroke="#ff4fa3" strokeWidth="3.5" strokeLinecap="round" opacity="0.75" />
          </svg>
          <svg className="ec-extra ec-scrib-b" viewBox="0 0 160 30" fill="none" aria-hidden="true">
            <path d="M6 18 C 30 8, 55 24, 82 14 C 108 6, 132 20, 154 12" stroke="#0e7490" strokeWidth="3.5" strokeLinecap="round" opacity="0.7" />
          </svg>

          {/* retro ephemera */}
          <svg className="ec-extra ec-x1" viewBox="0 0 120 48" aria-hidden="true">
            <rect x="4" y="4" width="112" height="40" rx="4" fill="#fff6df" stroke="#2b1530" strokeWidth="2" />
            <line x1="30" y1="4" x2="30" y2="44" stroke="#2b1530" strokeWidth="1.5" strokeDasharray="3 3" />
            <circle cx="17" cy="24" r="6" fill="#fff6df" stroke="#2b1530" strokeWidth="1.5" />
            <text x="40" y="21" fontFamily="var(--font-plex-mono), monospace" fontSize="10" letterSpacing="2" fill="#2b1530">ADMIT ONE</text>
            <text x="40" y="36" fontFamily="var(--font-marker), cursive" fontSize="12" fill="#d61f7f">★ lucky you ★</text>
          </svg>
          <svg className="ec-extra ec-x2" viewBox="0 0 66 42" aria-hidden="true">
            <rect x="2" y="4" width="62" height="34" rx="5" fill="#c9a7f5" stroke="#2b1530" strokeWidth="2" />
            <rect x="8" y="10" width="50" height="12" rx="2" fill="#fffdf4" stroke="#2b1530" strokeWidth="1.2" />
            <circle cx="20" cy="30" r="6" fill="#2b1530" /><circle cx="46" cy="30" r="6" fill="#2b1530" />
            <circle cx="20" cy="30" r="2" fill="#c9a7f5" /><circle cx="46" cy="30" r="2" fill="#c9a7f5" />
            <path d="M10 4 L22 4 M44 4 L56 4" stroke="#2b1530" strokeWidth="2" />
          </svg>
          <svg className="ec-extra ec-x3" viewBox="0 0 48 48" aria-hidden="true">
            <circle cx="24" cy="24" r="21" fill="#fdf4f8" stroke="#2b1530" strokeWidth="2" />
            <circle cx="24" cy="24" r="6" fill="#2b1530" />
            <path d="M24 6 A 18 18 0 0 1 41 15" stroke="#ff4fa3" strokeWidth="3" fill="none" strokeLinecap="round" />
          </svg>
          <span className="ec-extra ec-x4 floaty" style={{ "--r": "-10deg", "--fd": "6s" } as CSSProperties}>{icons.flower}</span>

          {/* vintage print clippings layered into the seams (behind photos) */}
          <div className="ec-seam ec-news" aria-hidden="true">
            <div className="news-mast">The City Gazette</div>
            <div className="news-date">est. mmxxiv · ahmedabad</div>
            <p className="news-body">
              local student juggles deadlines, gallery shows and theatre<br />
              rehearsals — sources say the coffee intake is "concerning"<br />
              polaroid roll found developing behind the studio couch
            </p>
          </div>
          <div className="ec-seam ec-check" aria-hidden="true">
            <span className="ck-head">GUEST CHECK</span>
            <span className="ck-sub">TABLE 07 · 2 GUESTS</span>
            <span className="ck-lines"><i /><i /><i /><i /></span>
            <span className="ck-total">TOTAL ★ 42.00</span>
          </div>
          <div className="ec-seam ec-bgtype" aria-hidden="true">✿ memory archive ✿</div>

          {/* torn phrase scraps — the little found-text bits from the inspo spreads */}
          <div className="ec-extra ec-scrap ec-s1">free as the ocean</div>
          <div className="ec-extra ec-scrap ec-s2">thank you!! ↴</div>
          <div className="ec-extra ec-scrap ec-s3">xoxo</div>
          <div className="ec-extra ec-scrap ec-s4">manifesting ✿</div>
          {/* loose washi tape strips stuck straight onto the grid */}
          <i className="ec-extra tape ec-tl1" />
          <i className="ec-extra tape ec-tl2" />

          {/* pinteresty phrase stickers + flower/star stickers */}
          <div className="ec-extra ec-sticker ec-st1">camera is her best friend</div>
          <div className="ec-extra ec-sticker ec-st2">dreaming of traveling the world</div>
          <div className="ec-extra ec-sticker ec-st3">introvert but yaps nonstop if you know her</div>
          <div className="ec-extra ec-sticker ec-st4">she writes what she feels &amp; lets AI fix the commas</div>
          <span className="ec-extra ec-sun">{sunflowerSticker}</span>
          <span className="ec-extra ec-star1">{starSticker}</span>
          <span className="ec-extra ec-star2">{starSticker}</span>

          {/* y2k digicam doodles tucked into the seams */}
          <svg className="ec-extra ec-d1" viewBox="0 0 40 40" fill="none" aria-hidden="true">
            <path d="M20 20 m0 -3 a3 3 0 1 1 -3 3 a6 6 0 1 1 6 -6 a10 10 0 1 1 -10 10 a14 14 0 1 1 14 -14" stroke="#ff4fa3" strokeWidth="2.4" strokeLinecap="round" />
          </svg>
          <svg className="ec-extra ec-d2" viewBox="0 0 48 24" fill="none" aria-hidden="true">
            <g stroke="#0e7490" strokeWidth="2.6" strokeLinecap="round">
              <path d="M7 5l9 14M16 5l-9 14" /><path d="M24 5l9 14M33 5l-9 14" />
              <path d="M14 20l8 5M22 20l-8 5" opacity="0.9" />
            </g>
          </svg>
          <svg className="ec-extra ec-d3" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 1 L14.6 9.4 L23 12 L14.6 14.6 L12 23 L9.4 14.6 L1 12 L9.4 9.4 Z" fill="#ffd23f" stroke="#2b1530" strokeWidth="1.6" strokeLinejoin="round" />
          </svg>
          <svg className="ec-extra ec-d4" viewBox="0 0 96 36" aria-hidden="true">
            <rect x="1.5" y="1.5" width="93" height="33" rx="5" fill="#2b1530" stroke="#ff4fa3" strokeWidth="1.5" />
            <text x="9" y="14" fontFamily="var(--font-plex-mono), monospace" fontSize="8" letterSpacing="1.5" fill="#ff9ecb">CANON IXY</text>
            <text x="9" y="28" fontFamily="var(--font-plex-mono), monospace" fontSize="9" fill="#f7f7f8">▶ 98 10 24 ▸ REC</text>
          </svg>
          <svg className="ec-extra ec-d5" viewBox="0 0 40 40" aria-hidden="true">
            <path d="M20 3 L24.2 15.4 L37 15.6 L27 23.4 L31 36 L20 28.4 L9 36 L13 23.4 L3 15.6 L15.8 15.4 Z" fill="#ffd23f" stroke="#2b1530" strokeWidth="2" strokeLinejoin="round" />
            <circle cx="20" cy="20.5" r="4.2" fill="#fffdf2" opacity="0.85" />
          </svg>
          <svg className="ec-extra ec-d6" viewBox="0 0 46 34" fill="none" aria-hidden="true">
            <path d="M21 17 C 9 3, 2 7, 6 15 C 9 21, 16 19, 21 17 Z" fill="#ff8fc7" stroke="#2b1530" strokeWidth="1.6" strokeLinejoin="round" />
            <path d="M25 17 C 37 3, 44 7, 40 15 C 37 21, 30 19, 25 17 Z" fill="#c9a7f5" stroke="#2b1530" strokeWidth="1.6" strokeLinejoin="round" />
            <path d="M21.5 15.5 L24.5 15.5 L23.5 29 L22.5 29 Z" fill="#2b1530" />
            <path d="M19 9 q-4 -6 -8 -7 M27 9 q4 -6 8 -7" stroke="#2b1530" strokeWidth="1.4" strokeLinecap="round" />
          </svg>

          {/* arrange mode toolbar — last child so collage indices stay stable */}
          <div className="arrange-bar">
            <button
              type="button"
              onClick={() => setArrange((a) => !a)}
              className={arrange ? "abtn abtn-on" : "abtn"}
            >
              {arrange ? "done arranging ✓" : "arrange mode"}
            </button>
            {arrange && (
              <>
                <button type="button" onClick={copyLayout} className="abtn">
                  {layoutCopied ? "copied! paste to devin ↓" : "copy layout"}
                </button>
                <button type="button" onClick={resetLayout} className="abtn">reset</button>
              </>
            )}
          </div>
        </motion.div>

        {/* memory roll — polaroid prints from the archives */}
        <div className="mem-roll" aria-hidden="true">
          {memories.map((src, i) => (
            <figure
              key={src}
              className="mem-ph"
              style={{ "--mr": `${[-5, 4, -3, 6, -6, 3, -4][i]}deg` } as CSSProperties}
            >
              <img src={src} alt="" loading="lazy" draggable={false} />
            </figure>
          ))}
        </div>
      </section>

      {/* sticker wall */}
      <section className="relative border-t border-line">
        <div className="mx-auto max-w-[1600px] px-5 py-20 md:px-[6%] md:py-28">
          <p className="mb-10 font-mono text-[11px] tracking-[0.28em] uppercase text-muted">
            <span className="mr-2 inline-block h-1.5 w-1.5 rounded-full bg-sky align-middle" />
            Certified vibes — official stickers
          </p>
          <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-5">
            {stickers.map((s, i) => (
              <motion.div
                key={s.label}
                initial={{ opacity: 0, scale: 0.6, rotate: s.r * 2 }}
                whileInView={{ opacity: 1, scale: 1, rotate: s.r }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.6, delay: i * 0.06, ease }}
                className="group flex flex-col items-center gap-3 rounded-2xl border border-line p-5 pb-4 text-center transition-transform duration-300 hover:-translate-y-1.5 hover:rotate-0"
                style={{ background: s.bg, transform: `rotate(${s.r}deg)` }}
              >
                <div className="floaty" style={{ "--r": "0deg", "--fd": `${s.fd}s` } as CSSProperties}>
                  {icons[s.icon]}
                </div>
                <span className="font-mono text-[9px] tracking-[0.18em] uppercase text-fg/70">
                  {s.label}
                </span>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* currently + skills */}
      <section className="border-t border-line">
        <div className="mx-auto grid max-w-[1600px] gap-12 px-5 py-20 md:grid-cols-[1.2fr_1fr] md:px-[6%] md:py-28">
          <div>
            <p className="mb-6 font-mono text-[11px] tracking-[0.28em] uppercase text-muted">
              <span className="mr-2 inline-block h-1.5 w-1.5 rounded-full bg-lilac align-middle" />
              Currently
            </p>
            <div className="space-y-8">
              {columns.map((c) => (
                <div key={c.h}>
                  <h3 className="font-display text-2xl italic text-fg/80">{c.h}</h3>
                  <ul className="mt-2 space-y-1 text-[15px] text-muted">
                    {c.items.map((it) => (
                      <li key={it} className="flex items-center gap-2">
                        <span className="text-bubble">✿</span> {it}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-6 font-mono text-[11px] tracking-[0.28em] uppercase text-muted">
              <span className="mr-2 inline-block h-1.5 w-1.5 rounded-full bg-grape align-middle" />
              Powers &amp; toolkit
            </p>
            <div className="flex flex-wrap gap-2">
              {skills.map((s) => (
                <span
                  key={s}
                  className="rounded-full border border-line bg-card px-3.5 py-1.5 font-mono text-[10px] tracking-[0.16em] uppercase text-muted transition-colors hover:border-bubble hover:text-bubble"
                >
                  {s}
                </span>
              ))}
            </div>
            <div className="mt-10 rounded-2xl border border-line bg-card p-6">
              <p className="font-display text-xl italic leading-snug">
                “she will absolutely make your brand&apos;s group chat speak
                differently.”
              </p>
              <p className="mt-3 font-mono text-[10px] tracking-[0.2em] uppercase text-muted">
                — probably everyone, honestly
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* off the clock — hobbies + footage */}
      <section className="border-t border-line">
        <div className="mx-auto max-w-[1600px] px-5 py-20 md:px-[6%] md:py-28">
          <p className="mb-4 font-mono text-[11px] tracking-[0.28em] uppercase text-muted">
            <span className="mr-2 inline-block h-1.5 w-1.5 rounded-full bg-sky align-middle" />
            03 — Off the clock
          </p>
          <h2 className="mb-12 max-w-3xl font-display text-4xl leading-[1.05] tracking-[-0.01em] md:text-6xl">
            things i love <span className="italic text-bubble">doing for fun</span>,
            not for a grade
          </h2>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {hobbies.map((h, i) => (
              <motion.div
                key={h.t}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.55, delay: i * 0.05, ease }}
                className="group rounded-2xl border border-line bg-card p-6 transition-transform duration-300 hover:-translate-y-1"
              >
                <p className="font-mono text-[10px] tracking-[0.24em] uppercase text-bubble">
                  {String(i + 1).padStart(2, "0")} — hobby
                </p>
                <h3 className="mt-3 font-display text-2xl italic">{h.t}</h3>
                <p className="mt-2 text-[14px] leading-relaxed text-muted">{h.d}</p>
              </motion.div>
            ))}
          </div>

          <p className="mb-6 mt-16 font-mono text-[11px] tracking-[0.28em] uppercase text-muted">
            <span className="mr-2 inline-block h-1.5 w-1.5 rounded-full bg-bubble align-middle" />
            raw footage — life, unedited
          </p>
          <div className="grid gap-4 sm:grid-cols-3">
            {clips.map((c, i) => (
              <figure key={c.src}>
                <div className="group relative aspect-video overflow-hidden rounded-2xl border border-line bg-gradient-to-br from-[#fff7ed] to-[#fde8d8] dark:from-[#2a1a12] dark:to-[#241422]">
                  <div className="absolute inset-0 flex items-center justify-center px-6 text-center font-mono text-[10px] leading-relaxed tracking-[0.2em] uppercase text-muted/60">
                    drop your clip<br />→ /videos/clip{i + 1}.mp4
                  </div>
                  <video
                    src={c.src}
                    poster={c.poster}
                    controls={playingClips[i] ?? false}
                    playsInline
                    preload="metadata"
                    onPlay={() => setPlayingClips((p) => ({ ...p, [i]: true }))}
                    onPause={() => setPlayingClips((p) => ({ ...p, [i]: false }))}
                    onError={() => setBrokenClips((b) => ({ ...b, [i]: true }))}
                    className={`absolute inset-0 h-full w-full object-cover ${brokenClips[i] ? "hidden" : ""}`}
                  />
                  {!(playingClips[i]) && (
                    <span className="pointer-events-none absolute inset-0 flex items-center justify-center">
                      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/90 shadow-md backdrop-blur-sm">
                        <svg viewBox="0 0 24 24" className="ml-0.5 h-4 w-4 fill-[#2b1530]" aria-hidden="true">
                          <path d="M8 5v14l11-7z" />
                        </svg>
                      </span>
                    </span>
                  )}
                  <ViewfinderCorners />
                </div>
                <figcaption className="mt-3 font-mono text-[10px] tracking-[0.2em] uppercase text-muted">
                  {c.cap}
                </figcaption>
              </figure>
            ))}
          </div>

        </div>
      </section>

      {/* credentials — moved here from the work index */}
      <section className="border-t border-line">
        <div className="mx-auto max-w-[1600px] px-5 py-20 md:px-[6%] md:py-28">
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, ease }}
            className="mb-4 font-mono text-[11px] tracking-[0.28em] uppercase text-muted"
          >
            <span className="mr-2 inline-block h-1.5 w-1.5 rounded-full bg-lilac align-middle" />
            04 — The paperwork
          </motion.p>
          <motion.h2
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: 0.08, ease }}
            className="mb-12 max-w-3xl font-display text-4xl leading-[1.05] tracking-[-0.01em] md:text-6xl"
          >
            certificates &amp; <span className="italic text-bubble">coursework</span>
          </motion.h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {projects.find((p) => p.id === "certificates")?.links?.map((l, i) => (
              <motion.a
                key={l.href}
                href={l.href}
                target="_blank"
                rel="noopener noreferrer"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.55, delay: i * 0.07, ease }}
                className="group flex items-center justify-between gap-4 rounded-2xl border border-line bg-card px-6 py-5 transition-transform duration-300 hover:-translate-y-1"
              >
                <span className="min-w-0">
                  <span className="block font-mono text-[9px] tracking-[0.24em] uppercase text-bubble">
                    credential ✦
                  </span>
                  <span className="mt-1 block truncate font-display text-xl italic">
                    {l.label}
                  </span>
                </span>
                <span className="shrink-0 font-mono text-lg text-muted transition-transform duration-300 group-hover:translate-x-1 group-hover:text-fg">
                  ↗
                </span>
              </motion.a>
            ))}
          </div>
        </div>
      </section>

      {/* fun-fact marquee */}
      <div className="overflow-hidden border-t border-line py-4">
        <div className="marquee-track flex w-max items-center gap-8 whitespace-nowrap font-mono text-[11px] tracking-[0.3em] uppercase text-muted">
          {[...Array(2)].map((_, r) =>
            ["main character energy", "no thoughts just vibes", "edits at 3am", "periodt.", "it's giving press room", "slay responsibly", "ok but make it media"].map((t, i) => (
              <span key={`${r}-${i}`} className="flex items-center gap-8">
                {t} <span className="text-bubble">✿</span>
              </span>
            ))
          )}
        </div>
      </div>

      {/* mini CTA */}
      <section className="border-t border-line">
        <div className="mx-auto max-w-[1600px] px-5 py-20 text-center md:px-[6%] md:py-28">
          <motion.h2
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, ease }}
            className="font-display text-5xl leading-[1] tracking-[-0.01em] md:text-7xl"
          >
            anyway, <span className="italic text-bubble">let&apos;s collaborate</span> bestie
          </motion.h2>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: 0.15, ease }}
            className="mt-8"
          >
            <a
              href={`mailto:${EMAIL}`}
              onClick={copyEmail}
              className="inline-flex items-center gap-2 rounded-full bg-fg px-7 py-3.5 font-mono text-[11px] font-medium tracking-[0.2em] uppercase text-bg transition-transform hover:scale-[1.04]"
            >
              {EMAIL} ✉
            </a>
            <p className="mt-5 font-mono text-[10px] tracking-[0.24em] uppercase text-muted">
              find me —{" "}
              <a
                href="https://www.linkedin.com/in/urvashi-parmar-626a73378"
                target="_blank"
                rel="noopener noreferrer"
                className="text-fg underline decoration-bubble decoration-2 underline-offset-4 transition-colors hover:text-bubble"
              >
                linkedin
              </a>
              {" · "}
              <a
                href="https://www.instagram.com/whereisurvashi"
                target="_blank"
                rel="noopener noreferrer"
                className="text-fg underline decoration-bubble decoration-2 underline-offset-4 transition-colors hover:text-bubble"
              >
                instagram
              </a>
            </p>
          </motion.div>
        </div>
      </section>

      {/* copied toast */}
    </main>
    {copied && (
      <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full bg-fg px-5 py-2.5 font-mono text-[10px] tracking-[0.22em] uppercase text-bg shadow-xl">
        copied! talk soon ✿
      </div>
    )}
    </>
  );
}
