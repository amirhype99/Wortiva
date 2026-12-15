import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  ChevronRight,
  Clock,
  Globe,
  HardDrive,
  Loader2,
  Search,
  Star,
  Volume2,
  X,
} from 'lucide-react';
import { LANGUAGE_FEATURE_FLAGS } from '../config/languages';
import { useWortiva } from '../context/WortivaContext';
import {
  fetchDictionarySuggestions,
  fetchLiveDictionaryEntry,
  getGermanAlphabetGroup,
  getLoadedOfflineDictionarySync,
  loadCachedLiveEntries,
  loadOfflineDictionary,
  sortDictionaryGerman,
  type DictionarySuggestion,
} from '../services/dictionaryApi';
import type { CEFRLevel, DictionaryEntry, PartOfSpeech } from '../types/linguistics';
import { playPronunciation } from '../utils/speech';

const CEFR_OPTIONS: Array<'ALL' | CEFRLevel> = ['ALL', 'A1', 'A2', 'B1', 'B2'];
const POS_OPTIONS: Array<'ALL' | PartOfSpeech> = [
  'ALL',
  'Substantiv',
  'Verb',
  'Modalverb',
  'Adjektiv',
  'Adverb',
  'Präposition',
  'Konjunktion',
];

type CollectionFilter = 'ALL' | 'FAVORITES' | 'RECENT' | 'DIFFICULT';

const ARTICLE_CHIP_CLASSES: Record<string, string> = {
  der: 'bg-cyan-500/20 text-cyan-700 dark:text-cyan-300 border-cyan-500/30',
  die: 'bg-amber-500/20 text-amber-700 dark:text-amber-300 border-amber-500/30',
  das: 'bg-teal-500/20 text-teal-700 dark:text-teal-300 border-teal-500/30',
};

function DictionaryThumb({ src, alt }: { src?: string; alt: string }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) return null;
  return (
    <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden bg-slate-100 dark:bg-[#0B1730] border border-slate-200/70 dark:border-slate-700/60 shrink-0">
      <img
        src={src}
        alt={alt}
        loading="lazy"
        onError={() => setFailed(true)}
        className="w-full h-full object-cover"
      />
    </div>
  );
}

