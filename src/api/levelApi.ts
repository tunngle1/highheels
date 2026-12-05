import type {
  DancerLevelAssessment,
  DifficultyLevel,
  LevelChangeHistoryEntry,
  LevelChangeSource,
} from '../types/club';
import type { LevelEvaluationResult, RawSixSkillInputs } from '../engine/levelEngine';

// Токены хранятся строго в памяти JS (не в localStorage / sessionStorage)
let memberSessionToken: string | null = null;
let curatorSessionToken: string | null = null;
let curatorSessionRole: 'curator' | 'admin' | null = null;
let curatorSessionName: string | null = null;

export function getCuratorAuthInfo() {
  return {
    authenticated: Boolean(curatorSessionToken),
    role: curatorSessionRole,
    displayName: curatorSessionName,
  };
}

export function clearCuratorSession() {
  curatorSessionToken = null;
  curatorSessionRole = null;
  curatorSessionName = null;
}

export async function ensureMemberSession(
  telegramId: string,
  displayName: string
): Promise<string | null> {
  try {
    const res = await fetch('/api/session/issue', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ telegramId, displayName }),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { token: string };
    memberSessionToken = data.token;
    return data.token;
  } catch {
    return null;
  }
}

export async function evaluateLevelOnServer(
  inputs: RawSixSkillInputs
): Promise<LevelEvaluationResult> {
  const res = await fetch('/api/level/evaluate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(inputs),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error || 'Не удалось рассчитать уровень на сервере.');
  }
  return data as LevelEvaluationResult;
}

export async function fetchMemberAssessment(telegramId: string, displayName: string): Promise<{
  assessment: DancerLevelAssessment;
  level_history: LevelChangeHistoryEntry[];
} | null> {
  try {
    const token = memberSessionToken || (await ensureMemberSession(telegramId, displayName));
    if (!token) return null;
    const res = await fetch(`/api/members/${encodeURIComponent(telegramId)}/assessment`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) return null;
    return (await res.json()) as {
      assessment: DancerLevelAssessment;
      level_history: LevelChangeHistoryEntry[];
    };
  } catch {
    return null;
  }
}

export async function saveMemberAssessmentOnServer(params: {
  telegramId: string;
  displayName: string;
  inputs: RawSixSkillInputs;
  selected_level: DifficultyLevel;
}): Promise<{
  assessment: DancerLevelAssessment;
  level_history: LevelChangeHistoryEntry[];
}> {
  const token =
    memberSessionToken || (await ensureMemberSession(params.telegramId, params.displayName));
  if (!token) {
    throw new Error('Не удалось авторизовать сессию для сохранения оценки.');
  }
  const res = await fetch(`/api/members/${encodeURIComponent(params.telegramId)}/assessment`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      ...params.inputs,
      selected_level: params.selected_level,
    }),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error || 'Не удалось сохранить оценку на сервере.');
  }
  return data as {
    assessment: DancerLevelAssessment;
    level_history: LevelChangeHistoryEntry[];
  };
}

export async function checkCuratorAuthStatus(): Promise<{
  configured: boolean;
  managedByEnv: boolean;
}> {
  const res = await fetch('/api/auth/curator-status');
  if (!res.ok) return { configured: false, managedByEnv: false };
  return (await res.json()) as { configured: boolean; managedByEnv: boolean };
}

export async function setupCuratorPasscode(passcode: string, curatorName: string): Promise<void> {
  const res = await fetch('/api/auth/curator-setup', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ passcode, curatorName }),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error || 'Не удалось настроить код куратора.');
  }
  curatorSessionToken = data.token;
  curatorSessionRole = data.role;
  curatorSessionName = data.displayName;
}

export async function loginCurator(
  passcode: string,
  role: 'curator' | 'admin',
  curatorName: string
): Promise<void> {
  const res = await fetch('/api/auth/curator-login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ passcode, role, curatorName }),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error || 'Неверный код доступа.');
  }
  curatorSessionToken = data.token;
  curatorSessionRole = data.role;
  curatorSessionName = data.displayName;
}

export async function patchMemberLevelOnServer(params: {
  telegramId: string;
  displayName: string;
  new_level: DifficultyLevel;
  source: LevelChangeSource;
  reason: string;
  useCuratorToken?: boolean;
}): Promise<{
  record: {
    assessment: DancerLevelAssessment;
    level_history: LevelChangeHistoryEntry[];
  };
  historyEntry: LevelChangeHistoryEntry;
}> {
  const token = params.useCuratorToken
    ? curatorSessionToken
    : memberSessionToken || (await ensureMemberSession(params.telegramId, params.displayName));

  if (!token) {
    throw new Error(
      params.useCuratorToken
        ? 'Сначала авторизуйтесь как куратор или администратор.'
        : 'Не удалось авторизовать сессию.'
    );
  }

  const res = await fetch(`/api/members/${encodeURIComponent(params.telegramId)}/level`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      new_level: params.new_level,
      source: params.source,
      reason: params.reason,
    }),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error || 'Не удалось обновить уровень на сервере.');
  }
  return data;
}
