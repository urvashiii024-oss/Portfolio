"use client";

import { useEffect } from "react";

const MAX_TILT = 7;
const MAX_DEPTH = 48;
const MIN_SCALE = 0.97;
const PERSPECTIVE = 1400;
const PARALLAX = 0.025;
const RESCAN_MS = 500;
const CULL_MARGIN = 240;

type Block = { el: HTMLElement; top: number; bottom: number; mid: number };

export default function ScrollFX() {
  useEffect(() => {
    const root = document.documentElement.style;
    let blocks: Block[] = [];
    let lastPick = 0;
    let lastY = -1;
    let raf = 0;

    const pick = () => {
      const y = window.scrollY;
      blocks = Array.from(
        document.querySelectorAll<HTMLElement>("main > *:not(.fx-skip)")
      )
        .filter((el) => el.isConnected)
        .map((el) => {
          const r = el.getBoundingClientRect();
          const top = r.top + y;
          const bottom = r.bottom + y;
          return { el, top, bottom, mid: (top + bottom) / 2 };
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
        const viewTop = y - CULL_MARGIN;
        const viewBottom = y + vh + CULL_MARGIN;
        for (const b of blocks) {
          if (!b.el.isConnected) continue;
          // fully offscreen blocks get no transform — they can't swing into view
          if (b.bottom < viewTop || b.top > viewBottom) {
            if (b.el.style.transform) b.el.style.transform = "";
            continue;
          }
          const d = Math.max(-1, Math.min(1, ((b.top + b.bottom) / 2 - cy) / half));
          const ad = Math.abs(d);
          b.el.style.transform =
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