export function DictionaryScreen() {
  const { state, navigate, toggleFavoriteWord, toggleDifficultWord, t } = useWortiva();
  const [query, setQuery] = useState<string>('');
  const [levelFilter, setLevelFilter] = useState<'ALL' | CEFRLevel>('ALL');
  const [posFilter, setPosFilter] = useState<'ALL' | PartOfSpeech>('ALL');
  const [collectionFilter, setCollectionFilter] = useState<CollectionFilter>('ALL');
  const [selectedLetter, setSelectedLetter] = useState<string>('ALL');
  const [displayMeaningLang, setDisplayMeaningLang] = useState<'both' | 'fa' | 'en'>('both');
  const [visibleLimit, setVisibleLimit] = useState<number>(60);

  const [offlineEntries, setOfflineEntries] = useState<DictionaryEntry[]>(() =>
    getLoadedOfflineDictionarySync()
  );
  const [offlineReady, setOfflineReady] = useState<boolean>(
    getLoadedOfflineDictionarySync().length > 100
  );
  const [cachedLiveEntries, setCachedLiveEntries] = useState<DictionaryEntry[]>(() =>
    loadCachedLiveEntries()
  );
  const [dwdsSuggestions, setDwdsSuggestions] = useState<DictionarySuggestion[]>([]);
  const [lookingUpWord, setLookingUpWord] = useState<boolean>(false);
  const [liveResultEntry, setLiveResultEntry] = useState<DictionaryEntry | null>(null);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const lastAutoLiveQueryRef = useRef<string>('');

  // Load 2,348+ offline dictionary dataset on mount
  useEffect(() => {
    let mounted = true;
    loadOfflineDictionary().then((entries) => {
      if (!mounted) return;
      setOfflineEntries(entries);
      setOfflineReady(true);
    });
    return () => {
      mounted = false;
    };
  }, []);

  // Combined lexicon: offline entries take priority, live cached entries appended when distinct
  const combinedLexicon = useMemo(() => {
    const byKey = new Map<string, DictionaryEntry>();
    for (const item of offlineEntries) {
      byKey.set(`${item.word.toLowerCase()}::${item.pos}`, { ...item, isLiveLookup: false });
    }
    for (const live of cachedLiveEntries) {
      const key = `${live.word.toLowerCase()}::${live.pos}`;
      if (!byKey.has(key)) {
        byKey.set(key, { ...live, isLiveLookup: true });
      }
    }
    return sortDictionaryGerman(Array.from(byKey.values()));
  }, [offlineEntries, cachedLiveEntries]);

  // Debounced DWDS lemma suggestions
  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setDwdsSuggestions([]);
      return;
    }
    let active = true;
    const timer = setTimeout(async () => {
      const suggestions = await fetchDictionarySuggestions(trimmed);
      if (active) setDwdsSuggestions(suggestions);
    }, 220);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [query]);

  // Offline-first filtering
  const baseFiltered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const qNoArticle = q.replace(/^(der|die|das)\s+/i, '');
    return combinedLexicon.filter((entry) => {
      if (collectionFilter === 'FAVORITES' && !state.favoriteWordIds.includes(entry.id)) {
        return false;
      }
      if (collectionFilter === 'RECENT' && !state.recentWordIds.includes(entry.id)) {
        return false;
      }
      if (collectionFilter === 'DIFFICULT' && !state.difficultWordIds.includes(entry.id)) {
        return false;
      }
      if (levelFilter !== 'ALL' && entry.cefr !== levelFilter) return false;
      if (posFilter !== 'ALL' && entry.pos !== posFilter) return false;
      if (!q) return true;

      return (
        entry.word.toLowerCase().includes(qNoArticle) ||
        `${entry.article ?? ''} ${entry.word}`.toLowerCase().includes(q) ||
        entry.meanings.en.toLowerCase().includes(q) ||
        entry.meanings.fa.includes(q) ||
        (LANGUAGE_FEATURE_FLAGS.ENABLE_TURKISH && entry.meanings.tr.toLowerCase().includes(q)) ||
        (entry.plural ?? '').toLowerCase().includes(qNoArticle)
      );
    });
  }, [
    combinedLexicon,
    collectionFilter,
    state.favoriteWordIds,
    state.recentWordIds,
    state.difficultWordIds,
    levelFilter,
    posFilter,
    query,
  ]);

  // Automatic live Wiktionary fallback when offline dictionary has zero matches for a German term
  useEffect(() => {
    const trimmed = query.trim();
    const clean = trimmed.replace(/^(der|die|das)\s+/i, '');
    if (
      !offlineReady ||
      clean.length < 3 ||
      baseFiltered.length > 0 ||
      collectionFilter !== 'ALL' ||
      /[\u0600-\u06FF]/.test(clean) ||
      clean.includes(' ')
    ) {
      if (baseFiltered.length > 0) setLiveResultEntry(null);
      return;
    }

    if (lastAutoLiveQueryRef.current === clean.toLowerCase()) return;

    let active = true;
    const timer = setTimeout(async () => {
      lastAutoLiveQueryRef.current = clean.toLowerCase();
      setLookingUpWord(true);
      setLookupError(null);
      try {
        const entry = await fetchLiveDictionaryEntry(clean);
        if (!active) return;
        if (entry) {
          setLiveResultEntry(entry);
          setCachedLiveEntries(loadCachedLiveEntries());
        } else {
          setLiveResultEntry(null);
        }
      } finally {
        if (active) setLookingUpWord(false);
      }
    }, 450);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [query, baseFiltered.length, offlineReady, collectionFilter]);

  const availableLetters = useMemo(() => {
    const set = new Set<string>();
    for (const item of baseFiltered) {
      set.add(getGermanAlphabetGroup(item.word));
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'de'));
  }, [baseFiltered]);

  const visibleEntries = useMemo(() => {
    const letterFiltered =
      selectedLetter === 'ALL'
        ? baseFiltered
        : baseFiltered.filter((item) => getGermanAlphabetGroup(item.word) === selectedLetter);
    return letterFiltered.slice(0, visibleLimit);
  }, [baseFiltered, selectedLetter, visibleLimit]);

  const totalMatchesForLetter = useMemo(() => {
    if (selectedLetter === 'ALL') return baseFiltered.length;
    return baseFiltered.filter((item) => getGermanAlphabetGroup(item.word) === selectedLetter).length;
  }, [baseFiltered, selectedLetter]);

  const groupedSections = useMemo(() => {
    const groups = new Map<string, DictionaryEntry[]>();
    if (liveResultEntry && visibleEntries.length === 0) {
      groups.set(getGermanAlphabetGroup(liveResultEntry.word), [liveResultEntry]);
      return Array.from(groups.entries());
    }
    for (const entry of visibleEntries) {
      const letter = getGermanAlphabetGroup(entry.word);
      const bucket = groups.get(letter) ?? [];
      bucket.push(entry);
      groups.set(letter, bucket);
    }
    return Array.from(groups.entries());
  }, [visibleEntries, liveResultEntry]);

  const handleManualLiveLookup = async (term: string) => {
    const clean = term.trim();
    if (!clean || lookingUpWord) return;
    setLookingUpWord(true);
    setLookupError(null);
    try {
      const entry = await fetchLiveDictionaryEntry(clean);
      if (!entry) {
        setLookupError(
          state.uiLang === 'fa'
            ? `واژه «${clean}» در ویکی‌واژه یافت نشد.`
            : `„${clean}“ wurde in den Wiktionary-Quellen nicht gefunden.`
        );
        return;
      }
      setCachedLiveEntries(loadCachedLiveEntries());
      setLiveResultEntry(entry);
      navigate('word-details', entry.id, entry);
    } finally {
      setLookingUpWord(false);
    }
  };

  return (
    <div className="w-full min-w-0 max-w-full space-y-5 overflow-hidden">
      {/* Search & Filters Card */}
      <section className="w-full min-w-0 rounded-3xl bg-white dark:bg-[#101E3A] border border-slate-200/80 dark:border-slate-800/80 p-4 space-y-3.5">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const q = query.trim();
            if (!q) return;
            if (baseFiltered.length > 0 && visibleEntries.length > 0) {
              navigate('word-details', visibleEntries[0].id, visibleEntries[0]);
            } else {
              void handleManualLiveLookup(q);
            }
          }}
          className="flex flex-col sm:flex-row gap-2.5 min-w-0"
        >
          <div className="relative flex-1 min-w-0 flex items-center">
            <Search className="w-4 h-4 text-slate-400 absolute start-3.5 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setSelectedLetter('ALL');
                setVisibleLimit(60);
                setLookupError(null);
                setLiveResultEntry(null);
              }}
              placeholder={
                state.uiLang === 'fa'
                  ? 'جستجو در واژه‌نامه آفلاین (+۲۳۰۰) یا زنده…'
                  : state.uiLang === 'de'
                    ? 'Offline (+2.300) oder live auf Deutsch, فارسی, English suchen…'
                    : 'Search offline (+2,300) or live in German, فارسی, English…'
              }
              className="w-full min-w-0 min-h-[46px] ps-10 pe-10 rounded-2xl bg-[#F6F4EE] dark:bg-[#0B1730] text-sm font-medium text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-400"
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setDwdsSuggestions([]);
                  setLookupError(null);
                  setLiveResultEntry(null);
                  setVisibleLimit(60);
                  lastAutoLiveQueryRef.current = '';
                }}
                aria-label="Suche leeren"
                className="absolute end-2.5 min-w-[32px] min-h-[32px] flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => query.trim() && void handleManualLiveLookup(query)}
            disabled={!query.trim() || lookingUpWord}
            className="px-4 min-h-[46px] rounded-2xl bg-[#F5A623] hover:bg-[#E59512] text-[#081226] text-xs font-bold flex items-center justify-center gap-2 shrink-0 disabled:opacity-50"
          >
            {lookingUpWord ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Globe className="w-4 h-4" />
            )}
            <span>
              {state.uiLang === 'fa'
                ? 'جستجوی زنده'
                : state.uiLang === 'de'
                  ? 'Live nachschlagen'
                  : 'Live Lookup'}
            </span>
          </button>
        </form>

        {/* DWDS Live Suggestions */}
        {dwdsSuggestions.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 pt-1 min-w-0">
            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 me-1">
              DWDS:
            </span>
            {dwdsSuggestions.slice(0, 8).map((sug) => (
              <button
                key={`${sug.lemma}-${sug.pos ?? ''}`}
                type="button"
                onClick={() => handleManualLiveLookup(sug.lemma)}
                className="px-2.5 py-1 rounded-lg bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-700 dark:text-cyan-300 text-xs font-semibold bidi-ltr max-w-full truncate"
              >
                {sug.lemma}
                {sug.pos ? ` (${sug.pos})` : ''}
              </button>
            ))}
          </div>
        )}

        {lookupError && <p className="text-xs text-rose-500 font-medium">{lookupError}</p>}

        {/* Collection & Meaning Language Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
          <div className="flex flex-wrap items-center gap-1.5 min-w-0">
            {(
              [
                { id: 'ALL', label: state.uiLang === 'fa' ? 'همه' : 'Alle', icon: BookOpen },
                {
                  id: 'FAVORITES',
                  label: `${t.translator.favorites} (${state.favoriteWordIds.length})`,
                  icon: Star,
                },
                {
                  id: 'RECENT',
                  label: state.uiLang === 'fa' ? 'اخیر' : 'Zuletzt',
                  icon: Clock,
                },
                {
                  id: 'DIFFICULT',
                  label: `${state.uiLang === 'fa' ? 'سخت‌ها' : 'Schwierig'} (${state.difficultWordIds.length})`,
                  icon: AlertTriangle,
                },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = collectionFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setCollectionFilter(tab.id);
                    setVisibleLimit(60);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                    active
                      ? 'bg-[#0E234A] text-white dark:bg-amber-400 dark:text-[#081226]'
                      : 'bg-slate-100 dark:bg-[#0B1730] text-slate-600 dark:text-slate-300'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#0B1730] shrink-0">
            {(
              [
                ['both', 'FA + EN'],
                ['fa', 'فارسی'],
                ['en', 'EN'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setDisplayMeaningLang(id)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold ${
                  displayMeaningLang === id
                    ? 'bg-white dark:bg-[#17284B] text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-500'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* CEFR & Part of Speech Filter Bars */}
        <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#0B1730] max-w-full">
              {CEFR_OPTIONS.map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => {
                    setLevelFilter(lvl);
                    setVisibleLimit(60);
                  }}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${
                    levelFilter === lvl
                      ? 'bg-white dark:bg-[#17284B] text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-500'
                  }`}
                >
                  {lvl === 'ALL' ? t.dictionary.allLevels : lvl}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#0B1730] max-w-full">
              {POS_OPTIONS.map((pos) => (
                <button
                  key={pos}
                  type="button"
                  onClick={() => {
                    setPosFilter(pos);
                    setVisibleLimit(60);
                  }}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${
                    posFilter === pos
                      ? 'bg-white dark:bg-[#17284B] text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-500'
                  }`}
                >
                  {pos === 'ALL' ? t.dictionary.allTypes : pos}
                </button>
              ))}
            </div>
          </div>

          <span className="text-xs font-mono-tabular font-semibold text-slate-500 dark:text-slate-400">
            {totalMatchesForLetter.toLocaleString()} / {combinedLexicon.length.toLocaleString()}
          </span>
        </div>

        {/* German A–Z Alphabetical Jump Bar */}
        {availableLetters.length > 1 && (
          <div className="flex flex-wrap items-center gap-1 pt-2 border-t border-slate-200/60 dark:border-slate-800/60 min-w-0">
            <button
              type="button"
              onClick={() => {
                setSelectedLetter('ALL');
                setVisibleLimit(60);
              }}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold ${
                selectedLetter === 'ALL'
                  ? 'bg-[#0E234A] text-white dark:bg-amber-400 dark:text-[#081226]'
                  : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-[#0B1730]'
              }`}
            >
              A–Z
            </button>
            {availableLetters.map((letter) => (
              <button
                key={letter}
                type="button"
                onClick={() => {
                  setSelectedLetter(letter);
                  setVisibleLimit(60);
                }}
                className={`min-w-[28px] px-1.5 py-1 rounded-lg text-xs font-bold ${
                  selectedLetter === letter
                    ? 'bg-[#0E234A] text-white dark:bg-amber-400 dark:text-[#081226]'
                    : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-[#0B1730]'
                }`}
              >
                {letter}
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Offline / Live Status Summary */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-[11px] text-slate-500 dark:text-slate-400">
        <span className="inline-flex items-center gap-1.5">
          <HardDrive className="w-3.5 h-3.5 text-cyan-500" />
          <span>
            Offline-Bibliothek: {offlineEntries.length.toLocaleString()} Einträge · automatischer Live-Fallback
          </span>
        </span>
        <span className="font-mono-tabular">Sortierung: Deutsch (A–Z)</span>
      </div>

      {/* Automatic Live Lookup Loading Indicator */}
      {lookingUpWord && baseFiltered.length === 0 && (
        <div className="rounded-3xl bg-white dark:bg-[#101E3A] border border-slate-200/80 dark:border-slate-800/80 p-8 flex items-center justify-center gap-3 text-sm text-slate-500">
          <Loader2 className="w-5 h-5 animate-spin text-amber-400" />
          <span>„{query.trim()}“ nicht offline gefunden — Live-Suche läuft…</span>
        </div>
      )}

      {/* Results */}
      {!lookingUpWord && groupedSections.length === 0 ? (
        <div className="rounded-3xl bg-white dark:bg-[#101E3A] border border-slate-200/80 dark:border-slate-800/80 p-8 text-center space-y-3">
          <p className="text-sm text-slate-500 dark:text-slate-400">{t.dictionary.noResults}</p>
          {query.trim() && (
            <button
              type="button"
              onClick={() => handleManualLiveLookup(query)}
              disabled={lookingUpWord}
              className="px-4 py-2.5 rounded-xl bg-[#F5A623] text-[#081226] text-xs font-bold"
            >
              „{query.trim()}“ live im Wiktionary nachschlagen
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-6 min-w-0">
          {groupedSections.map(([letter, entries]) => (
            <section key={letter} className="space-y-3 min-w-0">
              <div className="flex items-center gap-2 px-1">
                <span className="w-7 h-7 rounded-lg bg-[#0E234A] dark:bg-amber-400 text-white dark:text-[#081226] text-xs font-extrabold flex items-center justify-center shrink-0">
                  {letter}
                </span>
                <span className="text-xs font-semibold text-slate-400 tabular-nums">
                  {entries.length}
                </span>
                <div className="h-px flex-1 bg-slate-200/70 dark:bg-slate-800/70" />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 min-w-0">
                {entries.map((entry) => {
                  const isFav = state.favoriteWordIds.includes(entry.id);
                  const isDiff = state.difficultWordIds.includes(entry.id);
                  const isLive = Boolean(entry.isLiveLookup);
                  const articleClass =
                    entry.article && ARTICLE_CHIP_CLASSES[entry.article]
                      ? ARTICLE_CHIP_CLASSES[entry.article]
                      : 'bg-cyan-500/20 text-cyan-700 dark:text-cyan-300 border-cyan-500/30';

                  return (
                    <article
                      key={entry.id}
                      className="min-w-0 max-w-full rounded-3xl bg-white dark:bg-[#101E3A] border border-slate-200/80 dark:border-slate-800/80 p-4 flex flex-col justify-between gap-3 hover:border-cyan-400/70 transition-colors overflow-hidden"
                    >
                      {/* Top row: Word + Article Chip + Offline/Live badge + Thumbnail + Actions */}
                      <div className="flex items-start justify-between gap-3 min-w-0">
                        <button
                          type="button"
                          onClick={() => navigate('word-details', entry.id, entry)}
                          className="flex-1 min-w-0 text-start space-y-1.5"
                        >
                          <div className="flex flex-wrap items-center gap-1.5 bidi-ltr">
                            {entry.article && (
                              <span
                                className={`px-2 py-0.5 rounded-lg border text-xs font-extrabold ${articleClass}`}
                              >
                                {entry.article}
                              </span>
                            )}
                            <span className="font-display text-lg font-extrabold text-slate-900 dark:text-white break-words">
                              {entry.word}
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider ${
                                isLive
                                  ? 'bg-amber-400/20 text-amber-600 dark:text-amber-300'
                                  : 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                              }`}
                            >
                              {isLive ? 'live' : 'offline'}
                            </span>
                          </div>

                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400">
                            <span>{entry.pos}</span>
                            <span>·</span>
                            <span className="text-cyan-600 dark:text-cyan-400 font-semibold">
                              {entry.cefr}
                            </span>
                            {entry.ipa && (
                              <>
                                <span>·</span>
                                <span className="font-mono-tabular truncate max-w-full">
                                  {entry.ipa}
                                </span>
                              </>
                            )}
                          </div>

                          {entry.plural && (
                            <p className="text-xs font-semibold text-teal-600 dark:text-teal-300 bidi-ltr">
                              Plural: {entry.plural}
                            </p>
                          )}
                        </button>

                        <div className="flex items-start gap-2 shrink-0">
                          <DictionaryThumb src={entry.imageUrl} alt={entry.word} />
                          <div className="flex flex-col items-center gap-0.5">
                            <button
                              type="button"
                              onClick={() =>
                                playPronunciation(
                                  `${entry.article ?? ''} ${entry.word}`,
                                  entry.audioUrl,
                                  'de'
                                )
                              }
                              aria-label="Aussprache anhören"
                              className="min-w-[34px] min-h-[34px] flex items-center justify-center rounded-xl bg-cyan-500/15 text-cyan-600 dark:text-cyan-400 hover:bg-cyan-500/25"
                            >
                              <Volume2 className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => toggleFavoriteWord(entry.id, entry)}
                              aria-label="Favorit"
                              className="min-w-[34px] min-h-[34px] flex items-center justify-center rounded-xl text-amber-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                            >
                              <Star className={`w-4 h-4 ${isFav ? 'fill-amber-400' : ''}`} />
                            </button>
                            <button
                              type="button"
                              onClick={() => toggleDifficultWord(entry.id)}
                              aria-label="Als schwierig markieren"
                              className={`min-w-[34px] min-h-[34px] flex items-center justify-center rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 ${
                                isDiff ? 'text-rose-500' : 'text-slate-300 dark:text-slate-600'
                              }`}
                            >
                              <AlertTriangle className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Separate RTL Farsi & LTR English Meaning Blocks */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {(displayMeaningLang === 'both' || displayMeaningLang === 'fa') && (
                          <div
                            dir="rtl"
                            onClick={() => navigate('word-details', entry.id, entry)}
                            className="rounded-2xl bg-[#F6F4EE]/80 dark:bg-[#0B1730] px-3 py-2.5 text-right cursor-pointer min-w-0"
                          >
                            <span className="text-[10px] font-bold text-cyan-600 dark:text-cyan-400 block mb-0.5">
                              فارسی
                            </span>
                            <p className="text-sm font-bold text-slate-900 dark:text-white line-clamp-2 break-words">
                              {entry.meanings.fa}
                            </p>
                          </div>
                        )}

                        {(displayMeaningLang === 'both' || displayMeaningLang === 'en') && (
                          <div
                            dir="ltr"
                            onClick={() => navigate('word-details', entry.id, entry)}
                            className="rounded-2xl bg-[#F6F4EE]/80 dark:bg-[#0B1730] px-3 py-2.5 text-left cursor-pointer min-w-0"
                          >
                            <span className="text-[10px] font-bold text-amber-500 block mb-0.5">
                              English
                            </span>
                            <p className="text-xs font-semibold text-slate-700 dark:text-slate-200 line-clamp-2 break-words">
                              {entry.meanings.en}
                            </p>
                          </div>
                        )}
                      </div>

                      {/* Example Sentence Preview + Open Details */}
                      <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200/60 dark:border-slate-800/60">
                        <p className="text-xs text-slate-500 dark:text-slate-400 bidi-ltr truncate min-w-0">
                          {entry.examples[0]?.de ? `„${entry.examples[0].de}“` : entry.word}
                        </p>
                        <button
                          type="button"
                          onClick={() => navigate('word-details', entry.id, entry)}
                          className="text-xs font-bold text-cyan-600 dark:text-cyan-400 inline-flex items-center gap-0.5 shrink-0"
                        >
                          <span>Details</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          ))}

          {visibleEntries.length < totalMatchesForLetter && (
            <div className="flex justify-center pt-2">
              <button
                type="button"
                onClick={() => setVisibleLimit((v) => v + 60)}
                className="px-6 py-3 rounded-2xl bg-white dark:bg-[#101E3A] border border-slate-200/80 dark:border-slate-800/80 text-xs font-bold text-slate-800 dark:text-white hover:border-amber-400"
              >
                Mehr anzeigen ({visibleEntries.length} / {totalMatchesForLetter})
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
