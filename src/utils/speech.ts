import type { TranslationLanguage } from '../types/linguistics';

const SPEECH_LOCALES: Record<TranslationLanguage, string> = {
  de: 'de-DE',
  en: 'en-US',
  tr: 'tr-TR',
  fa: 'fa-IR',
};

let activeAudio: HTMLAudioElement | null = null;

export function speakText(text: string, lang: TranslationLanguage = 'de'): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  const clean = text.trim();
  if (!clean) return;

  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(clean);
  utterance.lang = SPEECH_LOCALES[lang];
  utterance.rate = 0.94;

  const voices = window.speechSynthesis.getVoices();
  const matching = voices.find((v) => v.lang.toLowerCase().startsWith(lang));
  if (matching) {
    utterance.voice = matching;
  }

  window.speechSynthesis.speak(utterance);
}

/**
 * Plays real dictionary audio (e.g. Wikimedia Commons MP3/OGG) when available,
 * falling back smoothly to Web Speech API synthesis if audio fails or is absent.
 */
export function playPronunciation(
  text: string,
  audioUrl?: string,
  lang: TranslationLanguage = 'de'
): void {
  if (typeof window === 'undefined') return;
  if (activeAudio) {
    try {
      activeAudio.pause();
      activeAudio.currentTime = 0;
    } catch {
      // ignore
    }
    activeAudio = null;
  }

  if (audioUrl && /^https?:\/\//i.test(audioUrl)) {
    try {
      const audio = new Audio(audioUrl);
      activeAudio = audio;
      audio.play().catch(() => {
        speakText(text, lang);
      });
      return;
    } catch {
      // fallback below
    }
  }
  speakText(text, lang);
}

export function isSpeechRecognitionSupported(): boolean {
  if (typeof window === 'undefined') return false;
  const w = window as unknown as Record<string, unknown>;
  return Boolean(w.SpeechRecognition || w.webkitSpeechRecognition);
}
