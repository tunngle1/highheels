import type {
  DancerLevelAssessment,
  DancerLevelInfo,
  DifficultyLevel,
  SkillId,
} from '../types/club.ts';

/**
 * Конфигурируемые пороговые значения определения уровня.
 * Вынесены в конфигурацию для изменения границ без переписывания алгоритма.
 *
 * Правила классификации:
 * - 0 .. <4 (0–3.99)   -> Уровень 1 (Новичок)
 * - 4 .. <8 (4–7.99)   -> Уровень 2 (Средний)
 * - 8 .. 10 (8–10)     -> Уровень 3 (Профи)
 */
export interface LevelThresholdsConfig {
  version: string;
  minScore: number;
  maxScore: number;
  intermediateMin: number; // >= 4.00 -> Средний (2)
  proMin: number; // >= 8.00 -> Профи (3)
}

export const DEFAULT_LEVEL_THRESHOLDS: LevelThresholdsConfig = {
  version: 'hhc-level-1.0',
  minScore: 0,
  maxScore: 10,
  intermediateMin: 4,
  proMin: 8,
};

export const DANCER_LEVELS: Record<DifficultyLevel, DancerLevelInfo> = {
  1: {
    id: 1,
    name: 'НОВИЧОК',
    label: 'Новичок',
    rangeLabel: '0–3.99',
    description:
      'Ты только начинаешь свой путь в High Heels. Впереди много открытий, новых движений и уверенности в себе.',
    routeFocusBullets: [
      'Начальные уроки и базовые движения',
      'Постановка стопы, оси и базовой техники',
      'Плавное и безопасное увеличение сложности',
    ],
  },
  2: {
    id: 2,
    name: 'СРЕДНИЙ',
    label: 'Средний',
    rangeLabel: '4–7.99',
    description:
      'У тебя уже есть база и танцевальный опыт. Пора оттачивать технику, развивать подачу и работать над деталями.',
    routeFocusBullets: [
      'Уроки среднего уровня сложности',
      'Развитие музыкальности и пластики',
      'Более сложные комбинации и качество исполнения',
    ],
  },
  3: {
    id: 3,
    name: 'ПРОФИ',
    label: 'Профи',
    rangeLabel: '8–10',
    description:
      'Ты уверенно владеешь своим телом и танцевальными навыками. Время работать над сложными комбинациями, индивидуальным стилем и мастерством.',
    routeFocusBullets: [
      'Продвинутые уроки и сложная хореография',
      'Работа над индивидуальным стилем',
      'Импровизация и профессиональная подача',
    ],
  },
};

export interface RawSixSkillInputs {
  skill_technique: number | null | undefined;
  skill_musicality: number | null | undefined;
  skill_plasticity: number | null | undefined;
  skill_strength: number | null | undefined;
  skill_emotions: number | null | undefined;
  skill_improvisation: number | null | undefined;
}

export interface ValidatedSixSkillScores {
  skill_technique: number;
  skill_musicality: number;
  skill_plasticity: number;
  skill_strength: number;
  skill_emotions: number;
  skill_improvisation: number;
}

export interface LevelEvaluationResult {
  valid: true;
  scores: ValidatedSixSkillScores;
  rawAverage: number;
  average_skill_score: number;
  calculated_level: DifficultyLevel;
  levelInfo: DancerLevelInfo;
  configVersion: string;
}

export interface LevelEvaluationError {
  valid: false;
  error: string;
  missingFields: string[];
}

export const SKILL_ASSESSMENT_KEYS: readonly (keyof ValidatedSixSkillScores)[] = [
  'skill_technique',
  'skill_musicality',
  'skill_plasticity',
  'skill_strength',
  'skill_emotions',
  'skill_improvisation',
] as const;

export function skillRecordToAssessmentInputs(
  scores: Partial<Record<SkillId, number | null>>
): RawSixSkillInputs {
  return {
    skill_technique: scores.technique ?? null,
    skill_musicality: scores.musicality ?? null,
    skill_plasticity: scores.plasticity ?? null,
    skill_strength: scores.strength ?? null,
    skill_emotions: scores.expression ?? null,
    skill_improvisation: scores.improvisation ?? null,
  };
}

