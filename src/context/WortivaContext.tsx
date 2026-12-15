import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { onAuthStateChanged, updateProfile as updateFirebaseAuthProfile, type User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  setDoc,
} from 'firebase/firestore';
import {
  sanitizePreferredTargetLanguage,
  sanitizeUiLanguage,
} from '../config/languages';
import { LEARNING_LESSONS } from '../data/learningContent';
import {
  applySM2Review,
  createStarterFlashcardDeckAsync,
  dictionaryEntryToFlashcard,
  type ReviewOutcome,
  type SM2Quality,
} from '../engine/sm2';
import {
  auth,
  db,
  linkGoogleToCurrentUser,
  logoutUser,
  resendVerificationEmail,
  testFirestoreConnection,
} from '../firebase';
import { UI_STRINGS, type UIStrings } from '../i18n/translations';
import {
  findOfflineEntryById,
  findOfflineEntryByWord,
  loadOfflineDictionary,
} from '../services/dictionaryApi';
import {
  calculateOverallProgressPct,
  computeNextStreakOnActivity,
  createZeroInitializedProfile,
  getBrowserTimezone,
  getEffectiveStreak,
  getLocalDateKey,
  TOTAL_CURATED_LESSONS,
} from '../services/progressEngine';
import type {
  AppScreen,
  CEFRLevel,
  DailyActivityRecord,
  DictionaryEntry,
  FlashcardItem,
  TranslationResult,
  TutorMessage,
  UILanguage,
  UserProfile,
  VocabularyCollection,
} from '../types/linguistics';
import { handleFirestoreError, OperationType } from '../utils/firebaseErrors';

export interface WortivaAppState {
  uiLang: UILanguage;
  preferredTranslationLang: 'fa' | 'en' | 'tr';
  theme: 'dark' | 'light';
  displayName: string;
  email: string;
  emailVerified: boolean;
  phoneNumber: string;
  avatarId: string;
  photoUrl: string;
  createdAt: number;
  // Retained silently for Firestore schema compatibility — never surfaced as user level/goal UI
  currentLevel: CEFRLevel;
  placementCompleted: boolean;
  dailyGoalMinutes: number;
  xpPoints: number;
  streakDays: number;
  lastActiveDate: string;
  timezone: string;
  studyMinutes: number;
  remindersEnabled: boolean;
  favoriteWordIds: string[];
  recentWordIds: string[];
  difficultWordIds: string[];
  completedLessonIds: string[];
  completedActivityIds: string[];
  translationHistory: TranslationResult[];
  favoriteTranslationIds: string[];
  flashcards: FlashcardItem[];
  dailyActivity: Record<string, DailyActivityRecord>;
  collections: VocabularyCollection[];
}

const GUEST_STORAGE_KEY = 'wortiva_guest_state_v2';

function sanitizeFlashcardForFirestore(card: FlashcardItem): Record<string, unknown> {
  const clean: Record<string, unknown> = {
    id: card.id.slice(0, 78),
    dictionaryId: card.dictionaryId.slice(0, 78),
    front: card.front.slice(0, 120),
    ipa: card.ipa || '',
    meanings: card.meanings,
    example: card.example,
    cefr: card.cefr || 'A1',
    easeFactor: Number(card.easeFactor) || 2.5,
    interval: Math.max(0, Math.floor(card.interval || 0)),
    repetitions: Math.max(0, Math.floor(card.repetitions || 0)),
    nextReviewAt: Math.floor(card.nextReviewAt || Date.now()),
    sourceDeck: card.sourceDeck || 'Dictionary',
  };
  if (card.article) clean.article = card.article;
  if (card.plural) clean.plural = card.plural;
  if (card.audioUrl) clean.audioUrl = card.audioUrl;
  if (card.imageUrl) clean.imageUrl = card.imageUrl;
  if (typeof card.lastReviewedAt === 'number') clean.lastReviewedAt = Math.floor(card.lastReviewedAt);
  return clean;
}

function createZeroGuestState(): WortivaAppState {
  const tz = getBrowserTimezone();
  return {
    uiLang: 'de',
    preferredTranslationLang: 'fa',
    theme: 'dark',
    displayName: 'Gast-Lernprofil',
    email: '',
    emailVerified: false,
    phoneNumber: '',
    avatarId: 'avatar-mina',
    photoUrl: '',
    createdAt: Date.now(),
    currentLevel: 'A1',
    placementCompleted: false,
    dailyGoalMinutes: 20,
    xpPoints: 0,
    streakDays: 0,
    lastActiveDate: '',
    timezone: tz,
    studyMinutes: 0,
    remindersEnabled: true,
    favoriteWordIds: [],
    recentWordIds: [],
    difficultWordIds: [],
    completedLessonIds: [],
    completedActivityIds: [],
    translationHistory: [],
    favoriteTranslationIds: [],
    flashcards: [],
    dailyActivity: {},
    collections: [],
  };
}

