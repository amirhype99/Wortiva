/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { Suspense, lazy, useEffect, useState } from 'react';
import { AuthModal } from './components/AuthModal';
import { ShellLayout } from './components/ShellLayout';
import { StartupSplash } from './components/StartupSplash';
import { useWortiva, WortivaProvider } from './context/WortivaContext';

const HomeScreen = lazy(() =>
  import('./screens/HomeScreen').then((m) => ({ default: m.HomeScreen }))
);
const TranslatorScreen = lazy(() =>
  import('./screens/TranslatorScreen').then((m) => ({ default: m.TranslatorScreen }))
);
const DictionaryScreen = lazy(() =>
  import('./screens/DictionaryScreen').then((m) => ({ default: m.DictionaryScreen }))
);
const WordDetailsScreen = lazy(() =>
  import('./screens/WordDetailsScreen').then((m) => ({ default: m.WordDetailsScreen }))
);
const GrammarScreen = lazy(() =>
  import('./screens/GrammarScreen').then((m) => ({ default: m.GrammarScreen }))
);
const LearningScreen = lazy(() =>
  import('./screens/LearningScreen').then((m) => ({ default: m.LearningScreen }))
);
const FlashcardsScreen = lazy(() =>
  import('./screens/FlashcardsScreen').then((m) => ({ default: m.FlashcardsScreen }))
);
const AiTutorScreen = lazy(() =>
  import('./screens/AiTutorScreen').then((m) => ({ default: m.AiTutorScreen }))
);
const ProgressScreen = lazy(() =>
  import('./screens/ProgressScreen').then((m) => ({ default: m.ProgressScreen }))
);
const SettingsScreen = lazy(() =>
  import('./screens/SettingsScreen').then((m) => ({ default: m.SettingsScreen }))
);

function ScreenSkeleton() {
  return (
    <div className="space-y-4 animate-pulse" aria-busy="true" aria-label="Inhalt wird geladen">
      <div className="h-44 rounded-3xl bg-slate-200/70 dark:bg-[#101E3A]" />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="h-32 rounded-3xl bg-slate-200/70 dark:bg-[#101E3A]" />
        <div className="h-32 rounded-3xl bg-slate-200/70 dark:bg-[#101E3A]" />
      </div>
    </div>
  );
}

function WortivaRouter() {
  const { activeScreen } = useWortiva();

  let screenNode: React.ReactNode;
  switch (activeScreen) {
    case 'home':
      screenNode = <HomeScreen />;
      break;
    case 'translator':
      screenNode = <TranslatorScreen />;
      break;
    case 'dictionary':
      screenNode = <DictionaryScreen />;
      break;
    case 'word-details':
      screenNode = <WordDetailsScreen />;
      break;
    case 'grammar':
      screenNode = <GrammarScreen />;
      break;
    case 'learning':
      screenNode = <LearningScreen />;
      break;
    case 'flashcards':
      screenNode = <FlashcardsScreen />;
      break;
    case 'ai-tutor':
      screenNode = <AiTutorScreen />;
      break;
    case 'progress':
      screenNode = <ProgressScreen />;
      break;
    case 'settings':
      screenNode = <SettingsScreen />;
      break;
    default:
      screenNode = <HomeScreen />;
      break;
  }

  return <Suspense fallback={<ScreenSkeleton />}>{screenNode}</Suspense>;
}

function WortivaShellApp() {
  const { state, authReady, authModalOpen, closeAuthModal } = useWortiva();
  const [minDelayElapsed, setMinDelayElapsed] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setMinDelayElapsed(true), 420);
    return () => clearTimeout(timer);
  }, []);

  const showSplash = !authReady || !minDelayElapsed;

  return (
    <>
      <StartupSplash visible={showSplash} />
      <ShellLayout>
        <WortivaRouter />
      </ShellLayout>
      <AuthModal open={authModalOpen} onClose={closeAuthModal} uiLang={state.uiLang} />
    </>
  );
}

export default function App() {
  return (
    <WortivaProvider>
      <WortivaShellApp />
    </WortivaProvider>
  );
}
