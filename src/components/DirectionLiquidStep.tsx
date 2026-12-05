import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, Check, X } from 'lucide-react';
import { DIRECTIONS } from '../data/lessons';
import { DirectionId } from '../types/club';

interface DirectionLiquidStepProps {
  selectedDirections: DirectionId[];
  stepIndexLabel: string;
  canCancel?: boolean;
  onToggleDirection: (id: DirectionId) => void;
  onBack: () => void;
  onNext: () => void;
  onCancel?: () => void;
  customPathNote?: string;
  onChangeCustomPathNote?: (note: string) => void;
}

interface OrganicBlobSpec {
  id: DirectionId;
  clipId: string;
  line1: string;
  line2?: string;
  imageHref: string;
  imageBox: { x: number; y: number; width: number; height: number; preserve: string };
  defaultPath: string;
  selectedPath: string;
  labelBox: { x: number; y: number; width: number; height: number };
  /** Небольшой плавающий сдвиг в покое для живого дыхания композиции */
  ambientY: [number, number, number];
  ambientDuration: number;
  /** Цветная тонировка поверх фото в неактивном/активном состоянии */
  photoTint?: string;
}

const ORGANIC_BLOBS: OrganicBlobSpec[] = [
  {
    id: 'stage_choreo',
    clipId: 'hhc-blob-technique',
    line1: 'Техника',
    line2: 'и хореография',
    imageHref: '/assets/onboarding/dir_technique.jpg',
    imageBox: { x: -16, y: 258, width: 274, height: 258, preserve: 'xMidYMin slice' },
    defaultPath:
      'M 54 270 C 148 256, 232 326, 238 408 C 244 476, 174 504, 96 502 C 26 500, -14 456, -8 378 C -2 312, 8 276, 54 270 Z',
    selectedPath:
      'M 50 262 C 154 248, 240 322, 246 408 C 252 482, 178 510, 94 508 C 20 506, -18 460, -12 376 C -6 306, 4 268, 50 262 Z',
    labelBox: { x: 20, y: 424, width: 192, height: 60 },
    ambientY: [0, -4, 0],
    ambientDuration: 6.4,
  },
  {
    id: 'sensual_flow',
    clipId: 'hhc-blob-plasticity',
    line1: 'Пластика',
    line2: 'и гибкость',
    imageHref: '/assets/onboarding/dir_plasticity.jpg',
    imageBox: { x: 234, y: 262, width: 222, height: 276, preserve: 'xMidYMid slice' },
    defaultPath:
      'M 366 268 C 424 270, 446 334, 442 406 C 438 476, 396 528, 326 526 C 262 524, 240 468, 250 398 C 260 326, 306 266, 366 268 Z',
    selectedPath:
      'M 366 260 C 430 264, 452 332, 448 408 C 444 482, 398 534, 324 532 C 254 530, 232 470, 244 396 C 256 320, 302 256, 366 260 Z',
    labelBox: { x: 244, y: 454, width: 170, height: 60 },
    ambientY: [0, 5, 0],
    ambientDuration: 7.2,
  },
  {
    id: 'heels_base',
    clipId: 'hhc-blob-strength',
    line1: 'Сила тела',
    imageHref: '/assets/onboarding/dir_strength.jpg',
    imageBox: { x: -20, y: 496, width: 294, height: 236, preserve: 'xMidYMin slice' },
    defaultPath:
      'M 118 504 C 206 498, 268 552, 260 622 C 252 688, 174 724, 88 722 C 12 720, -18 674, -10 606 C -2 544, 48 508, 118 504 Z',
    selectedPath:
      'M 118 496 C 212 490, 274 548, 266 624 C 258 694, 176 732, 86 728 C 6 724, -22 676, -14 604 C -6 538, 44 500, 118 496 Z',
    labelBox: { x: 18, y: 650, width: 162, height: 54 },
    ambientY: [0, -3.5, 0],
    ambientDuration: 6.8,
  },
  {
    id: 'freestyle_freedom',
    clipId: 'hhc-blob-expression',
    line1: 'Подача',
    line2: 'и эмоции',
    imageHref: '/assets/onboarding/dir_expression.jpg',
    imageBox: { x: 222, y: 564, width: 234, height: 260, preserve: 'xMidYMin slice' },
    defaultPath:
      'M 358 572 C 420 578, 448 638, 442 706 C 436 774, 384 816, 314 812 C 250 808, 224 756, 234 686 C 244 618, 296 566, 358 572 Z',
    selectedPath:
      'M 358 564 C 426 572, 454 636, 448 708 C 442 780, 386 824, 312 818 C 244 812, 218 758, 228 684 C 238 612, 292 556, 358 564 Z',
    labelBox: { x: 246, y: 734, width: 170, height: 60 },
    ambientY: [0, 4, 0],
    ambientDuration: 7.6,
  },
];

