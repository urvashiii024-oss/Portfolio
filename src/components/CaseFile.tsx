"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import type { Project } from "@/lib/projects";
import ProjectArt from "./ProjectArt";

export default function CaseFile({
  project,
  onClose,
}: {
  project: Project | null;
  onClose: () => void;
}) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!project) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [project, onClose]);

  if (!mounted) return null;
  return createPortal(
    <AnimatePresence>
      {project && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          onClick={onClose}
          data-lenis-prevent
          className="fixed inset-0 z-50 overflow-y-auto bg-[#2b1530]/60 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={`${project.title} case file`}
        >
          <motion.div
            initial={{ y: "7%", opacity: 0, scale: 0.97 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: "5%", opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="mx-auto my-[4vh] w-[min(1200px,92vw)] overflow-hidden rounded-2xl border border-line bg-card shadow-2xl md:my-[6vh]"
            style={{ borderTop: `6px solid ${project.accent}` }}
          >
            {/* header */}
            <div className="flex items-start justify-between gap-4 border-b border-line px-6 py-5 md:px-8">
              <div className="min-w-0">
                <p
                  className="font-mono text-[10px] tracking-[0.28em] uppercase"
                  style={{ color: project.accent }}
                >
                  {project.index} — {project.field} · {project.year}
                </p>
                <h3 className="mt-1 font-display text-3xl tracking-[-0.01em] md:text-5xl">
                  {project.title}
                </h3>
              </div>
              <button
                onClick={onClose}
                aria-label="Close case file"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-line font-mono text-lg transition-transform hover:rotate-90 hover:border-bubble"
              >
                ×
              </button>
            </div>

            {/* body */}
            <div className="grid gap-6 p-6 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:p-8">
              <div className="min-w-0">
                <p className="text-[15px] leading-relaxed text-muted">
                  {project.desc}
                </p>

                {project.videos && project.videos.length > 1 && (
                  <div className="mt-6 flex gap-3 overflow-x-auto pb-2">
                    {project.videos.map((v, vi) => (
                      <figure key={v} className="w-32 shrink-0">
                        <video
                          src={v}
                          controls
                          playsInline
                          preload="metadata"
                          className="aspect-[9/16] w-full rounded-lg border border-line bg-black object-cover"
                        />
                        <figcaption className="mt-1.5 text-center font-mono text-[9px] tracking-[0.2em] uppercase text-muted">
                          clip 0{vi + 1}
                        </figcaption>
                      </figure>
                    ))}
                  </div>
                )}

                <div className="mt-5 flex flex-wrap gap-2">
                  {project.tags.map((t) => (
                    <span
                      key={t}
                      className="rounded-full border border-line bg-bg px-3 py-1 font-mono text-[10px] tracking-[0.18em] uppercase text-muted"
                    >
                      {t}
                    </span>
                  ))}
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  {project.links?.map((l) => (
                    <a
                      key={l.href}
                      href={l.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-full border px-4 py-2 font-mono text-[10px] tracking-[0.2em] uppercase transition-transform hover:scale-[1.03]"
                      style={{ borderColor: project.accent, color: project.accent }}
                    >
                      {l.label} ↗
                    </a>
                  ))}
                  {project.file && (
                    <a
                      href={project.file}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-full border px-4 py-2 font-mono text-[10px] tracking-[0.2em] uppercase transition-transform hover:scale-[1.03]"
                      style={{ borderColor: project.accent, color: project.accent }}
                    >
                      Open full file ↗
                    </a>
                  )}
                  <button
                    onClick={onClose}
                    className="rounded-full border border-line px-4 py-2 font-mono text-[10px] tracking-[0.2em] uppercase text-muted transition-colors hover:text-fg"
                  >
                    Back to index
                  </button>
                </div>
              </div>

              {/* preview — real PDF, film, or generative art */}
              <div className="order-first min-w-0 md:order-none">
                {project.file ? (
                  <a
                    href={project.file}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Open ${project.title} full file`}
                    className="block"
                  >
                    <span className="flex aspect-[4/3] w-full items-center justify-center rounded-xl border border-line bg-white/5 p-3 md:aspect-auto md:h-[62vh] md:p-4">
                      <img
                        src={project.file.replace("/files/", "/files/thumbs/").replace(/\.pdf$/, ".png")}
                        alt={`${project.title} preview`}
                        className="max-h-full max-w-full rounded-sm bg-white object-contain shadow-md"
                      />
                    </span>
                  </a>
                ) : project.audio ? (
                  <div className="flex aspect-[4/3] flex-col items-center justify-center gap-6 rounded-xl border border-line bg-gradient-to-br from-[#fff7ed] to-[#fde8d8] p-8 text-center dark:from-[#2a1a12] dark:to-[#1c1210] md:aspect-auto md:h-[62vh]">
                    <p className="font-mono text-[10px] tracking-[0.3em] uppercase text-muted">
                      now playing · {project.title.toLowerCase()}
                    </p>
                    <audio
                      src={project.audio}
                      controls
                      preload="metadata"
                      className="w-full max-w-md"
                    />
                    <p className="font-display text-2xl italic text-fg/80">
                      “gaj group presents — gaj valley”
                    </p>
                  </div>
                ) : project.videos?.length === 1 ? (
                  <video
                    src={project.videos[0]}
                    controls
                    playsInline
                    preload="metadata"
                    className="aspect-[4/3] w-full rounded-xl border border-line bg-black object-contain md:aspect-auto md:h-[62vh]"
                  />
                ) : (
                  <div className="aspect-[4/3] overflow-hidden rounded-xl border border-line md:aspect-auto md:h-[62vh]">
                    <ProjectArt project={project} className="h-full w-full" />
                  </div>
                )}
              </div>
            </div>

          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
