import { GERMAN_LEXICON } from '../data/germanLexicon';
import type { DictionaryEntry } from '../types/linguistics';

export interface DictionarySuggestion {
  word: string;
  lemma: string;
  pos?: string;
  source: 'local' | 'dwds';
}

const CLIENT_ENTRY_CACHE_KEY = 'wortiva_live_dict_cache_v2';
const memoryEntryCache = new Map<string, DictionaryEntry>();

let offlineEntriesCache: DictionaryEntry[] | null = null;
let offlineLoadPromise: Promise<DictionaryEntry[]> | null = null;

export function normalizeGermanSortKey(word: string): string {
  return word.trim().toLowerCase();
}

export function getGermanAlphabetGroup(word: string): string {
  const first = word.trim().charAt(0).toUpperCase();
  if (first === 'Ä') return 'Ä';
  if (first === 'Ö') return 'Ö';
  if (first === 'Ü') return 'Ü';
  if (/[A-Z]/.test(first)) return first;
  return '#';
}

export function sortDictionaryGerman(entries: DictionaryEntry[]): DictionaryEntry[] {
  return [...entries].sort((a, b) =>
    a.word.localeCompare(b.word, 'de', { sensitivity: 'base' })
  );
}

function mergeCuratedAndOffline(offlineItems: DictionaryEntry[]): DictionaryEntry[] {
  const byKey = new Map<string, DictionaryEntry>();
  for (const curated of GERMAN_LEXICON) {
    const item: DictionaryEntry = {
      ...curated,
      isLiveLookup: false,
      sourceLabel: curated.sourceLabel || 'Wortiva Offline Core',
    };
    byKey.set(`${item.word.toLowerCase()}::${item.pos}`, item);
  }
  for (const raw of offlineItems) {
    const key = `${raw.word.toLowerCase()}::${raw.pos}`;
    if (!byKey.has(key)) {
      byKey.set(key, { ...raw, isLiveLookup: false });
    }
  }
  return sortDictionaryGerman(Array.from(byKey.values()));
}

export async function loadOfflineDictionary(): Promise<DictionaryEntry[]> {
  if (offlineEntriesCache) return offlineEntriesCache;
  if (offlineLoadPromise) return offlineLoadPromise;

  offlineLoadPromise = (async () => {
    try {
      const res = await fetch('/data/offline-dictionary.json');
      if (!res.ok) {
        offlineEntriesCache = mergeCuratedAndOffline([]);
        return offlineEntriesCache;
      }
      const data = (await res.json()) as DictionaryEntry[];
      const normalized = Array.isArray(data) ? data : [];
      offlineEntriesCache = mergeCuratedAndOffline(normalized);
      return offlineEntriesCache;
    } catch {
      offlineEntriesCache = mergeCuratedAndOffline([]);
      return offlineEntriesCache;
    }
  })();

  return offlineLoadPromise;
}

export function getLoadedOfflineDictionarySync(): DictionaryEntry[] {
  return offlineEntriesCache ?? mergeCuratedAndOffline([]);
}

export function getOfflineDictionaryCount(): number {
  return (offlineEntriesCache ?? GERMAN_LEXICON).length;
}

export function findOfflineEntryById(id: string): DictionaryEntry | undefined {
  const pool = getLoadedOfflineDictionarySync();
  const hit = pool.find((item) => item.id === id);
  if (hit) return hit;
  return loadCachedLiveEntries().find((item) => item.id === id);
}

export function findOfflineEntryByWord(word: string): DictionaryEntry | undefined {
  const clean = word.trim().replace(/^(der|die|das)\s+/i, '').toLowerCase();
  if (!clean) return undefined;
  const pool = getLoadedOfflineDictionarySync();
  return (
    pool.find((item) => item.word.toLowerCase() === clean) ??
    loadCachedLiveEntries().find((item) => item.word.toLowerCase() === clean)
  );
}

export function loadCachedLiveEntries(): DictionaryEntry[] {
  try {
    const raw = localStorage.getItem(CLIENT_ENTRY_CACHE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as DictionaryEntry[];
    if (!Array.isArray(parsed)) return [];
    const normalized = parsed.map((item) => ({ ...item, isLiveLookup: true }));
    for (const item of normalized) {
      if (item?.word) {
        memoryEntryCache.set(item.word.toLowerCase(), item);
      }
    }
    return normalized;
  } catch {
    return [];
  }
}

export function saveCachedLiveEntry(entry: DictionaryEntry): void {
  const liveEntry: DictionaryEntry = { ...entry, isLiveLookup: true };
  memoryEntryCache.set(liveEntry.word.toLowerCase(), liveEntry);
  try {
    const existing = loadCachedLiveEntries().filter(
      (e) => e.id !== liveEntry.id && e.word.toLowerCase() !== liveEntry.word.toLowerCase()
    );
    const next = [liveEntry, ...existing].slice(0, 80);
    localStorage.setItem(CLIENT_ENTRY_CACHE_KEY, JSON.stringify(next));
  } catch {
    // Ignore quota errors
  }
}

export async function fetchDictionarySuggestions(query: string): Promise<DictionarySuggestion[]> {
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];
  try {
    const res = await fetch(`/api/v1/dictionary/suggest?q=${encodeURIComponent(trimmed)}`);
    if (!res.ok) return [];
    const data = (await res.json()) as { suggestions?: DictionarySuggestion[] };
    return Array.isArray(data.suggestions) ? data.suggestions : [];
  } catch {
    return [];
  }
}

export async function fetchLiveDictionaryEntry(word: string): Promise<DictionaryEntry | null> {
  const clean = word.trim().replace(/^(der|die|das)\s+/i, '');
  if (!clean) return null;

  const memHit = memoryEntryCache.get(clean.toLowerCase());
  if (memHit) return { ...memHit, isLiveLookup: true };

  try {
    const res = await fetch(`/api/v1/dictionary/entry/${encodeURIComponent(clean)}`);
    if (!res.ok) return null;
    const data = (await res.json()) as { entry?: DictionaryEntry | null };
    if (data.entry) {
      const normalized = { ...data.entry, isLiveLookup: true };
      saveCachedLiveEntry(normalized);
      return normalized;
    }
    return null;
  } catch {
    return null;
  }
}
