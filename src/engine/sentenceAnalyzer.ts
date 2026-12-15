import { GERMAN_LEXICON, lookupLexiconWord } from '../data/germanLexicon';
import type {
  AnalyzedToken,
  CEFRLevel,
  GermanArticle,
  GermanCase,
  GermanGender,
  PartOfSpeech,
  SentenceAnalysisResult,
  SentenceStructureNode,
  TranslationLanguage,
} from '../types/linguistics';

interface PronounSpec {
  lemma: string;
  grammaticalCase: GermanCase;
  person: '1.' | '2.' | '3.';
  number: 'Singular' | 'Plural';
  gender?: GermanGender;
}

const PRONOUN_MAP: Record<string, PronounSpec> = {
  ich: { lemma: 'ich', grammaticalCase: 'Nominativ', person: '1.', number: 'Singular' },
  mich: { lemma: 'ich', grammaticalCase: 'Akkusativ', person: '1.', number: 'Singular' },
  mir: { lemma: 'ich', grammaticalCase: 'Dativ', person: '1.', number: 'Singular' },
  du: { lemma: 'du', grammaticalCase: 'Nominativ', person: '2.', number: 'Singular' },
  dich: { lemma: 'du', grammaticalCase: 'Akkusativ', person: '2.', number: 'Singular' },
  dir: { lemma: 'du', grammaticalCase: 'Dativ', person: '2.', number: 'Singular' },
  er: { lemma: 'er', grammaticalCase: 'Nominativ', person: '3.', number: 'Singular', gender: 'Maskulin' },
  ihn: { lemma: 'er', grammaticalCase: 'Akkusativ', person: '3.', number: 'Singular', gender: 'Maskulin' },
  ihm: { lemma: 'er', grammaticalCase: 'Dativ', person: '3.', number: 'Singular', gender: 'Maskulin' },
  sie: { lemma: 'sie', grammaticalCase: 'Nominativ', person: '3.', number: 'Singular', gender: 'Feminin' },
  ihr: { lemma: 'ihr', grammaticalCase: 'Nominativ', person: '2.', number: 'Plural' },
  es: { lemma: 'es', grammaticalCase: 'Nominativ', person: '3.', number: 'Singular', gender: 'Neutrum' },
  wir: { lemma: 'wir', grammaticalCase: 'Nominativ', person: '1.', number: 'Plural' },
  uns: { lemma: 'wir', grammaticalCase: 'Akkusativ', person: '1.', number: 'Plural' },
  euch: { lemma: 'ihr', grammaticalCase: 'Akkusativ', person: '2.', number: 'Plural' },
  ihnen: { lemma: 'sie (Pl.)', grammaticalCase: 'Dativ', person: '3.', number: 'Plural' },
  man: { lemma: 'man', grammaticalCase: 'Nominativ', person: '3.', number: 'Singular' },
};

interface ArticleCandidate {
  lemma: string;
  possibleCases: GermanCase[];
  possibleGenders: Array<GermanGender | 'Plural'>;
}

