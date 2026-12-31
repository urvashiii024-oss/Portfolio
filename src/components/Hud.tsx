"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { startSound, stopSound, switchPreset, type MusicPreset } from "@/lib/sound";

function useClock() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  return now;
}

function useWeather() {
  const [temp, setTemp] = useState<string | null>(null);
  useEffect(() => {
    let alive = true;
    fetch(
      "https://api.open-meteo.com/v1/forecast?latitude=23.0225&longitude=72.5714&current=temperature_2m&timezone=Asia%2FKolkata"
    )
      .then((r) => r.json())
      .then((d) => {
        if (alive && typeof d?.current?.temperature_2m === "number")
          setTemp(`${Math.round(d.current.temperature_2m)}°C`);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);
  return temp;
}

function useCursor() {
  const [pos, setPos] = useState({ x: 0, y: 0 });
  useEffect(() => {
    const onMove = (e: MouseEvent) =>
      setPos({ x: Math.round(e.clientX), y: Math.round(e.clientY) });
    window.addEventListener("mousemove", onMove, { passive: true });
    return () => window.removeEventListener("mousemove", onMove);
  }, []);
  return pos;
}

export default function Hud() {
  const now = useClock();
  const temp = useWeather();
  const cursor = useCursor();
  const pathname = usePathname();
  const [dark, setDark] = useState(false);
  const [sound, setSound] = useState(false);
  const [contactInView, setContactInView] = useState(false);

  /* contact lives in the #contact footer on /work — detect when it's on screen */
  useEffect(() => {
    if (pathname !== "/work") {
      setContactInView(false);
      return;
    }
    const el = document.getElementById("contact");
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => setContactInView(e.isIntersecting && e.intersectionRatio > 0.35),
      { threshold: [0, 0.35, 0.6] }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [pathname]);

  /* About's pop-punk track plays on / and /work; the chill-pop
     track takes over when the contact footer scrolls into view */
  const preset: MusicPreset = pathname === "/work" && contactInView ? "contact" : "about";

  /* follow the visitor between tracks while music is playing */
  useEffect(() => {
    if (sound) switchPreset(preset);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preset, sound]);

  const toggleSound = () => {
    if (sound) {
      stopSound();
      setSound(false);
    } else {
      startSound(preset);
      setSound(true);
    }
  };

  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
  }, []);

  const toggle = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("theme", next ? "dark" : "light");
    } catch {}
  };

  const ist = now?.toLocaleTimeString("en-GB", {
    timeZone: "Asia/Kolkata",
    hour12: false,
  });

  const cell =
    "hidden md:flex items-center gap-1.5 font-mono text-[10px] tracking-[0.18em] uppercase text-muted";

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-line bg-bg/80 backdrop-blur-md">
      <div className="mx-auto flex h-11 max-w-[1600px] items-center justify-between gap-2 px-4 sm:px-5">
        <a href="#top" className="flex shrink-0 items-center gap-2 font-mono text-[11px] font-medium tracking-[0.22em] uppercase">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-bubble pulse-dot" />
          Urvashi<span className="hidden text-muted sm:inline">®</span>
        </a>

        <nav className="flex items-center gap-3 font-mono text-[10px] tracking-[0.12em] uppercase sm:gap-5 sm:tracking-[0.22em]">
          <a
            href="/"
            className={
              pathname === "/"
                ? "text-fg underline decoration-bubble decoration-2 underline-offset-4"
                : "text-muted transition-colors hover:text-fg"
            }
          >
            About
          </a>
          <a href="/work#work" className="text-muted transition-colors hover:text-fg">Index</a>
          <a href="/work#contact" className="text-muted transition-colors hover:text-fg">Contact</a>
        </nav>

        <div className="flex shrink-0 items-center gap-3 sm:gap-5">
          <span className={cell}>
            <span className="text-fg/70">{ist ?? "--:--:--"}</span> IST
          </span>
          <span className={cell}>
            <span className="text-fg/70">{temp ?? "--°C"}</span> AMD
          </span>
          <span className={cell}>
            X{String(cursor.x).padStart(4, "0")} Y{String(cursor.y).padStart(4, "0")}
          </span>
          <button
            onClick={toggleSound}
            aria-label="Toggle sound"
            className={`flex h-7 w-7 items-center justify-center rounded-full border font-mono text-[11px] transition-colors ${
              sound
                ? "border-bubble bg-bubble text-white"
                : "border-line hover:border-fg/40"
            }`}
          >
            {sound ? "♫" : "♪"}
          </button>
          <button
            onClick={toggle}
            aria-label="Toggle theme"
            className="flex h-7 w-7 items-center justify-center rounded-full border border-line font-mono text-[11px] transition-colors hover:border-fg/40"
          >
            {dark ? "◐" : "◑"}
          </button>
        </div>
      </div>
    </header>
  );
}
