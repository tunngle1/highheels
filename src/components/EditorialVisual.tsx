import React from 'react';

export type VisualTheme = 'noir' | 'hot_pink' | 'blush' | 'crimson' | 'lilac' | 'editorial_bw';

interface EditorialVisualProps {
  theme: VisualTheme;
  code?: string;
  headline?: string;
  sublabel?: string;
  variant?: 'hero' | 'lesson' | 'event' | 'moodboard' | 'media';
  className?: string;
}

const THEME_STYLES: Record<
  VisualTheme,
  { bg: string; accent: string; fg: string; muted: string; stroke: string }
> = {
  noir: {
    bg: 'bg-[#111111]',
    accent: '#F20A83',
    fg: 'text-white',
    muted: 'text-white/65',
    stroke: 'rgba(244, 166, 200, 0.32)',
  },
  hot_pink: {
    bg: 'bg-[#F20A83]',
    accent: '#111111',
    fg: 'text-white',
    muted: 'text-white/80',
    stroke: 'rgba(255, 255, 255, 0.3)',
  },
  blush: {
    bg: 'bg-[#F4A6C8]',
    accent: '#111111',
    fg: 'text-[#111111]',
    muted: 'text-[#111111]/70',
    stroke: 'rgba(17, 17, 17, 0.2)',
  },
  crimson: {
    bg: 'bg-[#F04432]',
    accent: '#111111',
    fg: 'text-white',
    muted: 'text-white/80',
    stroke: 'rgba(255, 255, 255, 0.28)',
  },
  lilac: {
    bg: 'bg-[#C7B5D9]',
    accent: '#111111',
    fg: 'text-[#111111]',
    muted: 'text-[#111111]/70',
    stroke: 'rgba(17, 17, 17, 0.22)',
  },
  editorial_bw: {
    bg: 'bg-[#1B191A]',
    accent: '#F4A6C8',
    fg: 'text-[#F7F3F2]',
    muted: 'text-[#F7F3F2]/65',
    stroke: 'rgba(247, 243, 242, 0.22)',
  },
};