/**
 * FULL-SCREEN ORGANIC METABALL ONBOARDING — «ВЫБЕРИ НАПРАВЛЕНИЕ»
 *
 * Единая скульптурная жидкая композиция на весь экран:
 * - Реальный SVG metaball goo-фильтр для перетекания Hot Pink (#F72585) и Deep Black (#080808)
 * - 4 асимметричные органические SVG clipPath-маски с встроенной фотографией и морфингом контура
 * - Мультивыбор направлений (можно отметить от 1 до 4 + «Свой путь»)
 * - Плавная трансформация жидких форм при переходе на следующий шаг
 */
export const DirectionLiquidStep: React.FC<DirectionLiquidStepProps> = ({
  selectedDirections,
  stepIndexLabel,
  canCancel,
  onToggleDirection,
  onBack,
  onNext,
  onCancel,
  customPathNote = '',
  onChangeCustomPathNote,
}) => {
  const [showCustomPathSheet, setShowCustomPathSheet] = useState(false);
  const [isMorphingOut, setIsMorphingOut] = useState(false);

  const hasCustomPath = customPathNote.trim().length > 0;
  const totalSelectedCount = selectedDirections.length + (hasCustomPath ? 1 : 0);

  const handleProceed = () => {
    if (isMorphingOut) return;
    setIsMorphingOut(true);
    window.setTimeout(() => {
      onNext();
    }, 360);
  };

  return (
    <div
      className="relative flex h-[100dvh] min-h-[680px] w-full flex-col overflow-hidden select-none sm:h-[860px] sm:min-h-[820px]"
      style={{
        background:
          'radial-gradient(circle at 20% 20%, #F7F0F2 0%, #F5DDE7 56%, #F2CFDF 100%)',
      }}
    >
      {/* ==================== UNIFIED FULL-SCREEN ORGANIC METABALL SVG CANVAS ==================== */}
      <motion.svg
        viewBox="0 0 430 932"
        preserveAspectRatio="xMidYMid meet"
        className="absolute inset-0 h-full w-full overflow-visible"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        role="group"
        aria-label="Органическая карта выбора направлений High Heels Club"
      >
        <defs>
          {/* Настоящий Metaball Goo Filter для живого слияния жидких розовых форм */}
          <filter id="hhc-metaball-goo" x="-25%" y="-25%" width="150%" height="150%">
            <feGaussianBlur in="SourceGraphic" stdDeviation="13" result="blur" />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -10"
              result="goo"
            />
            <feComposite in="SourceGraphic" in2="goo" operator="atop" />
          </filter>

          {/* Мягкая объёмная тень под жидкой розовой массой */}
          <filter id="hhc-pink-depth" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow
              dx="0"
              dy="12"
              stdDeviation="14"
              floodColor="#8C0D4A"
              floodOpacity="0.28"
            />
          </filter>

          {/* Глубокая тень под хромированной звездой и чёрной каплей */}
          <filter id="hhc-chrome-shadow" x="-40%" y="-40%" width="180%" height="180%">
            <feDropShadow
              dx="0"
              dy="6"
              stdDeviation="6"
              floodColor="#080808"
              floodOpacity="0.46"
            />
          </filter>

          {/* Свечение выбранной органической формы */}
          <filter id="hhc-selected-glow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow
              dx="0"
              dy="0"
              stdDeviation="8"
              floodColor="#F72585"
              floodOpacity="0.65"
            />
          </filter>

          {/* Градиенты строго в заданной 5-цветной палитре */}
          <radialGradient id="hhc-hot-pink-3d" cx="38%" cy="24%" r="76%">
            <stop offset="0%" stopColor="#FF5AA6" />
            <stop offset="46%" stopColor="#F72585" />
            <stop offset="88%" stopColor="#C91469" />
            <stop offset="100%" stopColor="#9E0B50" />
          </radialGradient>

          <radialGradient id="hhc-pink-sheen" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#F7F0F2" stopOpacity="0.58" />
            <stop offset="60%" stopColor="#F5DDE7" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#F72585" stopOpacity="0" />
          </radialGradient>

          <linearGradient id="hhc-deep-black-gloss" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#1B1719" />
            <stop offset="42%" stopColor="#080808" />
            <stop offset="100%" stopColor="#040404" />
          </linearGradient>

          <linearGradient id="hhc-chrome-metallic" x1="15%" y1="0%" x2="85%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="28%" stopColor="#D7D5DC" />
            <stop offset="50%" stopColor="#2F2C33" />
            <stop offset="74%" stopColor="#F7F0F2" />
            <stop offset="100%" stopColor="#7E7A85" />
          </linearGradient>

          {/* 4 индивидуальные органические SVG clipPath-маски с живым морфингом */}
          {ORGANIC_BLOBS.map((blob) => {
            const isSelected = selectedDirections.includes(blob.id);
            return (
              <clipPath key={blob.clipId} id={blob.clipId}>
                <motion.path
                  initial={false}
                  animate={{ d: isSelected ? blob.selectedPath : blob.defaultPath }}
                  transition={{ type: 'spring', stiffness: 260, damping: 24 }}
                />
              </clipPath>
            );
          })}
        </defs>

        {/* ==================== LAYER 1: FULL-BLEED MERGING HOT-PINK METABALL SURFACE ==================== */}
        <motion.g
          filter="url(#hhc-pink-depth)"
          animate={
            isMorphingOut
              ? { scale: 1.42, x: -45, y: -30 }
              : { scale: 1, x: 0, y: 0 }
          }
          transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
          style={{ transformOrigin: '330px 300px' }}
        >
          {/* Metaball Goo Cluster — реальное слияние живых жидких сфер */}
          <g filter="url(#hhc-metaball-goo)">
            {/* Основное розовое жидкое тело, стекающее сверху-справа за границы экрана */}
            <path
              d="M 104 -60
                 C 154 -4, 184 48, 186 98
                 C 188 142, 224 152, 260 162
                 C 304 174, 316 218, 294 252
                 C 272 284, 232 298, 218 338
                 C 202 384, 212 454, 232 496
                 C 250 536, 274 548, 286 584
                 C 296 614, 336 610, 368 576
                 C 406 536, 444 510, 510 500
                 L 510 -60 Z"
              fill="url(#hhc-hot-pink-3d)"
            />

            {/* Плавающая метасфера 1 — сливается с верхним розовым изгибом */}
            <motion.circle
              cx="278"
              cy="196"
              r="42"
              fill="#F72585"
              animate={{
                cx: [278, 290, 272, 278],
                cy: [196, 208, 188, 196],
              }}
              transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
            />

            {/* Плавающая метасфера 2 — мягкий перелив в центре между карточками */}
            <motion.ellipse
              cx="236"
              cy="374"
              rx="36"
              ry="62"
              fill="#F72585"
              animate={{
                cx: [236, 226, 242, 236],
                cy: [374, 392, 366, 374],
              }}
              transition={{ duration: 9.2, repeat: Infinity, ease: 'easeInOut' }}
            />

            {/* Плавающая метасфера 3 — нижняя капля под «Пластикой и гибкостью» */}
            <motion.circle
              cx="304"
              cy="552"
              r="46"
              fill="#F72585"
              animate={{
                cy: [552, 566, 546, 552],
                cx: [304, 314, 298, 304],
              }}
              transition={{ duration: 7.4, repeat: Infinity, ease: 'easeInOut' }}
            />
          </g>

          {/* Глянцевые 3D-блики (Liquid Morphism Specular Highlights) */}
          <path
            d="M 184 22 C 202 58, 206 96, 202 126 C 198 148, 230 158, 266 164"
            fill="none"
            stroke="rgba(247, 240, 242, 0.44)"
            strokeWidth="6"
            strokeLinecap="round"
          />
          <path
            d="M 228 338 C 216 382, 222 442, 244 486"
            fill="none"
            stroke="rgba(247, 240, 242, 0.34)"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
          <ellipse
            cx="370"
            cy="196"
            rx="58"
            ry="28"
            fill="url(#hhc-pink-sheen)"
            transform="rotate(-22 370 196)"
          />
        </motion.g>

        {/* ==================== LAYER 2: DEEP BLACK (#080808) SCULPTURAL LIQUID MASSES ==================== */}
        <motion.g
          animate={
            isMorphingOut
              ? { scale: 1.24, y: 20 }
              : { scale: 1, y: 0 }
          }
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          style={{ transformOrigin: '215px 466px' }}
        >
          {/* Верхний правый чёрный жидкий угол (под счётчиком 1/7) */}
          <path
            d="M 294 -50
               C 264 12, 264 78, 292 114
               C 318 148, 360 150, 392 120
               C 416 96, 440 100, 510 124
               L 510 -50 Z"
            fill="url(#hhc-deep-black-gloss)"
          />

          {/* Скульптурная чёрная глянцевая капля внутри розовой волны */}
          <motion.g
            filter="url(#hhc-chrome-shadow)"
            animate={{ y: [0, 3, 0], rotate: [0, 2, 0] }}
            transition={{ duration: 6.5, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: '258px 104px' }}
          >
            <path
              d="M 244 76
                 C 260 64, 278 76, 286 98
                 C 294 120, 286 138, 266 132
                 C 246 126, 224 108, 232 88
                 C 235 81, 239 79, 244 76 Z"
              fill="url(#hhc-deep-black-gloss)"
            />
            <path
              d="M 246 84 C 256 78, 266 86, 271 98"
              fill="none"
              stroke="rgba(247,240,242,0.48)"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
          </motion.g>

          {/* Левая чёрная органическая масса, обнимающая форму «Техника и хореография» */}
          <path
            d="M -70 282
               C 16 244, 152 246, 212 302
               C 260 348, 262 446, 204 494
               C 146 540, 44 504, -70 578 Z"
            fill="url(#hhc-deep-black-gloss)"
          />

          {/* Нижняя правая чёрная масса, обнимающая «Подача и эмоции» */}
          <path
            d="M 510 532
               C 402 520, 286 550, 238 626
               C 198 692, 228 796, 336 826
               C 400 844, 456 836, 510 810 Z"
            fill="url(#hhc-deep-black-gloss)"
          />

          {/* Нижняя чёрная волна на весь низ экрана («Свой путь» + опора под «ДАЛЕЕ») */}
          <path
            d="M -70 744
               C 26 704, 128 706, 178 750
               C 226 792, 268 828, 338 852
               C 386 868, 412 894, 428 990
               L -70 990 Z"
            fill="url(#hhc-deep-black-gloss)"
          />
        </motion.g>

        {/* ==================== LAYER 3: 3D CHROME / SILVER Y2K STAR ACCENT ==================== */}
        <motion.g
          transform="translate(332, 180)"
          filter="url(#hhc-chrome-shadow)"
          animate={{
            rotate: [-8, -1, -8],
            scale: [1, 1.06, 1],
          }}
          transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
        >
          <path
            d="M 0 -42
               C 4 -14, 12 -6, 40 -2
               C 12 4, 4 12, 0 42
               C -4 12, -12 4, -40 -2
               C -12 -6, -4 -14, 0 -42 Z"
            fill="url(#hhc-chrome-metallic)"
          />
          <path
            d="M -20 -20 C -5 -5, 5 5, 20 20 M 20 -20 C 5 -5, -5 5, -20 20"
            stroke="rgba(255,255,255,0.78)"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <circle cx="-3" cy="-4" r="3.6" fill="#FFFFFF" opacity="0.92" />
        </motion.g>

        {/* ==================== LAYER 4: 4 INTERACTIVE ORGANIC PHOTO-CLIPPED BLOBS ==================== */}
        {ORGANIC_BLOBS.map((blob, idx) => {
          const isSelected = selectedDirections.includes(blob.id);

          return (
            <motion.g
              key={blob.id}
              onClick={() => onToggleDirection(blob.id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onToggleDirection(blob.id);
                }
              }}
              tabIndex={0}
              role="button"
              aria-pressed={isSelected}
              aria-label={`${blob.line1}${blob.line2 ? ` ${blob.line2}` : ''}${
                isSelected ? ' — выбрано' : ''
              }`}
              className="cursor-pointer focus:outline-none"
              initial={{ opacity: 0, scale: 0.92 }}
              animate={
                isMorphingOut
                  ? { opacity: 0, scale: 1.08 }
                  : {
                      opacity: 1,
                      scale: isSelected ? 1.025 : 1,
                      y: blob.ambientY,
                    }
              }
              whileTap={{ scale: 0.97 }}
              transition={{
                opacity: { duration: 0.45, delay: idx * 0.06 },
                scale: { type: 'spring', stiffness: 300, damping: 22 },
                y: {
                  duration: blob.ambientDuration,
                  repeat: Infinity,
                  ease: 'easeInOut',
                },
              }}
              style={{
                transformOrigin: `${blob.imageBox.x + blob.imageBox.width / 2}px ${
                  blob.imageBox.y + blob.imageBox.height / 2
                }px`,
              }}
            >
              {/* Мягкая база-подложка внутри контура */}
              <motion.path
                initial={false}
                animate={{ d: isSelected ? blob.selectedPath : blob.defaultPath }}
                transition={{ type: 'spring', stiffness: 260, damping: 24 }}
                fill="#080808"
              />

              {/* Фотография, органически встроенная в асимметричную SVG clipPath-маску */}
              <g clipPath={`url(#${blob.clipId})`}>
                <image
                  href={blob.imageHref}
                  x={blob.imageBox.x}
                  y={blob.imageBox.y}
                  width={blob.imageBox.width}
                  height={blob.imageBox.height}
                  preserveAspectRatio={blob.imageBox.preserve}
                />
                {/* Лёгкий градиент снизу для гарантированной читаемости текста поверх фото */}
                <rect
                  x={blob.imageBox.x}
                  y={blob.imageBox.y + blob.imageBox.height * 0.56}
                  width={blob.imageBox.width}
                  height={blob.imageBox.height * 0.5}
                  fill={isSelected ? 'rgba(247, 37, 133, 0.22)' : 'rgba(8, 8, 8, 0.26)'}
                />
              </g>

              {/* Контур органической формы: при выборе — яркая светящаяся Hot Pink #F72585 обводка */}
              <motion.path
                initial={false}
                animate={{
                  d: isSelected ? blob.selectedPath : blob.defaultPath,
                  strokeWidth: isSelected ? 5 : 1.2,
                  strokeOpacity: isSelected ? 1 : 0.22,
                }}
                transition={{ type: 'spring', stiffness: 280, damping: 24 }}
                fill="none"
                stroke={isSelected ? '#F72585' : '#F7F0F2'}
                filter={isSelected ? 'url(#hhc-selected-glow)' : undefined}
              />

              {/* Интегрированный маркер направления прямо в теле органической формы */}
              <g transform={`translate(${blob.labelBox.x}, ${blob.labelBox.y})`}>
                <motion.rect
                  x="0"
                  y="0"
                  width={blob.labelBox.width}
                  height={blob.labelBox.height}
                  rx={blob.labelBox.height / 2}
                  initial={false}
                  animate={{
                    fill: isSelected ? '#F72585' : 'rgba(247, 240, 242, 0.95)',
                    stroke: isSelected ? '#F7F0F2' : 'rgba(247, 240, 242, 0.25)',
                    strokeWidth: isSelected ? 2 : 1,
                  }}
                  transition={{ duration: 0.2 }}
                />

                {/* Название направления */}
                {blob.line2 ? (
                  <text
                    x="18"
                    y="25"
                    fill={isSelected ? '#F7F0F2' : '#080808'}
                    fontFamily="Manrope, sans-serif"
                    fontWeight="800"
                    fontSize="14.5"
                    letterSpacing="-0.01em"
                  >
                    <tspan x="18" dy="0">
                      {blob.line1}
                    </tspan>
                    <tspan x="18" dy="17.5">
                      {blob.line2}
                    </tspan>
                  </text>
                ) : (
                  <text
                    x="20"
                    y="32"
                    fill={isSelected ? '#F7F0F2' : '#080808'}
                    fontFamily="Manrope, sans-serif"
                    fontWeight="800"
                    fontSize="15.5"
                    letterSpacing="-0.01em"
                  >
                    {blob.line1}
                  </text>
                )}

                {/* Индикатор выбора: галочка в SELECTED, стрелка в DEFAULT */}
                <g
                  transform={`translate(${blob.labelBox.width - 28}, ${
                    blob.labelBox.height / 2
                  })`}
                >
                  {isSelected ? (
                    <motion.g
                      initial={{ scale: 0.4, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ type: 'spring', stiffness: 420, damping: 20 }}
                    >
                      <circle cx="0" cy="0" r="13" fill="#F7F0F2" />
                      <path
                        d="M -5 0.5 L -1.2 4.5 L 5.5 -4"
                        fill="none"
                        stroke="#F72585"
                        strokeWidth="2.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </motion.g>
                  ) : (
                    <path
                      d="M -7 0 L 6 0 M 1 -5 L 6 0 L 1 5"
                      fill="none"
                      stroke="#080808"
                      strokeWidth="2.1"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      opacity="0.88"
                    />
                  )}
                </g>
              </g>
            </motion.g>
          );
        })}

        {/* ==================== LAYER 5: «ИЛИ ВЫБЕРИ СВОЙ ПУТЬ» ON BOTTOM-LEFT BLACK LIQUID WAVE ==================== */}
        <motion.g
          transform="translate(22, 748)"
          onClick={() => setShowCustomPathSheet(true)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              setShowCustomPathSheet(true);
            }
          }}
          tabIndex={0}
          role="button"
          aria-label="Или выбери свой путь"
          className="cursor-pointer focus:outline-none"
          whileTap={{ scale: 0.96 }}
          animate={isMorphingOut ? { opacity: 0 } : { opacity: 1 }}
        >
          {/* Увеличенная сенсорная зона (>=48px) */}
          <rect x="-8" y="-8" width="196" height="68" rx="16" fill="transparent" />

          {/* Изящные 4-лучевые розово-серебряные звёздочки */}
          <path
            d="M 14 14 C 14.9 22, 16.5 23.6, 24.5 24.5 C 16.5 25.4, 14.9 27, 14 35 C 13.1 27, 11.5 25.4, 3.5 24.5 C 11.5 23.6, 13.1 22, 14 14 Z"
            fill={hasCustomPath ? '#F72585' : 'none'}
            stroke="#F72585"
            strokeWidth="1.5"
          />
          <path
            d="M 27 4 C 27.5 8, 28.4 8.9, 32.5 9.4 C 28.4 9.9, 27.5 10.8, 27 14.8 C 26.5 10.8, 25.6 9.9, 21.5 9.4 C 25.6 8.9, 26.5 8, 27 4 Z"
            fill="#F5DDE7"
            opacity="0.88"
          />

          <text
            x="40"
            y="22"
            fill="#F7F0F2"
            fontFamily="Manrope, sans-serif"
            fontWeight="700"
            fontSize="14.5"
          >
            <tspan x="40" dy="0">
              {hasCustomPath ? 'Свой путь задан' : 'Или выбери'}
            </tspan>
            <tspan x="40" dy="18" fill={hasCustomPath ? '#F72585' : '#F7F0F2'}>
              {hasCustomPath ? 'изменить запрос' : 'свой путь'}
            </tspan>
          </text>

          {/* Изогнутая editorial стрелка */}
          <path
            d="M 132 36 C 146 39, 158 36, 169 29 M 161 27 L 170 29 L 165 37"
            fill="none"
            stroke={hasCustomPath ? '#F72585' : '#F7F0F2'}
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </motion.g>
      </motion.svg>

      {/* ==================== TOP OVERLAY: LOGO, BACK, STEP COUNTER, HEADLINE (OVER ORGANIC CANVAS) ==================== */}
      <div className="pointer-events-none relative z-20 px-5 pt-4 sm:pt-5">
        <div className="flex items-start justify-between">
          <div className="pointer-events-auto flex items-start gap-2.5">
            <button
              type="button"
              onClick={onBack}
              className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#080808]/10 text-[#080808] backdrop-blur-xs transition-colors hover:bg-[#080808]/18"
              aria-label="Вернуться назад"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <div className="font-display text-[19px] leading-[0.86] tracking-[-0.02em] uppercase text-[#080808] sm:text-[21px]">
              HIGH
              <br />
              HEELS
              <br />
              CLUB
            </div>
          </div>

          <div className="pointer-events-auto flex items-center gap-2 pt-1">
            <span className="font-mono text-[15px] font-extrabold text-[#F7F0F2] tabular-nums">
              {stepIndexLabel}
            </span>
            {canCancel && onCancel && (
              <button
                type="button"
                onClick={onCancel}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F7F0F2]/15 text-[#F7F0F2] transition-colors hover:bg-[#F7F0F2]/25"
                aria-label="Закрыть онбординг"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* Editorial Display Title directly over the liquid composition */}
        <motion.div
          className="mt-2 max-w-[270px] sm:mt-3"
          initial={{ opacity: 0, y: 10 }}
          animate={isMorphingOut ? { opacity: 0, y: -12 } : { opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        >
          <h1 className="font-display text-[36px] leading-[0.88] tracking-[-0.015em] uppercase text-[#080808] sm:text-[43px]">
            ВЫБЕРИ
            <br />
            НАПРАВЛЕНИЕ
          </h1>
          <p className="mt-1.5 text-[14px] font-bold leading-snug text-[#080808] sm:mt-2 sm:text-[15px]">
            <span>Что тебе ближе?</span>
            {totalSelectedCount > 0 && (
              <span className="ml-2 font-mono text-xs font-extrabold text-[#F72585] tabular-nums">
                · выбрано {totalSelectedCount}
              </span>
            )}
          </p>
        </motion.div>
      </div>

      {/* Spacer allowing the unified SVG canvas in the center to stay completely unobstructed */}
      <div className="pointer-events-none flex-1" />

      {/* ==================== BOTTOM ACCESSIBLE CTA («ДАЛЕЕ») ==================== */}
      <div className="relative z-20 px-5 pt-2 pb-6 pb-safe">
        <motion.button
          type="button"
          disabled={totalSelectedCount === 0 || isMorphingOut}
          onClick={handleProceed}
          whileTap={{ scale: 0.98 }}
          className="font-display flex min-h-[56px] w-full items-center justify-center rounded-full bg-[#F72585] px-6 text-[22px] tracking-[0.02em] uppercase text-[#080808] shadow-[0_10px_28px_rgba(247,37,133,0.42)] transition-opacity hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-45"
        >
          ДАЛЕЕ
        </motion.button>
      </div>

      {/* ==================== CUSTOM PATH SHEET («СВОЙ ПУТЬ») ==================== */}
      <AnimatePresence>
        {showCustomPathSheet && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-30 flex items-end bg-[#080808]/72 backdrop-blur-xs"
            role="dialog"
            aria-modal="true"
            aria-label="Свой путь развития"
          >
            <motion.div
              initial={{ y: 120 }}
              animate={{ y: 0 }}
              exit={{ y: 120 }}
              transition={{ type: 'spring', stiffness: 320, damping: 28 }}
              className="w-full rounded-t-[32px] bg-[#080808] p-5 text-[#F7F0F2] shadow-club-floating"
            >
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-[11px] font-bold tracking-wider text-[#F72585] uppercase">
                    Персональный вектор
                  </p>
                  <h2 className="font-display mt-0.5 text-2xl uppercase text-[#F7F0F2]">
                    СВОЙ ПУТЬ В КЛУБЕ
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setShowCustomPathSheet(false)}
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F7F0F2]/10 text-[#F7F0F2] hover:bg-[#F7F0F2]/20"
                  aria-label="Закрыть окно"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <p className="mt-2 text-xs leading-relaxed text-[#F5DDE7]/80">
                Отметь сразу несколько направлений или сформулируй свой личный запрос для куратора —
                мы учтём всё в 12-недельном маршруте.
              </p>

              <div className="mt-3.5 space-y-2">
                {DIRECTIONS.map((dir) => {
                  const isSel = selectedDirections.includes(dir.id);
                  return (
                    <button
                      key={dir.id}
                      type="button"
                      onClick={() => onToggleDirection(dir.id)}
                      className={`flex min-h-[48px] w-full items-center justify-between gap-3 rounded-2xl border px-3.5 py-2.5 text-left transition-colors ${
                        isSel
                          ? 'border-[#F72585] bg-[#F72585]/20 text-[#F7F0F2]'
                          : 'border-[#F7F0F2]/15 bg-[#F7F0F2]/5 text-[#F7F0F2]/85 hover:border-[#F7F0F2]/35'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-extrabold">{dir.title}</p>
                        <p className="mt-0.5 text-[11px] leading-snug text-[#F5DDE7]/65">
                          {dir.subtitle}
                        </p>
                      </div>
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                          isSel ? 'bg-[#F72585] text-[#F7F0F2]' : 'border border-[#F7F0F2]/30'
                        }`}
                      >
                        {isSel && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
                      </span>
                    </button>
                  );
                })}
              </div>

              {onChangeCustomPathNote && (
                <div className="mt-3.5">
                  <label className="text-[11px] font-bold text-[#F5DDE7]">
                    Свой запрос (необязательно):
                  </label>
                  <input
                    type="text"
                    value={customPathNote}
                    onChange={(e) => onChangeCustomPathNote(e.target.value)}
                    placeholder="Например: хочу сочетать технику на шпильках и свободный фристайл"
                    className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#F7F0F2]/20 bg-[#F7F0F2]/8 px-3.5 text-xs text-[#F7F0F2] placeholder:text-[#F5DDE7]/45 focus:border-[#F72585] focus:outline-none"
                  />
                </div>
              )}

              <button
                type="button"
                onClick={() => setShowCustomPathSheet(false)}
                className="font-display mt-4 flex min-h-[50px] w-full items-center justify-center rounded-full bg-[#F72585] text-lg uppercase text-[#080808] hover:opacity-95"
              >
                СОХРАНИТЬ ВЫБОР
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
