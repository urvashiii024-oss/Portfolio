import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-[80vh] flex-col items-center justify-center px-5 text-center">
      <p className="mb-4 font-mono text-[11px] tracking-[0.28em] uppercase text-muted">
        <span className="mr-2 inline-block h-1.5 w-1.5 rounded-full bg-bubble align-middle" />
        404 — page not found
      </p>
      <h1 className="font-marker text-[18vw] leading-none text-bubble sm:text-[120px]">
        ME!!!
      </h1>
      <p className="mt-6 max-w-md font-mono text-[11px] leading-relaxed tracking-[0.18em] uppercase text-muted">
        this page ghosted. probably out taking photos or fixing commas with AI.
      </p>
      <div className="mt-10 flex gap-4">
        <Link
          href="/"
          className="rounded-full bg-fg px-7 py-3.5 font-mono text-[11px] font-medium tracking-[0.2em] uppercase text-bg transition-transform hover:scale-[1.04]"
        >
          back to the lore
        </Link>
        <Link
          href="/work"
          className="rounded-full border border-line px-7 py-3.5 font-mono text-[11px] font-medium tracking-[0.2em] uppercase text-fg transition-colors hover:bg-card"
        >
          see the work
        </Link>
      </div>
    </main>
  );
}
