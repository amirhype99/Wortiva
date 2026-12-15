import React, { useMemo, useState } from 'react';
import { Bot, Send, Volume2 } from 'lucide-react';
import { ENABLED_UI_LANGUAGES, UI_LANGUAGE_LABELS } from '../config/languages';
import { useWortiva } from '../context/WortivaContext';
import { analyzeGermanSentence } from '../engine/sentenceAnalyzer';
import { getAuthHeader } from '../firebase';
import type { TutorMessage, UILanguage } from '../types/linguistics';
import { speakText } from '../utils/speech';

const QUICK_PROMPTS = [
  'Warum ist es "dem Mann" und nicht "der Mann"?',
  'Unterschied zwischen Perfekt und Präteritum',
  'Gib mir 5 B1 Beispiele mit Dativ.',
  'Korrigiere: Ich habe gestern ein schöner Film gesehen.',
];

export function AiTutorScreen() {
  const { state, t, tutorMessages, setTutorMessages, addStudyXp } = useWortiva();
  const [explanationLang, setExplanationLang] = useState<UILanguage>(state.uiLang);
  const [input, setInput] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const isExpRtl = explanationLang === 'fa';

  const extractGermanSnippet = useMemo(() => {
    return (text: string) => {
      const quoted = text.match(/[„"']([^"“']+)[“"']/);
      if (quoted?.[1]) return analyzeGermanSentence(quoted[1]);
      if (/\b(der|die|das|dem|den|ich|habe|ist|sein|mann|haus)\b/i.test(text)) {
        return analyzeGermanSentence(text);
      }
      return null;
    };
  }, []);

  const sendQuestion = async (questionText: string) => {
    const trimmed = questionText.trim();
    if (!trimmed || loading) return;

    setErrorMsg(null);
    const userMsg: TutorMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: trimmed,
      language: explanationLang,
      timestamp: Date.now(),
    };
    setTutorMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    const linguisticContext = extractGermanSnippet(trimmed);

    try {
      const authHeaders = await getAuthHeader();
      const res = await fetch('/api/v1/ai/tutor', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders,
        },
        body: JSON.stringify({
          question: trimmed,
          explanationLang,
          linguisticContext,
          history: tutorMessages.slice(-4).map((m) => ({
            role: m.role,
            content: m.content,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'AI Tutor could not respond.');
      }

      const botMsg: TutorMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        content: [data.answer, data.grammarTip].filter(Boolean).join('\n\n'),
        language: explanationLang,
        structuredGrammar: linguisticContext,
        examples: data.examples ?? [],
        timestamp: Date.now(),
      };
      setTutorMessages((prev) => [...prev, botMsg]);
      addStudyXp(10, 2, `tutor:${Date.now()}`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Request failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-4">
      {/* Explanation Language Selector */}
      <div className="rounded-2xl bg-white dark:bg-[#101E3A] border border-slate-200/80 dark:border-slate-800/80 p-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-sky-500/15 text-sky-600 dark:text-sky-400 flex items-center justify-center">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-900 dark:text-white">{t.tutor.title}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {t.tutor.explanationLang}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#0B1730]">
          {ENABLED_UI_LANGUAGES.map((code) => (
            <button
              key={code}
              type="button"
              onClick={() => setExplanationLang(code)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                explanationLang === code
                  ? 'bg-[#0E234A] text-white dark:bg-amber-400 dark:text-[#081226]'
                  : 'text-slate-500'
              }`}
            >
              {UI_LANGUAGE_LABELS[code].native.split(' ')[0]}
            </button>
          ))}
        </div>
      </div>

      {/* Chat Stream */}
      <div className="rounded-3xl bg-white dark:bg-[#101E3A] border border-slate-200/80 dark:border-slate-800/80 p-5 space-y-4 min-h-[380px] max-h-[540px] overflow-y-auto">
        {tutorMessages.map((msg) => {
          const isUser = msg.role === 'user';
          const msgRtl = msg.language === 'fa';
          return (
            <div
              key={msg.id}
              className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
            >
              <div
                dir={msgRtl ? 'rtl' : 'ltr'}
                className={`max-w-[85%] rounded-2xl p-4 space-y-2.5 text-sm leading-relaxed ${
                  isUser
                    ? 'bg-[#0E234A] text-white dark:bg-sky-600'
                    : 'bg-[#F6F4EE] dark:bg-[#0B1730] text-slate-900 dark:text-slate-100'
                } ${msgRtl ? 'font-persian text-right' : 'text-left'}`}
              >
                <p className="whitespace-pre-line">{msg.content}</p>

                {msg.examples && msg.examples.length > 0 && (
                  <div className="pt-2 border-t border-slate-200/60 dark:border-slate-800/60 space-y-2">
                    {msg.examples.map((ex, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between gap-2 bg-white/70 dark:bg-[#101E3A] px-3 py-2 rounded-xl"
                      >
                        <div className="min-w-0">
                          <p className="font-semibold text-slate-900 dark:text-white bidi-ltr">
                            {ex.de}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {ex.translation}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => speakText(ex.de, 'de')}
                          aria-label="Beispiel anhören"
                          className="min-w-[34px] min-h-[34px] flex items-center justify-center rounded-lg text-sky-600 dark:text-sky-400 shrink-0"
                        >
                          <Volume2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {loading && (
          <div className="flex justify-start">
            <div className="rounded-2xl bg-[#F6F4EE] dark:bg-[#0B1730] px-4 py-3 text-xs text-slate-500">
              Wortiva analysiert die Anfrage…
            </div>
          </div>
        )}
      </div>

      {errorMsg && (
        <div className="rounded-2xl bg-rose-500/10 border border-rose-500/20 p-3 text-xs text-rose-600 dark:text-rose-300">
          {errorMsg}
        </div>
      )}

      {/* Quick Prompts */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {QUICK_PROMPTS.map((q) => (
          <button
            key={q}
            type="button"
            onClick={() => sendQuestion(q)}
            className="px-3.5 py-2 rounded-xl bg-white dark:bg-[#101E3A] border border-slate-200/80 dark:border-slate-800/80 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-amber-400 whitespace-nowrap shrink-0"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Input Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendQuestion(input);
        }}
        className="flex items-center gap-2"
      >
        <input
          type="text"
          value={input}
          dir={isExpRtl ? 'rtl' : 'ltr'}
          onChange={(e) => setInput(e.target.value)}
          placeholder={t.tutor.inputPlaceholder}
          className={`flex-1 min-h-[48px] px-4 rounded-2xl bg-white dark:bg-[#101E3A] border border-slate-200/80 dark:border-slate-800/80 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-400 ${
            isExpRtl ? 'font-persian text-right' : ''
          }`}
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          aria-label={t.tutor.send}
          className="min-w-[48px] min-h-[48px] px-4 rounded-2xl bg-[#F5A623] hover:bg-[#E59512] text-[#081226] font-bold flex items-center justify-center disabled:opacity-40"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}
