import React from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, X } from 'lucide-react';

/**
 * Единая пятицветная fashion-editorial палитра HIGH HEELS CLUB
 */
export const ORGANIC_PALETTE = {
  hotPink: '#F72585',
  deepBlack: '#080808',
  offWhite: '#F7F0F2',
  softPink: '#F5DDE7',
  chromeBright: '#FFFFFF',
  chromeMid: '#D7D5DC',
  chromeDark: '#2F2C33',
} as const;

interface OrganicSvgDefsProps {
  prefix: string;
  children?: React.ReactNode;
}

/**
 * Общие SVG-фильтры (Metaball Goo, 3D-тени, свечение) и глянцевые/хромированные градиенты.
 * Уникальный prefix исключает коллизии ID при одновременных переходах между экранами.
 */
export const OrganicSvgDefs: React.FC<OrganicSvgDefsProps> = ({ prefix, children }) => (
  <defs>
    {/* Настоящий Metaball Goo Filter для живого слияния жидких форм */}
    <filter id={`${prefix}-goo`} x="-25%" y="-25%" width="150%" height="150%">
      <feGaussianBlur in="SourceGraphic" stdDeviation="13" result="blur" />
      <feColorMatrix
        in="blur"
        mode="matrix"
        values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -10"
        result="goo"
      />
      <feComposite in="SourceGraphic" in2="goo" operator="atop" />
    </filter>

    {/* Объёмная тень под розовой жидкой поверхностью */}
    <filter id={`${prefix}-pink-depth`} x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow
        dx="0"
        dy="12"
        stdDeviation="14"
        floodColor="#8C0D4A"
        floodOpacity="0.28"
      />
    </filter>

    {/* Глубокая тень для хромированных звёзд и глянцевых чёрных капель */}
    <filter id={`${prefix}-chrome-shadow`} x="-40%" y="-40%" width="180%" height="180%">
      <feDropShadow
        dx="0"
        dy="6"
        stdDeviation="6"
        floodColor="#080808"
        floodOpacity="0.46"
      />
    </filter>

    {/* Неоновое свечение выбранного объекта */}
    <filter id={`${prefix}-selected-glow`} x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow
        dx="0"
        dy="0"
        stdDeviation="8"
        floodColor="#F72585"
        floodOpacity="0.65"
      />
    </filter>

    {/* 3D Hot Pink градиент */}
    <radialGradient id={`${prefix}-hot-pink-3d`} cx="36%" cy="24%" r="76%">
      <stop offset="0%" stopColor="#FF5AA6" />
      <stop offset="46%" stopColor="#F72585" />
      <stop offset="88%" stopColor="#C91469" />
      <stop offset="100%" stopColor="#9E0B50" />
    </radialGradient>

    {/* Глянцевый блик поверх розового жидкого слоя */}
    <radialGradient id={`${prefix}-pink-sheen`} cx="50%" cy="50%" r="50%">
      <stop offset="0%" stopColor="#F7F0F2" stopOpacity="0.58" />
      <stop offset="60%" stopColor="#F5DDE7" stopOpacity="0.16" />
      <stop offset="100%" stopColor="#F72585" stopOpacity="0" />
    </radialGradient>

    {/* Глянцевый Deep Black */}
    <linearGradient id={`${prefix}-black-gloss`} x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stopColor="#1D191B" />
      <stop offset="44%" stopColor="#080808" />
      <stop offset="100%" stopColor="#030303" />
    </linearGradient>

    {/* Светлый молочно-розовый градиент */}
    <radialGradient id={`${prefix}-soft-milk`} cx="30%" cy="25%" r="80%">
      <stop offset="0%" stopColor="#F7F0F2" />
      <stop offset="65%" stopColor="#F5DDE7" />
      <stop offset="100%" stopColor="#ECC8D9" />
    </radialGradient>

    {/* 3D Хром / Серебро */}
    <linearGradient id={`${prefix}-chrome`} x1="15%" y1="0%" x2="85%" y2="100%">
      <stop offset="0%" stopColor="#FFFFFF" />
      <stop offset="28%" stopColor="#D7D5DC" />
      <stop offset="50%" stopColor="#2F2C33" />
      <stop offset="74%" stopColor="#F7F0F2" />
      <stop offset="100%" stopColor="#7E7A85" />
    </linearGradient>

    {children}
  </defs>
);

interface ChromeY2KStarProps {
  prefix: string;
  x: number;
  y: number;
  scale?: number;
  baseRotate?: number;
}

/**
 * Фирменная 3D-хромированная Y2K-звезда с живым металлическим бликом
 */
export const ChromeY2KStar: React.FC<ChromeY2KStarProps> = ({
  prefix,
  x,
  y,
  scale = 1,
  baseRotate = -6,
}) => (
  <g transform={`translate(${x}, ${y}) scale(${scale})`} filter={`url(#${prefix}-chrome-shadow)`}>
    <motion.g
      animate={{
        rotate: [baseRotate, baseRotate + 8, baseRotate],
        scale: [1, 1.07, 1],
      }}
      transition={{ duration: 5.8, repeat: Infinity, ease: 'easeInOut' }}
    >
      <path
        d="M 0 -42 C 4 -14, 12 -6, 40 -2 C 12 4, 4 12, 0 42 C -4 12, -12 4, -40 -2 C -12 -6, -4 -14, 0 -42 Z"
        fill={`url(#${prefix}-chrome)`}
      />
      <path
        d="M -20 -20 C -5 -5, 5 5, 20 20 M 20 -20 C 5 -5, -5 5, -20 20"
        stroke="rgba(255,255,255,0.78)"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <circle cx="-3" cy="-4" r="3.6" fill="#FFFFFF" opacity="0.92" />
    </motion.g>
  </g>
);

