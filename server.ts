import 'dotenv/config';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { getApps, initializeApp } from 'firebase-admin/app';
import { getAuth, type Auth as AdminAuth } from 'firebase-admin/auth';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const MODEL_NAME = 'gemini-4-hydrogen';
const ENABLE_TURKISH = false;

// Initialize Firebase Admin Auth cleanly (verifyIdToken requires no IAM roles)
let adminAuth: AdminAuth | null = null;
try {
  const cfgPath = path.resolve(__dirname, 'firebase-applet-config.json');
  if (fs.existsSync(cfgPath)) {
    const rawCfg = JSON.parse(fs.readFileSync(cfgPath, 'utf-8')) as { projectId?: string };
    if (rawCfg.projectId && !rawCfg.projectId.includes('remixed')) {
      const adminApp =
        getApps().length > 0 ? getApps()[0] : initializeApp({ projectId: rawCfg.projectId });
      adminAuth = getAuth(adminApp);
    }
  }
} catch (err) {
  console.warn('Firebase Admin Auth initialization skipped:', err);
}

interface AuthenticatedRequest extends Request {
  uid?: string;
  authEmail?: string;
}

async function verifyOptionalAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    next();
    return;
  }
  const token = header.slice('Bearer '.length).trim();
  if (!token) {
    res.status(401).json({ error: 'Empty authorization bearer token.' });
    return;
  }
  if (!adminAuth) {
    next();
    return;
  }
  try {
    const decoded = await adminAuth.verifyIdToken(token);
    req.uid = decoded.uid;
    req.authEmail = decoded.email;
    next();
  } catch {
    res.status(401).json({ error: 'Invalid or expired authentication token.' });
  }
}

async function requireFirebaseAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  if (!adminAuth) {
    res.status(503).json({ error: 'Authentication verifier unavailable.' });
    return;
  }
  const token = header.slice('Bearer '.length).trim();
  try {
    const decoded = await adminAuth.verifyIdToken(token);
    req.uid = decoded.uid;
    req.authEmail = decoded.email;
    next();
  } catch {
    res.status(401).json({ error: 'Invalid or expired authentication token.' });
  }
}

// Server-side response cache
const responseCache = new Map<string, { data: unknown; expiresAt: number }>();
const CACHE_TTL_MS = 1000 * 60 * 60; // 60 minutes

// Sliding-window rate limiter per UID or IP
const rateMap = new Map<string, number[]>();
const RATE_WINDOW_MS = 60_000;
const RATE_MAX_REQUESTS = 45;

function checkRateLimit(key: string): boolean {
  const now = Date.now();
  const timestamps = (rateMap.get(key) ?? []).filter((t) => now - t < RATE_WINDOW_MS);
  if (timestamps.length >= RATE_MAX_REQUESTS) {
    rateMap.set(key, timestamps);
    return false;
  }
  timestamps.push(now);
  rateMap.set(key, timestamps);
  return true;
}

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('GEMINI_API_KEY is not configured in server secrets.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function getCached<T>(key: string): T | null {
  const hit = responseCache.get(key);
  if (!hit) return null;
  if (Date.now() > hit.expiresAt) {
    responseCache.delete(key);
    return null;
  }
  return hit.data as T;
}

function setCached(key: string, data: unknown): void {
  if (responseCache.size > 800) {
    const firstKey = responseCache.keys().next().value;
    if (firstKey) responseCache.delete(firstKey);
  }
  responseCache.set(key, { data, expiresAt: Date.now() + CACHE_TTL_MS });
}

const LANG_NAMES: Record<string, string> = {
  de: 'German (Deutsch)',
  fa: 'Persian (فارسی)',
  en: 'English',
  ...(ENABLE_TURKISH ? { tr: 'Turkish (Türkçe)' } : {}),
};

interface FreeDictForm {
  word?: string;
  tags?: string[];
}

interface FreeDictSense {
  definition?: string;
  examples?: string[];
  synonyms?: string[];
  tags?: string[];
}

interface FreeDictEntry {
  partOfSpeech?: string;
  pronunciations?: Array<{ text?: string; type?: string; tags?: string[] }>;
  forms?: FreeDictForm[];
  senses?: FreeDictSense[];
  synonyms?: string[];
}

