import React, { useEffect, useState } from 'react';
import {
  Bookmark,
  Check,
  CheckCircle2,
  Clock,
  Film,
  Pause,
  Play,
  RefreshCw,
  Send,
  Upload,
  X,
} from 'lucide-react';
import { SKILL_MAP } from '../data/lessons';
import { Lesson, PracticeSubmission, SubmissionStatus } from '../types/club';
import { EditorialVisual } from './EditorialVisual';

interface LessonDetailModalProps {
  lesson: Lesson | null;
  assignedWeeks: number[];
  isWatched: boolean;
  isSaved: boolean;
  submissions: PracticeSubmission[];
  onClose: () => void;
  onToggleWatched: (lessonId: string) => void;
  onToggleSaved: (lessonId: string) => void;
  onSubmitPractice: (params: {
    type: 'practice';
    lessonId: string;
    weekNumber?: number;
    videoTitle: string;
    videoSourceType: 'file' | 'link' | 'demo';
    videoUrl?: string;
    memberComment: string;
  }) => void;
}

export function getStatusLabel(status: SubmissionStatus): { text: string; colorClass: string } {
  switch (status) {
    case 'approved':
      return { text: 'Зачтено куратором', colorClass: 'text-[#3D8B68]' };
    case 'revision_needed':
      return { text: 'Нужна повторная попытка', colorClass: 'text-[#F04432]' };
    case 'in_review':
      return { text: 'На проверке у куратора', colorClass: 'text-[#F20A83]' };
    case 'submitted':
      return { text: 'Отправлено', colorClass: 'text-[#111111]' };
    default:
      return { text: 'Практика не отправлена', colorClass: 'text-[#777174]' };
  }
}

