import React, { useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  Check,
  Copy,
  History,
  Mic,
  Share2,
  Sparkles,
  Star,
  Volume2,
  X,
} from 'lucide-react';
import { IllustrationFrame } from '../components/ShellLayout';
import {
  ENABLED_TRANSLATION_LANGUAGES,
  LANGUAGE_FEATURE_FLAGS,
  sanitizeTranslationLanguage,
  TRANSLATION_LANGUAGE_LABELS,
} from '../config/languages';
import { useWortiva } from '../context/WortivaContext';
import {
  findPhrasebookMatch,
  findWordFamily,
  lookupBidirectionalWord,
  lookupLexiconWord,
  PHRASEBOOK,
} from '../data/germanLexicon';
import {
  analyzeGermanSentence,
  detectLanguageDeterministic,
} from '../engine/sentenceAnalyzer';
import { getAuthHeader } from '../firebase';
import type {
  TranslationBreakdownItem,
  TranslationLanguage,
  TranslationResult,
  WordFamilyVariation,
} from '../types/linguistics';
import { isSpeechRecognitionSupported, speakText } from '../utils/speech';

const QUICK_WORD_CHIPS = ['sprechen', 'helfen', 'lernen', 'Haus', 'schön'];

export function TranslatorScreen() {
  const {
    state,
    t,
    navigate,
    addTranslationToHistory,
    toggleFavoriteTranslation,
    addStudyXp,
  } = useWortiva();

  const [sourceLang, setSourceLang] = useState<TranslationLanguage>('de');
  const [targetLang, setTargetLang] = useState<TranslationLanguage>(
    sanitizeTranslationLanguage(state.preferredTranslationLang)
  );
  const [autoDetect, setAutoDetect] = useState<boolean>(true);
  const [inputText, setInputText] = useState<string>('sprechen');
  const [copied, setCopied] = useState<boolean>(false);
  const [sharedMsg, setSharedMsg] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'history' | 'favorites'>('history');
  const [isLoadingAi, setIsLoadingAi] = useState<boolean>(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiResult, setAiResult] = useState<TranslationResult | null>(null);

  const detectedLang = useMemo(() => {
    if (!autoDetect) return sanitizeTranslationLanguage(sourceLang);
    const det = detectLanguageDeterministic(inputText);
    return sanitizeTranslationLanguage(det);
  }, [autoDetect, inputText, sourceLang]);

  const effectiveSource = autoDetect ? detectedLang : sanitizeTranslationLanguage(sourceLang);
  const safeTarget = sanitizeTranslationLanguage(targetLang);
  const effectiveTarget: TranslationLanguage =
    effectiveSource === safeTarget
      ? effectiveSource === 'de'
        ? sanitizeTranslationLanguage(state.preferredTranslationLang)
        : 'de'
      : safeTarget;

  // Instant 0ms deterministic layer: phrasebook + bidirectional word lookup + Wortfamilie variations
  const deterministicTranslation = useMemo<TranslationResult | null>(() => {
    const trimmed = inputText.trim();
    if (!trimmed) return null;

    const breakdown: TranslationBreakdownItem[] = [];
    let wordFamily: WordFamilyVariation[] = [];

    if (effectiveSource === 'de') {
      const analysis = analyzeGermanSentence(trimmed);
      for (const tok of analysis.tokens) {
        if (tok.pos === 'Satzzeichen') continue;
        const lex = lookupLexiconWord(tok.surface) ?? lookupLexiconWord(tok.lemma);
        const meaning =
          lex?.meanings[effectiveTarget === 'de' ? 'en' : effectiveTarget] ??
          tok.lemma;
        breakdown.push({
          token: tok.surface,
          lemma: tok.lemma,
          pos: tok.pos,
          meaning,
          grammarHint:
            [tok.grammaticalCase, tok.gender, tok.tense].filter(Boolean).join(' · ') ||
            tok.syntacticRole,
        });
        if (wordFamily.length === 0 && lex && (lex.pos === 'Verb' || lex.pos === 'Substantiv' || lex.pos === 'Adjektiv')) {
          wordFamily = findWordFamily(lex);
        }
      }
    }

    const phrase = findPhrasebookMatch(trimmed, effectiveSource, effectiveTarget);
    if (phrase) {
      const altKey =
        effectiveTarget === 'de'
          ? 'alternativesDe'
          : effectiveTarget === 'fa'
            ? 'alternativesFa'
            : effectiveTarget === 'en'
              ? 'alternativesEn'
              : 'alternativesTr';

      return {
        id: `det-${trimmed.slice(0, 20)}`,
        sourceText: trimmed,
        translatedText: phrase[effectiveTarget],
        sourceLang: effectiveSource,
        targetLang: effectiveTarget,
        alternatives: phrase[altKey] ?? [],
        grammarNote: phrase.grammarNote,
        breakdown,
        wordFamily,
        provider: 'deterministic',
        createdAt: Date.now(),
      };
    }

    if (!trimmed.includes(' ') || /^(der|die|das)\s+\S+$/i.test(trimmed)) {
      const lex = lookupBidirectionalWord(trimmed, effectiveSource);
      if (lex) {
        const translatedText =
          effectiveTarget === 'de'
            ? lex.article
              ? `${lex.article} ${lex.word}`
              : lex.word
            : lex.meanings[effectiveTarget];

        const family = findWordFamily(lex);
        const grammarHint = lex.article
          ? `${lex.article} ${lex.word} (${lex.gender}, Plural: ${lex.plural})`
          : lex.conjugation
            ? `${lex.word} · Partizip II: ${lex.conjugation.auxiliary} ${lex.conjugation.partizipII}`
            : `${lex.pos} · ${lex.cefr}`;

        return {
          id: `lex-${lex.id}-${effectiveTarget}`,
          sourceText: trimmed,
          translatedText,
          sourceLang: effectiveSource,
          targetLang: effectiveTarget,
          alternatives: lex.synonyms.slice(0, 3),
          grammarNote: grammarHint,
          breakdown,
          wordFamily: family,
          provider: 'deterministic',
          createdAt: Date.now(),
        };
      }
    }

    return null;
  }, [inputText, effectiveSource, effectiveTarget]);

  const activeResult =
    aiResult &&
    aiResult.sourceText === inputText.trim() &&
    aiResult.targetLang === effectiveTarget
      ? aiResult
      : deterministicTranslation;

  const handleSwap = () => {
    setAutoDetect(false);
    const nextSource = effectiveTarget;
    const nextTarget = effectiveSource;
    setSourceLang(nextSource);
    setTargetLang(nextTarget);
    if (activeResult?.translatedText) {
      setInputText(activeResult.translatedText);
    }
    setAiResult(null);
    setAiError(null);
  };

  const handleTranslate = async (forceAi = false) => {
    const trimmed = inputText.trim();
    if (!trimmed) return;

    setAiError(null);

    if (!forceAi && deterministicTranslation) {
      addTranslationToHistory(deterministicTranslation);
      addStudyXp(5, 1, `tr:${trimmed.toLowerCase().slice(0, 32)}:${effectiveTarget}`);
      return;
    }

    const localHit = state.translationHistory.find(
      (h) =>
        h.sourceText.trim().toLowerCase() === trimmed.toLowerCase() &&
        h.sourceLang === effectiveSource &&
        h.targetLang === effectiveTarget
    );
    if (!forceAi && localHit) {
      setAiResult({ ...localHit, provider: 'gemini-cached' });
      return;
    }

    setIsLoadingAi(true);
    try {
      const authHeaders = await getAuthHeader();
      const res = await fetch('/api/v1/translation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders },
        body: JSON.stringify({
          text: trimmed,
          sourceLang: effectiveSource,
          targetLang: effectiveTarget,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Translation failed.');
      }

      const breakdown: TranslationBreakdownItem[] =
        deterministicTranslation?.breakdown ?? [];

      const aiFamily: WordFamilyVariation[] = Array.isArray(data.wordFamily)
        ? data.wordFamily.map((item: WordFamilyVariation) => {
            const matched = lookupLexiconWord(item.word);
            return {
              ...item,
              dictionaryId: matched?.id,
              article: item.article ?? matched?.article,
              plural: item.plural ?? matched?.plural,
            };
          })
        : [];

      const result: TranslationResult = {
        id: `tr-${Date.now()}`,
        sourceText: trimmed,
        translatedText: data.translatedText,
        sourceLang: effectiveSource,
        targetLang: effectiveTarget,
        alternatives: data.alternatives ?? [],
        grammarNote: data.grammarNote,
        breakdown,
        wordFamily: aiFamily.length > 0 ? aiFamily : deterministicTranslation?.wordFamily,
        provider: data.provider ?? 'gemini-live',
        createdAt: Date.now(),
      };
      setAiResult(result);
      addTranslationToHistory(result);
      addStudyXp(8, 1, `tr-ai:${trimmed.toLowerCase().slice(0, 32)}:${effectiveTarget}`);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Translation request failed.');
    } finally {
      setIsLoadingAi(false);
    }
  };

  const handleCopy = async () => {
    if (!activeResult?.translatedText) return;
    try {
      await navigator.clipboard.writeText(activeResult.translatedText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleShare = async () => {
    if (!activeResult?.translatedText) return;
    const text = `${activeResult.sourceText} → ${activeResult.translatedText}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Wortiva', text });
        return;
      } catch {
        // Cancelled
      }
    }
    await navigator.clipboard.writeText(text);
    setSharedMsg('Text in Zwischenablage kopiert');
    setTimeout(() => setSharedMsg(null), 2200);
  };

  const handleVoiceInput = () => {
    if (!isSpeechRecognitionSupported()) {
      setAiError('Spracherkennung wird von diesem Browser nicht unterstützt.');
      return;
    }
    const w = window as unknown as Record<string, new () => {
      lang: string;
      interimResults: boolean;
      onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
      onerror: () => void;
      start: () => void;
    }>;
    const RecognitionCtor = w.SpeechRecognition || w.webkitSpeechRecognition;
    const recognition = new RecognitionCtor();
    recognition.lang =
      effectiveSource === 'de'
        ? 'de-DE'
        : effectiveSource === 'fa'
          ? 'fa-IR'
          : 'en-US';
    recognition.interimResults = false;
    recognition.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript;
      if (transcript) {
        setInputText(transcript);
        setAiResult(null);
      }
    };
    recognition.onerror = () => {
      setAiError('Mikrofon-Eingabe konnte nicht gestartet werden.');
    };
    recognition.start();
  };

  const isTargetRtl = effectiveTarget === 'fa';
  const isSourceRtl = effectiveSource === 'fa';
  const isFavorited =
    activeResult && state.favoriteTranslationIds.includes(activeResult.id);

  const displayedList =
    activeTab === 'history'
      ? state.translationHistory
      : state.translationHistory.filter((item) =>
          state.favoriteTranslationIds.includes(item.id)
        );

  const wordFamilyTitle = `${t.translator.wordFamily} (Substantiv · Verb · Adjektiv · Adverb)`;

  const activePairLabel = LANGUAGE_FEATURE_FLAGS.ENABLE_TURKISH
    ? 'Deutsch · فارسی · English · Türkçe'
    : 'Deutsch · فارسی · English';

  return (
    <div className="space-y-6">
      {/* Language Pair Selector Bar */}
      <div className="rounded-2xl bg-white dark:bg-[#101E3A] border border-slate-200/80 dark:border-slate-800/80 p-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 flex-wrap">
          <select
            value={autoDetect ? 'auto' : sourceLang}
            onChange={(e) => {
              const val = e.target.value;
              if (val === 'auto') {
                setAutoDetect(true);
              } else {
                setAutoDetect(false);
                setSourceLang(val as TranslationLanguage);
                if (val !== 'de' && targetLang !== 'de') {
                  setTargetLang('de');
                }
              }
              setAiResult(null);
            }}
            aria-label="Ausgangssprache"
            className="min-h-[40px] px-3 py-2 rounded-xl bg-[#F6F4EE] dark:bg-[#17284B] text-sm font-semibold text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700"
          >
            <option value="auto">
              {t.translator.autoDetect} ({TRANSLATION_LANGUAGE_LABELS[detectedLang]})
            </option>
            {ENABLED_TRANSLATION_LANGUAGES.map((code) => (
              <option key={code} value={code}>
                {TRANSLATION_LANGUAGE_LABELS[code]}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={handleSwap}
            aria-label="Sprachen tauschen"
            className="min-w-[44px] min-h-[44px] rounded-xl bg-[#F5A623]/15 text-amber-600 dark:text-amber-400 flex items-center justify-center hover:bg-[#F5A623]/25 transition-colors"
          >
            <ArrowLeftRight className="w-4 h-4" />
          </button>

          <select
            value={effectiveTarget}
            onChange={(e) => {
              const val = e.target.value as TranslationLanguage;
              setTargetLang(val);
              if (val !== 'de' && effectiveSource !== 'de') {
                setAutoDetect(false);
                setSourceLang('de');
              }
              setAiResult(null);
            }}
            aria-label="Zielsprache"
            className="min-h-[40px] px-3 py-2 rounded-xl bg-[#F6F4EE] dark:bg-[#17284B] text-sm font-semibold text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700"
          >
            {ENABLED_TRANSLATION_LANGUAGES.map((code) => (
              <option key={code} value={code}>
                {TRANSLATION_LANGUAGE_LABELS[code]}
              </option>
            ))}
          </select>
        </div>

        {/* Quick Wortfamilie & Phrase Chips */}
        <div className="flex flex-wrap items-center gap-2 max-w-full">
          {QUICK_WORD_CHIPS.map((w) => (
            <button
              key={w}
              type="button"
              onClick={() => {
                setAutoDetect(true);
                setInputText(w);
                setAiResult(null);
              }}
              className="px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-100 dark:bg-[#17284B] text-slate-700 dark:text-slate-200 hover:bg-amber-400/20 whitespace-nowrap shrink-0"
            >
              {w}
            </button>
          ))}
          {PHRASEBOOK.slice(0, 2).map((p) => (
            <button
              key={p.de}
              type="button"
              onClick={() => {
                setAutoDetect(true);
                setInputText(p.de);
                setAiResult(null);
              }}
              className="px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-100 dark:bg-[#17284B] text-slate-700 dark:text-slate-200 hover:bg-amber-400/20 whitespace-nowrap shrink-0"
            >
              {p.de}
            </button>
          ))}
        </div>
      </div>

      {/* Main 2-Column Translation Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
        {/* Source Input Card */}
        <div className="rounded-3xl bg-white dark:bg-[#101E3A] border border-slate-200/80 dark:border-slate-800/80 p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {TRANSLATION_LANGUAGE_LABELS[effectiveSource]}
                {autoDetect ? ` · ${t.translator.detectedAs}` : ''}
              </span>
              {inputText && (
                <button
                  type="button"
                  onClick={() => {
                    setInputText('');
                    setAiResult(null);
                  }}
                  aria-label="Eingabe löschen"
                  className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
            <textarea
              rows={5}
              value={inputText}
              dir={isSourceRtl ? 'rtl' : 'ltr'}
              onChange={(e) => {
                setInputText(e.target.value);
                setAiResult(null);
              }}
              onKeyDown={(e) => {
                if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
                  e.preventDefault();
                  handleTranslate(false);
                }
              }}
              placeholder={
                state.uiLang === 'fa'
                  ? 'متن آلمانی، فارسی یا انگلیسی را وارد کنید…'
                  : state.uiLang === 'de'
                    ? 'Deutschen, persischen oder englischen Text eingeben…'
                    : 'Enter German, Persian, or English text…'
              }
              className={`w-full resize-none bg-transparent text-lg font-medium text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none ${
                isSourceRtl ? 'font-persian text-right' : 'text-left'
              }`}
            />
          </div>

          <div className="pt-4 mt-4 border-t border-slate-200/70 dark:border-slate-800/70 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleVoiceInput}
                aria-label={t.translator.voiceInput}
                className="min-w-[44px] min-h-[44px] rounded-xl bg-slate-100 dark:bg-[#17284B] text-slate-700 dark:text-slate-200 flex items-center justify-center hover:opacity-85"
              >
                <Mic className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => speakText(inputText, effectiveSource)}
                aria-label={t.translator.listen}
                className="min-w-[44px] min-h-[44px] rounded-xl bg-slate-100 dark:bg-[#17284B] text-sky-600 dark:text-sky-400 flex items-center justify-center hover:opacity-85"
              >
                <Volume2 className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleTranslate(false)}
                disabled={isLoadingAi || !inputText.trim()}
                className="px-4 py-2.5 rounded-xl bg-[#0E234A] dark:bg-slate-800 text-white text-xs font-semibold hover:opacity-90 disabled:opacity-50 min-h-[44px] whitespace-nowrap"
              >
                {isLoadingAi ? '…' : t.translator.translateBtn}
              </button>
              <button
                type="button"
                onClick={() => handleTranslate(true)}
                disabled={isLoadingAi || !inputText.trim()}
                className="px-4 py-2.5 rounded-xl bg-[#F5A623] hover:bg-[#E59512] text-[#081226] text-xs font-bold flex items-center gap-1.5 disabled:opacity-50 min-h-[44px] whitespace-nowrap"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{isLoadingAi ? '…' : t.translator.aiContextBtn}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Target Output Card */}
        <div className="rounded-3xl bg-white dark:bg-[#101E3A] border border-slate-200/80 dark:border-slate-800/80 p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {TRANSLATION_LANGUAGE_LABELS[effectiveTarget]}
                {activeResult &&
                  ` · ${
                    activeResult.provider === 'deterministic'
                      ? 'Wortiva Lexikon (Sofort)'
                      : activeResult.provider === 'gemini-cached'
                        ? 'Cache'
                        : 'Kontext-KI'
                  }`}
              </span>
              {activeResult && (
                <button
                  type="button"
                  onClick={() => {
                    addTranslationToHistory(activeResult);
                    toggleFavoriteTranslation(activeResult.id);
                  }}
                  aria-label="Als Favorit speichern"
                  className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-amber-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <Star className={`w-4 h-4 ${isFavorited ? 'fill-amber-400' : ''}`} />
                </button>
              )}
            </div>

            {aiError && (
              <div className="mb-3 p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-600 dark:text-rose-300">
                {aiError}
              </div>
            )}

            {activeResult ? (
              <div className="space-y-4">
                <p
                  dir={isTargetRtl ? 'rtl' : 'ltr'}
                  className={`text-xl font-semibold text-slate-900 dark:text-white leading-relaxed ${
                    isTargetRtl ? 'font-persian text-right' : 'text-left'
                  }`}
                >
                  {activeResult.translatedText}
                </p>

                {activeResult.alternatives.length > 0 && (
                  <div className="pt-3 border-t border-slate-200/70 dark:border-slate-800/70">
                    <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
                      {t.translator.alternatives}
                    </p>
                    <ul
                      dir={isTargetRtl ? 'rtl' : 'ltr'}
                      className={`space-y-1 text-sm text-slate-700 dark:text-slate-200 ${
                        isTargetRtl ? 'font-persian text-right' : ''
                      }`}
                    >
                      {activeResult.alternatives.map((alt) => (
                        <li key={alt}>· {alt}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {activeResult.grammarNote && (
                  <p className="text-xs text-slate-600 dark:text-slate-300 bg-[#F6F4EE] dark:bg-[#0B1730] p-3 rounded-xl leading-relaxed">
                    {activeResult.grammarNote}
                  </p>
                )}
              </div>
            ) : (
              <p className="text-sm text-slate-400 py-8">
                Klicke auf „{t.translator.translateBtn}“ für eine schnelle kontextuelle Übersetzung samt Wortfamilie.
              </p>
            )}
          </div>

          <div className="pt-4 mt-4 border-t border-slate-200/70 dark:border-slate-800/70 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  activeResult && speakText(activeResult.translatedText, effectiveTarget)
                }
                disabled={!activeResult}
                className="min-w-[44px] min-h-[44px] rounded-xl bg-slate-100 dark:bg-[#17284B] text-sky-600 dark:text-sky-400 flex items-center justify-center disabled:opacity-40"
              >
                <Volume2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleCopy}
                disabled={!activeResult}
                className="px-3.5 py-2 min-h-[44px] rounded-xl bg-slate-100 dark:bg-[#17284B] text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5 disabled:opacity-40"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? t.translator.copied : t.translator.copy}</span>
              </button>
              <button
                type="button"
                onClick={handleShare}
                disabled={!activeResult}
                className="px-3.5 py-2 min-h-[44px] rounded-xl bg-slate-100 dark:bg-[#17284B] text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5 disabled:opacity-40"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>{t.translator.share}</span>
              </button>
            </div>
            {sharedMsg && (
              <span className="text-xs text-emerald-500 font-medium">{sharedMsg}</span>
            )}
          </div>
        </div>
      </div>

      {/* Wortfamilie & Morphological Variations */}
      {activeResult && activeResult.wordFamily && activeResult.wordFamily.length > 0 && (
        <section className="rounded-3xl bg-white dark:bg-[#101E3A] border border-slate-200/80 dark:border-slate-800/80 p-5 space-y-3">
          <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
            {wordFamilyTitle}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {activeResult.wordFamily.map((item, idx) => (
              <div
                key={`${item.word}-${item.pos}-${idx}`}
                className="p-3.5 rounded-2xl bg-[#F6F4EE] dark:bg-[#0B1730] flex flex-col justify-between gap-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold text-sky-600 dark:text-sky-400">
                      {item.pos} · {item.cefr}
                    </p>
                    {item.dictionaryId ? (
                      <button
                        type="button"
                        onClick={() => navigate('word-details', item.dictionaryId)}
                        className="font-display text-base font-bold text-slate-900 dark:text-white hover:text-amber-500 text-start bidi-ltr mt-0.5"
                      >
                        {item.article ? (
                          <span className="text-teal-600 dark:text-teal-400 font-semibold me-1">
                            {item.article}
                          </span>
                        ) : null}
                        {item.word}
                      </button>
                    ) : (
                      <p className="font-display text-base font-bold text-slate-900 dark:text-white bidi-ltr mt-0.5">
                        {item.article ? (
                          <span className="text-teal-600 dark:text-teal-400 font-semibold me-1">
                            {item.article}
                          </span>
                        ) : null}
                        {item.word}
                      </p>
                    )}
                    {item.plural && (
                      <p className="text-xs text-slate-600 dark:text-slate-300 bidi-ltr mt-0.5">
                        Plural: <span className="font-semibold">{item.plural}</span>
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => speakText(`${item.article ?? ''} ${item.word}`, 'de')}
                    aria-label="Aussprache"
                    className="min-w-[34px] min-h-[34px] rounded-lg text-sky-600 dark:text-sky-400 hover:bg-white dark:hover:bg-[#17284B] flex items-center justify-center shrink-0"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="text-xs text-slate-600 dark:text-slate-300 space-y-0.5 pt-2 border-t border-slate-200/70 dark:border-slate-800/70">
                  <p className="bidi-rtl text-right font-medium text-slate-800 dark:text-slate-100">
                    {item.meanings.fa}
                  </p>
                  <p className="truncate">
                    {item.meanings.en}
                    {LANGUAGE_FEATURE_FLAGS.ENABLE_TURKISH ? ` · ${item.meanings.tr}` : ''}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Deterministic Word-by-Word Breakdown */}
      {activeResult && activeResult.breakdown.length > 0 && (
        <section className="rounded-3xl bg-white dark:bg-[#101E3A] border border-slate-200/80 dark:border-slate-800/80 p-5">
          <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white mb-3">
            {t.translator.wordBreakdown}
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {activeResult.breakdown.map((item, idx) => (
              <div
                key={`${item.token}-${idx}`}
                className="p-3 rounded-2xl bg-[#F6F4EE] dark:bg-[#0B1730] space-y-1"
              >
                <p className="font-bold text-sm text-slate-900 dark:text-white bidi-ltr">
                  {item.token}
                </p>
                <p className="text-xs text-sky-600 dark:text-sky-400">
                  {item.pos}
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  {item.meaning}
                </p>
                <p className="text-[11px] text-slate-400 truncate">
                  {item.grammarHint}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* History / Favorites + Brandenburg Gate Footer Accent */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <section className="lg:col-span-8 rounded-3xl bg-white dark:bg-[#101E3A] border border-slate-200/80 dark:border-slate-800/80 p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#0B1730]">
              <button
                type="button"
                onClick={() => setActiveTab('history')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 ${
                  activeTab === 'history'
                    ? 'bg-white dark:bg-[#17284B] text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-500'
                }`}
              >
                <History className="w-3.5 h-3.5" />
                <span>{t.translator.history}</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('favorites')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 ${
                  activeTab === 'favorites'
                    ? 'bg-white dark:bg-[#17284B] text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-500'
                }`}
              >
                <Star className="w-3.5 h-3.5" />
                <span>{t.translator.favorites}</span>
              </button>
            </div>
          </div>

          {displayedList.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400 py-4">
              {t.translator.emptyHistory}
            </p>
          ) : (
            <div className="divide-y divide-slate-200/60 dark:divide-slate-800/60">
              {displayedList.slice(0, 6).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setAutoDetect(false);
                    setSourceLang(item.sourceLang);
                    setTargetLang(item.targetLang);
                    setInputText(item.sourceText);
                    setAiResult(item);
                  }}
                  className="w-full py-3 flex items-center justify-between gap-4 text-start hover:opacity-80"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                      {item.sourceText}
                    </p>
                    <p
                      dir={item.targetLang === 'fa' ? 'rtl' : 'ltr'}
                      className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5"
                    >
                      {item.translatedText}
                    </p>
                  </div>
                  <span className="text-[11px] font-mono-tabular text-slate-400 shrink-0">
                    {item.sourceLang.toUpperCase()} → {item.targetLang.toUpperCase()}
                  </span>
                </button>
              ))}
            </div>
          )}
        </section>

        <section className="lg:col-span-4 rounded-3xl overflow-hidden relative min-h-[160px] flex items-end p-5 bg-[#0E234A]">
          <IllustrationFrame
            src="/src/assets/images/banner_berlin_gate_1797117364223.jpg"
            alt="Brandenburger Tor Berlin"
            fallbackTitle="Berlin"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#081226]/90 via-[#081226]/40 to-transparent" />
          <div className="relative z-10 text-white">
            <p className="text-xs text-amber-300 font-medium">{activePairLabel}</p>
            <p className="text-sm font-bold mt-1">Wortfamilie & Kontextuelle Übersetzung</p>
          </div>
        </section>
      </div>
    </div>
  );
}