const ARTICLE_MAP: Record<string, ArticleCandidate> = {
  der: { lemma: 'der', possibleCases: ['Nominativ', 'Dativ', 'Genitiv'], possibleGenders: ['Maskulin', 'Feminin', 'Plural'] },
  die: { lemma: 'der', possibleCases: ['Nominativ', 'Akkusativ'], possibleGenders: ['Feminin', 'Plural'] },
  das: { lemma: 'der', possibleCases: ['Nominativ', 'Akkusativ'], possibleGenders: ['Neutrum'] },
  den: { lemma: 'der', possibleCases: ['Akkusativ', 'Dativ'], possibleGenders: ['Maskulin', 'Plural'] },
  dem: { lemma: 'der', possibleCases: ['Dativ'], possibleGenders: ['Maskulin', 'Neutrum'] },
  des: { lemma: 'der', possibleCases: ['Genitiv'], possibleGenders: ['Maskulin', 'Neutrum'] },
  ein: { lemma: 'ein', possibleCases: ['Nominativ', 'Akkusativ'], possibleGenders: ['Maskulin', 'Neutrum'] },
  eine: { lemma: 'ein', possibleCases: ['Nominativ', 'Akkusativ'], possibleGenders: ['Feminin'] },
  einen: { lemma: 'ein', possibleCases: ['Akkusativ'], possibleGenders: ['Maskulin'] },
  einem: { lemma: 'ein', possibleCases: ['Dativ'], possibleGenders: ['Maskulin', 'Neutrum'] },
  einer: { lemma: 'ein', possibleCases: ['Dativ', 'Genitiv'], possibleGenders: ['Feminin'] },
  eines: { lemma: 'ein', possibleCases: ['Genitiv'], possibleGenders: ['Maskulin', 'Neutrum'] },
  mein: { lemma: 'mein', possibleCases: ['Nominativ', 'Akkusativ'], possibleGenders: ['Maskulin', 'Neutrum'] },
  meine: { lemma: 'mein', possibleCases: ['Nominativ', 'Akkusativ'], possibleGenders: ['Feminin', 'Plural'] },
  meinen: { lemma: 'mein', possibleCases: ['Akkusativ', 'Dativ'], possibleGenders: ['Maskulin', 'Plural'] },
  meinem: { lemma: 'mein', possibleCases: ['Dativ'], possibleGenders: ['Maskulin', 'Neutrum'] },
  meiner: { lemma: 'mein', possibleCases: ['Dativ', 'Genitiv'], possibleGenders: ['Feminin'] },
  kein: { lemma: 'kein', possibleCases: ['Nominativ', 'Akkusativ'], possibleGenders: ['Maskulin', 'Neutrum'] },
  keine: { lemma: 'kein', possibleCases: ['Nominativ', 'Akkusativ'], possibleGenders: ['Feminin', 'Plural'] },
  keinen: { lemma: 'kein', possibleCases: ['Akkusativ', 'Dativ'], possibleGenders: ['Maskulin', 'Plural'] },
  keinem: { lemma: 'kein', possibleCases: ['Dativ'], possibleGenders: ['Maskulin', 'Neutrum'] },
};

const PREPOSITION_CASES: Record<string, GermanCase[]> = {
  mit: ['Dativ'],
  nach: ['Dativ'],
  aus: ['Dativ'],
  bei: ['Dativ'],
  seit: ['Dativ'],
  von: ['Dativ'],
  zu: ['Dativ'],
  zum: ['Dativ'],
  zur: ['Dativ'],
  für: ['Akkusativ'],
  durch: ['Akkusativ'],
  gegen: ['Akkusativ'],
  ohne: ['Akkusativ'],
  um: ['Akkusativ'],
  in: ['Dativ', 'Akkusativ'],
  im: ['Dativ'],
  ins: ['Akkusativ'],
  an: ['Dativ', 'Akkusativ'],
  am: ['Dativ'],
  auf: ['Dativ', 'Akkusativ'],
  über: ['Dativ', 'Akkusativ'],
  unter: ['Dativ', 'Akkusativ'],
  vor: ['Dativ', 'Akkusativ'],
  hinter: ['Dativ', 'Akkusativ'],
  neben: ['Dativ', 'Akkusativ'],
  zwischen: ['Dativ', 'Akkusativ'],
  wegen: ['Genitiv'],
  trotz: ['Genitiv'],
  während: ['Genitiv'],
};

const SUBORDINATING_CONJUNCTIONS = new Set(['weil', 'dass', 'obwohl', 'wenn', 'als', 'damit', 'ob', 'bevor', 'nachdem']);
const COORDINATING_CONJUNCTIONS = new Set(['und', 'aber', 'oder', 'denn', 'sondern']);

const ADVERB_WORDS = new Set([
  'gestern', 'heute', 'morgen', 'immer', 'oft', 'manchmal', 'nie', 'sehr', 'gern', 'gerne',
  'hier', 'dort', 'zusammen', 'früh', 'spät', 'pünktlich', 'endlich', 'schnell', 'fließend', 'nicht',
]);

