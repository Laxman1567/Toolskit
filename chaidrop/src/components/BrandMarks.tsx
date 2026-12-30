import React from 'react';

export function XLogoIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

export function ChaiDropLogo({ className = 'h-9 w-9' }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <rect width="40" height="40" rx="10" fill="#101824" />
      <path
        d="M11 16h15v9a6 6 0 0 1-6 6h-3a6 6 0 0 1-6-6v-9Z"
        fill="#34f587"
      />
      <path
        d="M26 18h2.5a3 3 0 0 1 0 6H26"
        fill="none"
        stroke="#34f587"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M15.5 11.5c0 1.4-1.2 1.6-1.2 2.8M20.5 10.5c0 1.4-1.2 1.6-1.2 2.8"
        fill="none"
        stroke="#7dd3fc"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function ChaiDropUniqueEmblem({ className = 'h-48 w-48' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 220 220"
      className={className}
      fill="none"
      aria-label="ChaiDrop unique brand emblem"
    >
      <defs>
        <linearGradient id="cd-emblem-a" x1="20" y1="20" x2="200" y2="200" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#34f587" />
          <stop offset="52%" stopColor="#38bdf8" />
          <stop offset="100%" stopColor="#818cf8" />
        </linearGradient>
        <linearGradient id="cd-emblem-b" x1="185" y1="30" x2="35" y2="195" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#f8fafc" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#94a3b8" stopOpacity="0.35" />
        </linearGradient>
        <radialGradient id="cd-emblem-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.36" />
          <stop offset="100%" stopColor="#0f172a" stopOpacity="0" />
        </radialGradient>
      </defs>

      <circle cx="110" cy="110" r="102" fill="url(#cd-emblem-glow)" />
      <circle
        cx="110"
        cy="110"
        r="88"
        stroke="url(#cd-emblem-a)"
        strokeOpacity="0.4"
        strokeWidth="1.5"
        strokeDasharray="6 8"
      />
      <rect
        x="48"
        y="48"
        width="124"
        height="124"
        rx="28"
        transform="rotate(45 110 110)"
        fill="#0f172a"
        fillOpacity="0.86"
        stroke="url(#cd-emblem-a)"
        strokeWidth="3"
      />
      <polygon
        points="110,46 165,78 165,142 110,174 55,142 55,78"
        fill="#132238"
        stroke="#38bdf8"
        strokeOpacity="0.45"
        strokeWidth="1.8"
      />
      <path
        d="M78 96h52v28a20 20 0 0 1-20 20H98a20 20 0 0 1-20-20V96Z"
        fill="url(#cd-emblem-a)"
      />
      <path
        d="M130 103h10a10 10 0 0 1 0 20h-10"
        stroke="url(#cd-emblem-b)"
        strokeWidth="7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M95 82c0-7 5-8 5-14M114 82c0-7 5-8 5-14"
        stroke="#7dd3fc"
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      <circle cx="110" cy="30" r="5" fill="#fbbf24" />
      <circle cx="190" cy="110" r="4" fill="#34f587" />
      <circle cx="30" cy="110" r="4" fill="#818cf8" />
    </svg>
  );
}
