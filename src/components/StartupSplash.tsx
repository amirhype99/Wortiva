import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { WortivaLogo } from './ShellLayout';

export function StartupSplash({ visible }: { visible: boolean }) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="wortiva-splash"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#081226] text-white select-none pointer-events-auto"
          aria-label="Wortiva wird geladen"
        >
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-72 h-72 rounded-full bg-[#F5A623]/12 blur-3xl" />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full bg-indigo-600/15 blur-3xl" />
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.84 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.44, ease: [0.22, 1, 0.36, 1] }}
            className="relative flex flex-col items-center gap-4"
          >
            <div className="p-3 rounded-3xl bg-[#0E234A]/90 border border-amber-400/35 shadow-2xl">
              <WortivaLogo className="w-16 h-16" />
            </div>
            <div className="text-center">
              <h1 className="font-display text-3xl font-extrabold tracking-tight text-white">
                Wortiva
              </h1>
              <p className="text-xs text-slate-300 mt-1 tracking-wide">
                Deutsch · Lernen · Verstehen · Sprechen
              </p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
