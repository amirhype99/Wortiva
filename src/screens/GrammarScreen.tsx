import React, { useMemo, useState } from 'react';
import { Lightbulb, Play, Sparkles, Volume2 } from 'lucide-react';
import { LANGUAGE_FEATURE_FLAGS } from '../config/languages';
import { useWortiva } from '../context/WortivaContext';
import {
  ADJECTIVE_DECLENSION_TABLES,
  ARTICLE_DECLENSION_MATRIX,
  PREPOSITION_GROUPS,
} from '../engine/germanGrammar';
import { analyzeGermanSentence } from '../engine/sentenceAnalyzer';
import { getAuthHeader } from '../firebase';
import { speakText } from '../utils/speech';

const SAMPLE_SENTENCES = [
  'Ich habe gestern einen schönen Film gesehen.',
  'Ich helfe dem Mann.',
  'Weil es heute regnet, bleibe ich zu Hause.',
  'Die Kinder spielen im großen Garten.',
  'Ich liebe die deutsche Sprache.',
];

export function GrammarScreen() {
  const { state, t, navigate, addStudyXp } = useWortiva();
  const [mode, setMode] = useState<'analyzer' | 'tables'>('analyzer');
  const [sentence, setSentence] = useState<string>('Ich habe gestern einen schönen Film gesehen.');
  const [tableTab, setTableTab] = useState<'articles' | 'adjectives' | 'prepositions'>('articles');
  const [aiLoading, setAiLoading] = useState<boolean>(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiDeep, setAiDeep] = useState<{ explanation: string; keyRule: string; tip: string } | null>(
    null
  );

  const analysis = useMemo(() => analyzeGermanSentence(sentence), [sentence]);

  const roleDotColor = (role: string): string => {
    if (role === 'Subjekt') return 'bg-rose-500';
    if (role === 'Hilfsverb' || role === 'Verb' || role === 'Modalverb' || role === 'Partizip II')
      return 'bg-amber-400';
    if (role === 'Artikel' || role === 'Direktes Objekt' || role === 'Indirektes Objekt')
      return 'bg-emerald-500';
    if (role === 'Attribut') return 'bg-sky-500';
    return 'bg-indigo-400';
  };

  const nodeCardColor = (cat: string): string => {
    switch (cat) {
      case 'subject':
        return 'bg-sky-500/15 border-sky-500/30 text-sky-700 dark:text-sky-300';
      case 'verb':
        return 'bg-amber-500/15 border-amber-500/30 text-amber-700 dark:text-amber-300';
      case 'object':
        return 'bg-teal-500/15 border-teal-500/30 text-teal-700 dark:text-teal-300';
      default:
        return 'bg-indigo-500/15 border-indigo-500/30 text-indigo-700 dark:text-indigo-300';
    }
  };

  const handleAiDeepExplain = async () => {
    setAiLoading(true);
    setAiError(null);
    try {
      const authHeaders = await getAuthHeader();
      const res = await fetch('/api/v1/grammar/explain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders },
        body: JSON.stringify({
          sentence,
          analysisContext: analysis,
          targetLang: state.uiLang,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'AI explanation failed.');
      setAiDeep(data);
      addStudyXp(10, 2, `grammar-ai:${sentence.trim().toLowerCase().slice(0, 40)}`);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Request failed.');
    } finally {
      setAiLoading(false);
    }
  };

  const localizedRule =
    state.uiLang === 'fa'
      ? analysis.ruleExplanation.fa
      : state.uiLang === 'tr' && LANGUAGE_FEATURE_FLAGS.ENABLE_TURKISH
        ? analysis.ruleExplanation.tr
        : state.uiLang === 'en'
          ? analysis.ruleExplanation.en
          : analysis.ruleExplanation.de ?? analysis.ruleExplanation.en;

  return (
    <div className="space-y-6">
      {/* Mode Switcher */}
      <div className="flex items-center gap-1 p-1 rounded-2xl bg-white dark:bg-[#101E3A] border border-slate-200/80 dark:border-slate-800/80 w-fit">
        <button
          type="button"
          onClick={() => setMode('analyzer')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold min-h-[40px] ${
            mode === 'analyzer'
              ? 'bg-[#0E234A] text-white dark:bg-amber-400 dark:text-[#081226]'
              : 'text-slate-600 dark:text-slate-300'
          }`}
        >
          {t.grammar.analyzerTab}
        </button>
        <button
          type="button"
          onClick={() => setMode('tables')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold min-h-[40px] ${
            mode === 'tables'
              ? 'bg-[#0E234A] text-white dark:bg-amber-400 dark:text-[#081226]'
              : 'text-slate-600 dark:text-slate-300'
          }`}
        >
          {t.grammar.tablesTab}
        </button>
      </div>

      {mode === 'analyzer' ? (
        <div className="space-y-6">
          {/* Sentence Input & Presets */}
          <section className="rounded-3xl bg-white dark:bg-[#101E3A] border border-slate-200/80 dark:border-slate-800/80 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {analysis.estimatedLevel} · {analysis.tense} · {analysis.clauseType}
              </span>
              <span
                className={`text-xs font-semibold ${
                  analysis.overallConfidence === 'high'
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : analysis.overallConfidence === 'medium'
                      ? 'text-amber-600 dark:text-amber-400'
                      : 'text-rose-600 dark:text-rose-400'
                }`}
              >
                {analysis.overallConfidence === 'high'
                  ? t.grammar.confidenceHigh
                  : analysis.overallConfidence === 'medium'
                    ? t.grammar.confidenceMedium
                    : t.grammar.confidenceLow}
              </span>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                value={sentence}
                dir="ltr"
                onChange={(e) => {
                  setSentence(e.target.value);
                  setAiDeep(null);
                }}
                placeholder={t.grammar.inputPlaceholder}
                className="flex-1 min-h-[48px] px-4 rounded-2xl bg-[#F6F4EE] dark:bg-[#0B1730] text-base font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-400"
              />
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => speakText(sentence, 'de')}
                  aria-label="Satz vorlesen"
                  className="min-w-[48px] min-h-[48px] rounded-2xl bg-sky-500/15 text-sky-600 dark:text-sky-400 flex items-center justify-center"
                >
                  <Play className="w-4 h-4 fill-current" />
                </button>
                <button
                  type="button"
                  onClick={handleAiDeepExplain}
                  disabled={aiLoading || !sentence.trim()}
                  className="px-4 min-h-[48px] rounded-2xl bg-[#F5A623] hover:bg-[#E59512] text-[#081226] text-xs font-bold flex items-center gap-1.5 whitespace-nowrap"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{aiLoading ? '…' : t.grammar.aiExplainBtn}</span>
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              <span className="text-xs text-slate-400 shrink-0">{t.grammar.presetsLabel}:</span>
              {SAMPLE_SENTENCES.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => {
                    setSentence(s);
                    setAiDeep(null);
                  }}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-100 dark:bg-[#17284B] text-slate-700 dark:text-slate-200 hover:bg-amber-400/20 whitespace-nowrap shrink-0 bidi-ltr"
                >
                  {s}
                </button>
              ))}
            </div>
          </section>

          {/* 2-Column Token Breakdown & Sentence Structure Tree */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Token-by-Token Analysis */}
            <section className="lg:col-span-6 rounded-3xl bg-white dark:bg-[#101E3A] border border-slate-200/80 dark:border-slate-800/80 p-5 space-y-3">
              <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                {t.grammar.detailedAnalysis}
              </h3>
              <div className="divide-y divide-slate-200/60 dark:divide-slate-800/60">
                {analysis.tokens
                  .filter((tok) => tok.pos !== 'Satzzeichen')
                  .map((tok) => (
                    <div
                      key={tok.index}
                      className="py-3 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${roleDotColor(tok.syntacticRole)}`} />
                        <div className="min-w-0">
                          {tok.dictionaryId ? (
                            <button
                              type="button"
                              onClick={() => navigate('word-details', tok.dictionaryId)}
                              className="font-bold text-slate-900 dark:text-white hover:text-amber-500 bidi-ltr text-start"
                            >
                              {tok.surface}
                            </button>
                          ) : (
                            <span className="font-bold text-slate-900 dark:text-white bidi-ltr">
                              {tok.surface}
                            </span>
                          )}
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            Lemma: <span className="font-mono-tabular">{tok.lemma}</span>
                            {tok.gender ? ` · ${tok.gender}` : ''}
                            {tok.confidence === 'uncertain' ? ' · Geschätzt' : ''}
                          </p>
                        </div>
                      </div>

                      <div className="text-end shrink-0">
                        <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                          {tok.pos}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          {tok.grammaticalCase
                            ? `${tok.syntacticRole} (${tok.grammaticalCase})`
                            : tok.syntacticRole}
                        </p>
                      </div>
                    </div>
                  ))}
              </div>
            </section>

            {/* Sentence Structure Tree & Rule Explanation */}
            <section className="lg:col-span-6 space-y-5">
              <div className="rounded-3xl bg-white dark:bg-[#101E3A] border border-slate-200/80 dark:border-slate-800/80 p-5 space-y-4">
                <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  {t.grammar.sentenceStructure}
                </h3>

                {/* Root Satz Node */}
                <div className="flex flex-col items-center">
                  <div className="px-5 py-2 rounded-xl bg-[#0E234A] text-white text-xs font-bold">
                    Satz ({analysis.tense})
                  </div>
                  <div className="w-px h-5 bg-slate-300 dark:bg-slate-700" />
                  <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {analysis.structureNodes.map((node) => (
                      <div
                        key={node.id}
                        className={`rounded-2xl border p-3.5 ${nodeCardColor(node.categoryColor)}`}
                      >
                        <p className="text-xs font-bold">{node.roleLabel}</p>
                        <p className="text-sm font-extrabold text-slate-900 dark:text-white mt-1 bidi-ltr">
                          {node.tokens.join(' … ')}
                        </p>
                        <p className="text-[11px] opacity-80 mt-1">{node.detail}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Deterministic Rule Callout */}
                <div className="p-4 rounded-2xl bg-[#F6F4EE] dark:bg-[#0B1730] flex items-start gap-3">
                  <Lightbulb className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                  <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                    {localizedRule}
                  </p>
                </div>

                {analysis.uncertaintyNotes.length > 0 && (
                  <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-700 dark:text-amber-300 space-y-1">
                    {analysis.uncertaintyNotes.map((note, idx) => (
                      <p key={idx}>· {note}</p>
                    ))}
                  </div>
                )}
              </div>

              {aiError && (
                <div className="rounded-2xl bg-rose-500/10 border border-rose-500/20 p-4 text-xs text-rose-600 dark:text-rose-300">
                  {aiError}
                </div>
              )}

              {aiDeep && (
                <div className="rounded-3xl bg-white dark:bg-[#101E3A] border border-amber-400/40 p-5 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-bold text-amber-500">
                    <Sparkles className="w-4 h-4" />
                    <span>{t.grammar.aiExplainBtn}</span>
                  </div>
                  <p className="text-sm text-slate-800 dark:text-slate-100 leading-relaxed">
                    {aiDeep.explanation}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-300 bg-[#F6F4EE] dark:bg-[#0B1730] p-3 rounded-xl">
                    <strong>Regel:</strong> {aiDeep.keyRule}
                  </p>
                  <p className="text-xs text-teal-600 dark:text-teal-400">
                    <strong>Tipp:</strong> {aiDeep.tip}
                  </p>
                </div>
              )}
            </section>
          </div>
        </div>
      ) : (
        /* Interactive Grammar Tables */
        <div className="space-y-5">
          <div className="flex items-center gap-1 p-1 rounded-xl bg-white dark:bg-[#101E3A] border border-slate-200/80 dark:border-slate-800/80 w-fit">
            {(
              [
                ['articles', 'Artikel & 4 Fälle'],
                ['adjectives', 'Adjektivdeklination'],
                ['prepositions', 'Präpositionen'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setTableTab(id)}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold ${
                  tableTab === id
                    ? 'bg-[#0E234A] text-white dark:bg-amber-400 dark:text-[#081226]'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {tableTab === 'articles' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {[
                { title: 'Bestimmte Artikel (der / die / das)', rows: ARTICLE_DECLENSION_MATRIX.definite },
                { title: 'Unbestimmte & Negative Artikel (ein / kein)', rows: ARTICLE_DECLENSION_MATRIX.indefinite },
              ].map((block) => (
                <div
                  key={block.title}
                  className="rounded-3xl bg-white dark:bg-[#101E3A] border border-slate-200/80 dark:border-slate-800/80 p-5 overflow-x-auto"
                >
                  <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white mb-3">
                    {block.title}
                  </h3>
                  <table className="w-full text-sm text-start">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500">
                        <th className="py-2 pe-3">Kasus</th>
                        <th className="py-2 px-3">Maskulin</th>
                        <th className="py-2 px-3">Feminin</th>
                        <th className="py-2 px-3">Neutrum</th>
                        <th className="py-2 ps-3">Plural</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200/60 dark:divide-slate-800/60 font-mono-tabular">
                      {block.rows.map((r) => (
                        <tr key={r.case}>
                          <td className="py-2.5 pe-3 font-sans font-semibold text-slate-900 dark:text-white">
                            {r.case}
                          </td>
                          <td className="py-2.5 px-3 text-sky-600 dark:text-sky-400">{r.m}</td>
                          <td className="py-2.5 px-3 text-rose-600 dark:text-rose-400">{r.f}</td>
                          <td className="py-2.5 px-3 text-emerald-600 dark:text-emerald-400">{r.n}</td>
                          <td className="py-2.5 ps-3 text-amber-600 dark:text-amber-400">{r.pl}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ))}
            </div>
          )}

          {tableTab === 'adjectives' && (
            <div className="space-y-4">
              {Object.values(ADJECTIVE_DECLENSION_TABLES).map((group) => (
                <div
                  key={group.title}
                  className="rounded-3xl bg-white dark:bg-[#101E3A] border border-slate-200/80 dark:border-slate-800/80 p-5 overflow-x-auto"
                >
                  <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white mb-3">
                    {group.title}
                  </h3>
                  <table className="w-full text-sm text-start">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500">
                        <th className="py-2 pe-3">Kasus</th>
                        <th className="py-2 px-3">Maskulin</th>
                        <th className="py-2 px-3">Feminin</th>
                        <th className="py-2 px-3">Neutrum</th>
                        <th className="py-2 ps-3">Plural</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200/60 dark:divide-slate-800/60 bidi-ltr">
                      {group.rows.map((r) => (
                        <tr key={r.case}>
                          <td className="py-2.5 pe-3 font-semibold">{r.case}</td>
                          <td className="py-2.5 px-3">{r.m}</td>
                          <td className="py-2.5 px-3">{r.f}</td>
                          <td className="py-2.5 px-3">{r.n}</td>
                          <td className="py-2.5 ps-3">{r.pl}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ))}
            </div>
          )}

          {tableTab === 'prepositions' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              {PREPOSITION_GROUPS.map((grp) => (
                <div
                  key={grp.caseName}
                  className="rounded-3xl bg-white dark:bg-[#101E3A] border border-slate-200/80 dark:border-slate-800/80 p-5 space-y-3"
                >
                  <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                    {grp.caseName}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {grp.description}
                  </p>
                  <div className="divide-y divide-slate-200/60 dark:divide-slate-800/60">
                    {grp.items.map((item) => (
                      <div key={item.prep} className="py-2.5 flex items-start justify-between gap-2">
                        <div>
                          <span className="font-bold text-sm text-sky-600 dark:text-sky-400 bidi-ltr">
                            {item.prep}
                          </span>
                          <p className="text-xs text-slate-700 dark:text-slate-200 mt-0.5 bidi-ltr">
                            {item.example}
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                            {item.meaning}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => speakText(item.example, 'de')}
                          aria-label="Beispiel vorlesen"
                          className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-slate-400 hover:text-sky-500"
                        >
                          <Volume2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
