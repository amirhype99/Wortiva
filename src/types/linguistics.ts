export type UILanguage = 'de' | 'fa' | 'en' | 'tr';

export type TargetLearningLanguage = 'de' | 'fr' | 'es';

export type TranslationLanguage = 'de' | 'fa' | 'en' | 'tr';

export type CEFRLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';

export type GermanGender = 'Maskulin' | 'Feminin' | 'Neutrum';

export type GermanArticle = 'der' | 'die' | 'das';

export type GermanCase = 'Nominativ' | 'Akkusativ' | 'Dativ' | 'Genitiv';

export type PartOfSpeech =
  | 'Substantiv'
  | 'Verb'
  | 'Adjektiv'
  | 'Adverb'
  | 'Pronomen'
  | 'Artikel'
  | 'Präposition'
  | 'Konjunktion'
  | 'Hilfsverb'
  | 'Modalverb'
  | 'Partizip II'
  | 'Partikel'
  | 'Satzzeichen';

export interface LocalizedText {
  de?: string;
  fa: string;
  en: string;
  tr: string;
}

export interface DictionaryExample {
  de: string;
  fa: string;
  en: string;
  tr: string;
}

export interface VerbConjugation {
  ich: string;
  du: string;
  erSieEs: string;
  wir: string;
  ihr: string;
  sieSie: string;
  praeteritumIch: string;
  praeteritumEr: string;
  partizipII: string;
  auxiliary: 'haben' | 'sein';
  imperativDu: string;
  imperativIhr: string;
  konjunktivII: string;
  separablePrefix?: string;
  isRegular: boolean;
  governedCase?: GermanCase | 'Reflexiv' | 'Präpositional';
  valencyNote?: LocalizedText;
}

export interface DictionaryEntry {
  id: string;
  languageCode: TargetLearningLanguage;
  word: string;
  pos: PartOfSpeech;
  cefr: CEFRLevel;
  ipa: string;
  meanings: LocalizedText;
  // Noun specific
  article?: GermanArticle;
  gender?: GermanGender;
  plural?: string;
  pluralPattern?: string;
  genitiveSingular?: string;
  compoundParts?: string[];
  // Verb specific
  conjugation?: VerbConjugation;
  // Adjective / Adverb specific
  comparative?: string;
  superlative?: string;
  // Preposition specific
  governedCases?: GermanCase[];
  // Shared
  synonyms: string[];
  relatedWords: string[];
  wordFamilyKeys?: string[];
  examples: DictionaryExample[];
  imageUrl?: string;
  tags: string[];
  // Real external source metadata (Wiktionary / DWDS)
  audioUrl?: string;
  germanDefinitions?: string[];
  sourceLabel?: string;
  sourceUrl?: string;
  persianSource?: 'curated' | 'wiktionary-fa' | 'ai-translated-gloss';
  isLiveLookup?: boolean;
}

export interface WordFamilyVariation {
  word: string;
  article?: GermanArticle;
  plural?: string;
  pos: PartOfSpeech;
  meanings: LocalizedText;
  cefr: CEFRLevel;
  dictionaryId?: string;
}

export interface AnalyzedToken {
  index: number;
  surface: string;
  lemma: string;
  pos: PartOfSpeech;
  gender?: GermanGender;
  article?: GermanArticle;
  number?: 'Singular' | 'Plural';
  grammaticalCase?: GermanCase;
  person?: '1.' | '2.' | '3.';
  tense?: 'Präsens' | 'Präteritum' | 'Perfekt' | 'Partizip II' | 'Infinitiv';
  syntacticRole:
    | 'Subjekt'
    | 'Verb'
    | 'Hilfsverb'
    | 'Modalverb'
    | 'Partizip II'
    | 'Direktes Objekt'
    | 'Indirektes Objekt'
    | 'Genitivattribut'
    | 'Präpositionalphrase'
    | 'Adverbial'
    | 'Artikel'
    | 'Attribut'
    | 'Konjunktion'
    | 'Satzzeichen'
    | 'Unbestimmt';
  dependencyHeadIndex?: number;
  dependencyRelation?: string;
  confidence: 'high' | 'medium' | 'uncertain';
  dictionaryId?: string;
  note?: string;
}

export interface SentenceStructureNode {
  id: string;
  roleLabel: string;
  tokens: string[];
  grammaticalCase?: GermanCase;
  categoryColor: 'subject' | 'verb' | 'object' | 'adverbial' | 'modifier' | 'conjunction';
  detail: string;
}

