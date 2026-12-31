"use client";

import { useEffect } from "react";

const MAX_SKEW = 2.5;
const MAX_TILT = 2;
const PARALLAX = 0.025;
const EASE = 0.14;

export default function ScrollFX() {
  useEffect(() => {
    const root = document.documentElement.style;
    let lastY = window.scrollY;
    let lastT = performance.now();
    let skew = 0;
    let tilt = 0;
    let raf = 0;

    const tick = (t: number) => {
      const y = window.scrollY;
      const dt = Math.min(Math.max(t - lastT, 1), 100);
      const v = ((y - lastY) / dt) * 16.7;
      lastY = y;
      lastT = t;

      const targetSkew = Math.max(-MAX_SKEW, Math.min(MAX_SKEW, -v * 0.9));
      const targetTilt = Math.max(-MAX_TILT, Math.min(MAX_TILT, v * 0.7));
      skew += (targetSkew - skew) * EASE;
      tilt += (targetTilt - tilt) * EASE;

      root.setProperty("--sv", `${skew.toFixed(3)}deg`);
      root.setProperty("--rv", `${tilt.toFixed(3)}deg`);
      root.setProperty("--p", `${(y * PARALLAX).toFixed(1)}px`);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return null;
}