export const EditorialVisual: React.FC<EditorialVisualProps> = ({
  theme,
  code,
  headline,
  sublabel,
  variant = 'lesson',
  className = '',
}) => {
  const palette = THEME_STYLES[theme];

  return (
    <div
      className={`relative overflow-hidden select-none ${palette.bg} ${palette.fg} ${className}`}
      aria-label={headline || code || 'Editorial visual'}
    >
      {/* Subtle lighting wash */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            theme === 'noir' || theme === 'editorial_bw'
              ? 'radial-gradient(circle at 82% 20%, rgba(242,10,131,0.36) 0%, rgba(240,68,50,0.12) 38%, transparent 72%)'
              : theme === 'hot_pink'
              ? 'radial-gradient(circle at 18% 85%, rgba(17,17,17,0.34) 0%, transparent 60%)'
              : theme === 'crimson'
              ? 'radial-gradient(circle at 85% 80%, rgba(17,17,17,0.38) 0%, transparent 62%)'
              : 'radial-gradient(circle at 80% 18%, rgba(255,255,255,0.45) 0%, transparent 58%)',
        }}
      />

      {/* Editorial halftone dot film texture */}
      <div
        className={`pointer-events-none absolute inset-0 ${
          theme === 'blush' || theme === 'lilac' ? 'editorial-grain' : 'editorial-grain-light'
        } opacity-60`}
      />

      {/* Fashion vector silhouette / stiletto / stage lines */}
      <svg
        viewBox="0 0 320 220"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="pointer-events-none absolute inset-0 h-full w-full"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        {variant === 'hero' && (
          <>
            {/* Dramatic stage spotlight beams */}
            <path
              d="M210 -20L340 220H120L210 -20Z"
              fill="url(#heroBeam)"
              opacity="0.38"
            />
            <circle cx="244" cy="78" r="64" stroke={palette.stroke} strokeWidth="1" />
            <circle cx="244" cy="78" r="96" stroke={palette.stroke} strokeWidth="0.75" strokeDasharray="4 6" />
            {/* Minimalist high-heel stiletto fashion sketch */}
            <path
              d="M172 152C194 152 204 128 214 98C218 86 226 76 236 74L240 158H245L243 72C256 76 266 96 276 124C284 146 292 156 308 158H256C240 158 228 134 218 134C208 134 198 158 172 158V152Z"
              stroke="#F4A6C8"
              strokeWidth="1.5"
              fill="rgba(242,10,131,0.18)"
            />
            <line x1="20" y1="196" x2="300" y2="196" stroke={palette.stroke} strokeWidth="1" />
            <defs>
              <linearGradient id="heroBeam" x1="220" y1="0" x2="230" y2="220" gradientUnits="userSpaceOnUse">
                <stop stopColor="#F20A83" />
                <stop offset="1" stopColor="#111111" stopOpacity="0" />
              </linearGradient>
            </defs>
          </>
        )}

        {variant === 'lesson' && (
          <>
            <path
              d="M-10 170C70 110 140 210 220 120C260 75 300 60 335 40"
              stroke={palette.stroke}
              strokeWidth="1.5"
            />
            <path
              d="M-10 190C80 130 150 225 235 135C275 90 305 78 340 62"
              stroke={palette.stroke}
              strokeWidth="1"
              strokeDasharray="3 5"
            />
            {/* Architectural magazine frame ticks */}
            <path d="M274 22H298V46" stroke={palette.stroke} strokeWidth="1.5" />
            <path d="M22 174V198H46" stroke={palette.stroke} strokeWidth="1.5" />
            <circle cx="258" cy="144" r="46" stroke={palette.stroke} strokeWidth="1" />
          </>
        )}

        {variant === 'event' && (
          <>
            <rect x="18" y="18" width="284" height="184" rx="10" stroke={palette.stroke} strokeWidth="1" />
            <circle cx="256" cy="54" r="24" stroke={palette.stroke} strokeWidth="1.2" />
            <line x1="18" y1="156" x2="302" y2="156" stroke={palette.stroke} strokeWidth="1" />
            <path d="M232 156L282 18" stroke={palette.stroke} strokeWidth="1" />
          </>
        )}

        {variant === 'media' && (
          <>
            {/* Vinyl / soundwave editorial rings */}
            <circle cx="255" cy="110" r="78" stroke={palette.stroke} strokeWidth="1.2" />
            <circle cx="255" cy="110" r="56" stroke={palette.stroke} strokeWidth="1" />
            <circle cx="255" cy="110" r="34" stroke={palette.stroke} strokeWidth="1.2" />
            <circle cx="255" cy="110" r="10" fill={palette.accent} opacity="0.65" />
          </>
        )}

        {variant === 'moodboard' && (
          <>
            <line x1="0" y1="54" x2="320" y2="54" stroke={palette.stroke} strokeWidth="1" />
            <line x1="224" y1="0" x2="224" y2="220" stroke={palette.stroke} strokeWidth="1" />
            <circle cx="224" cy="54" r="32" stroke={palette.stroke} strokeWidth="1.2" />
            <path
              d="M42 184C92 146 138 118 198 112"
              stroke={palette.stroke}
              strokeWidth="1.5"
            />
          </>
        )}
      </svg>

      {/* Foreground editorial content overlay */}
      {(code || headline || sublabel) && (
        <div className="relative z-10 flex h-full flex-col justify-between p-4">
          <div className="flex items-center justify-between gap-2">
            {code && (
              <span className="font-mono text-[11px] font-semibold tracking-wider opacity-90">
                {code}
              </span>
            )}
            {sublabel && (
              <span className={`text-[11px] font-medium ${palette.muted} truncate`}>
                {sublabel}
              </span>
            )}
          </div>
          {headline && (
            <div className="mt-auto pt-4">
              <p className="font-display text-base leading-[1.08] uppercase sm:text-lg text-balance">
                {headline}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
