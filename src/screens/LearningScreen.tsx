import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Headphones,
  Layers,
  MessageCircle,
  PenLine,
  Play,
  RotateCcw,
  Scale,
  Volume2,
  XCircle,
} from 'lucide-react';
import { IllustrationFrame } from '../components/ShellLayout';
import { LANGUAGE_FEATURE_FLAGS } from '../config/languages';
import { useWortiva } from '../context/WortivaContext';
import { LEARNING_LESSONS } from '../data/learningContent';
import type { LearningLesson, LocalizedText } from '../types/linguistics';
import { speakText } from '../utils/speech';
import { FlashcardsScreen } from './FlashcardsScreen';

type LearnSubTab = 'coursebooks' | 'flashcards';
type MenschenVolume = 'A1.1' | 'A1.2' | 'A2.1' | 'A2.2' | 'B1.1' | 'B1.2';

const MENSCHEN_VOLUMES: MenschenVolume[] = ['A1.1', 'A1.2', 'A2.1', 'A2.2', 'B1.1', 'B1.2'];

const SKILL_ICON_MAP = {
  Lesen: BookOpen,
  Hören: Headphones,
  Schreiben: PenLine,
  Sprechen: MessageCircle,
  Grammatik: Scale,
} as const;

export function LearningScreen() {
  const { state, t, completeLesson } = useWortiva();

  const [subTab, setSubTab] = useState<LearnSubTab>('coursebooks');
  const [selectedBookGroup, setSelectedBookGroup] = useState<'menschen' | 'other'>('menschen');
  const [selectedVolume, setSelectedVolume] = useState<MenschenVolume>('A1.1');
  const [selectedOtherBookId, setSelectedOtherBookId] = useState<string>('ALL');

  // Active lesson exercise runner
  const [activeLesson, setActiveLesson] = useState<LearningLesson | null>(null);
  const [exerciseIdx, setExerciseIdx] = useState<number>(0);
  const [userAnswer, setUserAnswer] = useState<string>('');
  const [orderedWords, setOrderedWords] = useState<string[]>([]);
  const [checked, setChecked] = useState<boolean>(false);
  const [score, setScore] = useState<number>(0);
  const [lessonFinished, setLessonFinished] = useState<boolean>(false);

  const pickText = (loc: LocalizedText): string => {
    if (state.uiLang === 'fa') return loc.fa;
    if (state.uiLang === 'tr' && LANGUAGE_FEATURE_FLAGS.ENABLE_TURKISH) return loc.tr;
    if (state.uiLang === 'en') return loc.en;
    return loc.de ?? loc.en;
  };

  const menschenLessons = useMemo(
    () => LEARNING_LESSONS.filter((l) => (l.bookGroup ?? 'menschen') === 'menschen'),
    []
  );
  const otherLessons = useMemo(
    () => LEARNING_LESSONS.filter((l) => l.bookGroup === 'other'),
    []
  );

  const otherBookOptions = useMemo(() => {
    const map = new Map<string, { id: string; title: string; edition: string }>();
    for (const l of otherLessons) {
      const id = l.bookId || 'other';
      if (!map.has(id)) {
        map.set(id, {
          id,
          title: l.bookTitle || 'Kursbuch',
          edition: l.bookEdition || '',
        });
      }
    }
    return Array.from(map.values());
  }, [otherLessons]);

  const visibleLessons = useMemo(() => {
    if (selectedBookGroup === 'menschen') {
      return menschenLessons.filter((l) => l.volume === selectedVolume);
    }
    return selectedOtherBookId === 'ALL'
      ? otherLessons
      : otherLessons.filter((l) => l.bookId === selectedOtherBookId);
  }, [selectedBookGroup, selectedVolume, selectedOtherBookId, menschenLessons, otherLessons]);

  // Group strictly sequentially: Book -> Volume -> Modul -> Lektion -> Aufgaben
  const groupedHierarchy = useMemo(() => {
    const modulMap = new Map<
      string,
      {
        key: string;
        bookTitle: string;
        bookEdition: string;
        volume: string;
        modul: number;
        lektionen: Map<
          string,
          {
            key: string;
            lektion: number;
            title: string;
            topic: LocalizedText;
            focus: LocalizedText;
            isPlaceholder: boolean;
            aufgaben: LearningLesson[];
          }
        >;
      }
    >();

    for (const lesson of visibleLessons) {
      const vol = lesson.volume || lesson.level;
      const mod = lesson.modul ?? 1;
      const lek = lesson.lektion ?? 1;
      const modKey = `${lesson.bookId || 'menschen'}-${vol}-m${mod}`;

      if (!modulMap.has(modKey)) {
        modulMap.set(modKey, {
          key: modKey,
          bookTitle: lesson.bookTitle || 'Menschen',
          bookEdition: lesson.bookEdition || 'Hueber · Neueste Ausgabe',
          volume: vol,
          modul: mod,
          lektionen: new Map(),
        });
      }

      const modBucket = modulMap.get(modKey)!;
      const lekKey = `${modKey}-l${lek}`;
      if (!modBucket.lektionen.has(lekKey)) {
        const titleDe = (lesson.title.de ?? lesson.title.en).split(' — ')[0];
        modBucket.lektionen.set(lekKey, {
          key: lekKey,
          lektion: lek,
          title: titleDe,
          topic: lesson.topic ?? lesson.subtitle,
          focus: lesson.focus ?? lesson.subtitle,
          isPlaceholder: Boolean(lesson.isPlaceholder),
          aufgaben: [],
        });
      }
      modBucket.lektionen.get(lekKey)!.aufgaben.push(lesson);
    }

    return Array.from(modulMap.values()).map((m) => ({
      ...m,
      lektionen: Array.from(m.lektionen.values())
        .sort((a, b) => a.lektion - b.lektion)
        .map((lek) => ({
          ...lek,
          aufgaben: [...lek.aufgaben].sort((a, b) => (a.aufgabe ?? 1) - (b.aufgabe ?? 1)),
        })),
    }));
  }, [visibleLessons]);

  const startLesson = (lesson: LearningLesson) => {
    setActiveLesson(lesson);
    setExerciseIdx(0);
    setUserAnswer('');
    setOrderedWords([]);
    setChecked(false);
    setScore(0);
    setLessonFinished(false);
  };

  const currentExercise = activeLesson?.exercises[exerciseIdx];

  const handleCheck = () => {
    if (!currentExercise) return;
    const submitted =
      currentExercise.type === 'sentence-order'
        ? orderedWords.join(' ').trim()
        : userAnswer.trim();

    if (!submitted) return;
    setChecked(true);
    if (submitted.toLowerCase() === currentExercise.correctAnswer.toLowerCase()) {
      setScore((s) => s + 1);
    }
  };

  const handleNext = () => {
    if (!activeLesson) return;
    if (exerciseIdx + 1 < activeLesson.exercises.length) {
      setExerciseIdx((i) => i + 1);
      setUserAnswer('');
      setOrderedWords([]);
      setChecked(false);
    } else {
      completeLesson(activeLesson.id, activeLesson.xpReward, activeLesson.durationMinutes);
      setLessonFinished(true);
    }
  };

  // Interactive Lesson Runner
  if (activeLesson) {
    if (lessonFinished) {
      return (
        <div className="max-w-2xl mx-auto rounded-3xl bg-white dark:bg-[#101E3A] border border-slate-200/80 dark:border-slate-800/80 p-8 text-center space-y-5">
          <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto" />
          <h2 className="font-display text-2xl font-extrabold text-slate-900 dark:text-white">
            {t.learning.lessonComplete}
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 tabular-nums">
            {score} / {activeLesson.exercises.length} · +{activeLesson.xpReward} XP
          </p>
          {activeLesson.taughtWordIds && activeLesson.taughtWordIds.length > 0 && (
            <p className="text-xs text-cyan-600 dark:text-cyan-400 font-semibold">
              {state.uiLang === 'fa'
                ? `واژه‌های این درس به دسته کارت‌های «${activeLesson.bookTitle} ${activeLesson.volume} · Lektion ${activeLesson.lektion}» اضافه شدند.`
                : `Vokabeln wurden zum Stapel „${activeLesson.bookTitle} ${activeLesson.volume} · Lektion ${activeLesson.lektion}“ hinzugefügt.`}
            </p>
          )}
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => startLesson(activeLesson)}
              className="px-5 py-2.5 rounded-xl bg-slate-100 dark:bg-[#17284B] text-xs font-semibold text-slate-800 dark:text-white flex items-center gap-2 min-h-[44px]"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Wiederholen</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveLesson(null);
                setSubTab('flashcards');
              }}
              className="px-5 py-2.5 rounded-xl bg-cyan-500/20 text-cyan-700 dark:text-cyan-300 text-xs font-bold min-h-[44px]"
            >
              Vokabelkarten ansehen
            </button>
            <button
              type="button"
              onClick={() => setActiveLesson(null)}
              className="px-5 py-2.5 rounded-xl bg-[#F5A623] text-[#081226] text-xs font-bold min-h-[44px]"
            >
              Zurück zum Kursbuch
            </button>
          </div>
        </div>
      );
    }

    const submitted =
      currentExercise?.type === 'sentence-order'
        ? orderedWords.join(' ').trim()
        : userAnswer.trim();
    const isCorrect =
      checked &&
      currentExercise &&
      submitted.toLowerCase() === currentExercise.correctAnswer.toLowerCase();

    return (
      <div className="max-w-3xl mx-auto space-y-5">
        <div className="flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => setActiveLesson(null)}
            className="text-xs font-semibold text-slate-500 hover:text-slate-900 dark:hover:text-white min-h-[40px]"
          >
            ← Kursbücher
          </button>
          <span className="text-xs font-mono-tabular font-semibold text-cyan-600 dark:text-cyan-400 text-end">
            {activeLesson.bookTitle} {activeLesson.volume} · M{activeLesson.modul} · L{activeLesson.lektion} · A{activeLesson.aufgabe} ({exerciseIdx + 1}/{activeLesson.exercises.length})
          </span>
        </div>

        {activeLesson.keyRules.length > 0 && (
          <div className="rounded-2xl bg-cyan-500/10 border border-cyan-500/20 p-4 space-y-1.5 text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
            {activeLesson.keyRules.map((rule, rIdx) => (
              <p key={rIdx}>· {pickText(rule)}</p>
            ))}
          </div>
        )}

        {currentExercise && (
          <div className="rounded-3xl bg-white dark:bg-[#101E3A] border border-slate-200/80 dark:border-slate-800/80 p-6 space-y-5">
            <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
              {pickText(currentExercise.prompt)}
            </p>

            <div className="p-4 rounded-2xl bg-[#F6F4EE] dark:bg-[#0B1730] flex items-center justify-between gap-3">
              <p className="text-lg font-bold text-slate-900 dark:text-white bidi-ltr">
                {currentExercise.audioText
                  ? 'Hörverstehen — Audio abspielen'
                  : currentExercise.germanContext}
              </p>
              <button
                type="button"
                onClick={() =>
                  speakText(currentExercise.audioText ?? currentExercise.germanContext, 'de')
                }
                aria-label="Audio abspielen"
                className="min-w-[44px] min-h-[44px] rounded-xl bg-cyan-500/15 text-cyan-600 dark:text-cyan-400 flex items-center justify-center shrink-0"
              >
                <Volume2 className="w-5 h-5" />
              </button>
            </div>

            {currentExercise.type === 'multiple-choice' && currentExercise.options && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {currentExercise.options.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    disabled={checked}
                    onClick={() => setUserAnswer(opt)}
                    className={`p-4 rounded-2xl border text-start text-sm font-semibold transition-colors min-h-[52px] bidi-ltr ${
                      userAnswer === opt
                        ? 'border-amber-400 bg-amber-400/15 text-slate-900 dark:text-white'
                        : 'border-slate-200 dark:border-slate-800 bg-[#F6F4EE]/50 dark:bg-[#0B1730] text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            )}

            {currentExercise.type === 'fill-blank' && (
              <input
                type="text"
                disabled={checked}
                value={userAnswer}
                dir="ltr"
                onChange={(e) => setUserAnswer(e.target.value)}
                placeholder="Antwort eingeben…"
                className="w-full min-h-[48px] px-4 rounded-2xl bg-[#F6F4EE] dark:bg-[#0B1730] border border-slate-200 dark:border-slate-700 text-base font-semibold text-slate-900 dark:text-white"
              />
            )}

            {currentExercise.type === 'sentence-order' && currentExercise.wordBank && (
              <div className="space-y-3">
                <div className="min-h-[56px] p-3 rounded-2xl bg-[#F6F4EE] dark:bg-[#0B1730] flex flex-wrap gap-2 items-center bidi-ltr">
                  {orderedWords.length === 0 ? (
                    <span className="text-xs text-slate-400">Wörter antippen…</span>
                  ) : (
                    orderedWords.map((w, i) => (
                      <button
                        key={`${w}-${i}`}
                        type="button"
                        disabled={checked}
                        onClick={() =>
                          setOrderedWords((prev) => prev.filter((_, idx) => idx !== i))
                        }
                        className="px-3 py-1.5 rounded-xl bg-[#0E234A] text-white text-sm font-semibold"
                      >
                        {w}
                      </button>
                    ))
                  )}
                </div>

                <div className="flex flex-wrap gap-2 bidi-ltr">
                  {currentExercise.wordBank.map((w, idx) => {
                    const alreadyUsed = orderedWords.includes(w);
                    return (
                      <button
                        key={`${w}-${idx}`}
                        type="button"
                        disabled={checked || alreadyUsed}
                        onClick={() => setOrderedWords((prev) => [...prev, w])}
                        className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-800 dark:text-slate-100 disabled:opacity-30 min-h-[40px]"
                      >
                        {w}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {checked && (
              <div
                className={`p-4 rounded-2xl flex items-start gap-3 ${
                  isCorrect
                    ? 'bg-emerald-500/10 border border-emerald-500/20'
                    : 'bg-rose-500/10 border border-rose-500/20'
                }`}
              >
                {isCorrect ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
                )}
                <div className="space-y-1 text-sm">
                  <p className="font-bold text-slate-900 dark:text-white">
                    {isCorrect ? t.learning.correct : t.learning.incorrect}
                  </p>
                  {!isCorrect && (
                    <p className="font-semibold text-emerald-600 dark:text-emerald-400 bidi-ltr">
                      {currentExercise.correctAnswer}
                    </p>
                  )}
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {pickText(currentExercise.explanation)}
                  </p>
                </div>
              </div>
            )}

            <div className="flex justify-end pt-2">
              {!checked ? (
                <button
                  type="button"
                  onClick={handleCheck}
                  disabled={!submitted}
                  className="px-6 py-3 rounded-2xl bg-[#F5A623] hover:bg-[#E59512] text-[#081226] text-xs font-bold disabled:opacity-40 min-h-[44px]"
                >
                  {t.learning.checkAnswer}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleNext}
                  className="px-6 py-3 rounded-2xl bg-[#0E234A] dark:bg-amber-400 text-white dark:text-[#081226] text-xs font-bold min-h-[44px]"
                >
                  {t.learning.nextQuestion}
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-5 min-w-0">
      {/* Coursebook Hero Banner — calm, no placement test, no user level, no daily goal */}
      <section className="rounded-3xl overflow-hidden relative min-h-[168px] flex flex-col justify-end p-5 lg:p-7 bg-[#0E234A] text-white">
        <IllustrationFrame
          src="/src/assets/images/banner_berlin_gate_1797117364223.jpg"
          alt="Menschen Kursbuch"
          fallbackTitle="Wortiva Kursbücher"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#081226]/95 via-[#081226]/65 to-transparent" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-cyan-300">
              Menschen · Hueber (Neueste Ausgabe) & Weitere Kursbücher
            </p>
            <h2 className="font-display text-2xl font-extrabold mt-1">
              {state.uiLang === 'fa'
                ? 'آموزش گام‌به‌گام با کتاب‌های درسی'
                : state.uiLang === 'en'
                  ? 'Sequential Coursebook Curriculum'
                  : 'Kursbuch-Lehrplan · Buch → Modul → Lektion → Aufgabe'}
            </h2>
            <p className="text-xs sm:text-sm text-slate-200 mt-1">
              {state.completedLessonIds.length} / {LEARNING_LESSONS.length} Aufgaben abgeschlossen ·{' '}
              {state.flashcards.length} Vokabelkarten
            </p>
          </div>

          {/* Sub-navigation: Coursebooks | Flashcards inside Learn */}
          <div className="flex items-center gap-1.5 p-1 rounded-2xl bg-[#081226]/80 backdrop-blur border border-white/10 self-start md:self-auto">
            <button
              type="button"
              onClick={() => setSubTab('coursebooks')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors ${
                subTab === 'coursebooks'
                  ? 'bg-[#F5A623] text-[#081226]'
                  : 'text-slate-200 hover:text-white'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Kursbücher</span>
            </button>
            <button
              type="button"
              onClick={() => setSubTab('flashcards')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors ${
                subTab === 'flashcards'
                  ? 'bg-[#F5A623] text-[#081226]'
                  : 'text-slate-200 hover:text-white'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Vokabelkarten ({state.flashcards.length})</span>
            </button>
          </div>
        </div>
      </section>

      {subTab === 'flashcards' ? (
        <section className="space-y-4">
          <FlashcardsScreen
            embedded
            onBrowseCoursebooks={() => setSubTab('coursebooks')}
          />
        </section>
      ) : (
        <div className="space-y-5">
          {/* Coursebook Series Group Switcher */}
          <section className="rounded-3xl bg-white dark:bg-[#101E3A] border border-slate-200/80 dark:border-slate-800/80 p-4 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedBookGroup('menschen')}
                  className={`px-4 py-2 rounded-2xl text-xs font-bold transition-colors ${
                    selectedBookGroup === 'menschen'
                      ? 'bg-[#0E234A] text-white dark:bg-cyan-400 dark:text-[#081226]'
                      : 'bg-slate-100 dark:bg-[#0B1730] text-slate-600 dark:text-slate-300'
                  }`}
                >
                  Menschen (Hueber · Neueste Ausgabe)
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedBookGroup('other')}
                  className={`px-4 py-2 rounded-2xl text-xs font-bold transition-colors ${
                    selectedBookGroup === 'other'
                      ? 'bg-[#0E234A] text-white dark:bg-cyan-400 dark:text-[#081226]'
                      : 'bg-slate-100 dark:bg-[#0B1730] text-slate-600 dark:text-slate-300'
                  }`}
                >
                  Weitere Kursbücher (Schritte plus Neu / Netzwerk neu)
                </button>
              </div>
            </div>

            {selectedBookGroup === 'menschen' ? (
              <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-slate-200/60 dark:border-slate-800/60">
                <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 me-1">
                  Band:
                </span>
                {MENSCHEN_VOLUMES.map((vol) => {
                  const volLessons = menschenLessons.filter((l) => l.volume === vol);
                  const volDone = volLessons.filter((l) =>
                    state.completedLessonIds.includes(l.id)
                  ).length;
                  return (
                    <button
                      key={vol}
                      type="button"
                      onClick={() => setSelectedVolume(vol)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                        selectedVolume === vol
                          ? 'bg-[#F5A623] text-[#081226]'
                          : 'bg-slate-100 dark:bg-[#0B1730] text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {vol}{' '}
                      <span className="font-mono-tabular opacity-80">
                        ({volDone}/{volLessons.length})
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-slate-200/60 dark:border-slate-800/60">
                <button
                  type="button"
                  onClick={() => setSelectedOtherBookId('ALL')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold ${
                    selectedOtherBookId === 'ALL'
                      ? 'bg-[#F5A623] text-[#081226]'
                      : 'bg-slate-100 dark:bg-[#0B1730] text-slate-600 dark:text-slate-300'
                  }`}
                >
                  Alle weiteren Bücher
                </button>
                {otherBookOptions.map((book) => (
                  <button
                    key={book.id}
                    type="button"
                    onClick={() => setSelectedOtherBookId(book.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold ${
                      selectedOtherBookId === book.id
                        ? 'bg-[#F5A623] text-[#081226]'
                        : 'bg-slate-100 dark:bg-[#0B1730] text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {book.title} ({book.edition})
                  </button>
                ))}
              </div>
            )}
          </section>

          {/* Sequential Hierarchy: Book -> Volume -> Modul -> Lektion -> Aufgabe */}
          <div className="space-y-6">
            {groupedHierarchy.map((modBucket) => (
              <section key={modBucket.key} className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 px-1">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-1 rounded-lg bg-cyan-500/15 text-cyan-600 dark:text-cyan-400 text-xs font-extrabold">
                      {modBucket.volume}
                    </span>
                    <h3 className="font-display text-base font-extrabold text-slate-900 dark:text-white">
                      {modBucket.bookTitle} · Modul {modBucket.modul}
                    </h3>
                  </div>
                  <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    {modBucket.bookEdition}
                  </span>
                </div>

                <div className="space-y-4">
                  {modBucket.lektionen.map((lek) => (
                    <div
                      key={lek.key}
                      className="rounded-3xl bg-white dark:bg-[#101E3A] border border-slate-200/80 dark:border-slate-800/80 p-4 sm:p-5 space-y-3.5"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-200/70 dark:border-slate-800/70 pb-3">
                        <div className="min-w-0 space-y-0.5">
                          <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-cyan-600 dark:text-cyan-400">
                            <span>
                              Modul {modBucket.modul} · Lektion {lek.lektion}
                            </span>
                            <span className="text-slate-400">·</span>
                            <span className="text-slate-500 dark:text-slate-400">
                              {modBucket.volume}
                            </span>
                            {lek.isPlaceholder && (
                              <span className="text-[10px] font-mono-tabular px-1.5 py-0.5 rounded bg-amber-400/15 text-amber-500">
                                Platzhalter-Titel
                              </span>
                            )}
                          </div>
                          <h4 className="font-display text-lg font-extrabold text-slate-900 dark:text-white bidi-ltr">
                            {lek.title}
                          </h4>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {pickText(lek.topic)}
                          </p>
                        </div>

                        <span className="text-xs font-mono-tabular text-slate-500 dark:text-slate-400">
                          {lek.aufgaben.filter((a) => state.completedLessonIds.includes(a.id)).length}{' '}
                          / {lek.aufgaben.length} erledigt
                        </span>
                      </div>

                      {/* Aufgaben Cards */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {lek.aufgaben.map((aufgabe) => {
                          const done = state.completedLessonIds.includes(aufgabe.id);
                          const skill = aufgabe.skillLabel || 'Grammatik';
                          const SkillIcon =
                            SKILL_ICON_MAP[skill as keyof typeof SKILL_ICON_MAP] || BookOpen;
                          return (
                            <button
                              key={aufgabe.id}
                              type="button"
                              onClick={() => startLesson(aufgabe)}
                              className="rounded-2xl bg-[#F6F4EE]/70 dark:bg-[#0B1730] border border-slate-200/80 dark:border-slate-800/80 p-4 text-start hover:border-amber-400/70 transition-colors flex flex-col justify-between gap-3 min-w-0"
                            >
                              <div className="space-y-2 w-full">
                                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold">
                                  <span className="text-cyan-600 dark:text-cyan-400 truncate">
                                    {aufgabe.bookTitle} ({aufgabe.volume}) · M{aufgabe.modul} L{aufgabe.lektion} · Aufgabe {aufgabe.aufgabe}
                                  </span>
                                  <span
                                    className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                                      done
                                        ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                                        : 'bg-amber-400/15 text-amber-600 dark:text-amber-300'
                                    }`}
                                  >
                                    {done ? 'Abgeschlossen' : 'Offen'}
                                  </span>
                                </div>

                                <div className="flex items-center gap-2">
                                  <div className="w-8 h-8 rounded-xl bg-cyan-500/15 text-cyan-600 dark:text-cyan-400 flex items-center justify-center shrink-0">
                                    <SkillIcon className="w-4 h-4" />
                                  </div>
                                  <div className="min-w-0">
                                    <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                                      {skill} · {aufgabe.exerciseTypeLabel || aufgabe.category}
                                    </p>
                                    <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                                      {aufgabe.bookEdition}
                                    </p>
                                  </div>
                                </div>

                                <div className="space-y-1 text-xs pt-1">
                                  <p className="text-slate-700 dark:text-slate-200">
                                    <span className="font-semibold text-slate-500 dark:text-slate-400">
                                      Thema:{' '}
                                    </span>
                                    {pickText(aufgabe.topic ?? aufgabe.subtitle)}
                                  </p>
                                  <p className="text-slate-600 dark:text-slate-300">
                                    <span className="font-semibold text-slate-500 dark:text-slate-400">
                                      Fokus:{' '}
                                    </span>
                                    {pickText(aufgabe.focus ?? aufgabe.subtitle)}
                                  </p>
                                </div>
                              </div>

                              <div className="flex items-center justify-between pt-2 border-t border-slate-200/60 dark:border-slate-800/60 text-xs font-bold">
                                <span className="text-amber-500">+{aufgabe.xpReward} XP</span>
                                <span className="inline-flex items-center gap-1 text-slate-900 dark:text-white">
                                  {done ? (
                                    <>
                                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                                      <span>Wiederholen</span>
                                    </>
                                  ) : (
                                    <>
                                      <Play className="w-3.5 h-3.5 text-amber-400" />
                                      <span>Starten</span>
                                    </>
                                  )}
                                  <ChevronRight className="w-3.5 h-3.5" />
                                </span>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