interface GlossyBlackDropProps {
  prefix: string;
  x: number;
  y: number;
  scale?: number;
  rotate?: number;
}

/**
 * Скульптурная глянцевая чёрная капля (как на первом экране внутри розового слоя)
 */
export const GlossyBlackDrop: React.FC<GlossyBlackDropProps> = ({
  prefix,
  x,
  y,
  scale = 1,
  rotate = 0,
}) => (
  <g
    transform={`translate(${x}, ${y}) rotate(${rotate}) scale(${scale})`}
    filter={`url(#${prefix}-chrome-shadow)`}
  >
    <motion.g
      animate={{ y: [0, 3.5, 0], rotate: [0, 2.5, 0] }}
      transition={{ duration: 6.4, repeat: Infinity, ease: 'easeInOut' }}
    >
      <path
        d="M -14 -28 C 2 -40, 20 -28, 28 -6 C 36 16, 28 34, 8 28 C -12 22, -34 4, -26 -16 C -23 -23, -19 -25, -14 -28 Z"
        fill={`url(#${prefix}-black-gloss)`}
      />
      <path
        d="M -12 -20 C -2 -26, 8 -18, 13 -6"
        fill="none"
        stroke="rgba(247,240,242,0.48)"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
    </motion.g>
  </g>
);

interface OrganicStepHeaderProps {
  stepIndexLabel?: string;
  logoTone: 'dark' | 'light';
  counterTone: 'dark' | 'light';
  showBack?: boolean;
  canCancel?: boolean;
  onBack?: () => void;
  onCancel?: () => void;
}

/**
 * Верхний бар, единый для всех экранов онбординга:
 * стэк-логотип HIGH / HEELS / CLUB + кнопка назад + счётчик шага X/7
 */
export const OrganicStepHeader: React.FC<OrganicStepHeaderProps> = ({
  stepIndexLabel,
  logoTone,
  counterTone,
  showBack = true,
  canCancel = false,
  onBack,
  onCancel,
}) => {
  const isLightLogo = logoTone === 'light';
  const isLightCounter = counterTone === 'light';

  return (
    <div className="pointer-events-none relative z-20 flex items-start justify-between px-5 pt-4 sm:pt-5">
      <div className="pointer-events-auto flex items-start gap-2.5">
        {showBack && onBack && (
          <button
            type="button"
            onClick={onBack}
            className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full backdrop-blur-xs transition-colors ${
              isLightLogo
                ? 'bg-[#F7F0F2]/16 text-[#F7F0F2] hover:bg-[#F7F0F2]/26'
                : 'bg-[#080808]/10 text-[#080808] hover:bg-[#080808]/18'
            }`}
            aria-label="Вернуться назад"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
        )}
        <div
          className={`font-display text-[19px] leading-[0.86] tracking-[-0.02em] uppercase sm:text-[21px] ${
            isLightLogo ? 'text-[#F7F0F2]' : 'text-[#080808]'
          }`}
        >
          HIGH
          <br />
          HEELS
          <br />
          CLUB
        </div>
      </div>

      <div className="pointer-events-auto flex items-center gap-2 pt-1">
        {stepIndexLabel && (
          <span
            className={`font-mono text-[15px] font-extrabold tabular-nums ${
              isLightCounter ? 'text-[#F7F0F2]' : 'text-[#080808]'
            }`}
          >
            {stepIndexLabel}
          </span>
        )}
        {canCancel && onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className={`flex h-9 w-9 items-center justify-center rounded-full transition-colors ${
              isLightCounter
                ? 'bg-[#F7F0F2]/16 text-[#F7F0F2] hover:bg-[#F7F0F2]/26'
                : 'bg-[#080808]/10 text-[#080808] hover:bg-[#080808]/18'
            }`}
            aria-label="Закрыть онбординг"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  );
};

interface OrganicScreenShellProps {
  backgroundStyle: string;
  children: React.ReactNode;
}

/**
 * Единая полноэкранная оболочка для всех шагов онбординга (mobile 100dvh + desktop Mini App frame)
 */
export const OrganicScreenShell: React.FC<OrganicScreenShellProps> = ({
  backgroundStyle,
  children,
}) => (
  <div className="flex min-h-[100dvh] items-center justify-center bg-[#080808] sm:bg-[#E8E0DC] sm:p-5">
    <div
      className="relative flex h-[100dvh] min-h-[680px] w-full max-w-[440px] flex-col overflow-hidden select-none sm:h-[860px] sm:min-h-[820px] sm:rounded-[36px] sm:shadow-club-floating"
      style={{ background: backgroundStyle }}
    >
      {children}
    </div>
  </div>
);
