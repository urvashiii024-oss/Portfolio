"use client";

import { useEffect } from "react";

const MAX_SKEW = 2.5;
const MAX_TILT = 2;
const MAX_YAW = 8;
const MAX_DEPTH = 48;
const MAX_ROLL = 6;
const PARALLAX = 0.025;
const EASE = 0.14;
const RESCAN_MS = 400;

const clamp = (v: number, max: number) => Math.max(-max, Math.min(max, v));

export default function ScrollFX() {
  useEffect(() => {
    const root = document.documentElement.style;
    const cyl = new WeakMap<HTMLElement, { ry: number; tz: number }>();
    let els: HTMLElement[] = [];
    let lastPick = 0;
    let geomY = -1;
    let lastY = window.scrollY;
    let lastT = performance.now();
    let skew = 0;
    let tilt = 0;
    let roll = 0;
    let raf = 0;

    const pick = () => {
      els = Array.from(document.querySelectorAll<HTMLElement>(".scroll-tilt"));
      lastPick = performance.now();
      geomY = -1;
    };
    pick();

    const tick = (t: number) => {
      const y = window.scrollY;
      const moved = y !== lastY;
      const dt = Math.min(Math.max(t - lastT, 1), 100);
      const v = ((y - lastY) / dt) * 16.7;
      lastY = y;
      lastT = t;

      skew += (clamp(-v * 0.9, MAX_SKEW) - skew) * EASE;
      tilt += (clamp(v * 0.7, MAX_TILT) - tilt) * EASE;
      roll += (clamp(v * 1.8, MAX_ROLL) - roll) * EASE;

      root.setProperty("--sv", `${skew.toFixed(3)}deg`);
      root.setProperty("--rv", `${tilt.toFixed(3)}deg`);
      root.setProperty("--cv", `${roll.toFixed(3)}deg`);
      root.setProperty("--p", `${(y * PARALLAX).toFixed(1)}px`);

      if (t - lastPick > RESCAN_MS) pick();

      // cylindrical wrap — recompute per-element yaw only while scrolling
      if (y !== geomY) {
        geomY = y;
        const half = window.innerWidth / 2;
        for (const el of els) {
          if (!el.isConnected) continue;
          const r = el.getBoundingClientRect();
          const norm = clamp((r.left + r.width / 2 - half) / half, 1);
          cyl.set(el, { ry: -norm * MAX_YAW, tz: -Math.abs(norm) * MAX_DEPTH });
        }
      }

      // write transforms while scrolling or while skew/tilt settle back to 0
      if (moved || Math.abs(skew) > 0.01 || Math.abs(tilt) > 0.01) {
        const sk = skew.toFixed(2);
        const rt = tilt.toFixed(2);
        for (const el of els) {
          if (!el.isConnected) continue;
          const c = cyl.get(el) ?? { ry: 0, tz: 0 };
          el.style.transform =
            `perspective(1000px) rotateX(${rt}deg) rotateY(${c.ry.toFixed(2)}deg)` +
            ` translateZ(${c.tz.toFixed(1)}px) skewY(${sk}deg)`;
        }
      }

      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return null;
}
