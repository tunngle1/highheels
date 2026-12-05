import React, { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Award,
  CheckCircle2,
  ExternalLink,
  KeyRound,
  Lock,
  MessageCircle,
  RefreshCw,
  Send,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import {
  checkCuratorAuthStatus,
  clearCuratorSession,
  getCuratorAuthInfo,
  loginCurator,
  patchMemberLevelOnServer,
  saveMemberAssessmentOnServer,
  setupCuratorPasscode,
} from '../api/levelApi';
import { SKILL_MAP } from '../data/lessons';
import { DANCER_LEVELS } from '../engine/levelEngine';
import {
  CuratorMessage,
  DancerLevelAssessment,
  DifficultyLevel,
  LevelChangeHistoryEntry,
  LevelChangeSource,
  PersonalRoute,
  PracticeSubmission,
  SkillId,
  TelegramUserProfile,
} from '../types/club';
import { getStatusLabel } from './LessonDetailModal';

interface CuratorDrawerProps {
  open: boolean;
  initialMode?: 'chat' | 'studio';
  user: TelegramUserProfile;
  route: PersonalRoute | null;
  levelAssessment: DancerLevelAssessment | null;
  messages: CuratorMessage[];
  submissions: PracticeSubmission[];
  onClose: () => void;
  onSendMessage: (text: string) => void;
  onReviewSubmission: (params: {
    submissionId: string;
    decision: 'approved' | 'revision_needed';
    feedback: string;
    timecodeNote?: string;
  }) => void;
  onUpdateRoute: (params: {
    priorityOrder: SkillId[];
    levelOverrides: Partial<Record<SkillId, DifficultyLevel>>;
    note: string;
  }) => void;
  onChangeMemberLevel: (params: {
    newLevel: DifficultyLevel;
    source: LevelChangeSource;
    reason: string;
    changedBy: string;
    changedByRole: 'member' | 'curator' | 'admin';
    serverAssessment?: DancerLevelAssessment;
    serverHistory?: LevelChangeHistoryEntry[];
  }) => void;
}

export const CuratorDrawer: React.FC<CuratorDrawerProps> = ({
  open,
  initialMode = 'chat',
  user,
  route,
  levelAssessment,
  messages,
  submissions,
  onClose,
  onSendMessage,
  onReviewSubmission,
  onUpdateRoute,
  onChangeMemberLevel,
}) => {
  const [mode, setMode] = useState<'chat' | 'studio'>(initialMode);
  const [draft, setDraft] = useState('');

  // Curator studio local state
  const [priorityOrder, setPriorityOrder] = useState<SkillId[]>(
    route?.prioritySkills ?? [
      'technique',
      'musicality',
      'strength',
      'plasticity',
      'expression',
      'improvisation',
    ]
  );
  const [levelOverrides, setLevelOverrides] = useState<Record<SkillId, DifficultyLevel>>(
    route?.recommendedLevels ?? {
      technique: 1,
      musicality: 2,
      strength: 1,
      plasticity: 2,
      expression: 2,
      improvisation: 1,
    }
  );
  const [overrideNote, setOverrideNote] = useState(
    'Скорректировали приоритеты после проверки видео: усиливаем технику и музыкальные акценты.'
  );
  const [savedNotice, setSavedNotice] = useState(false);

  // Curator/Admin auth & member level override state
  const [curatorStatus, setCuratorStatus] = useState<{
    configured: boolean;
    managedByEnv: boolean;
  } | null>(null);
  const [authInfo, setAuthInfo] = useState(() => getCuratorAuthInfo());
  const [passcodeInput, setPasscodeInput] = useState('');
  const [loginRole, setLoginRole] = useState<'curator' | 'admin'>('curator');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);

  const [targetMemberLevel, setTargetMemberLevel] = useState<DifficultyLevel>(
    levelAssessment?.selected_level ?? route?.baseLevel ?? 2
  );
  const [levelChangeSource, setLevelChangeSource] = useState<LevelChangeSource>('video_diagnostic');
  const [levelChangeReason, setLevelChangeReason] = useState(
    'По итогам проверки видео-диагностики и техники исполнения.'
  );
  const [levelBusy, setLevelBusy] = useState(false);
  const [levelStatusMessage, setLevelStatusMessage] = useState<string | null>(null);
  const [levelError, setLevelError] = useState<string | null>(null);

  const [reviewFeedbackMap, setReviewFeedbackMap] = useState<Record<string, string>>({});

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode, open]);

  useEffect(() => {
    if (route) {
      setPriorityOrder(route.prioritySkills);
      setLevelOverrides(route.recommendedLevels);
    }
  }, [route]);

  useEffect(() => {
    if (levelAssessment) {
      setTargetMemberLevel(levelAssessment.selected_level);
    }
  }, [levelAssessment]);

  useEffect(() => {
    if (!open || mode !== 'studio') return;
    let cancelled = false;
    checkCuratorAuthStatus().then((st) => {
      if (!cancelled) setCuratorStatus(st);
    });
    setAuthInfo(getCuratorAuthInfo());
    return () => {
      cancelled = true;
    };
  }, [open, mode]);

  if (!open) return null;

  const pendingSubmissions = submissions.filter(
    (s) => s.status === 'in_review' || s.status === 'submitted' || s.status === 'revision_needed'
  );

  const movePriority = (index: number, direction: -1 | 1) => {
    const nextIdx = index + direction;
    if (nextIdx < 0 || nextIdx >= priorityOrder.length) return;
    const copy = [...priorityOrder];
    const [item] = copy.splice(index, 1);
    copy.splice(nextIdx, 0, item);
    setPriorityOrder(copy);
  };

  const handleSaveRouteAdjustment = () => {
    onUpdateRoute({
      priorityOrder,
      levelOverrides,
      note: overrideNote.trim() || 'Куратор обновила приоритеты маршрута после диагностики.',
    });
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2600);
  };

  const handleCuratorAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthBusy(true);
    try {
      const staffName = loginRole === 'admin' ? 'Администратор клуба' : user.curatorName;
      if (curatorStatus && !curatorStatus.configured) {
        await setupCuratorPasscode(passcodeInput, user.curatorName);
        setCuratorStatus({ configured: true, managedByEnv: false });
      } else {
        await loginCurator(passcodeInput, loginRole, staffName);
      }
      setPasscodeInput('');
      setAuthInfo(getCuratorAuthInfo());
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Ошибка авторизации.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleApplyMemberLevelChange = async () => {
    if (!levelAssessment) return;
    setLevelError(null);
    setLevelStatusMessage(null);
    setLevelBusy(true);

    const reasonText =
      levelChangeReason.trim() || 'Корректировка уровня по итогам оценки куратора.';
    const actorName = authInfo.displayName || user.curatorName;
    const actorRole = authInfo.role || 'curator';

    try {
      // Гарантируем, что исходная анкета участницы уже сохранена на сервере
      try {
        await saveMemberAssessmentOnServer({
          telegramId: user.telegramId,
          displayName: user.firstName,
          inputs: {
            skill_technique: levelAssessment.skill_technique,
            skill_musicality: levelAssessment.skill_musicality,
            skill_plasticity: levelAssessment.skill_plasticity,
            skill_strength: levelAssessment.skill_strength,
            skill_emotions: levelAssessment.skill_emotions,
            skill_improvisation: levelAssessment.skill_improvisation,
          },
          selected_level: levelAssessment.selected_level,
        });
      } catch {
        // Если запись уже есть или временная сетевая ошибка — переходим к PATCH
      }

      const patched = await patchMemberLevelOnServer({
        telegramId: user.telegramId,
        displayName: user.firstName,
        new_level: targetMemberLevel,
        source: levelChangeSource,
        reason: reasonText,
        useCuratorToken: true,
      });

      onChangeMemberLevel({
        newLevel: targetMemberLevel,
        source: levelChangeSource,
        reason: reasonText,
        changedBy: actorName,
        changedByRole: actorRole,
        serverAssessment: patched.record.assessment,
        serverHistory: patched.record.level_history,
      });
      setLevelStatusMessage(
        `Уровень обновлён до «${DANCER_LEVELS[targetMemberLevel].name}». Запись добавлена в историю, прогресс сохранён.`
      );
    } catch (err) {
      setLevelError(
        err instanceof Error ? err.message : 'Не удалось изменить уровень на сервере.'
      );
    } finally {
      setLevelBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#111111]/65 backdrop-blur-xs sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Сопровождение куратора"
    >
      <div className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-[28px] bg-[#F7F3F2] shadow-club-floating sm:rounded-[28px]">
        {/* Header */}
        <div className="border-b border-[#E7DFE2] bg-white px-5 py-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-[#777174]">
                Сопровождение · {user.curatorHandle}
              </p>
              <h2 className="font-display text-lg uppercase text-[#111111]">
                Куратор {user.curatorName}
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F7F3F2] text-[#111111] hover:bg-[#E7DFE2]"
              aria-label="Закрыть окно куратора"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-1.5 rounded-2xl bg-[#F7F3F2] p-1">
            <button
              type="button"
              onClick={() => setMode('chat')}
              className={`flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl text-xs font-bold transition-colors ${
                mode === 'chat' ? 'bg-[#111111] text-white' : 'text-[#777174] hover:text-[#111111]'
              }`}
            >
              <MessageCircle className="h-3.5 w-3.5" />
              <span>Кураторский чат</span>
            </button>
            <button
              type="button"
              onClick={() => setMode('studio')}
              className={`flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl text-xs font-bold transition-colors ${
                mode === 'studio'
                  ? 'bg-[#F20A83] text-white'
                  : 'text-[#777174] hover:text-[#111111]'
              }`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>Панель куратора (демо)</span>
            </button>
          </div>
        </div>

        {/* Body */}
        {mode === 'chat' ? (
          <>
            <div className="flex-1 space-y-3 overflow-y-auto px-5 py-4">
              <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#E7DFE2] bg-white px-4 py-3 text-xs">
                <span className="text-[#777174]">
                  Основной чат мини-группы проходит в Telegram
                </span>
                <a
                  href={user.curatorChatLink}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-bold text-[#F20A83] whitespace-nowrap hover:underline"
                >
                  <span>Открыть в TG</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>

              {messages.map((msg) => {
                const isMember = msg.sender === 'member';
                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${isMember ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                        isMember
                          ? 'bg-[#111111] text-white'
                          : 'border border-[#E7DFE2] bg-white text-[#111111]'
                      }`}
                    >
                      <p className="text-[11px] font-bold opacity-65">{msg.senderName}</p>
                      <p className="mt-1">{msg.text}</p>
                    </div>
                    <span className="mt-1 px-1 text-[11px] text-[#777174]">{msg.timestamp}</span>
                  </div>
                );
              })}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!draft.trim()) return;
                onSendMessage(draft);
                setDraft('');
              }}
              className="flex items-center gap-2 border-t border-[#E7DFE2] bg-white p-4"
            >
              <input
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Написать вопрос куратору..."
                className="min-h-[46px] flex-1 rounded-full border border-[#E7DFE2] bg-[#F7F3F2] px-4 text-sm text-[#111111] focus:border-[#F20A83] focus:outline-none"
              />
              <button
                type="submit"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#F20A83] text-white transition-colors hover:bg-[#d80774]"
                aria-label="Отправить сообщение куратору"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </>
        ) : (
          <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5">
            <div className="rounded-2xl bg-[#111111] p-4 text-xs text-white/85">
              <p className="font-bold text-[#F4A6C8]">Панель куратора и администратора</p>
              <p className="mt-1 leading-relaxed">
                Проверка отправленных видео, корректировка приоритетов 12-недельного маршрута и
                авторизованное изменение танцевального уровня участницы с сохранением истории.
              </p>
            </div>

            {/* Section 0: Authenticated Curator/Admin Dancer Level Management */}
            {levelAssessment && (
              <div className="rounded-2xl border border-[#E7DFE2] bg-white p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Award className="h-4 w-4 text-[#F20A83]" />
                    <h3 className="text-sm font-bold text-[#111111]">
                      Изменение уровня участницы
                    </h3>
                  </div>
                  <span className="font-mono text-xs font-bold text-[#F20A83]">
                    Текущий: Ур. {levelAssessment.selected_level} (
                    {DANCER_LEVELS[levelAssessment.selected_level].label})
                  </span>
                </div>

                <p className="mt-1 text-xs text-[#777174]">
                  Авторасчёт анкеты: Ур. {levelAssessment.calculated_level} (
                  {DANCER_LEVELS[levelAssessment.calculated_level].label}, ср. балл{' '}
                  {levelAssessment.average_skill_score.toFixed(2)}) — не перезаписывается.
                </p>

                {!authInfo.authenticated ? (
                  <form
                    onSubmit={handleCuratorAuthSubmit}
                    className="mt-3 space-y-2.5 rounded-xl border border-[#E7DFE2] bg-[#F7F3F2] p-3.5"
                  >
                    <div className="flex items-center gap-2 text-xs font-bold text-[#111111]">
                      <Lock className="h-3.5 w-3.5 text-[#F20A83]" />
                      <span>
                        {curatorStatus && !curatorStatus.configured
                          ? 'Первичная настройка кода куратора / администратора'
                          : 'Авторизация куратора или администратора'}
                      </span>
                    </div>
                    <p className="text-[11px] leading-relaxed text-[#777174]">
                      {curatorStatus && !curatorStatus.configured
                        ? 'Задайте секретный код доступа (от 6 символов) — он захешируется на сервере через scrypt для защиты смены уровней.'
                        : 'Введите код доступа куратора/администратора (проверяется на сервере).'}
                    </p>

                    {curatorStatus?.configured && (
                      <div className="grid grid-cols-2 gap-1.5">
                        <button
                          type="button"
                          onClick={() => setLoginRole('curator')}
                          className={`min-h-[36px] rounded-lg text-xs font-bold ${
                            loginRole === 'curator'
                              ? 'bg-[#111111] text-white'
                              : 'border border-[#E7DFE2] bg-white text-[#777174]'
                          }`}
                        >
                          Куратор
                        </button>
                        <button
                          type="button"
                          onClick={() => setLoginRole('admin')}
                          className={`min-h-[36px] rounded-lg text-xs font-bold ${
                            loginRole === 'admin'
                              ? 'bg-[#111111] text-white'
                              : 'border border-[#E7DFE2] bg-white text-[#777174]'
                          }`}
                        >
                          Администратор
                        </button>
                      </div>
                    )}

                    <div className="flex items-center gap-2">
                      <input
                        type="password"
                        value={passcodeInput}
                        onChange={(e) => setPasscodeInput(e.target.value)}
                        placeholder={
                          curatorStatus && !curatorStatus.configured
                            ? 'Новый код доступа (мин. 6 симв.)'
                            : 'Код доступа куратора'
                        }
                        className="min-h-[40px] flex-1 rounded-xl border border-[#E7DFE2] bg-white px-3 text-xs text-[#111111] focus:border-[#F20A83] focus:outline-none"
                      />
                      <button
                        type="submit"
                        disabled={authBusy || passcodeInput.trim().length < 6}
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#111111] px-4 text-xs font-bold text-white hover:bg-[#F20A83] disabled:opacity-40"
                      >
                        <KeyRound className="h-3.5 w-3.5" />
                        <span>
                          {curatorStatus && !curatorStatus.configured ? 'Сохранить' : 'Войти'}
                        </span>
                      </button>
                    </div>
                    {authError && <p className="text-xs font-bold text-[#F04432]">{authError}</p>}
                  </form>
                ) : (
                  <div className="mt-3 space-y-3 rounded-xl border border-[#E7DFE2] bg-[#F7F3F2] p-3.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-[#3D8B68]">
                        Авторизовано: {authInfo.displayName} (
                        {authInfo.role === 'admin' ? 'Администратор' : 'Куратор'})
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          clearCuratorSession();
                          setAuthInfo(getCuratorAuthInfo());
                        }}
                        className="text-[11px] font-semibold text-[#777174] underline hover:text-[#111111]"
                      >
                        Выйти
                      </button>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      {([1, 2, 3] as DifficultyLevel[]).map((lvl) => (
                        <button
                          key={lvl}
                          type="button"
                          onClick={() => setTargetMemberLevel(lvl)}
                          className={`rounded-xl border px-2.5 py-2 text-center text-xs font-bold transition-colors ${
                            targetMemberLevel === lvl
                              ? 'border-[#F20A83] bg-[#F20A83] text-white'
                              : 'border-[#E7DFE2] bg-white text-[#111111] hover:border-[#111111]/40'
                          }`}
                        >
                          <span className="block font-mono text-[10px] opacity-80">УР. {lvl}</span>
                          <span>{DANCER_LEVELS[lvl].label}</span>
                        </button>
                      ))}
                    </div>

                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                      {(
                        [
                          { id: 'video_diagnostic', label: 'Видео-диагностика' },
                          { id: 'curator_recommendation', label: 'Рекомендация куратора' },
                          { id: 'admin_manual', label: 'Ручное (админ)' },
                        ] as { id: LevelChangeSource; label: string }[]
                      ).map((src) => (
                        <button
                          key={src.id}
                          type="button"
                          onClick={() => setLevelChangeSource(src.id)}
                          className={`min-h-[36px] rounded-lg border px-2 text-[11px] font-bold transition-colors ${
                            levelChangeSource === src.id
                              ? 'border-[#111111] bg-[#111111] text-white'
                              : 'border-[#E7DFE2] bg-white text-[#777174]'
                          }`}
                        >
                          {src.label}
                        </button>
                      ))}
                    </div>

                    <input
                      type="text"
                      value={levelChangeReason}
                      onChange={(e) => setLevelChangeReason(e.target.value)}
                      placeholder="Причина изменения уровня (сохранится в истории)..."
                      className="min-h-[40px] w-full rounded-xl border border-[#E7DFE2] bg-white px-3 text-xs text-[#111111] focus:border-[#F20A83] focus:outline-none"
                    />

                    {levelError && <p className="text-xs font-bold text-[#F04432]">{levelError}</p>}
                    {levelStatusMessage && (
                      <p className="text-xs font-bold text-[#3D8B68]">{levelStatusMessage}</p>
                    )}

                    <button
                      type="button"
                      disabled={levelBusy}
                      onClick={handleApplyMemberLevelChange}
                      className="flex min-h-[44px] w-full items-center justify-center rounded-full bg-[#F20A83] px-4 text-xs font-extrabold tracking-wide text-white uppercase hover:bg-[#d80774] disabled:opacity-50"
                    >
                      {levelBusy
                        ? 'Обновляем уровень...'
                        : `Присвоить уровень «${DANCER_LEVELS[targetMemberLevel].name}»`}
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Section 1: Pending video checks */}
            <div className="rounded-2xl border border-[#E7DFE2] bg-white p-4">
              <h3 className="text-sm font-bold text-[#111111]">
                Видео на проверке и доработке ({pendingSubmissions.length})
              </h3>

              {pendingSubmissions.length === 0 ? (
                <p className="mt-2 text-xs text-[#777174]">
                  Сейчас нет видео в очереди на проверку. Отправь любое видео из урока или
                  диагностики, чтобы протестировать обратную связь куратора.
                </p>
              ) : (
                <div className="mt-3 space-y-4">
                  {pendingSubmissions.map((sub) => {
                    const status = getStatusLabel(sub.status);
                    const draftFb =
                      reviewFeedbackMap[sub.id] ??
                      'Отличная работа! Чистая ось и уверенный темп, можно двигаться дальше.';
                    return (
                      <div
                        key={sub.id}
                        className="rounded-xl border border-[#E7DFE2] bg-[#F7F3F2] p-3.5 space-y-2.5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <span className="font-bold text-[#111111]">
                            {sub.videoTitle} (Попытка #{sub.attemptNumber})
                          </span>
                          <span className={`font-bold ${status.colorClass}`}>{status.text}</span>
                        </div>
                        <p className="text-xs text-[#777174]">
                          Комментарий участницы: «{sub.memberComment}»
                        </p>
                        <textarea
                          rows={2}
                          value={draftFb}
                          onChange={(e) =>
                            setReviewFeedbackMap((prev) => ({
                              ...prev,
                              [sub.id]: e.target.value,
                            }))
                          }
                          className="w-full rounded-xl border border-[#E7DFE2] bg-white p-2.5 text-xs text-[#111111] focus:border-[#F20A83] focus:outline-none"
                        />
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                          <button
                            type="button"
                            onClick={() =>
                              onReviewSubmission({
                                submissionId: sub.id,
                                decision: 'approved',
                                feedback: draftFb,
                                timecodeNote: 'Чистое исполнение ключевого акцента и уверенный взгляд',
                              })
                            }
                            className="flex min-h-[42px] items-center justify-center gap-1.5 rounded-full bg-[#3D8B68] px-4 text-xs font-bold text-white hover:opacity-95"
                          >
                            <CheckCircle2 className="h-4 w-4" />
                            <span>Зачесть (+1 к навыку)</span>
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              onReviewSubmission({
                                submissionId: sub.id,
                                decision: 'revision_needed',
                                feedback: draftFb,
                                timecodeNote: 'Додержи паузу на 00:24 и дотяни колено на шаге',
                              })
                            }
                            className="flex min-h-[42px] items-center justify-center gap-1.5 rounded-full border border-[#F04432] bg-white px-4 text-xs font-bold text-[#F04432] hover:bg-[#F04432] hover:text-white"
                          >
                            <RefreshCw className="h-3.5 w-3.5" />
                            <span>На повторную попытку</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Section 2: Route priority & difficulty override */}
            {route && (
              <div className="rounded-2xl border border-[#E7DFE2] bg-white p-4">
                <h3 className="text-sm font-bold text-[#111111]">
                  Корректировка приоритетов и сложности после диагностики
                </h3>
                <p className="mt-1 text-xs text-[#777174]">
                  Измените порядок 6 навыков и стартовый уровень (Ур. 1–3) — алгоритм мгновенно
                  перестроит 12-недельный маршрут.
                </p>

                <div className="mt-4 space-y-2">
                  {priorityOrder.map((skillId, idx) => (
                    <div
                      key={skillId}
                      className="flex items-center justify-between gap-2 rounded-xl border border-[#E7DFE2] bg-[#F7F3F2] px-3 py-2"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="font-mono text-xs font-bold text-[#F20A83]">
                          0{idx + 1}
                        </span>
                        <span className="truncate text-xs font-bold text-[#111111]">
                          {SKILL_MAP[skillId].name}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <div className="flex items-center rounded-lg bg-white p-0.5 border border-[#E7DFE2]">
                          {([1, 2, 3] as DifficultyLevel[]).map((lvl) => (
                            <button
                              key={lvl}
                              type="button"
                              onClick={() =>
                                setLevelOverrides((prev) => ({ ...prev, [skillId]: lvl }))
                              }
                              className={`h-7 w-7 rounded-md text-[11px] font-bold transition-colors ${
                                levelOverrides[skillId] === lvl
                                  ? 'bg-[#111111] text-white'
                                  : 'text-[#777174] hover:text-[#111111]'
                              }`}
                              aria-label={`Уровень ${lvl} для ${SKILL_MAP[skillId].name}`}
                            >
                              {lvl}
                            </button>
                          ))}
                        </div>
                        <button
                          type="button"
                          onClick={() => movePriority(idx, -1)}
                          disabled={idx === 0}
                          className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-[#111111] disabled:opacity-30"
                          aria-label="Повысить приоритет"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => movePriority(idx, 1)}
                          disabled={idx === priorityOrder.length - 1}
                          className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-[#111111] disabled:opacity-30"
                          aria-label="Понизить приоритет"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <textarea
                  rows={2}
                  value={overrideNote}
                  onChange={(e) => setOverrideNote(e.target.value)}
                  className="mt-3 w-full rounded-xl border border-[#E7DFE2] bg-[#F7F3F2] p-3 text-xs text-[#111111] focus:border-[#F20A83] focus:outline-none"
                />

                <button
                  type="button"
                  onClick={handleSaveRouteAdjustment}
                  className="mt-3 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#F20A83] px-5 text-xs font-extrabold tracking-wide text-white uppercase transition-colors hover:bg-[#d80774]"
                >
                  <span>
                    {savedNotice
                      ? 'Маршрут успешно пересчитан!'
                      : 'Применить корректировку маршрута'}
                  </span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