function loadGuestState(): WortivaAppState {
  const base = createZeroGuestState();
  try {
    const raw = localStorage.getItem(GUEST_STORAGE_KEY);
    if (!raw) return base;
    const parsed = JSON.parse(raw) as Partial<WortivaAppState>;
    return {
      ...base,
      ...parsed,
      uiLang: sanitizeUiLanguage(parsed.uiLang),
      preferredTranslationLang: sanitizePreferredTargetLanguage(parsed.preferredTranslationLang),
      xpPoints: typeof parsed.xpPoints === 'number' && parsed.xpPoints >= 0 ? parsed.xpPoints : 0,
      streakDays:
        typeof parsed.streakDays === 'number' && parsed.streakDays >= 0 ? parsed.streakDays : 0,
      studyMinutes:
        typeof parsed.studyMinutes === 'number' && parsed.studyMinutes >= 0
          ? parsed.studyMinutes
          : 0,
      completedLessonIds: Array.isArray(parsed.completedLessonIds)
        ? parsed.completedLessonIds
        : [],
      completedActivityIds: Array.isArray(parsed.completedActivityIds)
        ? parsed.completedActivityIds
        : [],
      favoriteWordIds: Array.isArray(parsed.favoriteWordIds) ? parsed.favoriteWordIds : [],
      recentWordIds: Array.isArray(parsed.recentWordIds) ? parsed.recentWordIds : [],
      difficultWordIds: Array.isArray(parsed.difficultWordIds) ? parsed.difficultWordIds : [],
      flashcards: Array.isArray(parsed.flashcards) ? parsed.flashcards : [],
      dailyActivity:
        parsed.dailyActivity && typeof parsed.dailyActivity === 'object'
          ? parsed.dailyActivity
          : {},
      collections: Array.isArray(parsed.collections) ? parsed.collections : [],
      translationHistory: Array.isArray(parsed.translationHistory)
        ? parsed.translationHistory
        : [],
      favoriteTranslationIds: Array.isArray(parsed.favoriteTranslationIds)
        ? parsed.favoriteTranslationIds
        : [],
    };
  } catch {
    return base;
  }
}

function profileToState(
  profile: UserProfile,
  extras: {
    flashcards: FlashcardItem[];
    dailyActivity: Record<string, DailyActivityRecord>;
    collections: VocabularyCollection[];
    translationHistory: TranslationResult[];
  }
): WortivaAppState {
  return {
    uiLang: sanitizeUiLanguage(profile.uiLang),
    preferredTranslationLang: sanitizePreferredTargetLanguage(profile.preferredTranslationLang),
    theme: profile.theme === 'light' ? 'light' : 'dark',
    displayName: profile.displayName || 'Wortiva Lerner',
    email: profile.email || '',
    emailVerified: Boolean(profile.emailVerified),
    phoneNumber: profile.phoneNumber || '',
    avatarId: profile.avatarId || 'avatar-mina',
    photoUrl: profile.photoUrl || '',
    createdAt: profile.createdAt || Date.now(),
    currentLevel: profile.currentLevel || 'A1',
    placementCompleted: Boolean(profile.placementCompleted),
    dailyGoalMinutes: profile.dailyGoalMinutes ?? 20,
    xpPoints: profile.xpPoints ?? 0,
    streakDays: profile.streakDays ?? 0,
    lastActiveDate: profile.lastActiveDate || '',
    timezone: profile.timezone || getBrowserTimezone(),
    studyMinutes: profile.studyMinutes ?? 0,
    remindersEnabled: profile.remindersEnabled ?? true,
    favoriteWordIds: Array.isArray(profile.favoriteWordIds) ? profile.favoriteWordIds : [],
    recentWordIds: Array.isArray(profile.recentWordIds) ? profile.recentWordIds : [],
    difficultWordIds: Array.isArray(profile.difficultWordIds) ? profile.difficultWordIds : [],
    completedLessonIds: Array.isArray(profile.completedLessonIds)
      ? profile.completedLessonIds
      : [],
    completedActivityIds: Array.isArray(profile.completedActivityIds)
      ? profile.completedActivityIds
      : [],
    translationHistory: extras.translationHistory,
    favoriteTranslationIds: extras.translationHistory
      .filter((tr) => tr.isFavorite)
      .map((tr) => tr.id),
    flashcards: extras.flashcards,
    dailyActivity: extras.dailyActivity,
    collections: extras.collections,
  };
}

