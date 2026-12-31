"use client";

import type { Project } from "@/lib/projects";

/* Generative SVG "contact sheet" art — every project gets its own pattern */
export default function ProjectArt({
  project,
  className = "",
}: {
  project: Project;
  className?: string;
}) {
  const [a, b, bg] = project.palette;
  const gid = `g-${project.id}`;
  const n = project.pattern;

  const pattern = () => {
    switch (n) {
      case 0: // concentric signal rings
        return (
          <g fill="none" stroke={a} strokeWidth="2">
            {[26, 52, 78, 104, 130].map((r) => (
              <circle key={r} cx="200" cy="140" r={r} opacity={0.9 - r / 220} />
            ))}
            <circle cx="200" cy="140" r="10" fill={a} stroke="none" />
          </g>
        );
      case 1: // dot matrix field
        return (
          <g fill={a}>
            {Array.from({ length: 9 }, (_, r) =>
              Array.from({ length: 13 }, (_, c) => (
                <circle
                  key={`${r}-${c}`}
                  cx={24 + c * 29}
                  cy={18 + r * 30}
                  r={1.6 + ((r * 13 + c * 7) % 5) * 0.9}
                  opacity={0.25 + ((r + c) % 3) * 0.3}
                />
              ))
            )}
          </g>
        );
      case 2: // diagonal hazard stripes
        return (
          <g>
            {Array.from({ length: 14 }, (_, i) => (
              <rect
                key={i}
                x={i * 34 - 60}
                y="-40"
                width="16"
                height="380"
                fill={i % 2 ? b : a}
                opacity={i % 2 ? 0.9 : 0.35}
                transform="rotate(24 200 150)"
              />
            ))}
          </g>
        );
      case 3: // orbit rings + nodes
        return (
          <g fill="none" stroke={a}>
            {[30, 58, 86, 114].map((r, i) => (
              <ellipse
                key={r}
                cx="200"
                cy="140"
                rx={r}
                ry={r * 0.62}
                strokeWidth={i === 1 ? 3 : 1.4}
                opacity={1 - i * 0.18}
                transform={`rotate(${-18 + i * 14} 200 140)`}
              />
            ))}
            <circle cx="268" cy="112" r="7" fill={b} stroke="none" />
            <circle cx="140" cy="176" r="5" fill={a} stroke="none" />
          </g>
        );
      case 4: // waveform bars
        return (
          <g>
            {Array.from({ length: 24 }, (_, i) => {
              const h = 20 + Math.abs(Math.sin(i * 0.9) * 90) + ((i * 37) % 30);
              return (
                <rect
                  key={i}
                  x={16 + i * 15.5}
                  y={150 - h / 2}
                  width="8"
                  height={h}
                  rx="4"
                  fill={i % 4 === 0 ? b : a}
                  opacity={0.85}
                />
              );
            })}
          </g>
        );
      default: // bauhaus arcs
        return (
          <g fill="none" strokeWidth="7">
            <path d="M60 220 A 110 110 0 0 1 340 220" stroke={a} />
            <path d="M120 230 A 60 60 0 0 1 280 230" stroke={b} />
            <circle cx="200" cy="120" r="26" fill={a} stroke="none" />
            <rect x="90" y="60" width="34" height="34" fill={b} stroke="none" transform="rotate(20 107 77)" />
          </g>
        );
    }
  };

  return (
    <svg
      viewBox="0 0 400 280"
      preserveAspectRatio="xMidYMid slice"
      className={className}
      role="img"
      aria-label={`${project.title} artwork`}
    >
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={bg} />
          <stop offset="100%" stopColor={a} stopOpacity="0.25" />
        </linearGradient>
      </defs>
      <rect width="400" height="280" fill={`url(#${gid})`} />
      {pattern()}
      <text
        x="14"
        y="262"
        fontFamily="var(--font-plex-mono), monospace"
        fontSize="10"
        letterSpacing="3"
        fill={a}
        opacity="0.9"
      >
        {project.field.toUpperCase()} — {project.year}
      </text>
      <text
        x="386"
        y="34"
        textAnchor="end"
        fontFamily="var(--font-inter), sans-serif"
        fontWeight="800"
        fontSize="52"
        fill={a}
        opacity="0.16"
      >
        {project.index}
      </text>
    </svg>
  );
}