interface FreeDictResponse {
  word?: string;
  entries?: FreeDictEntry[];
}

interface WiktApiDeResponse {
  word?: string;
  meanings?: Array<{
    partOfSpeech?: string;
    definitions?: Array<{ definition?: string; examples?: string[] }>;
  }>;
  pronunciations?: Array<{
    text?: string;
    type?: string;
    audio?: string | Array<{ url?: string }>;
  }>;
}

function mapWiktionaryPos(rawPos?: string): string {
  const p = (rawPos || '').toLowerCase();
  if (p.includes('noun') || p.includes('substantiv')) return 'Substantiv';
  if (p.includes('verb')) return 'Verb';
  if (p.includes('adj')) return 'Adjektiv';
  if (p.includes('adv')) return 'Adverb';
  if (p.includes('prep') || p.includes('präp')) return 'Präposition';
  if (p.includes('conj') || p.includes('konj')) return 'Konjunktion';
  if (p.includes('pron')) return 'Pronomen';
  if (p.includes('art')) return 'Artikel';
  return 'Substantiv';
}

function extractArticleAndGender(entry?: FreeDictEntry): {
  article?: 'der' | 'die' | 'das';
  gender?: 'Maskulin' | 'Feminin' | 'Neutrum';
  plural?: string;
  genitiveSingular?: string;
} {
  if (!entry) return {};
  const forms = Array.isArray(entry.forms) ? entry.forms : [];

  let article: 'der' | 'die' | 'das' | undefined;
  let gender: 'Maskulin' | 'Feminin' | 'Neutrum' | undefined;
  let plural: string | undefined;
  let genitiveSingular: string | undefined;

  for (const f of forms) {
    const tags = (f.tags ?? []).map((t) => t.toLowerCase());
    const formWord = (f.word ?? '').trim();

    if (!article) {
      if (tags.includes('masculine') || /^der\s+/i.test(formWord)) {
        article = 'der';
        gender = 'Maskulin';
      } else if (tags.includes('feminine') || /^die\s+/i.test(formWord)) {
        article = 'die';
        gender = 'Feminin';
      } else if (tags.includes('neuter') || /^das\s+/i.test(formWord)) {
        article = 'das';
        gender = 'Neutrum';
      }
    }

    if (!plural && tags.includes('plural') && (tags.includes('nominative') || tags.length <= 2) && formWord) {
      plural = formWord.startsWith('die ') ? formWord : `die ${formWord}`;
    }

    if (!genitiveSingular && tags.includes('genitive') && tags.includes('singular') && formWord) {
      genitiveSingular = formWord;
    }
  }

  // Fallback gender detection from sense tags or definitions if forms omitted it
  if (!article && Array.isArray(entry.senses)) {
    for (const s of entry.senses) {
      const tags = (s.tags ?? []).map((t) => t.toLowerCase());
      if (tags.includes('masculine')) {
        article = 'der';
        gender = 'Maskulin';
        break;
      }
      if (tags.includes('feminine')) {
        article = 'die';
        gender = 'Feminin';
        break;
      }
      if (tags.includes('neuter')) {
        article = 'das';
        gender = 'Neutrum';
        break;
      }
    }
  }

  return { article, gender, plural, genitiveSingular };
}

function cleanWiktionaryText(text: string): string {
  return text
    .replace(/\[[^\]]*\]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractPersianMeaningFromExtract(extract: string): string {
  if (!extract) return '';
  const lines = extract
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith('==') && /[\u0600-\u06FF]/.test(l));
  const meaningful = lines
    .filter((l) => !/^(آلمانی|نام|اسم|فعل|صفت|قید|تلفظ|ریشه‌شناسی|منابع)/.test(l))
    .slice(0, 2)
    .join('؛ ');
  return meaningful.slice(0, 220);
}