export interface SentenceAnalysisResult {
  sentence: string;
  tokens: AnalyzedToken[];
  tense: string;
  clauseType: string;
  estimatedLevel: CEFRLevel;
  overallConfidence: 'high' | 'medium' | 'low';
  uncertaintyNotes: string[];
  structureNodes: SentenceStructureNode[];
  ruleExplanation: LocalizedText;
  detectedVerb?: {
    infinitive: string;
    auxiliary?: 'haben' | 'sein';
    partizipII?: string;
  };
}

export interface TranslationBreakdownItem {
  token: string;
  lemma: string;
  pos: PartOfSpeech;
  meaning: string;
  grammarHint: string;
}

export interface TranslationResult {
  id: string;
  sourceText: string;
  translatedText: string;
  sourceLang: TranslationLanguage;
  targetLang: TranslationLanguage;
  alternatives: string[];
  grammarNote?: string;
  breakdown: TranslationBreakdownItem[];
  wordFamily?: WordFamilyVariation[];
  provider: 'deterministic' | 'gemini-cached' | 'gemini-live';
  isFavorite?: boolean;
  createdAt: number;
}

export interface FlashcardItem {
  id: string;
  dictionaryId: string;
  front: string;
  article?: GermanArticle;
  plural?: string;
  ipa: string;
  meanings: LocalizedText;
  example: DictionaryExample;
  cefr: CEFRLevel;
  audioUrl?: string;
  imageUrl?: string;
  sourceDeck?: string;
  isDifficult?: boolean;
  // SM-2 state
  easeFactor: number;
  interval: number; // days
  repetitions: number;
  nextReviewAt: number;
  lastReviewedAt?: number;
}

export interface LearningExercise {
  id: string;
  level: CEFRLevel;
  category: 'Grammatik' | 'Vokabeln' | 'Hören' | 'Lesen' | 'Schreiben' | 'Konversation';
  type: 'multiple-choice' | 'fill-blank' | 'sentence-order';
  prompt: LocalizedText;
  germanContext: string;
  audioText?: string;
  options?: string[];
  wordBank?: string[];
  correctAnswer: string;
  explanation: LocalizedText;
}

export interface LearningLesson {
  id: string;
  level: CEFRLevel;
  menschenUnit?: string;
  bookId?: string;
  bookTitle?: string;
  bookEdition?: string;
  bookGroup?: 'menschen' | 'other';
  volume?: 'A1.1' | 'A1.2' | 'A2.1' | 'A2.2' | 'B1.1' | 'B1.2';
  modul?: number;
  lektion?: number;
  aufgabe?: number;
  skillLabel?: 'Lesen' | 'Hören' | 'Schreiben' | 'Sprechen' | 'Grammatik';
  exerciseTypeLabel?: string;
  topic?: LocalizedText;
  focus?: LocalizedText;
  taughtWordIds?: string[];
  isPlaceholder?: boolean;
  title: LocalizedText;
  subtitle: LocalizedText;
  category: 'Grammatik' | 'Vokabeln' | 'Hören' | 'Lesen' | 'Schreiben' | 'Konversation';
  durationMinutes: number;
  xpReward: number;
  keyRules: LocalizedText[];
  exercises: LearningExercise[];
}

export interface TutorMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  language: UILanguage;
  structuredGrammar?: SentenceAnalysisResult | null;
  examples?: Array<{ de: string; translation: string }>;
  timestamp: number;
}

export interface DailyActivityRecord {
  dateKey: string;
  minutes: number;
  xpEarned: number;
  activitiesCount: number;
}

export interface VocabularyCollection {
  id: string;
  name: string;
  description?: string;
  wordIds: string[];
  createdAt: number;
  updatedAt: number;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  emailVerified: boolean;
  phoneNumber: string;
  avatarId: string;
  photoUrl: string;
  uiLang: UILanguage;
  preferredTranslationLang: 'fa' | 'en' | 'tr';
  theme: 'dark' | 'light';
  dailyGoalMinutes: number;
  remindersEnabled: boolean;
  currentLevel: CEFRLevel;
  placementCompleted: boolean;
  xpPoints: number;
  streakDays: number;
  studyMinutes: number;
  lastActiveDate: string;
  timezone: string;
  completedLessonIds: string[];
  completedActivityIds: string[];
  favoriteWordIds: string[];
  recentWordIds: string[];
  difficultWordIds: string[];
  createdAt: number;
  updatedAt: number;
}

export type AppScreen =
  | 'home'
  | 'translator'
  | 'dictionary'
  | 'word-details'
  | 'grammar'
  | 'learning'
  | 'flashcards'
  | 'ai-tutor'
  | 'progress'
  | 'settings';
