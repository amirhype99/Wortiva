import React from 'react';
import {
  ArrowRight,
  BookOpen,
  Bot,
  Flame,
  GraduationCap,
  Languages,
  Layers,
  LogIn,
  Scale,
} from 'lucide-react';
import { IllustrationFrame } from '../components/ShellLayout';
import { useWortiva } from '../context/WortivaContext';

export function HomeScreen() {
  const {
    state,
    authUser,
    openAuthModal,
    effectiveStreakDays,
    progressPct,
    t,
    isRtl,
    navigate,
  } = useWortiva();

  // SVG Circular Progress Ring math (calm overall curriculum & vocabulary completion)
  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const strokeOffset = circumference - (progressPct / 100) * circumference;

  const dueCardsCount = state.flashcards.filter((c) => c.nextReviewAt <= Date.now()).length;
  const learnedWordsCount = state.flashcards.filter((c) => c.repetitions > 0).length;

  const modules = [
    {
      id: 'translator' as const,
      title: t.nav.translator,
      subtitle: 'DE ↔ فا / EN',
      icon: Languages,
      accent: 'text-cyan-400 bg-cyan-500/15',
    },
    {
      id: 'dictionary' as const,
      title: t.nav.dictionary,
      subtitle: '2,300+ Offline · Live',
      icon: BookOpen,
      accent: 'text-teal-400 bg-teal-500/15',
    },
    {
      id: 'grammar' as const,
      title: t.nav.grammar,
      subtitle: 'Fälle & Satzanalyse',
      icon: Scale,
      accent: 'text-sky-400 bg-sky-500/15',
    },
    {
      id: 'ai-tutor' as const,
      title: t.nav.aiTutor,
      subtitle: 'Grammatik-Hilfe',
      icon: Bot,
      accent: 'text-amber-400 bg-amber-500/15',
    },
    {
      id: 'learning' as const,
      title: t.nav.learning,
      subtitle: 'Menschen · Kursbücher',
      icon: GraduationCap,
      accent: 'text-emerald-400 bg-emerald-500/15',
    },
    {
      id: 'flashcards' as const,
      title: t.home.moreTools,
      subtitle: 'Wortschatz-Decks',
      icon: Layers,
      accent: 'text-rose-400 bg-rose-500/15',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Calm Account Sync Banner when signed out */}
      {!authUser && (
        <section className="rounded-2xl bg-white dark:bg-[#101E3A] border border-slate-200/80 dark:border-slate-800/80 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-sm font-bold text-slate-900 dark:text-white">
              {state.uiLang === 'fa'
                ? 'حساب خود را متصل کنید'
                : state.uiLang === 'de'
                  ? 'Lernstand geräteübergreifend sichern'
                  : 'Sync your saved words and lessons'}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {state.uiLang === 'fa'
                ? 'با ایمیل، Google یا شماره موبایل وارد شوید.'
                : state.uiLang === 'de'
                  ? 'Anmeldung per E-Mail, Google oder Telefonnummer (SMS).'
                  : 'Sign in with Email, Google, or Phone SMS verification.'}
            </p>
          </div>
          <button
            type="button"
            onClick={openAuthModal}
            className="px-4 py-2 min-h-[40px] rounded-xl bg-[#F5A623] hover:bg-[#E59512] text-[#081226] text-xs font-bold flex items-center gap-1.5 shrink-0"
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>
              {state.uiLang === 'fa'
                ? 'ورود'
                : state.uiLang === 'de'
                  ? 'Anmelden'
                  : 'Sign in'}
            </span>
          </button>
        </section>
      )}

      {/* Top 2-Column Hero & Calm Learning Summary (No placement test, no level badge, no daily goal) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Hero Card */}
        <section className="lg:col-span-7 relative rounded-3xl overflow-hidden bg-[#0E234A] text-white min-h-[225px] flex flex-col justify-end p-6 lg:p-8 shadow-sm">
          <IllustrationFrame
            src="/src/assets/images/hero_german_castle_1797117364400.jpg"
            alt="German castle at twilight"
            fallbackTitle="Wortiva Deutsch"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#081226]/95 via-[#081226]/55 to-[#081226]/20" />
          <div className="relative z-10 max-w-xl">
            <p className="text-xs font-semibold text-cyan-300 tracking-wide mb-2">
              Wortiva · Deutsch & فارسی
            </p>
            <h2 className="font-display text-3xl lg:text-4xl font-extrabold tracking-tight text-white [text-wrap:balance]">
              {t.home.heroTitle}
            </h2>
            <p className="mt-2 text-sm lg:text-base text-slate-200">
              {t.home.heroSubtitle}
            </p>
          </div>
        </section>

        {/* Calm Progress Card (Zero user level tracking, zero daily goal pressure) */}
        <section className="lg:col-span-5 rounded-3xl bg-white dark:bg-[#101E3A] border border-slate-200/80 dark:border-slate-800/80 p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => navigate('progress')}
                className="font-display text-base font-bold text-slate-900 dark:text-white hover:text-amber-500 transition-colors text-start"
              >
                {t.home.progressTitle} →
              </button>
              <span className="text-xs font-semibold text-cyan-600 dark:text-cyan-400 tabular-nums">
                {state.xpPoints} XP
              </span>
            </div>

            <div className="mt-5 flex items-center gap-6">
              {/* Calm Progress Ring */}
              <div className="relative w-24 h-24 shrink-0 flex items-center justify-center">
                <svg className="w-24 h-24 -rotate-90" viewBox="0 0 96 96">
                  <circle
                    cx="48"
                    cy="48"
                    r={radius}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="8"
                    className="text-slate-200 dark:text-slate-800"
                  />
                  <circle
                    cx="48"
                    cy="48"
                    r={radius}
                    fill="none"
                    stroke="#F5A623"
                    strokeWidth="8"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeOffset}
                  />
                </svg>
                <span className="absolute text-xl font-extrabold tabular-nums text-slate-900 dark:text-white">
                  {progressPct}%
                </span>
              </div>

              {/* Real Learned Counts & Active Days (No level badge) */}
              <div className="space-y-3 flex-1 min-w-0">
                <div>
                  <p className="text-sm font-bold text-slate-900 dark:text-white tabular-nums">
                    {state.completedLessonIds.length}{' '}
                    <span className="font-normal text-slate-500 dark:text-slate-400">
                      {state.uiLang === 'fa'
                        ? 'تمرین تکمیل‌شده'
                        : state.uiLang === 'de'
                          ? 'Aufgaben erledigt'
                          : 'tasks completed'}
                    </span>
                  </p>
                  <p className="text-xs text-cyan-600 dark:text-cyan-400 mt-0.5 tabular-nums">
                    {learnedWordsCount}{' '}
                    {state.uiLang === 'fa'
                      ? 'واژه مرور شده'
                      : state.uiLang === 'de'
                        ? 'Wörter gelernt'
                        : 'words learned'}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <Flame className="w-4 h-4 text-amber-500 shrink-0" />
                  <p className="text-xs font-semibold text-slate-700 dark:text-slate-200 tabular-nums">
                    {effectiveStreakDays} {t.home.streakSuffix}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate('learning')}
            className="mt-6 w-full min-h-[48px] px-5 py-3 rounded-2xl bg-[#F5A623] hover:bg-[#E59512] text-[#081226] font-bold text-sm flex items-center justify-center gap-2 transition-colors active:scale-[0.99]"
          >
            <span>
              {state.uiLang === 'fa'
                ? 'شروع آموزش'
                : state.uiLang === 'de'
                  ? 'Mit Menschen lernen'
                  : 'Open Coursebooks'}
            </span>
            <ArrowRight className={`w-4 h-4 ${isRtl ? 'rotate-180' : ''}`} />
          </button>
        </section>
      </div>

      {/* 6-Tile Quick Access Modules Grid */}
      <section className="space-y-3">
        <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
          {t.home.quickModules}
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
          {modules.map((mod) => {
            const Icon = mod.icon;
            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => navigate(mod.id)}
                className="group rounded-2xl bg-white dark:bg-[#101E3A] border border-slate-200/80 dark:border-slate-800/80 p-4 text-start hover:border-amber-400/70 dark:hover:border-amber-400/60 transition-colors flex flex-col items-start gap-3 min-h-[112px]"
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${mod.accent}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div className="min-w-0 w-full">
                  <p className="text-sm font-bold text-slate-900 dark:text-white truncate">
                    {mod.title}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                    {mod.subtitle}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Direct Calm Learning Cards: Coursebooks, Flashcards, Offline + Live Dictionary */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <button
          type="button"
          onClick={() => navigate('learning')}
          className="rounded-3xl bg-white dark:bg-[#101E3A] border border-slate-200/80 dark:border-slate-800/80 p-5 text-start hover:border-cyan-400/70 transition-colors flex flex-col justify-between gap-4"
        >
          <div className="flex items-center justify-between">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/15 text-cyan-400 flex items-center justify-center">
              <GraduationCap className="w-5 h-5" />
            </div>
            <span className="text-xs font-semibold text-cyan-500 dark:text-cyan-400">
              Menschen A1–B1
            </span>
          </div>
          <div>
            <h4 className="font-display text-base font-bold text-slate-900 dark:text-white">
              {state.uiLang === 'fa'
                ? 'کتاب‌های درسی و درس‌ها'
                : state.uiLang === 'de'
                  ? 'Kursbücher & Lektionen'
                  : 'Coursebook Curriculum'}
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {state.uiLang === 'fa'
                ? 'ساختار منظم کتاب، ماژول، درس و تمرین'
                : state.uiLang === 'de'
                  ? 'Direkt zu Menschen (Hueber) nach Modul, Lektion & Aufgabe.'
                  : 'Sequential modules, lessons, and exercises — at your own pace.'}
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => navigate('flashcards')}
          className="rounded-3xl bg-white dark:bg-[#101E3A] border border-slate-200/80 dark:border-slate-800/80 p-5 text-start hover:border-amber-400/70 transition-colors flex flex-col justify-between gap-4"
        >
          <div className="flex items-center justify-between">
            <div className="w-10 h-10 rounded-xl bg-amber-500/15 text-amber-400 flex items-center justify-center">
              <Layers className="w-5 h-5" />
            </div>
            <span className="text-xs font-semibold text-amber-500 tabular-nums">
              {state.flashcards.length > 0 ? `${dueCardsCount} fällig` : 'Decks'}
            </span>
          </div>
          <div>
            <h4 className="font-display text-base font-bold text-slate-900 dark:text-white">
              {t.nav.flashcards}
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {state.uiLang === 'fa'
                ? 'دسته‌های خودکار از واژگان درس‌ها، فرهنگ لغت و مترجم'
                : state.uiLang === 'de'
                  ? 'Automatische Decks aus deinen Lektionen, Wörterbuch & Übersetzer.'
                  : 'Auto-built decks from lessons, Dictionary, and Translator.'}
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => navigate('dictionary')}
          className="rounded-3xl bg-white dark:bg-[#101E3A] border border-slate-200/80 dark:border-slate-800/80 p-5 text-start hover:border-teal-400/70 transition-colors flex flex-col justify-between gap-4"
        >
          <div className="flex items-center justify-between">
            <div className="w-10 h-10 rounded-xl bg-teal-500/15 text-teal-400 flex items-center justify-center">
              <BookOpen className="w-5 h-5" />
            </div>
            <span className="text-xs font-semibold text-cyan-500 dark:text-cyan-400">
              Offline + Live
            </span>
          </div>
          <div>
            <h4 className="font-display text-base font-bold text-slate-900 dark:text-white">
              {t.nav.dictionary}
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {state.uiLang === 'fa'
                ? 'فرهنگ لغت آفلاین با آرتیکل، جمع، معنی فارسی و انگلیسی'
                : state.uiLang === 'de'
                  ? 'Artikel, Pluralformen, فارسی & English mit Offline- und Live-Suche.'
                  : 'Articles, plurals, Farsi & English meanings offline with live lookup.'}
            </p>
          </div>
        </button>
      </section>
    </div>
  );
}