export function assessmentToSkillRecord(
  assessment: ValidatedSixSkillScores
): Record<SkillId, number> {
  return {
    technique: assessment.skill_technique,
    musicality: assessment.skill_musicality,
    plasticity: assessment.skill_plasticity,
    strength: assessment.skill_strength,
    expression: assessment.skill_emotions,
    improvisation: assessment.skill_improvisation,
  };
}

/**
 * Классификация по строгому неокруглённому среднему баллу.
 * Важно: НЕ округляем rawAverage до сравнения с порогами!
 */
export function classifyAverageToLevel(
  rawAverage: number,
  config: LevelThresholdsConfig = DEFAULT_LEVEL_THRESHOLDS
): DifficultyLevel {
  if (!Number.isFinite(rawAverage)) {
    throw new Error('Средний балл должен быть конечным числом');
  }
  if (rawAverage < config.intermediateMin) {
    return 1;
  }
  if (rawAverage < config.proMin) {
    return 2;
  }
  return 3;
}

/**
 * Полная валидация 6 навыков и расчёт уровня.
 * Не присваивает уровень до заполнения всех 6 навыков.
 */
export function evaluateDancerLevel(
  input: RawSixSkillInputs,
  config: LevelThresholdsConfig = DEFAULT_LEVEL_THRESHOLDS
): LevelEvaluationResult | LevelEvaluationError {
  const missingFields: string[] = [];
  const validated = {} as ValidatedSixSkillScores;

  for (const key of SKILL_ASSESSMENT_KEYS) {
    const val = input[key];
    if (val === null || val === undefined || typeof val !== 'number' || !Number.isFinite(val)) {
      missingFields.push(key);
      continue;
    }
    if (val < config.minScore || val > config.maxScore) {
      return {
        valid: false,
        error: `Значение поля ${key} должно быть в диапазоне от ${config.minScore} до ${config.maxScore}.`,
        missingFields: [],
      };
    }
    validated[key] = val;
  }

  if (missingFields.length > 0) {
    return {
      valid: false,
      error: `Необходимо оценить все 6 навыков перед определением уровня (не заполнено: ${missingFields.length}).`,
      missingFields,
    };
  }

  const sum =
    validated.skill_technique +
    validated.skill_musicality +
    validated.skill_plasticity +
    validated.skill_strength +
    validated.skill_emotions +
    validated.skill_improvisation;

  // Точный неокруглённый средний балл используется для классификации
  const rawAverage = sum / 6;
  const calculated_level = classifyAverageToLevel(rawAverage, config);

  // Для аккуратного хранения/отображения усечённый до 2 знаков показатель,
  // гарантирующий отсутствие ложного округления на границах (например 3.998 -> 3.99)
  const average_skill_score = Math.floor(rawAverage * 100 + 1e-9) / 100;

  return {
    valid: true,
    scores: validated,
    rawAverage,
    average_skill_score,
    calculated_level,
    levelInfo: DANCER_LEVELS[calculated_level],
    configVersion: config.version,
  };
}

/**
 * Формирует запись оценки уровня для БД, строго разделяя calculated_level и selected_level.
 */
export function buildDancerLevelAssessment(
  evaluation: LevelEvaluationResult,
  selectedLevel?: DifficultyLevel,
  updatedAtIso?: string
): DancerLevelAssessment {
  const chosen: DifficultyLevel =
    selectedLevel === 1 || selectedLevel === 2 || selectedLevel === 3
      ? selectedLevel
      : evaluation.calculated_level;

  return {
    skill_technique: evaluation.scores.skill_technique,
    skill_musicality: evaluation.scores.skill_musicality,
    skill_plasticity: evaluation.scores.skill_plasticity,
    skill_strength: evaluation.scores.skill_strength,
    skill_emotions: evaluation.scores.skill_emotions,
    skill_improvisation: evaluation.scores.skill_improvisation,
    average_skill_score: evaluation.average_skill_score,
    calculated_level: evaluation.calculated_level,
    selected_level: chosen,
    level_was_changed: chosen !== evaluation.calculated_level,
    level_updated_at: updatedAtIso ?? new Date().toISOString(),
  };
}