export const LessonDetailModal: React.FC<LessonDetailModalProps> = ({
  lesson,
  assignedWeeks,
  isWatched,
  isSaved,
  submissions,
  onClose,
  onToggleWatched,
  onToggleSaved,
  onSubmitPractice,
}) => {
  const [activeChapterIdx, setActiveChapterIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progressPct, setProgressPct] = useState(14);
  const [showSubmitForm, setShowSubmitForm] = useState(false);
  const [fileName, setFileName] = useState('');
  const [videoPreviewUrl, setVideoPreviewUrl] = useState<string | undefined>(undefined);
  const [videoLink, setVideoLink] = useState('');
  const [comment, setComment] = useState('');

  useEffect(() => {
    setActiveChapterIdx(0);
    setIsPlaying(false);
    setProgressPct(14);
    setShowSubmitForm(false);
    setFileName('');
    setVideoPreviewUrl(undefined);
    setVideoLink('');
    setComment('');
  }, [lesson?.id]);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setProgressPct((prev) => {
        if (prev >= 100) {
          setIsPlaying(false);
          return 100;
        }
        return prev + 1.5;
      });
    }, 500);
    return () => window.clearInterval(timer);
  }, [isPlaying]);

  if (!lesson) return null;

  const skill = SKILL_MAP[lesson.skillId];
  const lessonSubmissions = submissions.filter(
    (s) => s.type === 'practice' && s.lessonId === lesson.id
  );
  const latestSubmission = lessonSubmissions[0];
  const latestStatus = getStatusLabel(latestSubmission?.status ?? 'not_submitted');

  const handleFilePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    setVideoPreviewUrl(URL.createObjectURL(file));
  };

  const handlePracticeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmitPractice({
      type: 'practice',
      lessonId: lesson.id,
      weekNumber: assignedWeeks[0],
      videoTitle:
        fileName ||
        (videoLink
          ? `Практика ${lesson.issueCode} (ссылка)`
          : `Практика ${lesson.issueCode} — ${lesson.title.slice(0, 28)}`),
      videoSourceType: fileName ? 'file' : videoLink ? 'link' : 'demo',
      videoUrl: videoPreviewUrl || videoLink || undefined,
      memberComment:
        comment.trim() || 'Отправляю видео практического задания на проверку куратору.',
    });
    setShowSubmitForm(false);
    setFileName('');
    setVideoPreviewUrl(undefined);
    setVideoLink('');
    setComment('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#111111]/65 backdrop-blur-xs sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={lesson.title}
    >
      <div className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-[28px] bg-[#F7F3F2] shadow-club-floating sm:rounded-[28px]">
        {/* Modal sticky header */}
        <div className="flex items-center justify-between border-b border-[#E7DFE2] bg-white px-5 py-3.5">
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-[#777174]">
              {skill.name} · {lesson.levelLabel} · {lesson.issueCode}
            </p>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => onToggleSaved(lesson.id)}
              className={`flex h-10 w-10 items-center justify-center rounded-full transition-colors ${
                isSaved
                  ? 'bg-[#F20A83] text-white'
                  : 'bg-[#F7F3F2] text-[#111111] hover:bg-[#E7DFE2]'
              }`}
              aria-label={isSaved ? 'Убрать из избранного' : 'Сохранить в избранное'}
            >
              <Bookmark className="h-4 w-4" fill={isSaved ? 'currentColor' : 'none'} />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F7F3F2] text-[#111111] transition-colors hover:bg-[#E7DFE2]"
              aria-label="Закрыть урок"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-6">
          {/* Interactive editorial video player */}
          <div className="overflow-hidden rounded-[20px] bg-[#111111] text-white shadow-club-card">
            <div className="relative h-52 sm:h-60">
              <EditorialVisual
                theme={lesson.visualTheme}
                code={lesson.issueCode}
                sublabel={`${lesson.durationMinutes} мин · ${lesson.bpm}`}
                headline={lesson.chapters[activeChapterIdx]?.title}
                variant="lesson"
                className="h-full w-full"
              />
              <button
                type="button"
                onClick={() => setIsPlaying((p) => !p)}
                className="absolute inset-0 z-20 flex items-center justify-center bg-black/20 transition-colors hover:bg-black/30"
                aria-label={isPlaying ? 'Пауза' : 'Воспроизвести урок'}
              >
                <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#F20A83] text-white shadow-club-floating transition-transform active:scale-95">
                  {isPlaying ? <Pause className="h-7 w-7" /> : <Play className="ml-1 h-7 w-7" />}
                </span>
              </button>
            </div>

            {/* Progress scrub bar */}
            <div className="bg-[#111111] px-4 py-3">
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/15">
                <div
                  className="h-full rounded-full bg-[#F20A83] transition-all duration-300"
                  style={{ width: `${Math.min(100, progressPct)}%` }}
                />
              </div>
              <div className="mt-2 flex items-center justify-between text-[11px] text-white/70 font-mono tabular-nums">
                <span>
                  Глава {activeChapterIdx + 1}/{lesson.chapters.length}:{' '}
                  {lesson.chapters[activeChapterIdx]?.timecode}
                </span>
                <span>{isPlaying ? 'Идёт воспроизведение' : 'Пауза'}</span>
              </div>
            </div>
          </div>

          {/* Title & metadata */}
          <div>
            {assignedWeeks.length > 0 && (
              <p className="text-xs font-bold text-[#F20A83]">
                Назначен в твоём маршруте · Неделя {assignedWeeks.join(', ')}
              </p>
            )}
            <h2 className="font-display mt-1 text-xl uppercase text-[#111111] sm:text-2xl text-balance">
              {lesson.title}
            </h2>
            <p className="mt-1.5 text-sm text-[#777174]">{lesson.description}</p>

            <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#777174]">
              <span>Преподаватель: {lesson.teacher}</span>
              <span aria-hidden="true">·</span>
              <span>Длительность: {lesson.durationMinutes} мин</span>
              <span aria-hidden="true">·</span>
              <span>Каблук: {lesson.heelsHeight}</span>
            </div>
          </div>

          {/* Chapters list */}
          <div className="rounded-2xl border border-[#E7DFE2] bg-white p-4">
            <h3 className="text-xs font-bold tracking-wider text-[#777174] uppercase">
              Структура урока по таймкодам
            </h3>
            <div className="mt-3 divide-y divide-[#E7DFE2]">
              {lesson.chapters.map((ch, idx) => {
                const active = idx === activeChapterIdx;
                return (
                  <button
                    key={ch.timecode}
                    type="button"
                    onClick={() => {
                      setActiveChapterIdx(idx);
                      setProgressPct(Math.round(((idx + 0.3) / lesson.chapters.length) * 100));
                      setIsPlaying(true);
                    }}
                    className="flex min-h-[46px] w-full items-center justify-between gap-3 py-2 text-left transition-colors hover:text-[#F20A83]"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`font-mono text-xs font-semibold tabular-nums ${
                          active ? 'text-[#F20A83]' : 'text-[#777174]'
                        }`}
                      >
                        {ch.timecode}
                      </span>
                      <span
                        className={`truncate text-sm ${
                          active ? 'font-bold text-[#111111]' : 'text-[#111111]'
                        }`}
                      >
                        {ch.title}
                      </span>
                    </div>
                    <Clock className="h-3.5 w-3.5 shrink-0 text-[#777174]" />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Indicator 1: Watch status (Explicitly separate from confirmed practice result) */}
          <div className="flex flex-col gap-3 rounded-2xl border border-[#E7DFE2] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-semibold text-[#777174]">Показатель 1 · Изучение материала</p>
              <p className="mt-0.5 text-sm font-bold text-[#111111]">
                {isWatched ? 'Урок отмечен как просмотренный' : 'Урок ещё не просмотрен'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onToggleWatched(lesson.id)}
              className={`flex min-h-[44px] items-center justify-center gap-2 rounded-full px-5 text-xs font-bold whitespace-nowrap transition-colors ${
                isWatched
                  ? 'bg-[#3D8B68] text-white'
                  : 'border border-[#111111] text-[#111111] hover:bg-[#111111] hover:text-white'
              }`}
            >
              <Check className="h-4 w-4" />
              <span>{isWatched ? 'Просмотрено' : 'Отметить просмотренным'}</span>
            </button>
          </div>

          {/* Indicator 2: Practical assignment + criteria + video submission */}
          <div className="rounded-2xl border border-[#E7DFE2] bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-semibold text-[#777174]">
                Показатель 2 · Практика и результат
              </p>
              <span className={`text-xs font-bold ${latestStatus.colorClass}`}>
                {latestStatus.text}
              </span>
            </div>

            <h3 className="mt-2 text-base font-bold text-[#111111]">Практическое задание</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-[#777174]">{lesson.practiceTask}</p>

            <div className="mt-4 border-t border-[#E7DFE2] pt-4">
              <p className="text-xs font-bold text-[#111111]">Критерии зачёта куратором:</p>
              <ul className="mt-2 space-y-1.5">
                {lesson.criteria.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-xs text-[#777174]">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#F20A83]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Submission form or CTA */}
            {!showSubmitForm ? (
              <div className="mt-5">
                <button
                  type="button"
                  onClick={() => setShowSubmitForm(true)}
                  className="flex min-h-[50px] w-full items-center justify-center gap-2 rounded-full bg-[#F20A83] px-6 text-xs font-extrabold tracking-wide text-white uppercase transition-colors hover:bg-[#d80774]"
                >
                  {latestSubmission?.status === 'revision_needed' ? (
                    <>
                      <RefreshCw className="h-4 w-4" />
                      <span>Отправить повторную попытку</span>
                    </>
                  ) : (
                    <>
                      <Film className="h-4 w-4" />
                      <span>
                        {latestSubmission ? 'Загрузить новую попытку видео' : 'Отправить видео-практику куратору'}
                      </span>
                    </>
                  )}
                </button>
              </div>
            ) : (
              <form
                onSubmit={handlePracticeSubmit}
                className="mt-5 space-y-3 rounded-2xl bg-[#F7F3F2] p-4"
              >
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold text-[#111111]">
                    Отправка видео-практики (Попытка #{lessonSubmissions.length + 1})
                  </p>
                  <button
                    type="button"
                    onClick={() => setShowSubmitForm(false)}
                    className="text-xs font-semibold text-[#777174] hover:text-[#111111]"
                  >
                    Отмена
                  </button>
                </div>

                <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-[#777174]/40 bg-white px-4 py-4 text-center hover:border-[#F20A83]">
                  <Upload className="h-5 w-5 text-[#F20A83]" />
                  <span className="mt-1.5 text-xs font-bold text-[#111111]">
                    {fileName || 'Загрузить видео с телефона'}
                  </span>
                  <span className="text-[11px] text-[#777174]">
                    MP4 / MOV · или отправь демо-видео без файла
                  </span>
                  <input
                    type="file"
                    accept="video/*"
                    onChange={handleFilePick}
                    className="hidden"
                  />
                </label>

                {videoPreviewUrl && (
                  <video
                    src={videoPreviewUrl}
                    controls
                    className="max-h-40 w-full rounded-xl bg-black object-contain"
                  />
                )}

                <input
                  type="url"
                  value={videoLink}
                  onChange={(e) => setVideoLink(e.target.value)}
                  placeholder="Или ссылка на видео (Telegram / облако)"
                  className="min-h-[44px] w-full rounded-xl border border-[#E7DFE2] bg-white px-3.5 text-xs text-[#111111] focus:border-[#F20A83] focus:outline-none"
                />

                <textarea
                  rows={2}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Комментарий куратору: что получилось, где нужна подсказка?"
                  className="w-full rounded-xl border border-[#E7DFE2] bg-white p-3 text-xs text-[#111111] focus:border-[#F20A83] focus:outline-none"
                />

                <button
                  type="submit"
                  className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full bg-[#111111] text-xs font-bold text-white uppercase transition-colors hover:bg-[#F20A83]"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>Отправить на проверку</span>
                </button>
              </form>
            )}

            {/* History of submissions and curator feedback */}
            {lessonSubmissions.length > 0 && (
              <div className="mt-5 space-y-3 border-t border-[#E7DFE2] pt-4">
                <p className="text-xs font-bold text-[#111111]">
                  История попыток и разборы куратора ({lessonSubmissions.length})
                </p>
                {lessonSubmissions.map((sub) => {
                  const st = getStatusLabel(sub.status);
                  return (
                    <div
                      key={sub.id}
                      className="rounded-xl border border-[#E7DFE2] bg-[#F7F3F2] p-3.5 text-xs"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-bold text-[#111111]">
                          Попытка #{sub.attemptNumber} · {sub.submittedAt}
                        </span>
                        <span className={`font-bold ${st.colorClass}`}>{st.text}</span>
                      </div>
                      <p className="mt-1 text-[#777174]">
                        {sub.videoTitle} ({sub.durationLabel})
                      </p>
                      {sub.memberComment && (
                        <p className="mt-1.5 text-[#111111]">«{sub.memberComment}»</p>
                      )}
                      {sub.curatorFeedback && (
                        <div className="mt-2.5 rounded-lg bg-white p-3">
                          <p className="font-bold text-[#111111]">
                            Разбор куратора ({sub.curatorName || 'Алина Соколова'}):
                          </p>
                          <p className="mt-1 leading-relaxed text-[#777174]">
                            {sub.curatorFeedback}
                          </p>
                          {sub.curatorTimecodes && sub.curatorTimecodes.length > 0 && (
                            <div className="mt-2 space-y-1 border-t border-[#E7DFE2] pt-2">
                              {sub.curatorTimecodes.map((tc) => (
                                <p key={`${tc.time}-${tc.note}`} className="text-[11px] text-[#111111]">
                                  <span className="font-mono font-bold text-[#F20A83]">
                                    {tc.time}
                                  </span>{' '}
                                  — {tc.note}
                                </p>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
