"use client";

import { useEffect } from "react";

const MAX_TILT = 22;
const MAX_DEPTH = 160;
const MIN_SCALE = 0.9;
const PERSPECTIVE = 1000;
const PARALLAX = 0.025;
const RESCAN_MS = 500;

type Card = { el: HTMLElement; mid: number };

export default function ScrollFX() {
  useEffect(() => {
    const root = document.documentElement.style;
    let cards: Card[] = [];
    let lastPick = 0;
    let lastY = -1;
    let raf = 0;

    const pick = () => {
      const y = window.scrollY;
      cards = Array.from(
        document.querySelectorAll<HTMLElement>("main > *:not(.fx-skip)")
      )
        .filter((el) => el.isConnected)
        .map((el) => {
          const r = el.getBoundingClientRect();
          return { el, mid: r.top + r.height / 2 + y };
        });
      lastPick = performance.now();
    };
    pick();

    const tick = () => {
      const y = window.scrollY;
      const vh = window.innerHeight;
      root.setProperty("--p", `${(y * PARALLAX).toFixed(1)}px`);

      if (performance.now() - lastPick > RESCAN_MS) pick();

      if (y !== lastY) {
        lastY = y;
        const cy = y + vh / 2;
        const half = vh / 2;
        for (const c of cards) {
          if (!c.el.isConnected) continue;
          const d = Math.max(-1, Math.min(1, (c.mid - cy) / half));
          const ad = Math.abs(d);
          c.el.style.transform =
            `perspective(${PERSPECTIVE}px) rotateX(${(-d * MAX_TILT).toFixed(2)}deg)` +
            ` translateZ(${(-ad * MAX_DEPTH).toFixed(1)}px)` +
            ` scale(${(1 - ad * (1 - MIN_SCALE)).toFixed(4)})`;
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    const onResize = () => pick();
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return null;
}