function stateToProfile(uid: string, state: WortivaAppState): UserProfile {
  return {
    uid,
    displayName: state.displayName.slice(0, 80) || 'Wortiva Lerner',
    email: state.email || '',
    emailVerified: state.emailVerified,
    phoneNumber: state.phoneNumber || '',
    avatarId: state.avatarId || 'avatar-mina',
    photoUrl: state.photoUrl || '',
    uiLang: state.uiLang,
    preferredTranslationLang: state.preferredTranslationLang,
    theme: state.theme,
    dailyGoalMinutes: Math.min(120, Math.max(10, state.dailyGoalMinutes || 20)),
    remindersEnabled: state.remindersEnabled,
    currentLevel: state.currentLevel || 'A1',
    placementCompleted: Boolean(state.placementCompleted),
    xpPoints: Math.max(0, Math.floor(state.xpPoints)),
    streakDays: Math.max(0, Math.floor(state.streakDays)),
    studyMinutes: Math.max(0, Math.floor(state.studyMinutes)),
    lastActiveDate: state.lastActiveDate || '',
    timezone: state.timezone || getBrowserTimezone(),
    completedLessonIds: state.completedLessonIds.slice(0, 100),
    completedActivityIds: state.completedActivityIds.slice(0, 500),
    favoriteWordIds: state.favoriteWordIds.slice(0, 500),
    recentWordIds: state.recentWordIds.slice(0, 50),
    difficultWordIds: state.difficultWordIds.slice(0, 300),
    createdAt: state.createdAt,
    updatedAt: Date.now(),
  };
}

interface WortivaContextValue {
  state: WortivaAppState;
  authUser: User | null;
  authReady: boolean;
  authModalOpen: boolean;
  openAuthModal: () => void;
  closeAuthModal: () => void;
  effectiveStreakDays: number;
  progressPct: number;
  t: UIStrings;
  isRtl: boolean;
  activeScreen: AppScreen;
  selectedWordId: string;
  selectedLiveEntry: DictionaryEntry | null;
  navigate: (screen: AppScreen, wordId?: string, liveEntry?: DictionaryEntry) => void;
  setUiLang: (lang: UILanguage) => void;
  setPreferredTranslationLang: (lang: 'fa' | 'en' | 'tr') => void;
  toggleTheme: () => void;
  toggleReminders: () => void;
  toggleFavoriteWord: (wordId: string, entryOverride?: DictionaryEntry) => void;
  toggleDifficultWord: (wordId: string) => void;
  recordRecentWord: (wordId: string) => void;
  addTranslationToHistory: (result: TranslationResult) => void;
  toggleFavoriteTranslation: (id: string) => void;
  ensureFlashcardsInitialized: () => Promise<void>;
  addWordToFlashcards: (entry: DictionaryEntry, sourceDeck?: string) => void;
  reviewFlashcard: (cardId: string, outcome: SM2Quality | ReviewOutcome) => void;
  completeLesson: (lessonId: string, xpReward: number, durationMinutes?: number) => void;
  addStudyXp: (xp: number, mins?: number, activityId?: string) => void;
  createVocabularyCollection: (name: string, description?: string) => void;
  toggleWordInCollection: (collectionId: string, wordId: string) => void;
  deleteVocabularyCollection: (collectionId: string) => void;
  updateProfileInfo: (updates: { displayName?: string; avatarId?: string }) => Promise<void>;
  linkGoogleAccount: () => Promise<void>;
  resendEmailVerification: () => Promise<void>;
  signOutUser: () => Promise<void>;
  tutorMessages: TutorMessage[];
  setTutorMessages: React.Dispatch<React.SetStateAction<TutorMessage[]>>;
  resetProgress: () => Promise<void>;
}

const WortivaContext = createContext<WortivaContextValue | null>(null);

