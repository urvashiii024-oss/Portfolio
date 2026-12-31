const stats = [
  { k: "140+", v: "posts shipped" },
  { k: "01", v: "press rooms survived" },
  { k: "06", v: "years making noise" },
  { k: "∞", v: "group chats managed" },
];

export default function Manifesto() {
  return (
    <section className="border-t border-line">
      <div className="mx-auto grid max-w-[1600px] gap-12 px-5 py-24 md:grid-cols-[1.4fr_1fr] md:px-[6%] md:py-32">
        <div>
          <p className="mb-3 font-mono text-[11px] tracking-[0.28em] uppercase text-muted">
            <span className="mr-2 inline-block h-1.5 w-1.5 rounded-full bg-lilac align-middle" />
            02 — The Vibe
          </p>
          <p className="font-display text-4xl leading-[1.12] tracking-[-0.01em] md:text-6xl">
            Good stories don&apos;t shout — they pull you in.{" "}
            <span className="text-muted">
              I file releases, shoot frames and write words that feel less like
              ads and more like secrets your group chat won&apos;t stop talking about.
            </span>
          </p>
        </div>
        <div className="flex flex-col justify-end gap-0">
          {stats.map((s, i) => (
            <div
              key={s.v}
              className="flex items-baseline justify-between border-t border-line py-4 last:border-b"
            >
              <span className="font-mono text-[10px] tracking-[0.24em] uppercase text-muted">
                {String(i + 1).padStart(2, "0")} — {s.v}
              </span>
              <span className="text-3xl font-bold tracking-tight">{s.k}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
