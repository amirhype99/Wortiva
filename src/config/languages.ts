import type { TranslationLanguage, UILanguage } from '../types/linguistics';

/**
 * Centralized language availability configuration.
 * Keep existing Turkish ('tr') translations and data structures intact while
 * temporarily hiding Turkish across the UI. Flip ENABLE_TURKISH to true to restore.
 */
export const LANGUAGE_FEATURE_FLAGS = {
  ENABLE_TURKISH: false,
} as const;

export const ENABLED_UI_LANGUAGES: readonly UILanguage[] = LANGUAGE_FEATURE_FLAGS.ENABLE_TURKISH
  ? ['de', 'fa', 'en', 'tr']
  : ['de', 'fa', 'en'];

export const ENABLED_TRANSLATION_LANGUAGES: readonly TranslationLanguage[] =
  LANGUAGE_FEATURE_FLAGS.ENABLE_TURKISH ? ['de', 'fa', 'en', 'tr'] : ['de', 'fa', 'en'];

export const ENABLED_MEANING_LANGUAGES: readonly ('fa' | 'en' | 'tr')[] =
  LANGUAGE_FEATURE_FLAGS.ENABLE_TURKISH ? ['fa', 'en', 'tr'] : ['fa', 'en'];

export const UI_LANGUAGE_LABELS: Record<UILanguage, { short: string; native: string }> = {
  de: { short: 'DE', native: 'Deutsch' },
  fa: { short: 'فا', native: 'فارسی (RTL)' },
  en: { short: 'EN', native: 'English' },
  tr: { short: 'TR', native: 'Türkçe' },
};

export const TRANSLATION_LANGUAGE_LABELS: Record<TranslationLanguage, string> = {
  de: 'Deutsch',
  fa: 'فارسی',
  en: 'English',
  tr: 'Türkçe',
};

export function isLanguageEnabled(lang: string): boolean {
  if (lang === 'tr') return LANGUAGE_FEATURE_FLAGS.ENABLE_TURKISH;
  return lang === 'de' || lang === 'fa' || lang === 'en';
}

export function sanitizeUiLanguage(lang?: string | null): UILanguage {
  if (lang === 'de' || lang === 'fa' || lang === 'en') return lang;
  if (lang === 'tr' && LANGUAGE_FEATURE_FLAGS.ENABLE_TURKISH) return 'tr';
  return 'en';
}

export function sanitizeTranslationLanguage(lang?: string | null): TranslationLanguage {
  if (lang === 'de' || lang === 'fa' || lang === 'en') return lang;
  if (lang === 'tr' && LANGUAGE_FEATURE_FLAGS.ENABLE_TURKISH) return 'tr';
  return 'fa';
}

export function sanitizePreferredTargetLanguage(lang?: string | null): 'fa' | 'en' | 'tr' {
  if (lang === 'fa' || lang === 'en') return lang;
  if (lang === 'tr' && LANGUAGE_FEATURE_FLAGS.ENABLE_TURKISH) return 'tr';
  return 'fa';
}