export function WortivaProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<WortivaAppState>(loadGuestState);
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState<boolean>(false);
  const [authModalOpen, setAuthModalOpen] = useState<boolean>(false);
  const [activeScreen, setActiveScreen] = useState<AppScreen>('home');
  const [selectedWordId, setSelectedWordId] = useState<string>('n-haus');
  const [selectedLiveEntry, setSelectedLiveEntry] = useState<DictionaryEntry | null>(null);

  const [tutorMessages, setTutorMessages] = useState<TutorMessage[]>([
    {
      id: 'welcome-1',
      role: 'assistant',
      content: UI_STRINGS[sanitizeUiLanguage(state.uiLang)].tutor.welcomeMessage,
      language: sanitizeUiLanguage(state.uiLang),
      examples: [{ de: 'Ich helfe dem Mann.', translation: 'Dativ nach „helfen“' }],
      timestamp: Date.now(),
    },
  ]);

  const effectiveUiLang = sanitizeUiLanguage(state.uiLang);
  const isRtl = effectiveUiLang === 'fa';
  const t = UI_STRINGS[effectiveUiLang];

  // Probe Firestore connectivity & preload offline dictionary index cleanly
  useEffect(() => {
    void testFirestoreConnection();
    void loadOfflineDictionary();
  }, []);

  // Persist guest state cleanly when signed out
  useEffect(() => {
    if (authUser) return;
    try {
      localStorage.setItem(GUEST_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [state, authUser]);

  const syncProfileToFirestore = useCallback(
    async (uid: string, nextState: WortivaAppState) => {
      const profileRef = doc(db, 'users', uid);
      try {
        await setDoc(profileRef, stateToProfile(uid, nextState), { merge: true });
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `users/${uid}`);
      }
    },
    []
  );

  // Sync Firebase Auth state & hydrate profile + subcollections from Firestore
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setAuthUser(user);
      if (!user) {
        setState(loadGuestState());
        setAuthReady(true);
        return;
      }

      const uid = user.uid;
      const profileRef = doc(db, 'users', uid);

      try {
        const snap = await getDoc(profileRef);
        let profileData: UserProfile;

        if (!snap.exists()) {
          profileData = createZeroInitializedProfile({
            uid,
            displayName: user.displayName,
            email: user.email,
            emailVerified: user.emailVerified,
            phoneNumber: user.phoneNumber,
            photoUrl: user.photoURL,
            uiLang: state.uiLang,
            theme: state.theme,
          });
          await setDoc(profileRef, profileData);
        } else {
          profileData = snap.data() as UserProfile;
          const needsMetaSync =
            profileData.emailVerified !== user.emailVerified ||
            (user.photoURL && !profileData.photoUrl) ||
            (user.phoneNumber && !profileData.phoneNumber);
          if (needsMetaSync) {
            profileData = {
              ...profileData,
              emailVerified: user.emailVerified,
              email: user.email ?? profileData.email,
              phoneNumber: user.phoneNumber ?? profileData.phoneNumber,
              photoUrl: profileData.photoUrl || user.photoURL || '',
              updatedAt: Date.now(),
            };
            await setDoc(profileRef, profileData, { merge: true });
          }
        }

        const [fcSnap, daSnap, colSnap, trSnap] = await Promise.all([
          getDocs(collection(db, 'users', uid, 'flashcards')),
          getDocs(collection(db, 'users', uid, 'dailyActivity')),
          getDocs(collection(db, 'users', uid, 'collections')),
          getDocs(collection(db, 'users', uid, 'translations')),
        ]);

        const flashcards: FlashcardItem[] = fcSnap.docs.map((d) => d.data() as FlashcardItem);
        const dailyActivity: Record<string, DailyActivityRecord> = {};
        daSnap.docs.forEach((d) => {
          const rec = d.data() as DailyActivityRecord;
          if (rec?.dateKey) dailyActivity[rec.dateKey] = rec;
        });
        const collections: VocabularyCollection[] = colSnap.docs
          .map((d) => d.data() as VocabularyCollection)
          .sort((a, b) => b.updatedAt - a.updatedAt);
        const translationHistory: TranslationResult[] = trSnap.docs
          .map((d) => d.data() as TranslationResult)
          .sort((a, b) => b.createdAt - a.createdAt)
          .slice(0, 30);

        setState(
          profileToState(profileData, {
            flashcards,
            dailyActivity,
            collections,
            translationHistory,
          })
        );
      } catch (err) {
        handleFirestoreError(err, OperationType.GET, `users/${uid}`);
      } finally {
        setAuthReady(true);
      }
    });

    return () => unsubscribe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Apply lang, RTL dir, and dark/light theme class
  useEffect(() => {
    const html = document.documentElement;
    html.lang = effectiveUiLang;
    html.dir = isRtl ? 'rtl' : 'ltr';
    if (state.theme === 'dark') {
      html.classList.add('dark');
    } else {
      html.classList.remove('dark');
    }
  }, [effectiveUiLang, state.theme, isRtl]);

  const effectiveStreakDays = useMemo(
    () => getEffectiveStreak(state.streakDays, state.lastActiveDate, state.timezone),
    [state.streakDays, state.lastActiveDate, state.timezone]
  );

  const progressPct = useMemo(
    () =>
      calculateOverallProgressPct({
        completedLessonIds: state.completedLessonIds,
        completedActivityIds: state.completedActivityIds,
        flashcards: state.flashcards,
        totalLessons: TOTAL_CURATED_LESSONS,
      }),
    [state.completedLessonIds, state.completedActivityIds, state.flashcards]
  );

  const navigate = (screen: AppScreen, wordId?: string, liveEntry?: DictionaryEntry) => {
    if (wordId) setSelectedWordId(wordId);
    if (liveEntry) {
      setSelectedLiveEntry(liveEntry);
    } else if (wordId && !wordId.startsWith('live:')) {
      setSelectedLiveEntry(null);
    }
    setActiveScreen(screen);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const updateAndSyncProfile = useCallback(
    (updater: (prev: WortivaAppState) => WortivaAppState) => {
      setState((prev) => {
        const next = updater(prev);
        if (authUser) {
          void syncProfileToFirestore(authUser.uid, next);
        }
        return next;
      });
    },
    [authUser, syncProfileToFirestore]
  );

  const setUiLang = (lang: UILanguage) => {
    const clean = sanitizeUiLanguage(lang);
    updateAndSyncProfile((prev) => ({ ...prev, uiLang: clean }));
  };

  const setPreferredTranslationLang = (lang: 'fa' | 'en' | 'tr') => {
    const clean = sanitizePreferredTargetLanguage(lang);
    updateAndSyncProfile((prev) => ({ ...prev, preferredTranslationLang: clean }));
  };

  const toggleTheme = () => {
    updateAndSyncProfile((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }));
  };

  const toggleReminders = () => {
    updateAndSyncProfile((prev) => ({
      ...prev,
      remindersEnabled: !prev.remindersEnabled,
    }));
  };

  const appendFlashcardsInternal = useCallback(
    (newCards: FlashcardItem[]) => {
      if (newCards.length === 0) return;
      setState((prev) => {
        const existingDictIds = new Set(prev.flashcards.map((c) => c.dictionaryId));
        const existingFronts = new Set(prev.flashcards.map((c) => c.front.toLowerCase()));
        const uniqueToAdd = newCards.filter(
          (card) =>
            !existingDictIds.has(card.dictionaryId) &&
            !existingFronts.has(card.front.toLowerCase())
        );
        if (uniqueToAdd.length === 0) return prev;

        if (authUser) {
          for (const card of uniqueToAdd) {
            const safeId = card.id.slice(0, 78);
            const ref = doc(db, 'users', authUser.uid, 'flashcards', safeId);
            void setDoc(ref, sanitizeFlashcardForFirestore(card)).catch((err) =>
              handleFirestoreError(
                err,
                OperationType.WRITE,
                `users/${authUser.uid}/flashcards/${safeId}`
              )
            );
          }
        }
        return {
          ...prev,
          flashcards: [...uniqueToAdd, ...prev.flashcards],
        };
      });
    },
    [authUser]
  );

  const addWordToFlashcards = useCallback(
    (entry: DictionaryEntry, sourceDeck = 'Dictionary') => {
      const card = dictionaryEntryToFlashcard(entry, sourceDeck);
      appendFlashcardsInternal([card]);
    },
    [appendFlashcardsInternal]
  );

  const toggleFavoriteWord = (wordId: string, entryOverride?: DictionaryEntry) => {
    let addedFavorite = false;
    updateAndSyncProfile((prev) => {
      const exists = prev.favoriteWordIds.includes(wordId);
      addedFavorite = !exists;
      return {
        ...prev,
        favoriteWordIds: exists
          ? prev.favoriteWordIds.filter((id) => id !== wordId)
          : [wordId, ...prev.favoriteWordIds].slice(0, 500),
      };
    });

    if (addedFavorite) {
      const resolved =
        entryOverride ??
        (selectedLiveEntry?.id === wordId ? selectedLiveEntry : undefined) ??
        findOfflineEntryById(wordId);
      if (resolved) {
        addWordToFlashcards(resolved, 'Dictionary');
      }
    }
  };

  const toggleDifficultWord = (wordId: string) => {
    updateAndSyncProfile((prev) => {
      const exists = prev.difficultWordIds.includes(wordId);
      return {
        ...prev,
        difficultWordIds: exists
          ? prev.difficultWordIds.filter((id) => id !== wordId)
          : [wordId, ...prev.difficultWordIds].slice(0, 300),
      };
    });
  };

  const recordRecentWord = useCallback(
    (wordId: string) => {
      setState((prev) => {
        if (prev.recentWordIds[0] === wordId) return prev;
        const nextRecent = [wordId, ...prev.recentWordIds.filter((id) => id !== wordId)].slice(
          0,
          30
        );
        const next = { ...prev, recentWordIds: nextRecent };
        if (authUser) {
          void syncProfileToFirestore(authUser.uid, next);
        }
        return next;
      });
    },
    [authUser, syncProfileToFirestore]
  );

  const addTranslationToHistory = (result: TranslationResult) => {
    setState((prev) => {
      const nextHistory = [
        result,
        ...prev.translationHistory.filter((item) => item.sourceText !== result.sourceText),
      ].slice(0, 30);
      if (authUser) {
        const ref = doc(db, 'users', authUser.uid, 'translations', result.id);
        void setDoc(ref, {
          id: result.id,
          sourceText: result.sourceText.slice(0, 1200),
          translatedText: result.translatedText.slice(0, 2000),
          sourceLang: result.sourceLang,
          targetLang: result.targetLang,
          isFavorite: Boolean(result.isFavorite),
          createdAt: result.createdAt,
        }).catch((err) =>
          handleFirestoreError(
            err,
            OperationType.WRITE,
            `users/${authUser.uid}/translations/${result.id}`
          )
        );
      }
      return {
        ...prev,
        translationHistory: nextHistory,
      };
    });

    // Automatically extract learned German words from Translator queries into the Translator deck
    const candidateCards: FlashcardItem[] = [];
    if (result.sourceLang === 'de') {
      const firstWord = result.sourceText.trim().split(/\s+/)[0];
      const hit = findOfflineEntryByWord(firstWord);
      if (hit) {
        candidateCards.push(dictionaryEntryToFlashcard(hit, 'Translator'));
      }
    }
    for (const fam of result.wordFamily ?? []) {
      if (candidateCards.length >= 3) break;
      const hit = fam.dictionaryId ? findOfflineEntryById(fam.dictionaryId) : findOfflineEntryByWord(fam.word);
      if (hit) {
        candidateCards.push(dictionaryEntryToFlashcard(hit, 'Translator'));
      } else if (fam.word && fam.meanings?.fa && fam.meanings?.en) {
        const synthetic: DictionaryEntry = {
          id: `tr-${fam.word.toLowerCase()}`.slice(0, 72),
          languageCode: 'de',
          word: fam.word,
          pos: fam.pos,
          cefr: fam.cefr,
          ipa: '',
          article: fam.article,
          plural: fam.plural,
          meanings: fam.meanings,
          examples: [
            {
              de: result.sourceLang === 'de' ? result.sourceText : result.translatedText,
              fa: fam.meanings.fa,
              en: fam.meanings.en,
              tr: fam.meanings.tr,
            },
          ],
          synonyms: [],
          relatedWords: [],
          tags: ['Translator'],
        };
        candidateCards.push(dictionaryEntryToFlashcard(synthetic, 'Translator'));
      }
    }
    if (candidateCards.length > 0) {
      appendFlashcardsInternal(candidateCards);
    }
  };

  const toggleFavoriteTranslation = (id: string) => {
    setState((prev) => {
      const exists = prev.favoriteTranslationIds.includes(id);
      const nextFavs = exists
        ? prev.favoriteTranslationIds.filter((x) => x !== id)
        : [...prev.favoriteTranslationIds, id];
      const nextHistory = prev.translationHistory.map((item) =>
        item.id === id ? { ...item, isFavorite: !exists } : item
      );
      if (authUser) {
        const target = nextHistory.find((item) => item.id === id);
        if (target) {
          const ref = doc(db, 'users', authUser.uid, 'translations', id);
          void setDoc(
            ref,
            {
              id: target.id,
              sourceText: target.sourceText.slice(0, 1200),
              translatedText: target.translatedText.slice(0, 2000),
              sourceLang: target.sourceLang,
              targetLang: target.targetLang,
              isFavorite: !exists,
              createdAt: target.createdAt,
            },
            { merge: true }
          ).catch((err) =>
            handleFirestoreError(err, OperationType.WRITE, `users/${authUser.uid}/translations/${id}`)
          );
        }
      }
      return {
        ...prev,
        favoriteTranslationIds: nextFavs,
        translationHistory: nextHistory,
      };
    });
  };

  const ensureFlashcardsInitialized = useCallback(async () => {
    if (state.flashcards.length > 0) return;
    const starter = await createStarterFlashcardDeckAsync();
    if (starter.length === 0) return;
    appendFlashcardsInternal(starter);
  }, [state.flashcards.length, appendFlashcardsInternal]);

  const recordQualifyingActivity = useCallback(
    (params: {
      activityId: string;
      xpReward: number;
      minutes: number;
      lessonId?: string;
      extraFlashcards?: FlashcardItem[];
    }) => {
      setState((prev) => {
        const alreadyRewarded = prev.completedActivityIds.includes(params.activityId);
        const earnedXp = alreadyRewarded ? 0 : Math.max(0, Math.min(500, params.xpReward));
        const addedMinutes = Math.max(0, Math.min(120, params.minutes));
        const tz = prev.timezone || getBrowserTimezone();
        const todayKey = getLocalDateKey(tz);

        const streakNext = computeNextStreakOnActivity(
          prev.streakDays,
          prev.lastActiveDate,
          tz
        );

        const prevDaily = prev.dailyActivity[todayKey] ?? {
          dateKey: todayKey,
          minutes: 0,
          xpEarned: 0,
          activitiesCount: 0,
        };

        const nextDaily: DailyActivityRecord = {
          dateKey: todayKey,
          minutes: Math.min(1440, prevDaily.minutes + addedMinutes),
          xpEarned: Math.min(5000, prevDaily.xpEarned + earnedXp),
          activitiesCount: prevDaily.activitiesCount + (alreadyRewarded ? 0 : 1),
        };

        const nextLessons =
          params.lessonId && !prev.completedLessonIds.includes(params.lessonId)
            ? [...prev.completedLessonIds, params.lessonId]
            : prev.completedLessonIds;

        const nextActivities = alreadyRewarded
          ? prev.completedActivityIds
          : [...prev.completedActivityIds, params.activityId].slice(-500);

        const nextState: WortivaAppState = {
          ...prev,
          xpPoints: prev.xpPoints + earnedXp,
          studyMinutes: prev.studyMinutes + addedMinutes,
          streakDays: streakNext.streakDays,
          lastActiveDate: streakNext.lastActiveDate,
          completedLessonIds: nextLessons,
          completedActivityIds: nextActivities,
          flashcards: params.extraFlashcards ?? prev.flashcards,
          dailyActivity: {
            ...prev.dailyActivity,
            [todayKey]: nextDaily,
          },
        };

        if (authUser) {
          void syncProfileToFirestore(authUser.uid, nextState);
          const dailyRef = doc(db, 'users', authUser.uid, 'dailyActivity', todayKey);
          void setDoc(dailyRef, nextDaily).catch((err) =>
            handleFirestoreError(
              err,
              OperationType.WRITE,
              `users/${authUser.uid}/dailyActivity/${todayKey}`
            )
          );
        }

        return nextState;
      });
    },
    [authUser, syncProfileToFirestore]
  );

  const reviewFlashcard = (cardId: string, outcome: SM2Quality | ReviewOutcome) => {
    const tz = state.timezone || getBrowserTimezone();
    const todayKey = getLocalDateKey(tz);
    const updatedCards = state.flashcards.map((c) =>
      c.id === cardId ? applySM2Review(c, outcome) : c
    );
    const updatedCard = updatedCards.find((c) => c.id === cardId);

    if (authUser && updatedCard) {
      const ref = doc(db, 'users', authUser.uid, 'flashcards', cardId);
      void setDoc(ref, sanitizeFlashcardForFirestore(updatedCard)).catch((err) =>
        handleFirestoreError(err, OperationType.WRITE, `users/${authUser.uid}/flashcards/${cardId}`)
      );
    }

    const isKnown = outcome === 'known' || (typeof outcome === 'number' && outcome >= 4);
    const earned = isKnown ? 10 : 4;
    recordQualifyingActivity({
      activityId: `fc-review:${cardId}:${todayKey}`,
      xpReward: earned,
      minutes: 1,
      extraFlashcards: updatedCards,
    });
  };

  const completeLesson = (lessonId: string, xpReward: number, durationMinutes = 5) => {
    recordQualifyingActivity({
      activityId: `lesson:${lessonId}`,
      xpReward,
      minutes: durationMinutes,
      lessonId,
    });

    // Auto-add taught words from this Lektion into the learner's coursebook Flashcard deck
    const lesson = LEARNING_LESSONS.find((l) => l.id === lessonId);
    if (lesson?.taughtWordIds?.length) {
      const deckLabel = lesson.bookTitle
        ? `${lesson.bookTitle} ${lesson.volume} · Lektion ${lesson.lektion}`
        : 'Menschen';
      const cards: FlashcardItem[] = [];
      for (const wordId of lesson.taughtWordIds) {
        const entry = findOfflineEntryById(wordId);
        if (entry) {
          cards.push(dictionaryEntryToFlashcard(entry, deckLabel));
        }
      }
      if (cards.length > 0) {
        appendFlashcardsInternal(cards);
      }
    }
  };

  const addStudyXp = (xp: number, mins = 2, activityId?: string) => {
    const id = activityId ?? `study:${getLocalDateKey(state.timezone)}:${Math.floor(Date.now() / 60000)}`;
    recordQualifyingActivity({
      activityId: id,
      xpReward: xp,
      minutes: mins,
    });
  };

  const createVocabularyCollection = (name: string, description = '') => {
    const cleanName = name.trim().slice(0, 60);
    if (!cleanName) return;
    const now = Date.now();
    const col: VocabularyCollection = {
      id: `col-${now}`,
      name: cleanName,
      description: description.trim().slice(0, 200),
      wordIds: [],
      createdAt: now,
      updatedAt: now,
    };
    setState((prev) => {
      if (authUser) {
        const ref = doc(db, 'users', authUser.uid, 'collections', col.id);
        void setDoc(ref, col).catch((err) =>
          handleFirestoreError(err, OperationType.WRITE, `users/${authUser.uid}/collections/${col.id}`)
        );
      }
      return { ...prev, collections: [col, ...prev.collections] };
    });
  };

  const toggleWordInCollection = (collectionId: string, wordId: string) => {
    setState((prev) => {
      let updatedCol: VocabularyCollection | null = null;
      const nextCols = prev.collections.map((col) => {
        if (col.id !== collectionId) return col;
        const exists = col.wordIds.includes(wordId);
        updatedCol = {
          ...col,
          wordIds: exists
            ? col.wordIds.filter((id) => id !== wordId)
            : [wordId, ...col.wordIds].slice(0, 200),
          updatedAt: Date.now(),
        };
        return updatedCol;
      });
      if (authUser && updatedCol) {
        const colToSave = updatedCol as VocabularyCollection;
        const ref = doc(db, 'users', authUser.uid, 'collections', collectionId);
        void setDoc(ref, colToSave).catch((err) =>
          handleFirestoreError(
            err,
            OperationType.WRITE,
            `users/${authUser.uid}/collections/${collectionId}`
          )
        );
      }
      return { ...prev, collections: nextCols };
    });
  };

  const deleteVocabularyCollection = (collectionId: string) => {
    setState((prev) => {
      if (authUser) {
        const ref = doc(db, 'users', authUser.uid, 'collections', collectionId);
        void deleteDoc(ref).catch((err) =>
          handleFirestoreError(
            err,
            OperationType.DELETE,
            `users/${authUser.uid}/collections/${collectionId}`
          )
        );
      }
      return {
        ...prev,
        collections: prev.collections.filter((c) => c.id !== collectionId),
      };
    });
  };

  const updateProfileInfo = async (updates: { displayName?: string; avatarId?: string }) => {
    const cleanName = updates.displayName?.trim().slice(0, 80);
    if (authUser && cleanName) {
      try {
        await updateFirebaseAuthProfile(authUser, { displayName: cleanName });
      } catch {
        // non-fatal
      }
    }
    updateAndSyncProfile((prev) => ({
      ...prev,
      displayName: cleanName || prev.displayName,
      avatarId: updates.avatarId || prev.avatarId,
    }));
  };

  const linkGoogleAccount = async () => {
    const updatedUser = await linkGoogleToCurrentUser();
    updateAndSyncProfile((prev) => ({
      ...prev,
      email: updatedUser.email || prev.email,
      emailVerified: updatedUser.emailVerified || prev.emailVerified,
      photoUrl: updatedUser.photoURL || prev.photoUrl,
    }));
  };

  const resendEmailVerification = async () => {
    await resendVerificationEmail();
  };

  const signOutUser = async () => {
    await logoutUser();
  };

  const resetProgress = async () => {
    const zeroed: WortivaAppState = {
      ...state,
      currentLevel: 'A1',
      placementCompleted: false,
      xpPoints: 0,
      streakDays: 0,
      lastActiveDate: '',
      studyMinutes: 0,
      completedLessonIds: [],
      completedActivityIds: [],
      dailyActivity: {},
      flashcards: state.flashcards.map((c) => ({
        ...c,
        easeFactor: 2.5,
        interval: 0,
        repetitions: 0,
        nextReviewAt: Date.now(),
        lastReviewedAt: undefined,
      })),
    };

    if (authUser) {
      await syncProfileToFirestore(authUser.uid, zeroed);
      const daSnap = await getDocs(collection(db, 'users', authUser.uid, 'dailyActivity'));
      await Promise.all(daSnap.docs.map((d) => deleteDoc(d.ref)));
    } else {
      localStorage.removeItem(GUEST_STORAGE_KEY);
    }
    setState(zeroed);
  };

  return (
    <WortivaContext.Provider
      value={{
        state,
        authUser,
        authReady,
        authModalOpen,
        openAuthModal: () => setAuthModalOpen(true),
        closeAuthModal: () => setAuthModalOpen(false),
        effectiveStreakDays,
        progressPct,
        t,
        isRtl,
        activeScreen,
        selectedWordId,
        selectedLiveEntry,
        navigate,
        setUiLang,
        setPreferredTranslationLang,
        toggleTheme,
        toggleReminders,
        toggleFavoriteWord,
        toggleDifficultWord,
        recordRecentWord,
        addTranslationToHistory,
        toggleFavoriteTranslation,
        ensureFlashcardsInitialized,
        addWordToFlashcards,
        reviewFlashcard,
        completeLesson,
        addStudyXp,
        createVocabularyCollection,
        toggleWordInCollection,
        deleteVocabularyCollection,
        updateProfileInfo,
        linkGoogleAccount,
        resendEmailVerification,
        signOutUser,
        tutorMessages,
        setTutorMessages,
        resetProgress,
      }}
    >
      {children}
    </WortivaContext.Provider>
  );
}

export function useWortiva() {
  const ctx = useContext(WortivaContext);
  if (!ctx) throw new Error('useWortiva must be used inside WortivaProvider');
  return ctx;
}