const AUXILIARY_FORMS: Record<string, { lemma: 'haben' | 'sein' | 'werden'; person?: '1.' | '2.' | '3.'; tense: 'Präsens' | 'Präteritum' }> = {
  habe: { lemma: 'haben', person: '1.', tense: 'Präsens' },
  hast: { lemma: 'haben', person: '2.', tense: 'Präsens' },
  hat: { lemma: 'haben', person: '3.', tense: 'Präsens' },
  haben: { lemma: 'haben', person: '1.', tense: 'Präsens' },
  habt: { lemma: 'haben', person: '2.', tense: 'Präsens' },
  hatte: { lemma: 'haben', person: '1.', tense: 'Präteritum' },
  hattest: { lemma: 'haben', person: '2.', tense: 'Präteritum' },
  hatten: { lemma: 'haben', person: '1.', tense: 'Präteritum' },
  bin: { lemma: 'sein', person: '1.', tense: 'Präsens' },
  bist: { lemma: 'sein', person: '2.', tense: 'Präsens' },
  ist: { lemma: 'sein', person: '3.', tense: 'Präsens' },
  sind: { lemma: 'sein', person: '1.', tense: 'Präsens' },
  seid: { lemma: 'sein', person: '2.', tense: 'Präsens' },
  war: { lemma: 'sein', person: '1.', tense: 'Präteritum' },
  warst: { lemma: 'sein', person: '2.', tense: 'Präteritum' },
  waren: { lemma: 'sein', person: '1.', tense: 'Präteritum' },
  werde: { lemma: 'werden', person: '1.', tense: 'Präsens' },
  wirst: { lemma: 'werden', person: '2.', tense: 'Präsens' },
  wird: { lemma: 'werden', person: '3.', tense: 'Präsens' },
  werden: { lemma: 'werden', person: '1.', tense: 'Präsens' },
};

export function detectLanguageDeterministic(text: string): TranslationLanguage {
  const trimmed = text.trim();
  if (!trimmed) return 'de';

  // Persian/Arabic Unicode block
  if (/[\u0600-\u06FF]/.test(trimmed)) {
    return 'fa';
  }

  // Turkish-specific characters (ğ, ş, ı, İ)
  if (/[ğĞşŞıİ]/.test(trimmed)) {
    return 'tr';
  }

  // German-specific characters (ä, ö, ü, ß) — Turkish also has ö/ü, so exclude ç
  if (/[äÄß]/.test(trimmed)) {
    return 'de';
  }
  if (/[çÇ]/.test(trimmed)) {
    return 'tr';
  }

  const lowerWords = trimmed.toLowerCase().split(/\s+/);
  const deMarkers = ['ich', 'du', 'der', 'die', 'das', 'ein', 'eine', 'und', 'ist', 'habe', 'nicht', 'mit', 'für', 'zu'];
  const enMarkers = ['the', 'is', 'are', 'i', 'you', 'and', 'with', 'for', 'this', 'that', 'yesterday', 'have'];
  const trMarkers = ['ben', 'sen', 'bir', 've', 'ile', 'için', 'bu', 'değil', 'var', 'yok', 'dün', 'güzel'];

  let deScore = 0;
  let enScore = 0;
  let trScore = 0;

  for (const w of lowerWords) {
    const clean = w.replace(/[.,!?;:]/g, '');
    if (deMarkers.includes(clean)) deScore += 1;
    if (enMarkers.includes(clean)) enScore += 1;
    if (trMarkers.includes(clean)) trScore += 1;
  }

  if (trScore > deScore && trScore > enScore) return 'tr';
  if (enScore > deScore && enScore > trScore) return 'en';
  return 'de';
}

function tokenizeSentence(sentence: string): string[] {
  const matches = sentence.match(/[A-Za-zÄÖÜäöüß]+(?:-[A-Za-zÄÖÜäöüß]+)*|[.,!?;:]/g);
  return matches ?? [];
}