async function fetchJsonSafe<T>(url: string, timeoutMs = 4500): Promise<T | null> {
  try {
    const res = await fetch(url, {
      headers: {
        'User-Agent': 'WortivaDictionary/1.0 (https://wortiva.app; dev@wortiva.app)',
        Accept: 'application/json',
      },
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

interface DeWiktParseDetails {
  article?: 'der' | 'die' | 'das';
  gender?: 'Maskulin' | 'Feminin' | 'Neutrum';
  plural?: string;
  genitiveSingular?: string;
  imageUrl?: string;
  audioUrl?: string;
  examples: string[];
}

function parseDeWikitextDetails(wikitext: string): DeWiktParseDetails {
  const details: DeWiktParseDetails = { examples: [] };
  if (!wikitext) return details;

  const genusMatch = wikitext.match(/\|Genus\s*=\s*([mfn])/i);
  if (genusMatch) {
    const g = genusMatch[1].toLowerCase();
    if (g === 'm') {
      details.article = 'der';
      details.gender = 'Maskulin';
    } else if (g === 'f') {
      details.article = 'die';
      details.gender = 'Feminin';
    } else if (g === 'n') {
      details.article = 'das';
      details.gender = 'Neutrum';
    }
  }

  const pluralMatch = wikitext.match(/\|Nominativ Plural[^=\n]*=\s*([^\n|{}]+)/i);
  if (pluralMatch) {
    const rawPlural = pluralMatch[1].replace(/\[\[|\]\]/g, '').replace(/''+/g, '').trim();
    if (rawPlural && rawPlural !== '—' && rawPlural !== '-' && rawPlural !== 'kein Plural') {
      details.plural = rawPlural.startsWith('die ') ? rawPlural : `die ${rawPlural}`;
    }
  }

  const genMatch = wikitext.match(/\|Genitiv Singular[^=\n]*=\s*([^\n|{}]+)/i);
  if (genMatch) {
    const rawGen = genMatch[1].replace(/\[\[|\]\]/g, '').replace(/''+/g, '').trim();
    if (rawGen && rawGen !== '—' && rawGen !== '-') {
      details.genitiveSingular = rawGen;
    }
  }

  const imgMatch = wikitext.match(/\|Bild\s*=\s*([^\n|{}]+)/i);
  if (imgMatch) {
    const file = imgMatch[1].replace(/^(?:Datei:|File:)/i, '').trim();
    if (file && !file.includes('<!--')) {
      details.imageUrl = `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(file)}?width=400`;
    }
  }

  const audioMatch = wikitext.match(/\{\{Audio\|([^|}]+)/i);
  if (audioMatch) {
    const file = audioMatch[1].trim();
    if (file) {
      details.audioUrl = `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(file)}`;
    }
  }

  const beispieleMatch = wikitext.match(/\{\{Beispiele\}\}([\s\S]*?)(?:\n\{\{|\n==|$)/);
  if (beispieleMatch) {
    const lines = beispieleMatch[1]
      .split('\n')
      .map((l) => l.trim())
      .filter((l) => l.startsWith(':'))
      .slice(0, 3);
    for (const line of lines) {
      const cleaned = line
        .replace(/^:\[\d+[a-z]?\]\s*/, '')
        .replace(/\[\[(?:[^|\]]*\|)?([^\]]+)\]\]/g, '$1')
        .replace(/''+/g, '')
        .replace(/<[^>]+>/g, '')
        .trim();
      if (cleaned.length > 6 && cleaned.length < 220) {
        details.examples.push(cleaned);
      }
    }
  }

  return details;
}

async function translateToFarsiFallback(text: string): Promise<string> {
  if (!text.trim()) return '';
  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=fa&dt=t&q=${encodeURIComponent(text.slice(0, 180))}`;
    const res = await fetch(url, { signal: AbortSignal.timeout(3500) });
    if (!res.ok) return '';
    const data = (await res.json()) as unknown[];
    const segs = Array.isArray(data?.[0]) ? (data[0] as unknown[][]) : [];
    const joined = segs.map((s) => (typeof s?.[0] === 'string' ? s[0] : '')).join('').trim();
    return /[\u0600-\u06FF]/.test(joined) ? joined : '';
  } catch {
    return '';
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '256kb' }));
  app.use(verifyOptionalAuth);

  // Health endpoint
  app.get('/api/v1/health', (_req: Request, res: Response) => {
    res.json({ ok: true, service: 'wortiva-linguistic-api' });
  });

  // Protected Auth Session Verification Endpoint
  app.get('/api/v1/auth/session', requireFirebaseAuth, (req: AuthenticatedRequest, res: Response) => {
    res.json({
      authenticated: true,
      uid: req.uid,
      email: req.authEmail ?? null,
    });
  });

  // Real DWDS Lemma & POS Suggestions
  app.get('/api/v1/dictionary/suggest', async (req: AuthenticatedRequest, res: Response) => {
    const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    if (q.length < 2 || q.length > 60) {
      res.json({ suggestions: [] });
      return;
    }

    const cacheKey = `dwds-suggest:${q.toLowerCase()}`;
    const cached = getCached<Array<{ word: string; lemma: string; pos?: string; source: 'dwds' }>>(cacheKey);
    if (cached) {
      res.json({ suggestions: cached });
      return;
    }

    const data = await fetchJsonSafe<Array<{ wort?: string; lemma?: string; wortart?: string }>>(
      `https://www.dwds.de/api/wb/snippet/?q=${encodeURIComponent(q)}`,
      3500
    );

    const suggestions = Array.isArray(data)
      ? data
          .filter((item) => Boolean(item.lemma || item.wort))
          .slice(0, 12)
          .map((item) => ({
            word: item.wort || item.lemma || '',
            lemma: item.lemma || item.wort || '',
            pos: item.wortart || undefined,
            source: 'dwds' as const,
          }))
      : [];

    setCached(cacheKey, suggestions);
    res.json({ suggestions });
  });

  // Real Established Dictionary Lookup (FreeDictionaryAPI Wiktionary + WiktAPI DE + de.wiktionary + Persian Wiktionary)
  app.get('/api/v1/dictionary/entry/:word', async (req: AuthenticatedRequest, res: Response) => {
    const rawWord = typeof req.params.word === 'string' ? req.params.word.trim() : '';
    const cleanWord = rawWord.replace(/^(der|die|das)\s+/i, '').trim();
    if (!cleanWord || cleanWord.length > 80) {
      res.status(400).json({ error: 'Invalid German lookup term.' });
      return;
    }

    const cacheKey = `dict-entry-v2:${cleanWord.toLowerCase()}`;
    const cached = getCached<Record<string, unknown>>(cacheKey);
    if (cached) {
      res.json({ entry: cached, cached: true });
      return;
    }

    const candidates = Array.from(
      new Set([
        cleanWord,
        cleanWord.charAt(0).toUpperCase() + cleanWord.slice(1),
        cleanWord.toLowerCase(),
      ])
    );

    type FaWiktResponse = { query?: { pages?: Record<string, { extract?: string }> } };
    type DeWiktRawResponse = {
      query?: {
        pages?: Record<string, { revisions?: Array<{ slots?: { main?: { '*'?: string } }; '*'?: string }> }>;
      };
    };

    let freeDictData: FreeDictResponse | null = null;
    let wiktDeData: WiktApiDeResponse | null = null;
    let faWiktData: FaWiktResponse | null = null;
    let deWikitext = '';

    // Query primary form first, fallback to capitalized/lowercased candidate if needed
    for (const candidate of candidates) {
      const [fd, wd, fa, deRaw]: [
        FreeDictResponse | null,
        WiktApiDeResponse | null,
        FaWiktResponse | null,
        DeWiktRawResponse | null,
      ] = await Promise.all([
        freeDictData
          ? Promise.resolve(freeDictData)
          : fetchJsonSafe<FreeDictResponse>(
              `https://freedictionaryapi.com/api/v1/entries/de/${encodeURIComponent(candidate)}`
            ),
        wiktDeData
          ? Promise.resolve(wiktDeData)
          : fetchJsonSafe<WiktApiDeResponse>(
              `https://api.wiktapi.dev/v1/de/word/${encodeURIComponent(candidate)}?lang=de`
            ),
        faWiktData
          ? Promise.resolve(faWiktData)
          : fetchJsonSafe<FaWiktResponse>(
              `https://fa.wiktionary.org/w/api.php?action=query&titles=${encodeURIComponent(candidate)}&prop=extracts&explaintext=1&format=json`
            ),
        deWikitext
          ? Promise.resolve(null)
          : fetchJsonSafe<DeWiktRawResponse>(
              `https://de.wiktionary.org/w/api.php?action=query&titles=${encodeURIComponent(candidate)}&prop=revisions&rvprop=content&rvslots=main&format=json`
            ),
      ]);
      if (fd?.entries?.length) freeDictData = fd;
      if (wd?.meanings?.length || wd?.pronunciations?.length) wiktDeData = wd;
      if (fa?.query?.pages) {
        const page = Object.values(fa.query.pages)[0];
        if (page?.extract) faWiktData = fa;
      }
      if (!deWikitext && deRaw?.query?.pages) {
        const page = Object.values(deRaw.query.pages)[0];
        const content = page?.revisions?.[0]?.slots?.main?.['*'] || page?.revisions?.[0]?.['*'] || '';
        if (content.includes('({{Sprache|Deutsch}})')) {
          deWikitext = content;
        }
      }
      if (freeDictData && wiktDeData && deWikitext) break;
    }

    if (!freeDictData?.entries?.length && !wiktDeData?.meanings?.length && !deWikitext) {
      res.status(404).json({ entry: null, error: 'Entry not found in Wiktionary sources.' });
      return;
    }

    const deParsed = parseDeWikitextDetails(deWikitext);
    const primaryEntry = freeDictData?.entries?.[0];
    const resolvedWord = freeDictData?.word || wiktDeData?.word || cleanWord;
    const pos = mapWiktionaryPos(primaryEntry?.partOfSpeech || wiktDeData?.meanings?.[0]?.partOfSpeech);
    const morph = extractArticleAndGender(primaryEntry);

    const resolvedArticle = pos === 'Substantiv' ? morph.article || deParsed.article : undefined;
    const resolvedGender = pos === 'Substantiv' ? morph.gender || deParsed.gender : undefined;
    const resolvedPlural = pos === 'Substantiv' ? morph.plural || deParsed.plural : undefined;
    const resolvedGenitive =
      pos === 'Substantiv' ? morph.genitiveSingular || deParsed.genitiveSingular : undefined;

    // Extract IPA
    const ipaText =
      primaryEntry?.pronunciations?.find((p) => p.text)?.text ||
      wiktDeData?.pronunciations?.find((p) => p.text)?.text ||
      '';

    // Extract native Wikimedia Commons audio URL if available
    let audioUrl: string | undefined = deParsed.audioUrl;
    if (!audioUrl && Array.isArray(wiktDeData?.pronunciations)) {
      for (const p of wiktDeData.pronunciations) {
        if (typeof p.audio === 'string' && p.audio.startsWith('http')) {
          audioUrl = p.audio;
          break;
        }
        if (Array.isArray(p.audio)) {
          const hit = p.audio.find((a) => typeof a?.url === 'string' && a.url.startsWith('http'));
          if (hit?.url) {
            audioUrl = hit.url;
            break;
          }
        }
      }
    }

    // English definitions & examples
    const enMeanings: string[] = [];
    const exampleDeList: string[] = [...deParsed.examples];
    const synonymsSet = new Set<string>();

    for (const s of primaryEntry?.senses ?? []) {
      if (s.definition) {
        enMeanings.push(cleanWiktionaryText(s.definition));
      }
      for (const ex of s.examples ?? []) {
        const cleanEx = cleanWiktionaryText(ex);
        if (cleanEx && exampleDeList.length < 3 && !exampleDeList.includes(cleanEx)) {
          exampleDeList.push(cleanEx);
        }
      }
      for (const syn of s.synonyms ?? []) {
        synonymsSet.add(syn);
      }
    }
    for (const syn of primaryEntry?.synonyms ?? []) {
      synonymsSet.add(syn);
    }

    // German definitions & German examples
    const germanDefinitions: string[] = [];
    for (const m of wiktDeData?.meanings ?? []) {
      for (const d of m.definitions ?? []) {
        if (d.definition) {
          germanDefinitions.push(cleanWiktionaryText(d.definition));
        }
        for (const ex of d.examples ?? []) {
          const cleanEx = cleanWiktionaryText(ex);
          if (cleanEx && exampleDeList.length < 3 && !exampleDeList.includes(cleanEx)) {
            exampleDeList.push(cleanEx);
          }
        }
      }
    }

    // Persian meaning from fa.wiktionary.org
    let faMeaning = '';
    let persianSource: 'wiktionary-fa' | 'ai-translated-gloss' = 'wiktionary-fa';
    if (faWiktData?.query?.pages) {
      const page = Object.values(faWiktData.query.pages)[0];
      faMeaning = extractPersianMeaningFromExtract(page?.extract ?? '');
    }

    const englishSummary = enMeanings.slice(0, 3).join('; ') || germanDefinitions[0] || resolvedWord;

    // If Persian Wiktionary lacks this entry, translate ONLY the verified English/German glosses
    if (!faMeaning) {
      const gtxFa = await translateToFarsiFallback(englishSummary);
      if (gtxFa) {
        faMeaning = gtxFa;
        persianSource = 'ai-translated-gloss';
      } else if (enMeanings.length > 0 || germanDefinitions.length > 0) {
        try {
          const ai = getGeminiClient();
          const glossRes = await ai.models.generateContent({
            model: MODEL_NAME,
            contents: `Translate this verified German dictionary gloss into concise natural Persian (1 short line, comma-separated equivalents only). Do not add commentary.
Word: "${resolvedWord}" (${pos})
Verified English/German gloss: "${englishSummary}"`,
            config: {
              thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            },
          });
          const translatedFa = (glossRes.text ?? '').trim();
          if (translatedFa && /[\u0600-\u06FF]/.test(translatedFa)) {
            faMeaning = translatedFa.slice(0, 180);
            persianSource = 'ai-translated-gloss';
          }
        } catch {
          // Fallback gracefully
        }
      }
    }

    const normalizedEntry = {
      id: `live:${resolvedWord.toLowerCase()}`,
      languageCode: 'de',
      word: resolvedWord,
      pos,
      cefr: 'B1',
      ipa: ipaText || `[${resolvedWord.toLowerCase()}]`,
      article: resolvedArticle,
      gender: resolvedGender,
      plural: resolvedPlural,
      genitiveSingular: resolvedGenitive,
      meanings: {
        fa: faMeaning || englishSummary,
        en: englishSummary,
        tr: englishSummary,
      },
      germanDefinitions: germanDefinitions.slice(0, 4),
      imageUrl: deParsed.imageUrl,
      audioUrl,
      synonyms: Array.from(synonymsSet).slice(0, 8),
      relatedWords: [],
      examples: exampleDeList.map((deEx) => ({
        de: deEx,
        fa: faMeaning || deEx,
        en: englishSummary,
        tr: englishSummary,
      })),
      tags: ['Live', 'Wiktionary', pos],
      sourceLabel: 'Wiktionary Live (CC BY-SA 4.0)',
      sourceUrl: `https://de.wiktionary.org/wiki/${encodeURIComponent(resolvedWord)}`,
      persianSource,
      isLiveLookup: true,
    };

    setCached(cacheKey, normalizedEntry);
    res.json({ entry: normalizedEntry, cached: false });
  });

  // 1. Fast Contextual Translation + Word-Family Variation Endpoint
  app.post('/api/v1/translation', async (req: AuthenticatedRequest, res: Response) => {
    const rateKey = req.uid ?? req.ip ?? 'unknown';
    if (!checkRateLimit(rateKey)) {
      res.status(429).json({ error: 'Rate limit exceeded. Please wait a moment.' });
      return;
    }

    const { text, sourceLang, targetLang } = req.body as {
      text?: string;
      sourceLang?: string;
      targetLang?: string;
    };

    if (!text || typeof text !== 'string' || text.trim().length === 0 || text.length > 1200) {
      res.status(400).json({ error: 'Invalid input text (1–1200 characters required).' });
      return;
    }
    if (!sourceLang || !targetLang || !LANG_NAMES[sourceLang] || !LANG_NAMES[targetLang]) {
      res.status(400).json({ error: 'Supported languages: de, fa, en.' });
      return;
    }

    const cacheKey = `tr2:${sourceLang}:${targetLang}:${text.trim()}`;
    const cached = getCached<{
      translatedText: string;
      alternatives: string[];
      grammarNote: string;
      wordFamily: unknown[];
    }>(cacheKey);
    if (cached) {
      res.json({ ...cached, provider: 'gemini-cached' });
      return;
    }

    try {
      const ai = getGeminiClient();
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: `Translate this ${LANG_NAMES[sourceLang]} text naturally into ${LANG_NAMES[targetLang]}.
Also list up to 4 German word-family variations (Wortfamilie: Substantiv with definite article der/die/das and plural form, Verb, Adjektiv, Adverb) for the main German concept/word in the query.
Keep explanations concise.

Text: "${text.trim()}"`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          systemInstruction:
            'You are Wortiva, a fast multilingual German linguist (German, Persian, English). Never invent non-existent German words, articles, or plurals. For every German Substantiv in wordFamily, always provide its exact article (der, die, or das) and plural (e.g. "die Häuser"). Output strictly valid JSON.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              translatedText: { type: Type.STRING },
              alternatives: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              grammarNote: { type: Type.STRING },
              wordFamily: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    word: { type: Type.STRING },
                    pos: { type: Type.STRING },
                    article: { type: Type.STRING },
                    plural: { type: Type.STRING },
                    cefr: { type: Type.STRING },
                    fa: { type: Type.STRING },
                    en: { type: Type.STRING },
                  },
                  required: ['word', 'pos', 'fa', 'en'],
                },
              },
            },
            required: ['translatedText', 'alternatives', 'grammarNote', 'wordFamily'],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim()) as {
        translatedText?: string;
        alternatives?: string[];
        grammarNote?: string;
        wordFamily?: Array<{
          word: string;
          pos: string;
          article?: string;
          plural?: string;
          cefr?: string;
          fa: string;
          en: string;
          tr?: string;
        }>;
      };

      const normalizedFamily = Array.isArray(parsed.wordFamily)
        ? parsed.wordFamily.slice(0, 6).map((item) => {
            const rawArt = item.article?.toLowerCase();
            const article =
              rawArt === 'der' || rawArt === 'die' || rawArt === 'das'
                ? rawArt
                : undefined;
            return {
              word: item.word,
              article,
              plural: item.plural || undefined,
              pos:
                item.pos === 'Verb' ||
                item.pos === 'Adjektiv' ||
                item.pos === 'Adverb' ||
                item.pos === 'Substantiv'
                  ? item.pos
                  : 'Substantiv',
              cefr:
                item.cefr === 'A1' ||
                item.cefr === 'A2' ||
                item.cefr === 'B1' ||
                item.cefr === 'B2' ||
                item.cefr === 'C1'
                  ? item.cefr
                  : 'B1',
              meanings: {
                fa: item.fa ?? '',
                en: item.en ?? '',
                tr: item.tr ?? item.en ?? '',
              },
            };
          })
        : [];

      const payload = {
        translatedText: parsed.translatedText ?? '',
        alternatives: Array.isArray(parsed.alternatives) ? parsed.alternatives.slice(0, 3) : [],
        grammarNote: parsed.grammarNote ?? '',
        wordFamily: normalizedFamily,
      };
      setCached(cacheKey, payload);
      res.json({ ...payload, provider: 'gemini-live' });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Translation request failed.';
      res.status(502).json({ error: message });
    }
  });

  // 2. Grammar Deep Explanation Endpoint
  app.post('/api/v1/grammar/explain', async (req: AuthenticatedRequest, res: Response) => {
    const rateKey = req.uid ?? req.ip ?? 'unknown';
    if (!checkRateLimit(rateKey)) {
      res.status(429).json({ error: 'Rate limit exceeded. Please wait a moment.' });
      return;
    }

    const { sentence, analysisContext, targetLang = 'de' } = req.body as {
      sentence?: string;
      analysisContext?: unknown;
      targetLang?: string;
    };

    if (!sentence || typeof sentence !== 'string' || sentence.length > 600) {
      res.status(400).json({ error: 'Invalid German sentence.' });
      return;
    }

    const explanationLang = LANG_NAMES[targetLang] ?? 'German (Deutsch)';
    const cacheKey = `exp:${targetLang}:${sentence.trim()}`;
    const cached = getCached<{ explanation: string; keyRule: string; tip: string }>(cacheKey);
    if (cached) {
      res.json({ ...cached, cached: true });
      return;
    }

    try {
      const ai = getGeminiClient();
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: `Explain the German grammar of this sentence in ${explanationLang}.
Use the deterministic linguistic analysis below as your ground-truth reference; do NOT contradict verified cases/genders, and explicitly mention any uncertainty if unknown words exist.

Sentence: "${sentence.trim()}"
Deterministic Analysis:
${JSON.stringify(analysisContext ?? {}, null, 2)}`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          systemInstruction:
            'You are Wortiva’s German Grammar Educator. Keep explanations clear, pedagogical, and grounded in the provided linguistic parse. Write in the requested explanation language while keeping German examples in German.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              explanation: { type: Type.STRING },
              keyRule: { type: Type.STRING },
              tip: { type: Type.STRING },
            },
            required: ['explanation', 'keyRule', 'tip'],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim()) as {
        explanation?: string;
        keyRule?: string;
        tip?: string;
      };
      const payload = {
        explanation: parsed.explanation ?? '',
        keyRule: parsed.keyRule ?? '',
        tip: parsed.tip ?? '',
      };
      setCached(cacheKey, payload);
      res.json({ ...payload, cached: false });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Grammar explanation failed.';
      res.status(502).json({ error: message });
    }
  });

  // 3. AI German Tutor Endpoint
  app.post('/api/v1/ai/tutor', async (req: AuthenticatedRequest, res: Response) => {
    const rateKey = req.uid ?? req.ip ?? 'unknown';
    if (!checkRateLimit(rateKey)) {
      res.status(429).json({ error: 'Rate limit exceeded. Please wait a moment.' });
      return;
    }

    const { question, explanationLang = 'de', linguisticContext, history } = req.body as {
      question?: string;
      explanationLang?: string;
      linguisticContext?: unknown;
      history?: Array<{ role: string; content: string }>;
    };

    if (!question || typeof question !== 'string' || question.trim().length === 0 || question.length > 1500) {
      res.status(400).json({ error: 'Please enter a question (1–1500 characters).' });
      return;
    }

    const langLabel = LANG_NAMES[explanationLang] ?? 'German (Deutsch)';

    try {
      const ai = getGeminiClient();
      const recentHistory = Array.isArray(history)
        ? history.slice(-6).map((m) => `${m.role === 'user' ? 'Learner' : 'Tutor'}: ${m.content}`).join('\n')
        : '';

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: `Answer the learner's German language question clearly in ${langLabel}.
${recentHistory ? `Recent conversation:\n${recentHistory}\n\n` : ''}Learner question: "${question.trim()}"
${linguisticContext ? `\nStructured deterministic linguistic facts detected from query:\n${JSON.stringify(linguisticContext, null, 2)}` : ''}`,
        config: {
          systemInstruction: `You are Wortiva AI Tutor, an expert German teacher fluent in Persian (فارسی), English, and German.
- Always respond in ${langLabel}, keeping German example sentences in German.
- Respect any structured linguistic facts provided; never fabricate dictionary genders or irregular forms.
- Provide practical, memorable examples.`,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              answer: { type: Type.STRING },
              examples: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    de: { type: Type.STRING },
                    translation: { type: Type.STRING },
                  },
                  required: ['de', 'translation'],
                },
              },
              grammarTip: { type: Type.STRING },
            },
            required: ['answer', 'examples', 'grammarTip'],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim()) as {
        answer?: string;
        examples?: Array<{ de: string; translation: string }>;
        grammarTip?: string;
      };

      res.json({
        answer: parsed.answer ?? '',
        examples: Array.isArray(parsed.examples) ? parsed.examples.slice(0, 5) : [],
        grammarTip: parsed.grammarTip ?? '',
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'AI Tutor request failed.';
      res.status(502).json({ error: message });
    }
  });

  // Mount Vite middleware in development or serve static dist in production
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Wortiva server running at http://localhost:${PORT}`);
  });
}

startServer();
