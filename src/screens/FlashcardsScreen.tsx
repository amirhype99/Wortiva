import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Check,
  Languages,
  Layers,
  RotateCcw,
  Star,
  Volume2,
} from 'lucide-react';
import { useWortiva } from '../context/WortivaContext';
import {
  formatReviewDate,
  previewNextIntervalDays,
  type ReviewOutcome,
} from '../engine/sm2';
import { playPronunciation } from '../utils/speech';

const DAY_MS = 24 * 60 * 60 * 1000;

interface FlashcardsScreenProps {
  embedded?: boolean;
  onBrowseCoursebooks?: () => void;
}

export function FlashcardsScreen({
  embedded = false,
  onBrowseCoursebooks,
}: FlashcardsScreenProps) {
  const {
    state,
    navigate,
    toggleFavoriteWord,
    toggleDifficultWord,
    reviewFlashcard,
  } = useWortiva();

  const [selectedDeck, setSelectedDeck] = useState<string>('ALL');
  const [flipped, setFlipped] = useState<boolean>(false);
  const [sessionIndex, setSessionIndex] = useState<number>(0);

  const decks = useMemo(() => {
    const map = new Map<string, { name: string; total: number; due: number }>();
    const now = Date.now();
    for (const card of state.flashcards) {
      const deckName = card.sourceDeck || 'Dictionary';
      const existing = map.get(deckName) ?? { name: deckName, total: 0, due: 0 };
      existing.total += 1;
      if (card.nextReviewAt <= now) existing.due += 1;
      map.set(deckName, existing);
    }
    return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name, 'de'));
  }, [state.flashcards]);

  const deckCards = useMemo(() => {
    const base =
      selectedDeck === 'ALL'
        ? state.flashcards
        : state.flashcards.filter((c) => (c.sourceDeck || 'Dictionary') === selectedDeck);
    const now = Date.now();
    const due = base.filter((c) => c.nextReviewAt <= now);
    return due.length > 0 ? due : base;
  }, [state.flashcards, selectedDeck]);

  const safeIndex = sessionIndex % Math.max(1, deckCards.length);
  const card = deckCards[safeIndex];
  const progressPct = Math.round(((safeIndex + 1) / Math.max(1, deckCards.length)) * 100);

  const handleRate = (outcome: ReviewOutcome) => {
    if (!card) return;
    reviewFlashcard(card.id, outcome);
    setFlipped(false);
    setSessionIndex((idx) => (idx + 1 >= deckCards.length ? 0 : idx + 1));
  };

  if (state.flashcards.length === 0) {
    return (
      <div className={`${embedded ? '' : 'max-w-xl mx-auto'} rounded-3xl bg-white dark:bg-[#101E3A] border border-slate-200/80 dark:border-slate-800/80 p-7 text-center space-y-4`}>
        <div className="w-12 h-12 rounded-2xl bg-cyan-500/15 text-cyan-500 flex items-center justify-center mx-auto">
          <Layers className="w-6 h-6" />
        </div>
        <div className="space-y-1.5">
          <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            {state.uiLang === 'fa'
              ? 'کارت‌های واژگان خودکار ساخته می‌شوند'
              : state.uiLang === 'en'
                ? 'Your Flashcard Decks Build Automatically'
                : 'Deine Vokabel-Stapel entstehen automatisch'}
          </h3>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto leading-relaxed">
            {state.uiLang === 'fa'
              ? 'با انجام هر درس کتاب Menschen، ذخیره واژه در واژه‌نامه یا ترجمه در مترجم، کارت‌های مرور به‌صورت خودکار در این بخش ساخته می‌شوند.'
              : state.uiLang === 'en'
                ? 'Complete a coursebook Lektion, star/add a word in the Dictionary, or translate a word in the Translator — grouped decks appear here automatically.'
                : 'Schließe eine Lektion im Kursbuch ab, speichere Wörter im Wörterbuch oder nutze den Übersetzer — deine Stapel werden automatisch nach Quelle gruppiert.'}
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
          {onBrowseCoursebooks && (
            <button
              type="button"
              onClick={onBrowseCoursebooks}
              className="px-4 py-2.5 rounded-2xl bg-[#F5A623] text-[#081226] text-xs font-bold flex items-center gap-1.5 min-h-[42px]"
            >
              <BookOpen className="w-4 h-4" />
              <span>Menschen öffnen</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => navigate('dictionary')}
            className="px-4 py-2.5 rounded-2xl bg-slate-100 dark:bg-[#17284B] text-slate-800 dark:text-white text-xs font-bold flex items-center gap-1.5 min-h-[42px]"
          >
            <BookOpen className="w-4 h-4 text-cyan-500" />
            <span>Wörterbuch</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('translator')}
            className="px-4 py-2.5 rounded-2xl bg-slate-100 dark:bg-[#17284B] text-slate-800 dark:text-white text-xs font-bold flex items-center gap-1.5 min-h-[42px]"
          >
            <Languages className="w-4 h-4 text-amber-400" />
            <span>Übersetzer</span>
          </button>
        </div>
      </div>
    );
  }

  const stillDays = card ? previewNextIntervalDays(card, 'still-learning') : 1;
  const knownDays = card ? previewNextIntervalDays(card, 'known') : 3;
  const stillDateLabel = formatReviewDate(Date.now() + stillDays * DAY_MS, state.uiLang);
  const knownDateLabel = formatReviewDate(Date.now() + knownDays * DAY_MS, state.uiLang);

  const isFav = card ? state.favoriteWordIds.includes(card.dictionaryId) : false;
  const isDiff = card ? state.difficultWordIds.includes(card.dictionaryId) : false;

  return (
    <div className={`${embedded ? '' : 'max-w-2xl mx-auto'} space-y-4 min-w-0`}>
      {/* Automatic Source-Grouped Deck Selector */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => {
            setSelectedDeck('ALL');
            setSessionIndex(0);
            setFlipped(false);
          }}
          className={`px-3 py-2 rounded-xl text-xs font-bold transition-colors ${
            selectedDeck === 'ALL'
              ? 'bg-[#F5A623] text-[#081226]'
              : 'bg-white dark:bg-[#101E3A] border border-slate-200/80 dark:border-slate-800/80 text-slate-600 dark:text-slate-300'
          }`}
        >
          {state.uiLang === 'fa' ? 'همه دسته‌ها' : state.uiLang === 'en' ? 'All Decks' : 'Alle Stapel'} ({state.flashcards.length})
        </button>

        {decks.map((deck) => {
          const active = selectedDeck === deck.name;
          return (
            <button
              key={deck.name}
              type="button"
              onClick={() => {
                setSelectedDeck(deck.name);
                setSessionIndex(0);
                setFlipped(false);
              }}
              className={`px-3 py-2 rounded-xl text-xs font-semibold transition-colors flex items-center gap-1.5 ${
                active
                  ? 'bg-cyan-500/20 border border-cyan-400 text-cyan-700 dark:text-cyan-300'
                  : 'bg-white dark:bg-[#101E3A] border border-slate-200/80 dark:border-slate-800/80 text-slate-600 dark:text-slate-300'
              }`}
            >
              <span>{deck.name}</span>
              <span className="font-mono-tabular text-[11px] opacity-80">
                {deck.due > 0 ? `${deck.due}/${deck.total}` : deck.total}
              </span>
            </button>
          );
        })}
      </div>

      {card && (
        <>
          <div className="flex items-center justify-between gap-3 text-xs font-medium text-slate-500 dark:text-slate-400 px-1">
            <span>{card.sourceDeck || 'Dictionary'}</span>
            <span className="font-mono-tabular">
              {safeIndex + 1} / {deckCards.length} ·{' '}
              {card.interval > 0
                ? `${state.uiLang === 'fa' ? 'مرور بعدی' : 'Intervall'}: ${card.interval}d`
                : state.uiLang === 'fa'
                  ? 'کارت جدید'
                  : 'Neu'}
            </span>
          </div>

          {/* Interactive Flashcard — Front: German word ONLY (no article) */}
          <div
            onClick={() => setFlipped((f) => !f)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setFlipped((f) => !f);
              }
            }}
            className="rounded-3xl bg-white dark:bg-[#101E3A] border border-slate-200/80 dark:border-slate-800/80 p-6 sm:p-7 min-h-[340px] flex flex-col justify-between cursor-pointer select-none shadow-sm hover:border-cyan-400/60 transition-colors"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-400">
                {flipped
                  ? state.uiLang === 'fa'
                    ? 'پاسخ و جزئیات'
                    : 'Antwort & Details'
                  : state.uiLang === 'fa'
                    ? 'واژه آلمانی (روی کارت)'
                    : 'Vorderseite · Deutsch'}
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleDifficultWord(card.dictionaryId);
                  }}
                  aria-label="Als schwierig markieren"
                  className={`min-w-[36px] min-h-[36px] flex items-center justify-center rounded-xl ${
                    isDiff ? 'text-rose-500' : 'text-slate-300 dark:text-slate-600'
                  }`}
                >
                  <AlertTriangle className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleFavoriteWord(card.dictionaryId);
                  }}
                  aria-label="Favorit"
                  className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-xl text-amber-400"
                >
                  <Star className={`w-5 h-5 ${isFav ? 'fill-amber-400' : ''}`} />
                </button>
              </div>
            </div>

            {!flipped ? (
              /* FRONT: German word ONLY — no article revealed */
              <div className="text-center space-y-4 my-6">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    playPronunciation(card.front, card.audioUrl, 'de');
                  }}
                  aria-label="Aussprache anhören"
                  className="w-12 h-12 rounded-full bg-cyan-500/15 text-cyan-600 dark:text-cyan-400 inline-flex items-center justify-center mx-auto"
                >
                  <Volume2 className="w-5 h-5" />
                </button>

                <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white bidi-ltr">
                  {card.front}
                </h2>

                <p className="text-xs text-slate-400 pt-2">
                  {state.uiLang === 'fa'
                    ? 'برای دیدن حرف تعریف، جمع، مثال و معنی بزنید'
                    : state.uiLang === 'en'
                      ? 'Tap card to reveal article, plural, example & meanings'
                      : 'Tippen für Artikel, Plural, Beispielsatz & Bedeutung'}
                </p>
              </div>
            ) : (
              /* BACK: Article, Plural with article, Example sentence, RTL Farsi, English */
              <div className="space-y-4 my-4">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200/70 dark:border-slate-800/70">
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2 bidi-ltr">
                      {card.article && (
                        <span className="px-2.5 py-0.5 rounded-lg bg-cyan-500/20 text-cyan-700 dark:text-cyan-300 text-sm font-extrabold">
                          {card.article}
                        </span>
                      )}
                      <span className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
                        {card.front}
                      </span>
                      {card.ipa && (
                        <span className="font-mono-tabular text-xs text-slate-400">
                          {card.ipa}
                        </span>
                      )}
                    </div>
                    {card.plural && (
                      <p className="text-xs font-semibold text-teal-600 dark:text-teal-300 bidi-ltr">
                        Plural: {card.plural}
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      playPronunciation(
                        `${card.article ?? ''} ${card.front}`,
                        card.audioUrl,
                        'de'
                      );
                    }}
                    aria-label="Aussprache anhören"
                    className="w-10 h-10 rounded-full bg-cyan-500/15 text-cyan-600 dark:text-cyan-400 flex items-center justify-center shrink-0"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                </div>

                {/* Example Sentence */}
                <div className="rounded-2xl bg-slate-100/80 dark:bg-[#0B1730] p-3.5 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                      Beispielsatz
                    </span>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white bidi-ltr break-words">
                      „{card.example.de}“
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      playPronunciation(card.example.de, undefined, 'de');
                    }}
                    aria-label="Beispielsatz anhören"
                    className="min-w-[34px] min-h-[34px] rounded-xl bg-white dark:bg-[#17284B] text-cyan-500 flex items-center justify-center shrink-0"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                </div>

                {/* Separate RTL Farsi & LTR English Meaning Blocks */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div
                    dir="rtl"
                    className="rounded-2xl bg-slate-100/80 dark:bg-[#0B1730] p-3.5 text-right"
                  >
                    <span className="text-[11px] font-semibold text-cyan-600 dark:text-cyan-400 block mb-1">
                      فارسی
                    </span>
                    <p className="text-base font-bold text-slate-900 dark:text-white leading-relaxed break-words">
                      {card.meanings.fa}
                    </p>
                  </div>

                  <div
                    dir="ltr"
                    className="rounded-2xl bg-slate-100/80 dark:bg-[#0B1730] p-3.5 text-left"
                  >
                    <span className="text-[11px] font-semibold text-amber-500 block mb-1">
                      English
                    </span>
                    <p className="text-sm font-bold text-slate-900 dark:text-white leading-relaxed break-words">
                      {card.meanings.en}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Two Review Buttons: "Still learning" and "Known" */}
            <div
              className="grid grid-cols-2 gap-3 pt-2"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => handleRate('still-learning')}
                className="min-h-[48px] px-4 py-2.5 rounded-2xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-700 dark:text-amber-300 flex flex-col items-center justify-center gap-0.5 transition-colors"
              >
                <span className="text-xs font-bold flex items-center gap-1.5">
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>
                    {state.uiLang === 'fa'
                      ? 'هنوز یاد می‌گیرم'
                      : state.uiLang === 'en'
                        ? 'Still learning'
                        : 'Noch am Lernen'}
                  </span>
                </span>
                <span className="text-[10px] opacity-80 font-mono-tabular">
                  {stillDateLabel} (+{stillDays}d)
                </span>
              </button>

              <button
                type="button"
                onClick={() => handleRate('known')}
                className="min-h-[48px] px-4 py-2.5 rounded-2xl bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-700 dark:text-emerald-300 flex flex-col items-center justify-center gap-0.5 transition-colors"
              >
                <span className="text-xs font-bold flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5" />
                  <span>
                    {state.uiLang === 'fa'
                      ? 'بلدم'
                      : state.uiLang === 'en'
                        ? 'Known'
                        : 'Gewusst'}
                  </span>
                </span>
                <span className="text-[10px] opacity-80 font-mono-tabular">
                  {knownDateLabel} (+{knownDays}d)
                </span>
              </button>
            </div>
          </div>

          <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-[#F5A623] transition-all duration-200"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </>
      )}
    </div>
  );
}
