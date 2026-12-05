import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import {
  ChromeY2KStar,
  GlossyBlackDrop,
  OrganicScreenShell,
  OrganicStepHeader,
  OrganicSvgDefs,
} from './OrganicDesignKit';

interface WelcomeOrganicStepProps {
  firstName: string;
  cycleNumber: number;
  canCancel?: boolean;
  onCancel?: () => void;
  onStart: () => void;
}

/**
 * ШАГ 0: «OWN YOUR POWER.»
 * Композиция: глубокий чёрный couture-фон, гигантский асимметричный органический фото-портал
 * с портретом в очках, перетекающая сверху-слева вниз-вправо горяче-розовая metaball-корона,
 * капля со сценическими каблуками и хромированные Y2K-звёзды.
 */
export const WelcomeOrganicStep: React.FC<WelcomeOrganicStepProps> = ({
  firstName,
  cycleNumber,
  canCancel,
  onCancel,
  onStart,
}) => {
  const [isMorphingOut, setIsMorphingOut] = useState(false);

  const handleStart = () => {
    if (isMorphingOut) return;
    setIsMorphingOut(true);
    window.setTimeout(() => onStart(), 320);
  };

  return (
    <OrganicScreenShell backgroundStyle="radial-gradient(circle at 75% 25%, #1E0D15 0%, #080808 62%, #050505 100%)">
      {/* ==================== FULL-SCREEN ORGANIC METABALL CANVAS ==================== */}
      <motion.svg
        viewBox="0 0 430 932"
        preserveAspectRatio="xMidYMid meet"
        className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.45 }}
      >
        <OrganicSvgDefs prefix="hhc-w0">
          {/* Гигантская органическая маска главного портрета */}
          <clipPath id="hhc-w0-hero-mask">
            <path d="M 88 44 C 194 -18, 376 -10, 444 96 C 482 158, 474 344, 424 446 C 378 540, 266 568, 174 544 C 74 518, 14 438, 12 316 C 10 198, 22 84, 88 44 Z" />
          </clipPath>

          {/* Вторичная органическая капля — розовые шпильки */}
          <clipPath id="hhc-w0-heels-drop">
            <path d="M 332 456 C 392 444, 456 490, 454 562 C 452 630, 396 676, 332 666 C 272 656, 250 604, 262 544 C 272 492, 294 464, 332 456 Z" />
          </clipPath>

          <linearGradient id="hhc-w0-photo-fade" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#080808" stopOpacity="0.12" />
            <stop offset="68%" stopColor="#080808" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#080808" stopOpacity="0.82" />
          </linearGradient>
        </OrganicSvgDefs>

        {/* LAYER 1: Светлая молочно-розовая подложка в верхнем левом углу для контраста */}
        <motion.path
          d="M -60 -60 L 210 -60 C 176 28, 134 94, 70 132 C 16 164, -18 192, -60 226 Z"
          fill="url(#hhc-w0-soft-milk)"
          animate={isMorphingOut ? { scale: 1.35, opacity: 0 } : { scale: 1, opacity: 1 }}
          transition={{ duration: 0.36 }}
        />

        {/* LAYER 2: Живая розовая metaball-река, обвивающая главный портрет */}
        <motion.g
          filter="url(#hhc-w0-pink-depth)"
          animate={isMorphingOut ? { scale: 1.38, y: -30 } : { scale: 1, y: 0 }}
          transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
          style={{ transformOrigin: '240px 420px' }}
        >
          <g filter="url(#hhc-w0-goo)">
            {/* Основной розовый перелив вдоль левого и нижнего края портрета */}
            <path
              d="M -70 198
                 C 14 152, 74 206, 82 288
                 C 90 364, 102 454, 174 494
                 C 242 532, 344 496, 408 424
                 C 448 380, 474 410, 510 472
                 L 510 676
                 C 440 704, 356 694, 294 648
                 C 226 598, 152 574, 62 576
                 C 2 578, -38 548, -70 508 Z"
              fill="url(#hhc-w0-hot-pink-3d)"
            />

            <motion.circle
              cx="56"
              cy="474"
              r="46"
              fill="#F72585"
              animate={{ cx: [56, 72, 48, 56], cy: [474, 492, 462, 474] }}
              transition={{ duration: 7.4, repeat: Infinity, ease: 'easeInOut' }}
            />

            <motion.ellipse
              cx="236"
              cy="558"
              rx="64"
              ry="40"
              fill="#F72585"
              animate={{ cx: [236, 254, 224, 236], cy: [558, 546, 568, 558] }}
              transition={{ duration: 8.6, repeat: Infinity, ease: 'easeInOut' }}
            />

            <motion.circle
              cx="396"
              cy="650"
              r="42"
              fill="#F72585"
              animate={{ cy: [650, 668, 642, 650] }}
              transition={{ duration: 6.8, repeat: Infinity, ease: 'easeInOut' }}
            />
          </g>

          {/* Глянцевые 3D-блики */}
          <path
            d="M 18 242 C 52 276, 62 342, 64 412"
            fill="none"
            stroke="rgba(247,240,242,0.44)"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <ellipse
            cx="216"
            cy="546"
            rx="52"
            ry="18"
            fill="url(#hhc-w0-pink-sheen)"
            transform="rotate(14 216 546)"
          />
        </motion.g>

        {/* LAYER 3: Главная фотография в органическом портале */}
        <motion.g
          initial={{ scale: 0.96, opacity: 0 }}
          animate={
            isMorphingOut
              ? { scale: 1.08, opacity: 0 }
              : { scale: 1, opacity: 1, y: [0, -4, 0] }
          }
          transition={{
            opacity: { duration: 0.5 },
            scale: { duration: 0.55 },
            y: { duration: 7.5, repeat: Infinity, ease: 'easeInOut' },
          }}
          style={{ transformOrigin: '240px 280px' }}
        >
          <g clipPath="url(#hhc-w0-hero-mask)">
            <image
              href="/assets/onboarding/welcome_sunglasses.jpg"
              x="0"
              y="-12"
              width="454"
              height="590"
              preserveAspectRatio="xMidYMin slice"
            />
            <rect x="0" y="0" width="454" height="580" fill="url(#hhc-w0-photo-fade)" />
          </g>
          <path
            d="M 88 44 C 194 -18, 376 -10, 444 96 C 482 158, 474 344, 424 446 C 378 540, 266 568, 174 544 C 74 518, 14 438, 12 316 C 10 198, 22 84, 88 44 Z"
            fill="none"
            stroke="rgba(247,240,242,0.22)"
            strokeWidth="2"
          />
        </motion.g>

        {/* LAYER 4: Вторичная органическая фото-капля (шпильки в розовом свете) */}
        <motion.g
          initial={{ scale: 0.9, opacity: 0 }}
          animate={
            isMorphingOut
              ? { scale: 1.12, opacity: 0 }
              : { scale: 1, opacity: 1, y: [0, 5, 0] }
          }
          transition={{
            opacity: { duration: 0.55, delay: 0.08 },
            y: { duration: 6.4, repeat: Infinity, ease: 'easeInOut' },
          }}
        >
          <g clipPath="url(#hhc-w0-heels-drop)">
            <image
              href="/assets/onboarding/pink_heels_stage.jpg"
              x="248"
              y="448"
              width="216"
              height="228"
              preserveAspectRatio="xMidYMid slice"
            />
          </g>
          <path
            d="M 332 456 C 392 444, 456 490, 454 562 C 452 630, 396 676, 332 666 C 272 656, 250 604, 262 544 C 272 492, 294 464, 332 456 Z"
            fill="none"
            stroke="#F72585"
            strokeWidth="3"
            filter="url(#hhc-w0-selected-glow)"
          />
        </motion.g>

        {/* LAYER 5: Нижняя скульптурная чёрная волна-сцена под типографику */}
        <path
          d="M -60 546
             C 34 510, 144 532, 212 586
             C 278 638, 344 696, 510 660
             L 510 990 L -60 990 Z"
          fill="url(#hhc-w0-black-gloss)"
        />

        {/* LAYER 6: Хромированные Y2K-звёзды и глянцевая капля */}
        <ChromeY2KStar prefix="hhc-w0" x={368} y={98} scale={1.1} baseRotate={-10} />
        <ChromeY2KStar prefix="hhc-w0" x={66} y={534} scale={0.62} baseRotate={14} />
        <GlossyBlackDrop prefix="hhc-w0" x={118} y={136} scale={0.78} rotate={-16} />
      </motion.svg>

      {/* ==================== TOP BAR ==================== */}
      <OrganicStepHeader
        logoTone="dark"
        counterTone="light"
        showBack={false}
        canCancel={canCancel}
        onCancel={onCancel}
      />

      {/* ==================== BOTTOM EDITORIAL HERO CONTENT ==================== */}
      <div className="relative z-20 mt-auto px-5 pt-4 pb-6">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={isMorphingOut ? { opacity: 0, y: -12 } : { opacity: 1, y: 0 }}
          transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
        >
          <p className="font-mono text-[11px] font-extrabold tracking-[0.14em] text-[#F5DDE7] uppercase">
            ЦИКЛ #{cycleNumber} · {firstName} · 12 НЕДЕЛЬ
          </p>
          <h1 className="font-display mt-2 text-[58px] leading-[0.84] tracking-[-0.02em] uppercase text-[#F7F0F2] sm:text-[64px]">
            OWN YOUR
            <br />
            <span className="text-[#F72585]">POWER.</span>
          </h1>

          <div className="mt-3.5 flex items-end justify-between gap-4">
            <p className="text-[15px] font-extrabold leading-[1.25] text-[#F7F0F2]">
              Танцуй смело.
              <br />
              Двигайся свободно.
              <br />
              Будь собой.
            </p>
            <p className="max-w-[185px] text-right text-[11.5px] font-medium leading-snug text-[#F5DDE7]/80">
              За 2 минуты определим твой уровень и соберём личный 12-недельный маршрут.
            </p>
          </div>
        </motion.div>

        <div className="mt-5 space-y-2.5">
          <motion.button
            type="button"
            onClick={handleStart}
            whileTap={{ scale: 0.98 }}
            className="font-display flex min-h-[56px] w-full items-center justify-center gap-2.5 rounded-full bg-[#F72585] px-6 text-[22px] tracking-[0.02em] uppercase text-[#080808] shadow-[0_10px_28px_rgba(247,37,133,0.46)] transition-opacity hover:opacity-95"
          >
            <span>НАЧАТЬ</span>
            <ArrowRight className="h-5 w-5" strokeWidth={2.6} />
          </motion.button>

          {canCancel && onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="flex min-h-[36px] w-full items-center justify-center text-xs font-bold text-[#F5DDE7]/75 underline underline-offset-4 hover:text-[#F7F0F2]"
            >
              Пропустить
            </button>
          )}
        </div>
      </div>
    </OrganicScreenShell>
  );
};
