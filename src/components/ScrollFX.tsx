"use client";

import { useEffect } from "react";

const MAX_UNDERCURVE = 1.4;
const PARALLAX = 0.025;
const EASE = 0.08;

export default function ScrollFX() {
  useEffect(() => {
    const root = document.documentElement.style;
    let lastY = window.scrollY;
    let lastT = performance.now();
    let curve = 0;
    let raf = 0;

    const tick = (t: number) => {
      const y = window.scrollY;
      const dt = Math.min(Math.max(t - lastT, 1), 100);
      const v = ((y - lastY) / dt) * 16.7;
      lastY = y;
      lastT = t;

      curve +=
        (Math.max(-MAX_UNDERCURVE, Math.min(MAX_UNDERCURVE, v * 0.5)) - curve) *
        EASE;
      root.setProperty("--uv", `${curve.toFixed(3)}deg`);
      root.setProperty("--p", `${(y * PARALLAX).toFixed(1)}px`);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return null;
}
