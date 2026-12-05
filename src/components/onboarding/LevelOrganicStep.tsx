import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Check, SlidersHorizontal } from 'lucide-react';
import { DANCER_LEVELS, type LevelEvaluationResult } from '../../engine/levelEngine';
import { DifficultyLevel } from '../../types/club';
import {
  ChromeY2KStar,
  GlossyBlackDrop,
  OrganicScreenShell,
  OrganicStepHeader,
  OrganicSvgDefs,
} from './OrganicDesignKit';

const LEVEL_VISUALS: Record<
  DifficultyLevel,
  { image: string; motto: string; organicRadius: string; auraShift: number }
> = {
  1: {
    image: '/assets/onboarding/dir_strength.jpg',
    motto: 'База · Опора · Уверенность',
    organicRadius: '34px 18px 36px 20px',
    auraShift: -18,
  },
  2: {
    image: '/assets/onboarding/pink_heels_stage.jpg',
    motto: 'Динамика · Пластика · Стиль',
    organicRadius: '18px 36px 20px 34px',
    auraShift: 0,
  },
  3: {
    image: '/assets/onboarding/dir_expression.jpg',
    motto: 'Сцена · Подача · Мастерство',
    organicRadius: '32px 22px 18px 36px',
    auraShift: 18,
  },
};

interface LevelOrganicStepProps {
  evaluation: LevelEvaluationResult;
  levelViewMode: 'result' | 'choose' | 'confirm';
  pendingManualLevel: DifficultyLevel | null;
  scaleMarkerPercent: number;
  stepIndexLabel: string;
  canCancel?: boolean;
  onConfirmCalculated: () => void;
  onOpenChoose: () => void;
  onPickManualLevel: (lvl: DifficultyLevel) => void;
  onConfirmManualLevel: () => void;
  onBackToResult: () => void;
  onBackToChoose: () => void;
  onBack: () => void;
  onCancel?: () => void;
}

/**
 * ШАГ 4: «ТВОЙ УРОВЕНЬ» (4/7)
 * Композиция: глубокий чёрный couture-фон, диагональная живая розовая metaball-аура,
 * реагирующая на уровень (НОВИЧОК / СРЕДНИЙ / ПРОФИ), крупная органическая фото-эмблема
 * уровня в правом верхнем секторе, хромированная звезда и три уникальных фото-медальона
 * при ручном выборе уровня.
 */