function stripAdjectiveEnding(word: string): string {
  const lower = word.toLowerCase();
  for (const suffix of ['en', 'em', 'er', 'es', 'e']) {
    if (lower.endsWith(suffix) && lower.length > suffix.length + 2) {
      const stem = lower.slice(0, -suffix.length);
      if (lookupLexiconWord(stem)) return stem;
    }
  }
  return lower;
}

export function analyzeGermanSentence(sentenceInput: string): SentenceAnalysisResult {
  const sentence = sentenceInput.trim();
  const rawTokens = tokenizeSentence(sentence);
  const tokens: AnalyzedToken[] = [];
  const uncertaintyNotes: string[] = [];

  // First pass: check clause verbs & auxiliary presence
  const lowerTokens = rawTokens.map((t) => t.toLowerCase());
  const hasSubordinator = lowerTokens.some((t) => SUBORDINATING_CONJUNCTIONS.has(t));
  const isQuestion = sentence.endsWith('?');

  let auxIndex = -1;
  let auxLemma: 'haben' | 'sein' | 'werden' | undefined;
  let participlesFound: number[] = [];
  let activeVerbValency: GermanCase | undefined;

  rawTokens.forEach((surface, idx) => {
    const lower = surface.toLowerCase();
    if (AUXILIARY_FORMS[lower] && auxIndex === -1) {
      auxIndex = idx;
      auxLemma = AUXILIARY_FORMS[lower].lemma;
    }
    const lex = lookupLexiconWord(surface);
    if (lex?.conjugation) {
      if (lex.conjugation.partizipII.toLowerCase() === lower) {
        participlesFound.push(idx);
      }
      if (lex.conjugation.governedCase && lex.conjugation.governedCase !== 'Reflexiv' && lex.conjugation.governedCase !== 'Präpositional') {
        activeVerbValency = lex.conjugation.governedCase;
      }
    } else if (/^ge[a-zäöüß]+(en|t)$/.test(lower)) {
      participlesFound.push(idx);
    }
  });

  const isPerfekt = auxIndex !== -1 && (auxLemma === 'haben' || auxLemma === 'sein') && participlesFound.length > 0;
  const isFutur = auxIndex !== -1 && auxLemma === 'werden';

  // Track preposition context & determiner case
  let activePrepCase: GermanCase | null = null;
  let pendingPhraseCase: GermanCase | null = null;
  let pendingPhraseGender: GermanGender | undefined;
  let subjectFound = false;

  rawTokens.forEach((surface, idx) => {
    if (/^[.,!?;:]$/.test(surface)) {
      tokens.push({
        index: idx,
        surface,
        lemma: surface,
        pos: 'Satzzeichen',
        syntacticRole: 'Satzzeichen',
        confidence: 'high',
      });
      if (surface === ',') {
        activePrepCase = null;
        pendingPhraseCase = null;
        pendingPhraseGender = undefined;
      }
      return;
    }

    const lower = surface.toLowerCase();
    const lex = lookupLexiconWord(surface);

    // 1. Subordinating / coordinating conjunction
    if (SUBORDINATING_CONJUNCTIONS.has(lower) || COORDINATING_CONJUNCTIONS.has(lower)) {
      activePrepCase = null;
      pendingPhraseCase = null;
      tokens.push({
        index: idx,
        surface,
        lemma: lower,
        pos: 'Konjunktion',
        syntacticRole: 'Konjunktion',
        confidence: 'high',
        dictionaryId: lex?.id,
      });
      return;
    }

    // 2. Preposition
    if (PREPOSITION_CASES[lower]) {
      const governed = PREPOSITION_CASES[lower];
      activePrepCase = governed[0];
      pendingPhraseCase = governed[0];
      tokens.push({
        index: idx,
        surface,
        lemma: lower,
        pos: 'Präposition',
        grammaticalCase: governed[0],
        syntacticRole: 'Präpositionalphrase',
        confidence: governed.length === 1 ? 'high' : 'medium',
        dictionaryId: lex?.id,
        note: governed.length > 1
          ? `Wechselpräposition (${governed.join(' / ')})`
          : `Verlangt ${governed[0]}`,
      });
      return;
    }

    // 3. Pronoun
    if (PRONOUN_MAP[lower]) {
      const p = PRONOUN_MAP[lower];
      const resolvedCase: GermanCase =
        activePrepCase ??
        (lower === 'sie' && subjectFound ? 'Akkusativ' : p.grammaticalCase);
      const isSubj = resolvedCase === 'Nominativ' && !subjectFound;
      if (isSubj) subjectFound = true;
      activePrepCase = null;

      tokens.push({
        index: idx,
        surface,
        lemma: p.lemma,
        pos: 'Pronomen',
        grammaticalCase: resolvedCase,
        person: p.person,
        number: p.number,
        gender: p.gender,
        syntacticRole: isSubj ? 'Subjekt' : resolvedCase === 'Dativ' ? 'Indirektes Objekt' : 'Direktes Objekt',
        confidence: 'high',
      });
      return;
    }

    // 4. Article / Determiner
    if (ARTICLE_MAP[lower]) {
      const art = ARTICLE_MAP[lower];
      let resolvedCase: GermanCase = art.possibleCases[0];

      if (activePrepCase && art.possibleCases.includes(activePrepCase)) {
        resolvedCase = activePrepCase;
      } else if (lower === 'einen' || lower === 'den' && !art.possibleGenders.includes('Plural')) {
        resolvedCase = 'Akkusativ';
      } else if (lower === 'dem' || lower === 'einem' || lower === 'meinem' || lower === 'keinem') {
        resolvedCase = 'Dativ';
      } else if (lower === 'des' || lower === 'eines') {
        resolvedCase = 'Genitiv';
      } else if (subjectFound && activeVerbValency && art.possibleCases.includes(activeVerbValency)) {
        resolvedCase = activeVerbValency;
      } else if (subjectFound && art.possibleCases.includes('Akkusativ')) {
        resolvedCase = 'Akkusativ';
      }

      // Peek ahead for noun gender if available
      let inferredGender: GermanGender | undefined =
        art.possibleGenders.find((g): g is GermanGender => g !== 'Plural');
      for (let look = idx + 1; look < Math.min(idx + 4, rawTokens.length); look++) {
        const nextLex = lookupLexiconWord(rawTokens[look]);
        if (nextLex?.pos === 'Substantiv' && nextLex.gender) {
          inferredGender = nextLex.gender;
          break;
        }
      }

      pendingPhraseCase = resolvedCase;
      pendingPhraseGender = inferredGender;

      tokens.push({
        index: idx,
        surface,
        lemma: art.lemma,
        pos: 'Artikel',
        grammaticalCase: resolvedCase,
        gender: inferredGender,
        syntacticRole: 'Artikel',
        confidence: art.possibleCases.length === 1 ? 'high' : 'medium',
      });
      return;
    }

    // 5. Auxiliary verb (when Perfekt or Futur, or standalone copula)
    if (AUXILIARY_FORMS[lower]) {
      const aux = AUXILIARY_FORMS[lower];
      const isAuxInBracket = isPerfekt || isFutur;
      tokens.push({
        index: idx,
        surface,
        lemma: aux.lemma,
        pos: isAuxInBracket ? 'Hilfsverb' : 'Verb',
        person: aux.person,
        tense: aux.tense,
        syntacticRole: isAuxInBracket ? 'Hilfsverb' : 'Verb',
        confidence: 'high',
        dictionaryId: lex?.id,
      });
      return;
    }

    // 6. Participle II
    if (participlesFound.includes(idx)) {
      const verbLex = GERMAN_LEXICON.find(
        (e) => e.conjugation && e.conjugation.partizipII.toLowerCase() === lower
      );
      tokens.push({
        index: idx,
        surface,
        lemma: verbLex?.word ?? lower,
        pos: 'Partizip II',
        tense: 'Partizip II',
        syntacticRole: 'Partizip II',
        confidence: verbLex ? 'high' : 'medium',
        dictionaryId: verbLex?.id,
      });
      return;
    }

    // 7. Known Verb / Modalverb from lexicon
    if (lex && (lex.pos === 'Verb' || lex.pos === 'Modalverb' || lex.pos === 'Hilfsverb')) {
      const isInf = lower === lex.word.toLowerCase();
      tokens.push({
        index: idx,
        surface,
        lemma: lex.word,
        pos: lex.pos,
        tense: isInf ? 'Infinitiv' : 'Präsens',
        syntacticRole: lex.pos === 'Modalverb' ? 'Modalverb' : 'Verb',
        confidence: 'high',
        dictionaryId: lex.id,
      });
      return;
    }

    // 8. Adverb
    if (ADVERB_WORDS.has(lower) || lex?.pos === 'Adverb') {
      tokens.push({
        index: idx,
        surface,
        lemma: lex?.word ?? lower,
        pos: 'Adverb',
        syntacticRole: 'Adverbial',
        confidence: 'high',
        dictionaryId: lex?.id,
      });
      return;
    }

    // 9. Adjective (including inflected -en/-e/-es/-er/-em forms)
    const adjStem = stripAdjectiveEnding(surface);
    const adjLex = lex?.pos === 'Adjektiv' ? lex : lookupLexiconWord(adjStem);
    if (adjLex?.pos === 'Adjektiv') {
      tokens.push({
        index: idx,
        surface,
        lemma: adjLex.word,
        pos: 'Adjektiv',
        grammaticalCase: pendingPhraseCase ?? undefined,
        gender: pendingPhraseGender,
        syntacticRole: 'Attribut',
        confidence: 'high',
        dictionaryId: adjLex.id,
        note: pendingPhraseCase ? `Adjektivdeklination (${pendingPhraseCase})` : undefined,
      });
      return;
    }

    // 10. Noun (Substantiv): lexicon match OR German capitalization heuristic (not sentence-initial)
    if (lex?.pos === 'Substantiv') {
      const isPlural = lex.plural && lex.plural.replace(/^die\s+/i, '').toLowerCase() === lower;
      const resolvedCase: GermanCase =
        pendingPhraseCase ??
        activePrepCase ??
        (!subjectFound ? 'Nominativ' : activeVerbValency ?? 'Akkusativ');

      let role: AnalyzedToken['syntacticRole'] = 'Direktes Objekt';
      if (activePrepCase) {
        role = 'Präpositionalphrase';
      } else if (resolvedCase === 'Nominativ' && !subjectFound) {
        role = 'Subjekt';
        subjectFound = true;
      } else if (resolvedCase === 'Dativ') {
        role = 'Indirektes Objekt';
      } else if (resolvedCase === 'Genitiv') {
        role = 'Genitivattribut';
      }

      activePrepCase = null;
      pendingPhraseCase = null;
      pendingPhraseGender = undefined;

      tokens.push({
        index: idx,
        surface,
        lemma: lex.word,
        pos: 'Substantiv',
        gender: lex.gender,
        article: lex.article,
        number: isPlural ? 'Plural' : 'Singular',
        grammaticalCase: resolvedCase,
        syntacticRole: role,
        confidence: 'high',
        dictionaryId: lex.id,
      });
      return;
    }

    // Fallback for unknown words (never fabricate certainty!)
    const looksLikeNoun = idx > 0 && /^[A-ZÄÖÜ]/.test(surface);
    const fallbackPos: PartOfSpeech = looksLikeNoun ? 'Substantiv' : 'Partikel';
    const resolvedCase = pendingPhraseCase ?? activePrepCase ?? undefined;

    uncertaintyNotes.push(
      `„${surface}“ ist nicht im lokalen Kernwortschatz enthalten — ${looksLikeNoun ? 'Großschreibung deutet auf ein Substantiv hin.' : 'Wortart geschätzt; KI-Vertiefung empfohlen.'}`
    );

    activePrepCase = null;
    pendingPhraseCase = null;

    tokens.push({
      index: idx,
      surface,
      lemma: looksLikeNoun ? surface : lower,
      pos: fallbackPos,
      grammaticalCase: resolvedCase,
      gender: pendingPhraseGender,
      syntacticRole: looksLikeNoun
        ? resolvedCase === 'Dativ'
          ? 'Indirektes Objekt'
          : resolvedCase === 'Nominativ' && !subjectFound
            ? 'Subjekt'
            : 'Direktes Objekt'
        : 'Unbestimmt',
      confidence: 'uncertain',
    });
  });

  // Build sentence structure tree nodes
  const structureNodes: SentenceStructureNode[] = [];
  const subjTokens = tokens.filter((t) => t.syntacticRole === 'Subjekt');
  if (subjTokens.length > 0) {
    structureNodes.push({
      id: 'node-subj',
      roleLabel: 'Subjekt',
      tokens: subjTokens.map((t) => t.surface),
      grammaticalCase: 'Nominativ',
      categoryColor: 'subject',
      detail: 'Nominativ · Handlungsträger',
    });
  }

  const verbTokens = tokens.filter(
    (t) => t.syntacticRole === 'Verb' || t.syntacticRole === 'Hilfsverb' || t.syntacticRole === 'Modalverb' || t.syntacticRole === 'Partizip II'
  );
  if (verbTokens.length > 0) {
    structureNodes.push({
      id: 'node-verb',
      roleLabel: isPerfekt ? 'Verb (Satzklammer)' : 'Prädikat / Verb',
      tokens: verbTokens.map((t) => t.surface),
      categoryColor: 'verb',
      detail: isPerfekt ? 'Hilfsverb (Pos. 2) + Partizip II (Satzende)' : 'Finites Verb',
    });
  }

  const advTokens = tokens.filter((t) => t.syntacticRole === 'Adverbial');
  if (advTokens.length > 0) {
    structureNodes.push({
      id: 'node-adv',
      roleLabel: 'Adverbial',
      tokens: advTokens.map((t) => t.surface),
      categoryColor: 'adverbial',
      detail: 'Zeit-, Orts- oder Artangabe',
    });
  }

  const objTokens = tokens.filter(
    (t) =>
      t.syntacticRole === 'Direktes Objekt' ||
      t.syntacticRole === 'Indirektes Objekt' ||
      t.syntacticRole === 'Artikel' ||
      t.syntacticRole === 'Attribut' ||
      t.syntacticRole === 'Präpositionalphrase'
  );
  if (objTokens.length > 0) {
    const firstNounOrPron = objTokens.find(
      (t) => t.pos === 'Substantiv' || t.pos === 'Pronomen' || t.pos === 'Artikel'
    );
    const objCase = firstNounOrPron?.grammaticalCase ?? 'Akkusativ';
    structureNodes.push({
      id: 'node-obj',
      roleLabel: objCase === 'Dativ' ? 'Dativ-Ergänzung' : 'Objekt / Phrase',
      tokens: objTokens.map((t) => t.surface),
      grammaticalCase: objCase,
      categoryColor: 'object',
      detail: `${objCase} · Verbergänzung`,
    });
  }

  const tenseLabel = isPerfekt
    ? 'Perfekt'
    : isFutur
      ? 'Futur I'
      : tokens.some((t) => t.tense === 'Präteritum')
        ? 'Präteritum'
        : 'Präsens';

  const clauseType = isQuestion
    ? 'Fragesatz'
    : hasSubordinator
      ? 'Satzgefüge (Hauptsatz + Nebensatz)'
      : 'Hauptsatz (Verb auf Position 2)';

  const unknownCount = tokens.filter((t) => t.confidence === 'uncertain').length;
  const overallConfidence: SentenceAnalysisResult['overallConfidence'] =
    unknownCount === 0 ? 'high' : unknownCount <= 2 ? 'medium' : 'low';

  const estimatedLevel: CEFRLevel = hasSubordinator ? 'B1' : isPerfekt ? 'B1' : 'A1';

  const ruleExplanation = isPerfekt
    ? {
        de: `Dieser Satz verwendet das Perfekt (${auxLemma} + Partizip II). Im deutschen Hauptsatz bildet das Hilfsverb auf Position 2 mit dem Partizip II am Satzende eine Satzklammer.`,
        fa: `این جمله از زمان ماضی نقلی (Perfekt) با فعل کمکی «${auxLemma}» و صفت مفعولی (Partizip II) استفاده می‌کند. در آلمانی فعل کمکی در جایگاه دوم و Partizip II در انتهای جمله می‌آید (ساختار کمان فعلی).`,
        en: `This sentence uses the Perfekt tense (${auxLemma} + Partizip II). The conjugated auxiliary sits in position 2 while the past participle closes the sentence bracket (Satzklammer) at the end.`,
        tr: `Bu cümlede Perfekt zamanı (${auxLemma} + Partizip II) kullanılmıştır. Çekimli yardımcı fiil 2. sırada, Partizip II ise cümlenin en sonunda yer alır.`,
      }
    : hasSubordinator
      ? {
          de: 'Eine unterordnende Konjunktion (z. B. weil, dass, obwohl) leitet einen Nebensatz ein: das konjugierte Verb wandert ans Nebensatz-Ende.',
          fa: 'حرف ربط پیرو (مانند weil، dass، obwohl) یک جمله‌واره پیرو می‌سازد و فعل صرف‌شده را به انتهای آن می‌فرستد.',
          en: 'A subordinating conjunction introduces a dependent clause, pushing the conjugated finite verb to the very end of that clause.',
          tr: 'Yan cümle bağlacı (weil, dass vb.) çekimli fiili yan cümlenin en sonuna gönderir.',
        }
      : activeVerbValency === 'Dativ'
        ? {
            de: 'Das Verb verlangt hier ein Dativ-Objekt (z. B. helfen + Dativ). Darum ändert sich „der Mann“ zu „dem Mann“.',
            fa: 'فعل این جمله مفعولِ برایی (Dativ) می‌خواهد (مثلاً helfen + Dativ). به همین دلیل حرف تعریف از der به dem تغییر می‌کند.',
            en: 'The governing verb requires a Dativ object (e.g., helfen + Dativ), shifting masculine/neuter articles to dem/einem.',
            tr: 'Yüklem Dativ nesne gerektirir (ör. helfen + Dativ); bu yüzden artikel dem biçimine dönüşür.',
          }
        : {
            de: 'Aussagesatz im Deutschen: Das konjugierte Verb steht immer an zweiter Satzglied-Position (V2-Regel).',
            fa: 'جمله خبری استاندارد در آلمانی: فعل صرف‌شده همیشه در جایگاه دوم جمله (قاعده V2) قرار می‌گیرد.',
            en: 'Standard German declarative clause: the conjugated verb occupies the second syntactic slot (V2 word-order rule).',
            tr: 'Standart Almanca kurallı cümle: çekimli fiil her zaman ikinci öge konumunda (V2 kuralı) bulunur.',
          };

  return {
    sentence,
    tokens,
    tense: tenseLabel,
    clauseType,
    estimatedLevel,
    overallConfidence,
    uncertaintyNotes,
    structureNodes,
    ruleExplanation,
    detectedVerb: isPerfekt
      ? {
          infinitive: tokens.find((t) => t.pos === 'Partizip II')?.lemma ?? '',
          auxiliary: auxLemma === 'sein' ? 'sein' : 'haben',
          partizipII: tokens.find((t) => t.pos === 'Partizip II')?.surface,
        }
      : undefined,
  };
}
