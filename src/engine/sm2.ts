import type { DictionaryEntry, FlashcardItem } from '../types/linguistics';

// 0 = Still learning, 5 = Known (also supports legacy 3/4 for persisted reviews)
export type SM2Quality = 0 | 3 | 4 | 5;
export type ReviewOutcome = 'still-learning' | 'known';

const DAY_MS = 24 * 60 * 60 * 1000;

export function applySM2Review(
  card: FlashcardItem,
  qualityOrOutcome: SM2Quality | ReviewOutcome,
  now = Date.now()
): FlashcardItem {
  const quality: SM2Quality =
    qualityOrOutcome === 'still-learning'
      ? 0
      : qualityOrOutcome === 'known'
        ? 5
        : qualityOrOutcome;

  let { easeFactor, interval, repetitions } = card;

  if (quality < 3) {
    // Still learning: review again tomorrow (short interval)
    repetitions = 0;
    interval = 1;
  } else {
    // Known: expand spacing progressively
    if (repetitions === 0) {
      interval = 3;
    } else if (repetitions === 1) {
      interval = 7;
    } else {
      interval = Math.round(Math.max(1, interval) * easeFactor);
    }
    repetitions += 1;
  }

  const nextEf = easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));
  easeFactor = Math.max(1.3, Number(nextEf.toFixed(2)));

  return {
    ...card,
    easeFactor,
    interval,
    repetitions,
    lastReviewedAt: now,
    nextReviewAt: now + interval * DAY_MS,
  };
}

export function previewNextIntervalDays(card: FlashcardItem, outcome: ReviewOutcome): number {
  if (outcome === 'still-learning') return 1;
  if (card.repetitions === 0) return 3;
  if (card.repetitions === 1) return 7;
  return Math.round(Math.max(1, card.interval) * card.easeFactor);
}

export function formatReviewDate(timestamp: number, uiLang: string): string {
  const locale = uiLang === 'fa' ? 'fa-IR' : uiLang === 'de' ? 'de-DE' : 'en-US';
  return new Intl.DateTimeFormat(locale, {
    month: 'short',
    day: 'numeric',
  }).format(new Date(timestamp));
}

export function dictionaryEntryToFlashcard(
  entry: DictionaryEntry,
  sourceDeck = 'Dictionary'
): FlashcardItem {
  return {
    id: `fc-${entry.id}`.slice(0, 78),
    dictionaryId: entry.id.slice(0, 78),
    front: entry.word,
    article: entry.article,
    plural: entry.plural,
    ipa: entry.ipa,
    meanings: entry.meanings,
    example: entry.examples[0] ?? {
      de: entry.article ? `${entry.article} ${entry.word}` : entry.word,
      fa: entry.meanings.fa,
      en: entry.meanings.en,
      tr: entry.meanings.tr,
    },
    cefr: entry.cefr,
    audioUrl: entry.audioUrl,
    imageUrl: entry.imageUrl,
    sourceDeck,
    easeFactor: 2.5,
    interval: 0,
    repetitions: 0,
    nextReviewAt: Date.now(),
  };
}

/**
 * Dynamically imports the lexicon only when building starter or learned cards.
 */
export async function createStarterFlashcardDeckAsync(): Promise<FlashcardItem[]> {
  return [];
}