export const LevelOrganicStep: React.FC<LevelOrganicStepProps> = ({
  evaluation,
  levelViewMode,
  pendingManualLevel,
  scaleMarkerPercent,
  stepIndexLabel,
  canCancel,
  onConfirmCalculated,
  onOpenChoose,
  onPickManualLevel,
  onConfirmManualLevel,
  onBackToResult,
  onBackToChoose,
  onBack,
  onCancel,
}) => {
  const showcaseLevel: DifficultyLevel =
    levelViewMode === 'confirm' && pendingManualLevel
      ? pendingManualLevel
      : evaluation.calculated_level;
  const showcaseVisual = LEVEL_VISUALS[showcaseLevel];

  return (
    <OrganicScreenShell backgroundStyle="radial-gradient(circle at 75% 22%, #240917 0%, #080808 58%, #040404 100%)">
      {/* ==================== FULL-SCREEN ORGANIC METABALL CANVAS ==================== */}
      <svg
        viewBox="0 0 430 932"
        preserveAspectRatio="xMidYMid slice"
        className="pointer-events-none absolute inset-0 h-full w-full"
      >
        <OrganicSvgDefs prefix="hhc-l4">
          {/* Скульптурная органическая маска эмблемы уровня (правый верх) */}
          <clipPath id="hhc-l4-totem-mask">
            <path d="M 326 62 C 392 50, 446 98, 444 172 C 442 246, 386 298, 318 286 C 254 274, 232 214, 246 146 C 258 88, 286 70, 326 62 Z" />
          </clipPath>
        </OrganicSvgDefs>

        {/* LAYER 1: Диагональная Hot Pink аура, меняющая положение под уровень */}
        <motion.g
          animate={{ y: showcaseVisual.auraShift }}
          transition={{ type: 'spring', stiffness: 160, damping: 24 }}
        >
          <path
            transform="translate(0, 10)"
            d="M 164 -60
               L 510 -60
               L 510 472
               C 436 518, 356 468, 294 402
               C 234 338, 174 344, 114 396
               C 54 448, -14 484, -70 462
               L -70 304
               C 14 276, 86 276, 150 226
               C 214 176, 206 34, 164 -60 Z"
            fill="#8C0D4A"
            opacity="0.18"
          />
          <path
            d="M 164 -60
               L 510 -60
               L 510 472
               C 436 518, 356 468, 294 402
               C 234 338, 174 344, 114 396
               C 54 448, -14 484, -70 462
               L -70 304
               C 14 276, 86 276, 150 226
               C 214 176, 206 34, 164 -60 Z"
            fill="url(#hhc-l4-hot-pink-3d)"
          />
          <circle cx="236" cy="288" r="52" fill="#F72585" />
          <circle cx="56" cy="412" r="56" fill="#F72585" />
          <path
            d="M 218 42 C 216 106, 204 166, 168 214"
            fill="none"
            stroke="rgba(247,240,242,0.44)"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <ellipse
            cx="374"
            cy="354"
            rx="54"
            ry="22"
            fill="url(#hhc-l4-pink-sheen)"
            transform="rotate(-24 374 354)"
          />
        </motion.g>

        {/* LAYER 2: Нижняя молочно-розовая волна в правом нижнем углу для контраста */}
        <path
          d="M 510 660
             C 424 686, 368 754, 336 822
             C 306 886, 254 924, 198 990
             L 510 990 Z"
          fill="url(#hhc-l4-soft-milk)"
          opacity="0.16"
        />

        {/* LAYER 3: Фото-тотем текущего уровня (в режимах result и confirm) */}
        {levelViewMode !== 'choose' && (
          <motion.g
            key={showcaseLevel}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{
              opacity: { duration: 0.3 },
              scale: { type: 'spring', stiffness: 260, damping: 22 },
            }}
            style={{ transformOrigin: '344px 174px' }}
          >
            <path
              d="M 326 62 C 392 50, 446 98, 444 172 C 442 246, 386 298, 318 286 C 254 274, 232 214, 246 146 C 258 88, 286 70, 326 62 Z"
              fill="#080808"
            />
            <g clipPath="url(#hhc-l4-totem-mask)">
              <image
                href={showcaseVisual.image}
                x="232"
                y="54"
                width="224"
                height="246"
                preserveAspectRatio="xMidYMin slice"
              />
            </g>
            <path
              d="M 326 62 C 392 50, 446 98, 444 172 C 442 246, 386 298, 318 286 C 254 274, 232 214, 246 146 C 258 88, 286 70, 326 62 Z"
              fill="none"
              stroke="#F72585"
              strokeWidth="9"
              strokeOpacity="0.32"
            />
            <path
              d="M 326 62 C 392 50, 446 98, 444 172 C 442 246, 386 298, 318 286 C 254 274, 232 214, 246 146 C 258 88, 286 70, 326 62 Z"
              fill="none"
              stroke="#F7F0F2"
              strokeWidth="3"
            />
          </motion.g>
        )}

        {/* LAYER 4: Хромированная Y2K-звезда и чёрная глянцевая капля */}
        <ChromeY2KStar prefix="hhc-l4" x={262} y={268} scale={0.8} baseRotate={-10} />
        <GlossyBlackDrop prefix="hhc-l4" x={392} y={392} scale={0.68} rotate={18} />
      </svg>

      {/* ==================== TOP BAR ==================== */}
      <OrganicStepHeader
        stepIndexLabel={stepIndexLabel}
        logoTone="light"
        counterTone="light"
        canCancel={canCancel}
        onBack={onBack}
        onCancel={onCancel}
      />

      {/* ==================== MAIN CONTENT AREA ==================== */}
      <div className="relative z-20 flex-1 overflow-y-auto overscroll-y-contain px-5 pt-3 pb-2">
        <AnimatePresence mode="wait">
          {/* ---------- MODE 1: АВТОМАТИЧЕСКИЙ РЕЗУЛЬТАТ ---------- */}
          {levelViewMode === 'result' && (
            <motion.div
              key="result"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="space-y-3.5"
            >
              <div className="max-w-[235px]">
                <p className="font-mono text-[10.5px] font-extrabold tracking-[0.14em] text-[#F7F0F2] uppercase [text-shadow:0_2px_12px_rgba(8,8,8,0.65)]">
                  УРОВЕНЬ {evaluation.calculated_level} ИЗ 3 · АВТОРАСЧЁТ
                </p>
                <h1 className="font-display mt-1.5 text-[38px] leading-[0.86] uppercase text-[#F7F0F2] [text-shadow:0_2px_12px_rgba(8,8,8,0.65)] sm:text-[42px]">
                  ТВОЙ УРОВЕНЬ —
                  <br />
                  <span className="mt-1 inline-block rounded-[14px] bg-[#080808] px-3 py-1 text-[#F72585] shadow-[0_6px_18px_rgba(8,8,8,0.45)] [text-shadow:none]">
                    {DANCER_LEVELS[evaluation.calculated_level].name}
                  </span>
                </h1>
                <p className="mt-1.5 text-[11.5px] font-bold text-[#F7F0F2] [text-shadow:0_1px_8px_rgba(8,8,8,0.75)]">
                  {showcaseVisual.motto}
                </p>
              </div>

              {/* Средний балл + визуальная шкала уровней 0–3.99 | 4–7.99 | 8–10 */}
              <div
                style={{ borderRadius: '30px 18px 30px 18px' }}
                className="border border-[#F7F0F2]/18 bg-[#080808]/92 p-4"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-xs font-bold text-[#F5DDE7]/80">
                    Средний балл по 6 навыкам
                  </span>
                  <span className="font-display text-[32px] leading-none text-[#F7F0F2] tabular-nums">
                    {evaluation.average_skill_score.toFixed(2)}
                    <span className="font-mono text-xs text-[#F5DDE7]/60"> / 10</span>
                  </span>
                </div>

                {/* Визуальная шкала с точным маркером */}
                <div className="relative mt-3.5">
                  <div className="flex h-3.5 w-full overflow-hidden rounded-full bg-[#F7F0F2]/15">
                    <div
                      className={`h-full border-r border-[#080808] ${
                        evaluation.calculated_level === 1 ? 'bg-[#F72585]' : 'bg-[#F7F0F2]/25'
                      }`}
                      style={{ width: '40%' }}
                    />
                    <div
                      className={`h-full border-r border-[#080808] ${
                        evaluation.calculated_level === 2 ? 'bg-[#F72585]' : 'bg-[#F7F0F2]/25'
                      }`}
                      style={{ width: '40%' }}
                    />
                    <div
                      className={`h-full ${
                        evaluation.calculated_level === 3 ? 'bg-[#F72585]' : 'bg-[#F7F0F2]/25'
                      }`}
                      style={{ width: '20%' }}
                    />
                  </div>
                  <div
                    className="absolute -top-1 h-5.5 w-2.5 -translate-x-1/2 rounded-full border-2 border-[#080808] bg-[#F7F0F2] shadow-[0_0_14px_rgba(247,37,133,0.95)]"
                    style={{ left: `${scaleMarkerPercent}%` }}
                    aria-hidden="true"
                  />
                </div>

                <div className="mt-2 grid grid-cols-10 text-[10px] font-bold">
                  <div className="col-span-4 text-left">
                    <p
                      className={
                        evaluation.calculated_level === 1 ? 'text-[#F72585]' : 'text-[#F5DDE7]/60'
                      }
                    >
                      Новичок
                    </p>
                    <p className="font-mono text-[9.5px] text-[#F5DDE7]/45">0–3.99</p>
                  </div>
                  <div className="col-span-4 text-center">
                    <p
                      className={
                        evaluation.calculated_level === 2 ? 'text-[#F72585]' : 'text-[#F5DDE7]/60'
                      }
                    >
                      Средний
                    </p>
                    <p className="font-mono text-[9.5px] text-[#F5DDE7]/45">4–7.99</p>
                  </div>
                  <div className="col-span-2 text-right">
                    <p
                      className={
                        evaluation.calculated_level === 3 ? 'text-[#F72585]' : 'text-[#F5DDE7]/60'
                      }
                    >
                      Профи
                    </p>
                    <p className="font-mono text-[9.5px] text-[#F5DDE7]/45">8–10</p>
                  </div>
                </div>
              </div>

              {/* Молочно-розовый editorial манифест уровня */}
              <div
                style={{ borderRadius: '20px 32px 20px 32px' }}
                className="bg-[#F7F0F2] p-4 text-[#080808] shadow-[0_12px_30px_rgba(8,8,8,0.45)]"
              >
                <p className="text-[13px] font-extrabold leading-relaxed">
                  {DANCER_LEVELS[evaluation.calculated_level].description}
                </p>
                <ul className="mt-2.5 space-y-1.5 border-t border-[#080808]/12 pt-2.5 text-xs">
                  {DANCER_LEVELS[evaluation.calculated_level].routeFocusBullets.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#F72585] text-[#F7F0F2]">
                        <Check className="h-2.5 w-2.5" strokeWidth={3} />
                      </span>
                      <span className="font-bold leading-snug text-[#080808]">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <p className="pt-0.5 text-center text-[13.5px] font-extrabold text-[#F7F0F2]">
                Согласна со своим уровнем?
              </p>
            </motion.div>
          )}

          {/* ---------- MODE 2: ТРИ СКУЛЬПТУРНЫХ ВИЗУАЛЬНЫХ ОБЪЕКТА УРОВНЕЙ ---------- */}
          {levelViewMode === 'choose' && (
            <motion.div
              key="choose"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="space-y-3"
            >
              <div>
                <p className="font-mono text-[10.5px] font-extrabold tracking-[0.14em] text-[#F7F0F2] uppercase [text-shadow:0_2px_12px_rgba(8,8,8,0.65)]">
                  РУЧНОЙ ВЫБОР УРОВНЯ
                </p>
                <h1 className="font-display mt-1 text-[38px] leading-[0.86] uppercase text-[#F7F0F2] [text-shadow:0_2px_12px_rgba(8,8,8,0.65)]">
                  ВЫБЕРИ СВОЙ
                  <br />
                  <span className="mt-1 inline-block rounded-[14px] bg-[#080808] px-3 py-1 text-[#F72585] shadow-[0_6px_18px_rgba(8,8,8,0.45)] [text-shadow:none]">
                    УРОВЕНЬ
                  </span>
                </h1>
                <p className="mt-1.5 text-xs font-semibold leading-snug text-[#F7F0F2] [text-shadow:0_1px_8px_rgba(8,8,8,0.75)]">
                  Можешь выбрать любой из трёх уровней. Результат алгоритма сохранится для куратора,
                  а программа сразу подстроится под твой выбор.
                </p>
              </div>

              <div className="space-y-3 pt-1">
                {([1, 2, 3] as DifficultyLevel[]).map((lvl) => {
                  const info = DANCER_LEVELS[lvl];
                  const vis = LEVEL_VISUALS[lvl];
                  const isAuto = lvl === evaluation.calculated_level;

                  return (
                    <motion.button
                      key={lvl}
                      type="button"
                      whileTap={{ scale: 0.98 }}
                      onClick={() => onPickManualLevel(lvl)}
                      style={{ borderRadius: vis.organicRadius }}
                      className={`group flex w-full items-center gap-3.5 border-2 p-3 text-left transition-colors ${
                        isAuto
                          ? 'border-[#F72585] bg-[#080808]/92 text-[#F7F0F2] shadow-[0_8px_24px_rgba(247,37,133,0.34)]'
                          : 'border-[#F7F0F2]/18 bg-[#080808]/88 text-[#F7F0F2] hover:border-[#F72585]'
                      }`}
                    >
                      {/* Органический фото-медальон уровня */}
                      <div
                        className="relative h-20 w-20 shrink-0 overflow-hidden border-2 border-[#F7F0F2]/30"
                        style={{
                          borderRadius:
                            lvl === 1
                              ? '44% 56% 48% 52% / 54% 44% 56% 46%'
                              : lvl === 2
                              ? '56% 44% 52% 48% / 44% 56% 46% 54%'
                              : '48% 52% 42% 58% / 58% 46% 54% 42%',
                        }}
                      >
                        <img
                          src={vis.image}
                          alt={info.name}
                          className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#080808]/60 via-transparent to-transparent" />
                        <span className="font-display absolute bottom-1 left-2 text-xs text-[#F7F0F2]">
                          0{lvl}
                        </span>
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-[10px] font-extrabold text-[#F5DDE7]/70">
                            УР. {lvl} · {info.rangeLabel}
                          </span>
                          {isAuto && (
                            <span className="rounded-full bg-[#F72585] px-2 py-0.5 font-mono text-[9.5px] font-extrabold text-[#F7F0F2] uppercase">
                              По расчёту
                            </span>
                          )}
                        </div>
                        <p className="font-display mt-0.5 text-[24px] leading-none uppercase text-[#F7F0F2]">
                          {info.name}
                        </p>
                        <p className="mt-1 line-clamp-2 text-[11px] font-medium leading-snug text-[#F5DDE7]/80">
                          {info.description}
                        </p>
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </motion.div>
          )}

          {/* ---------- MODE 3: ПОДТВЕРЖДЕНИЕ РУЧНОГО ВЫБОРА ---------- */}
          {levelViewMode === 'confirm' && pendingManualLevel && (
            <motion.div
              key="confirm"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="flex min-h-[380px] flex-col justify-end pt-12"
            >
              <div
                style={{ borderRadius: '34px 20px 34px 20px' }}
                className="border-2 border-[#F72585] bg-[#080808]/92 p-5 text-[#F7F0F2] shadow-[0_14px_34px_rgba(247,37,133,0.3)]"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#F72585] text-[#F7F0F2]">
                  <SlidersHorizontal className="h-5 w-5" />
                </div>
                <h2 className="font-display mt-3.5 text-[30px] leading-[0.92] uppercase text-[#F7F0F2]">
                  ТЫ ВЫБРАЛА УРОВЕНЬ{' '}
                  <span className="text-[#F72585]">
                    {DANCER_LEVELS[pendingManualLevel].name}
                  </span>
                  .
                  <br />
                  ПРОДОЛЖИТЬ?
                </h2>
                <p className="mt-2.5 text-xs font-medium leading-relaxed text-[#F5DDE7]/85">
                  {DANCER_LEVELS[pendingManualLevel].description}
                </p>
                <div className="mt-3.5 rounded-2xl border border-[#F7F0F2]/12 bg-[#F7F0F2]/8 p-3 text-[11.5px] text-[#F5DDE7]/90">
                  <p className="font-extrabold text-[#F72585]">Как это повлияет на маршрут:</p>
                  <p className="mt-1 leading-relaxed">
                    12-недельная программа построится от уровня{' '}
                    <strong className="text-[#F7F0F2]">
                      {DANCER_LEVELS[pendingManualLevel].label} (Ур. {pendingManualLevel})
                    </strong>
                    , а авторасчёт ({DANCER_LEVELS[evaluation.calculated_level].label}) останется
                    для куратора отдельно.
                  </p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ==================== BOTTOM ACTIONS ==================== */}
      <div className="relative z-20 px-5 pt-2 pb-6 pb-safe">
        {levelViewMode === 'result' && (
          <div className="space-y-2">
            <motion.button
              type="button"
              whileTap={{ scale: 0.98 }}
              onClick={onConfirmCalculated}
              className="font-display flex min-h-[54px] w-full items-center justify-center gap-2 rounded-full bg-[#F72585] px-6 text-[20px] tracking-[0.02em] uppercase text-[#080808] shadow-[0_10px_28px_rgba(247,37,133,0.46)] hover:opacity-95"
            >
              <span>ДА, ЭТО МОЙ УРОВЕНЬ</span>
              <ArrowRight className="h-5 w-5" strokeWidth={2.5} />
            </motion.button>
            <button
              type="button"
              onClick={onOpenChoose}
              className="flex min-h-[44px] w-full items-center justify-center rounded-full border border-[#F7F0F2]/28 bg-[#F7F0F2]/8 px-6 text-xs font-extrabold text-[#F7F0F2] transition-colors hover:border-[#F72585] hover:text-[#F5DDE7]"
            >
              Хочу изменить уровень
            </button>
          </div>
        )}

        {levelViewMode === 'choose' && (
          <button
            type="button"
            onClick={onBackToResult}
            className="flex min-h-[48px] w-full items-center justify-center rounded-full border border-[#F7F0F2]/28 bg-[#F7F0F2]/10 px-6 text-xs font-extrabold text-[#F7F0F2] hover:border-[#F72585]"
          >
            Вернуться к моему результату
          </button>
        )}

        {levelViewMode === 'confirm' && pendingManualLevel && (
          <div className="space-y-2">
            <motion.button
              type="button"
              whileTap={{ scale: 0.98 }}
              onClick={onConfirmManualLevel}
              className="font-display flex min-h-[54px] w-full items-center justify-center gap-2 rounded-full bg-[#F72585] px-6 text-[20px] tracking-[0.02em] uppercase text-[#080808] shadow-[0_10px_28px_rgba(247,37,133,0.46)] hover:opacity-95"
            >
              <span>ПОДТВЕРДИТЬ</span>
              <ArrowRight className="h-5 w-5" strokeWidth={2.5} />
            </motion.button>
            <button
              type="button"
              onClick={onBackToChoose}
              className="flex min-h-[44px] w-full items-center justify-center rounded-full border border-[#F7F0F2]/28 bg-[#F7F0F2]/8 px-6 text-xs font-extrabold text-[#F7F0F2] hover:border-[#F72585]"
            >
              Вернуться к выбору
            </button>
          </div>
        )}
      </div>
    </OrganicScreenShell>
  );
};
