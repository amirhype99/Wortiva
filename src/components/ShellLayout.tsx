import React, { useState } from 'react';
import {
  ArrowLeft,
  BarChart3,
  BookOpen,
  Bot,
  GraduationCap,
  Home,
  Languages,
  Layers,
  LogIn,
  Moon,
  Scale,
  Settings,
  Sun,
} from 'lucide-react';
import { useWortiva } from '../context/WortivaContext';
import type { AppScreen } from '../types/linguistics';
import { UserAvatar } from './Avatars';

interface ImageFrameProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackTitle: string;
}

export function WortivaLogo({ className = 'w-7 h-7' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <rect width="36" height="36" rx="10" fill="#0E234A" />
      <rect x="1.5" y="1.5" width="33" height="33" rx="8.5" stroke="#F5A623" strokeOpacity="0.45" strokeWidth="1.5" />
      <path
        d="M8.5 11.5L13.2 24.5L18 14.5L22.8 24.5L27.5 11.5"
        stroke="#FFFFFF"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="18" cy="8.5" r="2" fill="#F5A623" />
    </svg>
  );
}

export function IllustrationFrame({ src, alt, className = '', fallbackTitle }: ImageFrameProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#0F244A] via-[#173566] to-[#0B1730] text-amber-300/90 p-3 text-center ${className}`}
      >
        <BookOpen className="w-6 h-6 mb-1 opacity-80" />
        <span className="text-[11px] font-medium text-slate-200 line-clamp-2">{fallbackTitle}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

export function ShellLayout({ children }: { children: React.ReactNode }) {
  const {
    state,
    authUser,
    openAuthModal,
    t,
    isRtl,
    activeScreen,
    navigate,
    toggleTheme,
  } = useWortiva();

  // Five-tab bottom bar preserved: Home / Translator / Dictionary / Grammar / Learn
  const primaryNav: Array<{ id: AppScreen; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'home', label: t.nav.home, icon: Home },
    { id: 'translator', label: t.nav.translator, icon: Languages },
    { id: 'dictionary', label: t.nav.dictionary, icon: BookOpen },
    { id: 'grammar', label: t.nav.grammar, icon: Scale },
    { id: 'learning', label: t.nav.learning, icon: GraduationCap },
  ];

  const secondaryNav: Array<{ id: AppScreen; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'flashcards', label: t.nav.flashcards, icon: Layers },
    { id: 'ai-tutor', label: t.nav.aiTutor, icon: Bot },
    { id: 'progress', label: t.nav.progress, icon: BarChart3 },
    { id: 'settings', label: t.nav.settings, icon: Settings },
  ];

  const screenTitles: Record<AppScreen, string> = {
    home: 'Wortiva',
    translator: t.translator.title,
    dictionary: t.dictionary.title,
    'word-details': t.dictionary.title,
    grammar: t.grammar.title,
    learning: t.learning.title,
    flashcards: t.flashcards.title,
    'ai-tutor': t.tutor.title,
    progress: t.progress.title,
    settings: t.settings.title,
  };

  return (
    <div
      className={`min-h-screen w-full max-w-full overflow-x-clip flex flex-col lg:flex-row bg-[#F6F4EE] dark:bg-[#081226] text-slate-900 dark:text-slate-100 transition-colors duration-200 ${
        isRtl ? 'font-persian' : ''
      }`}
    >
      {/* Desktop Left Navigation Rail */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 border-e border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-[#0B1730] sticky top-0 h-screen">
        <div className="px-6 py-5 border-b border-slate-200/80 dark:border-slate-800/80 flex items-center justify-between">
          <button
            type="button"
            onClick={() => navigate('home')}
            className="flex items-center gap-3 text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded-lg"
          >
            <WortivaLogo className="w-8 h-8 shrink-0" />
            <div>
              <span className="font-display text-xl font-extrabold tracking-tight text-[#0E234A] dark:text-white block leading-none">
                Wortiva
              </span>
              <span className="text-[11px] text-cyan-600 dark:text-cyan-400 block mt-1">
                Deutsch · Menschen A1–B1
              </span>
            </div>
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
          <div className="space-y-1">
            {primaryNav.map((item) => {
              const Icon = item.icon;
              const isActive =
                activeScreen === item.id ||
                (item.id === 'dictionary' && activeScreen === 'word-details') ||
                (item.id === 'learning' && activeScreen === 'flashcards');
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.id)}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors min-h-[44px] whitespace-nowrap ${
                    isActive
                      ? 'bg-[#0E234A] text-white dark:bg-amber-400 dark:text-[#081226] font-semibold'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
                  }`}
                >
                  <Icon className="w-[18px] h-[18px] shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>

          <div className="pt-4 border-t border-slate-200/70 dark:border-slate-800/70 space-y-1">
            {secondaryNav.map((item) => {
              const Icon = item.icon;
              const isActive = activeScreen === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.id)}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors min-h-[44px] whitespace-nowrap ${
                    isActive
                      ? 'bg-[#0E234A] text-white dark:bg-amber-400 dark:text-[#081226] font-semibold'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
                  }`}
                >
                  <Icon className="w-[18px] h-[18px] shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>
        </nav>

        {/* Bottom Profile Summary in Rail (zero level tracking) */}
        <div className="p-4 border-t border-slate-200/80 dark:border-slate-800/80 space-y-2">
          <button
            type="button"
            onClick={() => navigate('settings')}
            className="w-full flex items-center gap-3 p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800/60 transition-colors text-start"
          >
            <UserAvatar
              avatarId={state.avatarId}
              photoUrl={state.photoUrl}
              displayName={state.displayName}
              className="w-9 h-9"
            />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold truncate text-slate-900 dark:text-white">
                {state.displayName}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums truncate">
                {state.completedLessonIds.length} Lektionen · {state.xpPoints} XP
              </p>
            </div>
          </button>

          {!authUser && (
            <button
              type="button"
              onClick={openAuthModal}
              className="w-full min-h-[38px] px-3 rounded-xl bg-[#F5A623] hover:bg-[#E59512] text-[#081226] text-xs font-bold flex items-center justify-center gap-1.5"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>
                {state.uiLang === 'fa'
                  ? 'ورود / ثبت‌نام'
                  : state.uiLang === 'de'
                    ? 'Anmelden'
                    : 'Sign in'}
              </span>
            </button>
          )}
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 pb-20 lg:pb-8">
        {/* Clean Minimal Header: ONLY Back arrow + Logo/Title + Theme toggle + Avatar (opens Preferences) */}
        <header className="sticky top-0 z-30 h-14 px-3 sm:px-5 lg:px-8 flex items-center justify-between gap-3 bg-[#F6F4EE]/90 dark:bg-[#081226]/90 backdrop-blur-md border-b border-slate-200/70 dark:border-slate-800/70">
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            {activeScreen !== 'home' && (
              <button
                type="button"
                onClick={() =>
                  navigate(
                    activeScreen === 'word-details'
                      ? 'dictionary'
                      : activeScreen === 'flashcards'
                        ? 'learning'
                        : 'home'
                  )
                }
                aria-label="Zurück"
                className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl text-slate-700 dark:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-800 shrink-0"
              >
                <ArrowLeft className={`w-5 h-5 ${isRtl ? 'rotate-180' : ''}`} />
              </button>
            )}

            <button
              type="button"
              onClick={() => navigate('home')}
              aria-label="Wortiva"
              className="flex items-center gap-2.5 min-w-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded-lg"
            >
              <WortivaLogo className="w-7 h-7 shrink-0" />
              <h1 className="font-display text-base sm:text-lg font-extrabold tracking-tight truncate text-[#0E234A] dark:text-white">
                {activeScreen === 'home' ? 'Wortiva' : screenTitles[activeScreen]}
              </h1>
            </button>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={state.theme === 'dark' ? t.settings.lightMode : t.settings.darkMode}
              className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl bg-slate-200/70 dark:bg-[#112240] text-slate-700 dark:text-amber-300 hover:opacity-90 transition-opacity"
            >
              {state.theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => navigate('settings')}
              aria-label={t.settings.title}
              className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-full hover:ring-2 hover:ring-amber-400 transition-all shrink-0"
            >
              <UserAvatar
                avatarId={state.avatarId}
                photoUrl={state.photoUrl}
                displayName={state.displayName}
                className="w-8 h-8"
              />
            </button>
          </div>
        </header>

        {/* Page Container */}
        <main className="flex-1 w-full min-w-0 max-w-6xl mx-auto px-3 sm:px-5 lg:px-8 py-5 lg:py-7">
          {children}
        </main>
      </div>

      {/* Mobile Fixed Five-Tab Bottom Bar: Home / Translator / Dictionary / Grammar / Learn */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 h-16 bg-white/95 dark:bg-[#0B1730]/95 backdrop-blur-md border-t border-slate-200/80 dark:border-slate-800/80 grid grid-cols-5 items-center px-1">
        {primaryNav.map((item) => {
          const Icon = item.icon;
          const isActive =
            activeScreen === item.id ||
            (item.id === 'dictionary' && activeScreen === 'word-details') ||
            (item.id === 'learning' && activeScreen === 'flashcards');
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => navigate(item.id)}
              className={`flex flex-col items-center justify-center min-h-[48px] rounded-xl transition-colors ${
                isActive
                  ? 'text-[#0E234A] dark:text-amber-400 font-semibold'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] mt-1 leading-none truncate max-w-[68px]">
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
