import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  ExternalLink,
  FolderPlus,
  Layers,
  Loader2,
  Star,
  Volume2,
} from 'lucide-react';
import { IllustrationFrame } from '../components/ShellLayout';
import { LANGUAGE_FEATURE_FLAGS } from '../config/languages';
import { useWortiva } from '../context/WortivaContext';
import { findWordFamily, GERMAN_LEXICON } from '../data/germanLexicon';
import { generateNounDeclension } from '../engine/germanGrammar';
import {
  fetchLiveDictionaryEntry,
  findOfflineEntryById,
  loadOfflineDictionary,
} from '../services/dictionaryApi';
import type { DictionaryEntry } from '../types/linguistics';
import { playPronunciation } from '../utils/speech';

type DetailTab = 'meaning' | 'grammar' | 'examples' | 'synonyms';

export function WordDetailsScreen() {
  const {
    state,
    t,
    isRtl,
    selectedWordId,
    selectedLiveEntry,
    navigate,
    toggleFavoriteWord,
    toggleDifficultWord,
    recordRecentWord,
    addWordToFlashcards,
    toggleWordInCollection,
  } = useWortiva();

  const [tab, setTab] = useState<DetailTab>('meaning');
  const [fetchedLive, setFetchedLive] = useState<DictionaryEntry | null>(null);
  const [loadingLive, setLoadingLive] = useState(false);
  const [offlineDictVersion, setOfflineDictVersion] = useState(0);

  useEffect(() => {
    void loadOfflineDictionary().then(() => setOfflineDictVersion((v) => v + 1));
  }, []);

  const localEntry = useMemo(
    () => findOfflineEntryById(selectedWordId) ?? GERMAN_LEXICON.find((w) => w.id === selectedWordId),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [selectedWordId, offlineDictVersion]
  );

  // If navigated to a live:word entry without liveEntry object in state, fetch from Wiktionary
  useEffect(() => {
    if (localEntry || selectedLiveEntry?.id === selectedWordId) {
      setFetchedLive(null);
      return;
    }
    if (selectedWordId.startsWith('live:')) {
      const term = selectedWordId.slice(5);
      let mounted = true;
      setLoadingLive(true);
      fetchLiveDictionaryEntry(term)
        .then((res) => {
          if (mounted) setFetchedLive(res);
        })
        .finally(() => {
          if (mounted) setLoadingLive(false);
        });
      return () => {
        mounted = false;
      };
    }
  }, [selectedWordId, localEntry, selectedLiveEntry]);

  const entry: DictionaryEntry =
    (selectedLiveEntry?.id === selectedWordId ? selectedLiveEntry : null) ??
    fetchedLive ??
    localEntry ??
    GERMAN_LEXICON[0];

  useEffect(() => {
    if (entry?.id) {
      recordRecentWord(entry.id);
    }
  }, [entry?.id, recordRecentWord]);

  const declensionRows = useMemo(
    () => (entry.pos === 'Substantiv' && entry.article ? generateNounDeclension(entry) : []),
    [entry]
  );

  const wordFamily = useMemo(() => findWordFamily(entry), [entry]);

  const isFav = state.favoriteWordIds.includes(entry.id);
  const isDiff = state.difficultWordIds.includes(entry.id);
  const inDeck = state.flashcards.some(
    (c) => c.dictionaryId === entry.id || c.front.toLowerCase() === entry.word.toLowerCase()
  );

  const caseDotColor: Record<string, string> = {
    Nominativ: 'bg-amber-400',
    Akkusativ: 'bg-sky-400',
    Dativ: 'bg-emerald-400',
    Genitiv: 'bg-indigo-400',
  };

  if (loadingLive) {
    return (
      <div className="rounded-3xl bg-white dark:bg-[#101E3A] border border-slate-200/80 dark:border-slate-800/80 p-10 flex items-center justify-center gap-3 text-sm text-slate-500">
        <Loader2 className="w-5 h-5 animate-spin text-amber-400" />
        <span>Wiktionary-Daten werden geladen…</span>
      </div>
    );
  }

  return (
    <div className="w-full min-w-0 max-w-full space-y-6 overflow-hidden">
      {/* Header Card */}
      <div className="rounded-3xl bg-white dark:bg-[#101E3A] border border-slate-200/80 dark:border-slate-800/80 p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-8 min-w-0 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => navigate('dictionary')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 dark:hover:text-white min-h-[36px]"
            >
              <ArrowLeft className={`w-4 h-4 ${isRtl ? 'rotate-180' : ''}`} />
              <span>{t.dictionary.title}</span>
            </button>

            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold uppercase tracking-wider ${
                  entry.isLiveLookup
                    ? 'bg-amber-400/20 text-amber-600 dark:text-amber-300'
                    : 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                }`}
              >
                {entry.isLiveLookup ? 'live' : 'offline'}
              </span>

              <button
                type="button"
                onClick={() => addWordToFlashcards(entry, 'Dictionary')}
                disabled={inDeck}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 min-h-[40px] ${
                  inDeck
                    ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                    : 'bg-[#F5A623] text-[#081226] hover:bg-[#E59512]'
                }`}
              >
                {inDeck ? <Check className="w-3.5 h-3.5" /> : <Layers className="w-3.5 h-3.5" />}
                <span>{inDeck ? t.dictionary.inFlashcards : t.dictionary.addToFlashcards}</span>
              </button>

              <button
                type="button"
                onClick={() => toggleDifficultWord(entry.id)}
                aria-label="Als schwierig markieren"
                title="Als schwierig markieren"
                className={`min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl bg-slate-100 dark:bg-[#17284B] ${
                  isDiff ? 'text-rose-500' : 'text-slate-400'
                }`}
              >
                <AlertTriangle className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => toggleFavoriteWord(entry.id, entry)}
                aria-label="Favorit"
                className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl bg-slate-100 dark:bg-[#17284B] text-amber-400"
              >
                <Star className={`w-5 h-5 ${isFav ? 'fill-amber-400' : ''}`} />
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 bidi-ltr min-w-0">
            {entry.article && (
              <span className="px-3 py-1 rounded-xl bg-cyan-500/20 text-cyan-700 dark:text-cyan-300 font-display text-lg font-extrabold">
                {entry.article}
              </span>
            )}
            <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 dark:text-white break-words max-w-full">
              {entry.word}
            </h2>
            <button
              type="button"
              onClick={() =>
                playPronunciation(`${entry.article ?? ''} ${entry.word}`, entry.audioUrl, 'de')
              }
              aria-label="Anhören"
              className="w-10 h-10 rounded-full bg-cyan-500/15 text-cyan-600 dark:text-cyan-400 flex items-center justify-center shrink-0"
            >
              <Volume2 className="w-5 h-5" />
            </button>
          </div>

          <p className="text-sm text-slate-500 dark:text-slate-400 break-words">
            {entry.pos}
            {entry.gender ? ` · ${entry.gender}` : ''}
            {` · ${entry.cefr}`}
            {entry.ipa ? ' · ' : ''}
            <span className="font-mono-tabular">{entry.ipa}</span>
          </p>

          {entry.plural && (
            <p className="text-sm text-slate-700 dark:text-slate-200">
              {t.dictionary.pluralLabel}:{' '}
              <span className="font-bold text-teal-600 dark:text-teal-400 bidi-ltr">
                {entry.plural}
              </span>
              {entry.pluralPattern && (
                <span className="text-xs text-slate-500 dark:text-slate-400 ms-2">
                  ({entry.pluralPattern})
                </span>
              )}
            </p>
          )}

          {entry.compoundParts && entry.compoundParts.length > 0 && (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {t.dictionary.compoundLabel}:{' '}
              <span className="font-mono-tabular font-semibold text-slate-700 dark:text-slate-200 bidi-ltr">
                {entry.compoundParts.join(' + ')}
              </span>
            </p>
          )}

          {/* Add to Personal Collection Pills */}
          {state.collections.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <FolderPlus className="w-3.5 h-3.5 text-slate-400 me-1" />
              {state.collections.map((col) => {
                const inCol = col.wordIds.includes(entry.id);
                return (
                  <button
                    key={col.id}
                    type="button"
                    onClick={() => toggleWordInCollection(col.id, entry.id)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors ${
                      inCol
                        ? 'border-emerald-400 bg-emerald-500/15 text-emerald-600 dark:text-emerald-300'
                        : 'border-slate-200 dark:border-slate-700 text-slate-500'
                    }`}
                  >
                    {inCol ? '✓ ' : '+ '}
                    {col.name}
                  </button>
                );
              })}
            </div>
          )}

          {entry.sourceLabel && (
            <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500 dark:text-slate-400 pt-1">
              <span>Quelle: {entry.sourceLabel}</span>
              {entry.sourceUrl && (
                <a
                  href={entry.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-sky-600 dark:text-sky-400 hover:underline"
                >
                  <span>Wiktionary öffnen</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
          )}
        </div>

        <div className="lg:col-span-4 min-w-0">
          <div className="rounded-2xl overflow-hidden aspect-[4/3] bg-slate-100 dark:bg-[#0B1730]">
            <IllustrationFrame
              src={entry.imageUrl}
              alt={entry.word}
              fallbackTitle={`${entry.article ?? ''} ${entry.word}`}
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </div>

      {/* Tab Bar (flex-wrap so zero horizontal scrollbar on mobile) */}
      <div className="flex flex-wrap items-center gap-1 p-1 rounded-2xl bg-white dark:bg-[#101E3A] border border-slate-200/80 dark:border-slate-800/80 w-fit max-w-full">
        {(
          [
            { id: 'meaning', label: t.dictionary.meaningTab },
            {
              id: 'grammar',
              label: entry.conjugation
                ? t.dictionary.conjugationTab
                : t.dictionary.declensionTab,
            },
            { id: 'examples', label: t.dictionary.examplesTab },
            { id: 'synonyms', label: t.dictionary.synonymsTab },
          ] as Array<{ id: DetailTab; label: string }>
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold min-h-[40px] whitespace-nowrap transition-colors ${
              tab === item.id
                ? 'bg-[#0E234A] text-white dark:bg-amber-400 dark:text-[#081226]'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {tab === 'meaning' && (
        <div className="space-y-4">
          <div className={`grid grid-cols-1 ${LANGUAGE_FEATURE_FLAGS.ENABLE_TURKISH ? 'md:grid-cols-3' : 'md:grid-cols-2'} gap-4`}>
            <div className="rounded-3xl bg-white dark:bg-[#101E3A] border border-slate-200/80 dark:border-slate-800/80 p-5 min-w-0">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Persisch (فارسی)
                </p>
                {entry.persianSource === 'ai-translated-gloss' && (
                  <span className="text-[10px] text-amber-500 font-medium">
                    Gloss-Übersetzung
                  </span>
                )}
              </div>
              <p className="text-lg font-bold text-slate-900 dark:text-white bidi-rtl text-right break-words">
                {entry.meanings.fa}
              </p>
            </div>
            <div className="rounded-3xl bg-white dark:bg-[#101E3A] border border-slate-200/80 dark:border-slate-800/80 p-5 min-w-0">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
                English
              </p>
              <p className="text-lg font-bold text-slate-900 dark:text-white break-words">
                {entry.meanings.en}
              </p>
            </div>
            {LANGUAGE_FEATURE_FLAGS.ENABLE_TURKISH && (
              <div className="rounded-3xl bg-white dark:bg-[#101E3A] border border-slate-200/80 dark:border-slate-800/80 p-5 min-w-0">
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
                  Türkisch (Türkçe)
                </p>
                <p className="text-lg font-bold text-slate-900 dark:text-white break-words">
                  {entry.meanings.tr}
                </p>
              </div>
            )}
          </div>

          {entry.germanDefinitions && entry.germanDefinitions.length > 0 && (
            <div className="rounded-3xl bg-white dark:bg-[#101E3A] border border-slate-200/80 dark:border-slate-800/80 p-5 space-y-2">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Deutsche Wiktionary-Definition
              </p>
              <ul className="space-y-1.5 text-sm text-slate-800 dark:text-slate-200 bidi-ltr">
                {entry.germanDefinitions.map((def, i) => (
                  <li key={i} className="break-words">
                    {i + 1}. {def}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {tab === 'grammar' && declensionRows.length > 0 && (
        <div className="rounded-3xl bg-white dark:bg-[#101E3A] border border-slate-200/80 dark:border-slate-800/80 p-5 sm:p-6 min-w-0 overflow-hidden">
          <h3 className="font-display text-base font-bold text-slate-900 dark:text-white mb-4">
            {t.dictionary.casesLabel} · Singular & Plural
          </h3>
          <div className="w-full overflow-x-auto">
            <table className="w-full text-sm text-start border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                  <th className="py-2.5 pe-4 font-semibold">Fall</th>
                  <th className="py-2.5 px-4 font-semibold">Bestimmt</th>
                  <th className="py-2.5 px-4 font-semibold">Unbestimmt</th>
                  <th className="py-2.5 px-4 font-semibold">Possessiv</th>
                  <th className="py-2.5 ps-4 font-semibold">Plural</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/60 dark:divide-slate-800/60 font-mono-tabular">
                {declensionRows.map((row) => (
                  <tr key={row.grammaticalCase}>
                    <td className="py-3 pe-4 font-semibold text-slate-900 dark:text-white flex items-center gap-2 font-sans">
                      <span className={`w-2 h-2 rounded-full ${caseDotColor[row.grammaticalCase]}`} />
                      <span>{row.grammaticalCase}</span>
                    </td>
                    <td className="py-3 px-4 text-slate-800 dark:text-slate-200 bidi-ltr">{row.definite}</td>
                    <td className="py-3 px-4 text-slate-600 dark:text-slate-300 bidi-ltr">{row.indefinite}</td>
                    <td className="py-3 px-4 text-slate-600 dark:text-slate-300 bidi-ltr">{row.possessive}</td>
                    <td className="py-3 ps-4 text-teal-600 dark:text-teal-400 bidi-ltr">{row.pluralForm}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'grammar' && entry.conjugation && (
        <div className="rounded-3xl bg-white dark:bg-[#101E3A] border border-slate-200/80 dark:border-slate-800/80 p-6 space-y-5">
          <div className="flex flex-wrap gap-6 text-sm">
            <div>
              <span className="text-xs text-slate-500 block">Präteritum</span>
              <span className="font-bold text-slate-900 dark:text-white bidi-ltr">
                {entry.conjugation.praeteritumIch}
              </span>
            </div>
            <div>
              <span className="text-xs text-slate-500 block">Partizip II</span>
              <span className="font-bold text-teal-600 dark:text-teal-400 bidi-ltr">
                {entry.conjugation.auxiliary} + {entry.conjugation.partizipII}
              </span>
            </div>
            <div>
              <span className="text-xs text-slate-500 block">Konjunktiv II</span>
              <span className="font-bold text-slate-900 dark:text-white bidi-ltr">
                {entry.conjugation.konjunktivII}
              </span>
            </div>
            <div>
              <span className="text-xs text-slate-500 block">Klassifikation</span>
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                {entry.conjugation.isRegular ? 'Regelmäßig' : 'Unregelmäßig'}
                {entry.conjugation.separablePrefix ? ` · Trennbar (${entry.conjugation.separablePrefix}-)` : ''}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-sm bidi-ltr">
            {[
              ['ich', entry.conjugation.ich],
              ['du', entry.conjugation.du],
              ['er / sie / es', entry.conjugation.erSieEs],
              ['wir', entry.conjugation.wir],
              ['ihr', entry.conjugation.ihr],
              ['sie / Sie', entry.conjugation.sieSie],
            ].map(([pron, form]) => (
              <div
                key={pron}
                className="p-3 rounded-2xl bg-[#F6F4EE] dark:bg-[#0B1730] flex items-center justify-between gap-2"
              >
                <span className="text-slate-500 dark:text-slate-400">{pron}</span>
                <span className="font-bold text-slate-900 dark:text-white truncate">{form}</span>
              </div>
            ))}
          </div>

          {entry.conjugation.valencyNote && (
            <p className="text-sm text-slate-700 dark:text-slate-200 bg-[#F6F4EE] dark:bg-[#0B1730] p-4 rounded-2xl">
              {state.uiLang === 'fa'
                ? entry.conjugation.valencyNote.fa
                : state.uiLang === 'tr' && LANGUAGE_FEATURE_FLAGS.ENABLE_TURKISH
                  ? entry.conjugation.valencyNote.tr
                  : entry.conjugation.valencyNote.en}
            </p>
          )}
        </div>
      )}

      {tab === 'grammar' && declensionRows.length === 0 && !entry.conjugation && (
        <div className="rounded-3xl bg-white dark:bg-[#101E3A] border border-slate-200/80 dark:border-slate-800/80 p-6 space-y-3 text-sm">
          {entry.comparative && (
            <p>
              Steigerung: <strong className="bidi-ltr">{entry.word}</strong> →{' '}
              <strong className="bidi-ltr">{entry.comparative}</strong> →{' '}
              <strong className="bidi-ltr">{entry.superlative}</strong>
            </p>
          )}
          {entry.governedCases && (
            <p>
              Rektion / Kasus: <strong>{entry.governedCases.join(' / ')}</strong>
            </p>
          )}
          {!entry.comparative && !entry.governedCases && (
            <p className="text-slate-500 dark:text-slate-400">
              {entry.pos} · {entry.gender ?? entry.cefr}
              {entry.genitiveSingular ? ` · Genitiv: ${entry.genitiveSingular}` : ''}
            </p>
          )}
        </div>
      )}

      {tab === 'examples' && (
        <div className="space-y-3">
          {entry.examples.length === 0 ? (
            <div className="rounded-3xl bg-white dark:bg-[#101E3A] border border-slate-200/80 dark:border-slate-800/80 p-6 text-sm text-slate-500">
              Keine Beispielsätze für diesen Eintrag hinterlegt.
            </div>
          ) : (
            entry.examples.map((ex, idx) => (
              <div
                key={idx}
                className="rounded-3xl bg-white dark:bg-[#101E3A] border border-slate-200/80 dark:border-slate-800/80 p-5 flex items-start justify-between gap-4"
              >
                <div className="space-y-1.5 min-w-0">
                  <p className="text-base font-bold text-slate-900 dark:text-white bidi-ltr break-words">
                    „{ex.de}“
                  </p>
                  <p className="text-sm text-slate-600 dark:text-slate-300 bidi-rtl text-right break-words">
                    {ex.fa}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 break-words">
                    {ex.en}
                    {LANGUAGE_FEATURE_FLAGS.ENABLE_TURKISH ? ` · ${ex.tr}` : ''}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => playPronunciation(ex.de, undefined, 'de')}
                  aria-label="Beispiel vorlesen"
                  className="min-w-[40px] min-h-[40px] rounded-xl bg-slate-100 dark:bg-[#17284B] text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'synonyms' && (
        <div className="space-y-4">
          <div className="rounded-3xl bg-white dark:bg-[#101E3A] border border-slate-200/80 dark:border-slate-800/80 p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-3">
                {t.dictionary.synonymsTab}
              </h4>
              {entry.synonyms.length === 0 ? (
                <p className="text-xs text-slate-400">—</p>
              ) : (
                <ul className="space-y-2 text-sm font-semibold text-slate-900 dark:text-white bidi-ltr">
                  {entry.synonyms.map((s) => (
                    <li key={s}>· {s}</li>
                  ))}
                </ul>
              )}
            </div>
            <div>
              <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-3">
                Verwandte Wörter
              </h4>
              {entry.relatedWords.length === 0 ? (
                <p className="text-xs text-slate-400">—</p>
              ) : (
                <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-300 bidi-ltr">
                  {entry.relatedWords.map((r) => (
                    <li key={r}>· {r}</li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {wordFamily.length > 0 && (
            <div className="rounded-3xl bg-white dark:bg-[#101E3A] border border-slate-200/80 dark:border-slate-800/80 p-6 space-y-3">
              <h4 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                {t.translator.wordFamily}
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {wordFamily.map((item) => (
                  <button
                    key={`${item.word}-${item.pos}`}
                    type="button"
                    onClick={() => item.dictionaryId && navigate('word-details', item.dictionaryId)}
                    className="p-3.5 rounded-2xl bg-[#F6F4EE] dark:bg-[#0B1730] text-start hover:ring-2 hover:ring-amber-400 transition-all min-w-0"
                  >
                    <p className="text-[11px] font-semibold text-sky-600 dark:text-sky-400">
                      {item.pos} · {item.cefr}
                    </p>
                    <p className="font-display text-base font-bold text-slate-900 dark:text-white bidi-ltr mt-0.5 truncate">
                      {item.article && (
                        <span className="text-teal-600 dark:text-teal-400 me-1">
                          {item.article}
                        </span>
                      )}
                      {item.word}
                    </p>
                    {item.plural && (
                      <p className="text-xs text-slate-600 dark:text-slate-300 bidi-ltr truncate">
                        {t.dictionary.pluralLabel}: {item.plural}
                      </p>
                    )}
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 truncate">
                      {item.meanings.en}
                      {LANGUAGE_FEATURE_FLAGS.ENABLE_TURKISH ? ` · ${item.meanings.tr}` : ''}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
