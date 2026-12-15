import type {
  CEFRLevel,
  DailyActivityRecord,
  FlashcardItem,
  UserProfile,
} from '../types/linguistics';
import {
  sanitizePreferredTargetLanguage,
  sanitizeUiLanguage,
} from '../config/languages';

export const TOTAL_CURATED_LESSONS = 8;

export function getBrowserTimezone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  } catch {
    return 'UTC';
  }
}

/**
 * Formats a calendar date in the learner's local timezone as YYYY-MM-DD.
 */
export function getLocalDateKey(timeZone?: string, date = new Date()): string {
  try {
    const fmt = new Intl.DateTimeFormat('en-CA', {
      timeZone: timeZone || getBrowserTimezone(),
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
    return fmt.format(date);
  } catch {
    const y = date.getUTCFullYear();
    const m = String(date.getUTCMonth() + 1).padStart(2, '0');
    const d = String(date.getUTCDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }
}

export function getDaysBetweenDateKeys(earlierKey: string, laterKey: string): number {
  if (!earlierKey || !laterKey) return -1;
  const parse = (key: string) => {
    const [y, m, d] = key.split('-').map(Number);
    if (!y || !m || !d) return NaN;
    return Date.UTC(y, m - 1, d);
  };
  const t1 = parse(earlierKey);
  const t2 = parse(laterKey);
  if (Number.isNaN(t1) || Number.isNaN(t2)) return -1;
  return Math.round((t2 - t1) / (24 * 60 * 60 * 1000));
}

/**
 * Computes effective current streak for display:
 * - If user has never completed an activity: 0
 * - If last activity was today or yesterday: preserved streakDays
 * - If a full calendar day was missed (diff >= 2): streak resets to 0
 */
export function getEffectiveStreak(
  storedStreak: number,
  lastActiveDate: string,
  timezone?: string
): number {
  if (!lastActiveDate || storedStreak <= 0) return 0;
  const todayKey = getLocalDateKey(timezone);
  const diff = getDaysBetweenDateKeys(lastActiveDate, todayKey);
  if (diff < 0) return 0;
  if (diff <= 1) return storedStreak;
  return 0;
}

/**
 * Computes next streak state when recording a qualifying learning activity today.
 * Multiple activities on the same calendar day never increment streak more than once.
 */
export function computeNextStreakOnActivity(
  storedStreak: number,
  lastActiveDate: string,
  timezone?: string
): { streakDays: number; lastActiveDate: string } {
  const todayKey = getLocalDateKey(timezone);
  if (!lastActiveDate) {
    return { streakDays: 1, lastActiveDate: todayKey };
  }
  const diff = getDaysBetweenDateKeys(lastActiveDate, todayKey);
  if (diff === 0) {
    return { streakDays: Math.max(1, storedStreak), lastActiveDate: todayKey };
  }
  if (diff === 1) {
    return { streakDays: Math.max(0, storedStreak) + 1, lastActiveDate: todayKey };
  }
  // Missed >= 1 full calendar day -> restart streak at 1
  return { streakDays: 1, lastActiveDate: todayKey };
}

export function createZeroInitializedProfile(params: {
  uid: string;
  displayName?: string | null;
  email?: string | null;
  emailVerified?: boolean;
  phoneNumber?: string | null;
  photoUrl?: string | null;
  uiLang?: string | null;
  theme?: 'dark' | 'light';
}): UserProfile {
  const now = Date.now();
  return {
    uid: params.uid,
    displayName: params.displayName?.trim() || 'Wortiva Lerner',
    email: params.email ?? '',
    emailVerified: Boolean(params.emailVerified),
    phoneNumber: params.phoneNumber ?? '',
    avatarId: params.photoUrl ? 'google-photo' : 'avatar-neutral-1',
    photoUrl: params.photoUrl ?? '',
    uiLang: sanitizeUiLanguage(params.uiLang),
    preferredTranslationLang: sanitizePreferredTargetLanguage(
      params.uiLang === 'fa' ? 'fa' : 'en'
    ),
    theme: params.theme ?? 'dark',
    dailyGoalMinutes: 20,
    remindersEnabled: true,
    currentLevel: 'A1',
    placementCompleted: false,
    xpPoints: 0,
    streakDays: 0,
    studyMinutes: 0,
    lastActiveDate: '',
    timezone: getBrowserTimezone(),
    completedLessonIds: [],
    completedActivityIds: [],
    favoriteWordIds: [],
    recentWordIds: [],
    difficultWordIds: [],
    createdAt: now,
    updatedAt: now,
  };
}

/**
 * Calculates genuine overall progress percentage strictly from completed curriculum units
 * and reviewed flashcards. Always 0% for brand-new users.
 */
export function calculateOverallProgressPct(params: {
  completedLessonIds: string[];
  completedActivityIds?: string[];
  flashcards: FlashcardItem[];
  placementCompleted?: boolean;
  totalLessons?: number;
}): number {
  const totalLessons = Math.max(1, params.totalLessons ?? TOTAL_CURATED_LESSONS);
  const completedLessons = Math.min(totalLessons, params.completedLessonIds.length);
  const reviewedCards = params.flashcards.filter((c) => c.repetitions > 0).length;

  const lessonScore = (completedLessons / totalLessons) * 70;
  const vocabScore = Math.min(1, reviewedCards / 20) * 30;

  return Math.min(100, Math.round(lessonScore + vocabScore));
}

export function calculateCefrMastery(
  completedLessonIds: string[],
  lessonsByLevel: Record<CEFRLevel, string[]>
): Array<{ level: CEFRLevel; pct: number; completed: number; total: number }> {
  const levels: CEFRLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

  return levels.map((level) => {
    const ids = lessonsByLevel[level] ?? [];
    const total = ids.length;
    const completed = ids.filter((id) => completedLessonIds.includes(id)).length;
    return {
      level,
      pct: total > 0 ? Math.round((completed / total) * 100) : 0,
      completed,
      total,
    };
  });
}

export function buildLast7DaysSeries(
  dailyActivity: Record<string, DailyActivityRecord>,
  timezone?: string
): Array<{ dateKey: string; label: string; minutes: number; pct: number }> {
  const baselineMinutes = 20;
  const days: Array<{ dateKey: string; label: string; minutes: number; pct: number }> = [];
  const weekdayFmt = new Intl.DateTimeFormat('de-DE', {
    weekday: 'short',
    timeZone: timezone || getBrowserTimezone(),
  });

  for (let offset = 6; offset >= 0; offset--) {
    const d = new Date(Date.now() - offset * 24 * 60 * 60 * 1000);
    const key = getLocalDateKey(timezone, d);
    const rec = dailyActivity[key];
    const minutes = rec?.minutes ?? 0;
    const pct = Math.min(100, Math.round((minutes / baselineMinutes) * 100));
    days.push({
      dateKey: key,
      label: weekdayFmt.format(d).replace('.', ''),
      minutes,
      pct,
    });
  }
  return days;
}
