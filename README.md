# Wortiva — German Language Intelligence & Learning Platform

Wortiva is a full-stack German language learning, bilingual dictionary, grammatical analysis, translation, and AI-assisted tutoring web application built with **React 19 + TypeScript + Vite + Tailwind CSS + Express + Firebase (Auth & Firestore)**. It supports **German ↔ Persian (Deutsch ↔ فارسی with full RTL)** and **German ↔ English**, with German, Persian, and English interface languages.

---

## Core Architecture & Features

- **Offline-First Dictionary (`public/data/offline-dictionary.json` + `src/data/germanLexicon.ts`)**
  - 2,348+ offline German entries paired with a curated core lexicon, searchable offline first with automatic live Wiktionary fallback (`GET /api/v1/dictionary/entry/:word`) and DWDS suggestions (`GET /api/v1/dictionary/suggest`).
  - Every result displays an `offline` or `live` badge, definite article chip (`der` / `die` / `das`), plural form (`die ...`), Wikimedia thumbnail when available, separate RTL Persian and LTR English blocks, example sentences, and audio pronunciation.
- **Coursebook-Based Curriculum (`src/data/learningContent.ts`, `src/screens/LearningScreen.tsx`)**
  - Sequential **Book → Volume → Modul → Lektion → Aufgabe** curriculum centered on **Menschen (Hueber · Neueste Ausgabe)** covering `A1.1` (Lektionen 1–6), `A1.2` (Lektionen 7–12), `A2.1`, `A2.2`, `B1.1`, and `B1.2`, plus **Schritte plus Neu** and **Netzwerk neu**.
- **Auto-Built Spaced-Repetition Flashcards (`src/engine/sm2.ts`, `src/screens/FlashcardsScreen.tsx`)**
  - Decks are built automatically from completed coursebook lessons, saved/favorited Dictionary words, and Translator lookups, grouped by source.
  - Card fronts display only the German word; card backs reveal the article, plural with article, example sentence, RTL Persian meaning, and English meaning, with two review outcomes (**Still learning** / **Known**) computing scheduled review dates.
- **Deterministic German Grammar Engine (`src/engine/germanGrammar.ts`, `src/engine/sentenceAnalyzer.ts`)**
  - Noun declension matrix, verb conjugations, adjective endings, preposition case governance, tokenization, lemmatization, POS tagging, and *Satzstruktur* analysis.
- **Server-Side Contextual AI (`server.ts`)**
  - Express backend serving Vite in development (`npm run dev`) and static `dist/` in production (`npm start`), powering `POST /api/v1/translation`, `POST /api/v1/grammar/explain`, and `POST /api/v1/ai/tutor`.
- **Firebase Auth & Firestore Persistence (`src/firebase.ts`, `firestore.rules`, `src/context/WortivaContext.tsx`)**
  - Zero-initialized progress for new accounts with activity-based XP, timezone-aware streaks, saved vocabulary collections, translation history, and synced flashcard state.

---

## App Structure

```text
.
├── .env.example                    # Environment variable template (GEMINI_API_KEY, APP_URL)
├── .gitignore                      # Git ignore rules
├── README.md                       # Project documentation & app structure
├── eslint.config.js                # ESLint configuration
├── firebase-applet-config.json     # Firebase client configuration
├── firebase-blueprint.json         # Firestore schema blueprint
├── firestore.rules                 # Firestore security rules
├── firestore.rules.test.ts         # Firestore rules unit tests
├── index.html                      # HTML entry point & OpenGraph metadata
├── metadata.json                   # Application manifest metadata
├── package.json                    # Scripts & dependencies
├── server.ts                       # Express API server + Wiktionary/DWDS/Gemini routes
├── tsconfig.json                   # TypeScript configuration
├── vite.config.ts                  # Vite + Tailwind v4 configuration
├── public/
│   ├── assets/aistudio/            # Reference media assets
│   └── data/
│       └── offline-dictionary.json # 2,348+ verified offline German-Persian-English entries
└── src/
    ├── App.tsx                     # Root lazy router & shell wrapper
    ├── main.tsx                    # React DOM entry point
    ├── index.css                   # Tailwind CSS v4 global theme & RTL/LTR utilities
    ├── firebase.ts                 # Firebase Auth & Firestore initialization
    ├── assets/images/              # Bundled illustration & course banner assets
    ├── components/
    │   ├── AuthModal.tsx           # Sign-in / sign-up / Google link modal
    │   ├── Avatars.tsx             # 10 flat-illustrated SVG learner avatars
    │   ├── ShellLayout.tsx         # Header, desktop rail, and 5-tab mobile bottom navigation
    │   └── StartupSplash.tsx       # Initial loading splash screen
    ├── config/
    │   └── languages.ts            # Supported UI & translation language flags
    ├── context/
    │   └── WortivaContext.tsx      # Global state, Firestore sync, & auto-flashcard builder
    ├── data/
    │   ├── germanLexicon.ts        # Core curated German lexicon & phrasebook
    │   ├── lexiconExpanded.ts      # Extended curated lexicon entries
    │   ├── lexiconExtendedTwo.ts   # Additional curated lexicon entries
    │   └── learningContent.ts      # Sequential Menschen, Schritte plus Neu & Netzwerk neu curriculum
    ├── engine/
    │   ├── germanGrammar.ts        # Deterministic declension, conjugation & grammar rules
    │   ├── sentenceAnalyzer.ts     # German sentence tokenizer, POS tagger & parser
    │   └── sm2.ts                  # Spaced-repetition scheduler & review date helpers
    ├── i18n/
    │   └── translations.ts         # Localized UI strings (DE / FA / EN)
    ├── screens/
    │   ├── AiTutorScreen.tsx       # Grounded German AI tutor screen
    │   ├── DictionaryScreen.tsx    # Offline-first + live Wiktionary dictionary browser
    │   ├── FlashcardsScreen.tsx    # Source-grouped flashcard review interface
    │   ├── GrammarScreen.tsx       # Interactive sentence analyzer & grammar reference
    │   ├── HomeScreen.tsx          # Calm home overview & module entry cards
    │   ├── LearningScreen.tsx      # Coursebooks (Book → Volume → Modul → Lektion → Aufgabe) & Flashcards
    │   ├── ProgressScreen.tsx      # Activity & study time analytics
    │   ├── SettingsScreen.tsx      # Grouped Preferences (Avatar, Appearance, Language, Dictionary, Notifications, About)
    │   ├── TranslatorScreen.tsx    # Multilingual translator with word-family variations
    │   └── WordDetailsScreen.tsx   # Full morphological entry, declension, conjugation & examples
    ├── services/
    │   ├── dictionaryApi.ts        # Offline dictionary loader/index & live lookup client
    │   └── progressEngine.ts       # Zero-init profile, streak & activity calculations
    ├── types/
    │   └── linguistics.ts          # Shared TypeScript interfaces
    └── utils/
        ├── firebaseErrors.ts       # Structured Firestore error reporting
        └── speech.ts               # Native Wikimedia audio & Web Speech synthesis playback
```

---

## Setup & Commands

1. Configure `GEMINI_API_KEY` in your environment secrets (see `.env.example`).
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start development server (Express + Vite on port `3000`):
   ```bash
   npm run dev
   ```
4. Build and run production server:
   ```bash
   npm run build
   npm start
   ```
