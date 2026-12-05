import React from 'react';

interface DoodleProps {
  className?: string;
  color?: string;
}

/** Hand-drawn Y2K sketchy 5-point star matching the reference boards */
export const SketchStar: React.FC<DoodleProps> = ({
  className = 'w-14 h-14',
  color = '#F20A83',
}) => (
  <svg
    viewBox="0 0 80 80"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`pointer-events-none select-none ${className}`}
    aria-hidden="true"
  >
    <path
      d="M42 8L48 29L71 27L52 42L60 66L40 52L19 67L27 43L9 29L32 29L42 8Z"
      stroke={color}
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M45 12L46 32L67 31L49 44L56 63L39 49L23 62L30 41L14 31L35 31L45 12Z"
      stroke={color}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      opacity="0.82"
    />
  </svg>
);

/** Hand-drawn Y2K sketchy pink heart */
export const SketchHeart: React.FC<DoodleProps> = ({
  className = 'w-16 h-16',
  color = '#F20A83',
}) => (
  <svg
    viewBox="0 0 84 84"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`pointer-events-none select-none ${className}`}
    aria-hidden="true"
  >
    <path
      d="M42 29C37 14 15 14 14 32C13 48 31 61 42 72C53 60 71 46 70 30C69 13 48 13 42 29Z"
      stroke={color}
      strokeWidth="2.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M43 32C38 18 19 19 18 34C17 48 33 59 42 68C51 58 67 46 66 32C65 18 47 18 43 32Z"
      stroke={color}
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      opacity="0.8"
    />
  </svg>
);

/** Hand-drawn Y2K sketchy crown */
export const SketchCrown: React.FC<DoodleProps> = ({
  className = 'w-14 h-12',
  color = '#F20A83',
}) => (
  <svg
    viewBox="0 0 80 60"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`pointer-events-none select-none ${className}`}
    aria-hidden="true"
  >
    <path
      d="M12 46L8 16L27 30L42 10L54 30L72 18L66 48L12 46Z"
      stroke={color}
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M15 43L12 20L28 32L42 15L53 32L68 22L63 45L15 43Z"
      stroke={color}
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      opacity="0.78"
    />
  </svg>
);

/** Hand-drawn pink marker underline swoosh */
export const SketchUnderline: React.FC<DoodleProps> = ({
  className = 'w-40 h-5',
  color = '#F20A83',
}) => (
  <svg
    viewBox="0 0 200 22"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`pointer-events-none select-none ${className}`}
    aria-hidden="true"
  >
    <path
      d="M4 15C48 6 122 4 194 9"
      stroke={color}
      strokeWidth="4.2"
      strokeLinecap="round"
    />
    <path
      d="M16 19C64 12 128 11 182 14"
      stroke={color}
      strokeWidth="2.2"
      strokeLinecap="round"
      opacity="0.85"
    />
  </svg>
);
