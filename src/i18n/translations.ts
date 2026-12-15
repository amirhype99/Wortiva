import type { UILanguage } from '../types/linguistics';

export interface UIStrings {
  appName: string;
  tagline: string;
  nav: {
    home: string;
    translator: string;
    dictionary: string;
    grammar: string;
    learning: string;
    progress: string;
    settings: string;
    aiTutor: string;
    flashcards: string;
  };
  home: {
    heroTitle: string;
    heroSubtitle: string;
    progressTitle: string;
    levelLabel: string;
    streakSuffix: string;
    studyToday: string;
    quickModules: string;
    wordOfTheDay: string;
    openDetails: string;
    moreTools: string;
    architectureNote: string;
  };
  translator: {
    title: string;
    autoDetect: string;
    detectedAs: string;
    placeholder: string;
    translateBtn: string;
    aiContextBtn: string;
    alternatives: string;
    wordBreakdown: string;
    wordFamily: string;
    copy: string;
    copied: string;
    share: string;
    listen: string;
    voiceInput: string;
    history: string;
    favorites: string;
    emptyHistory: string;
  };
  dictionary: {
    title: string;
    searchPlaceholder: string;
    allLevels: string;
    allTypes: string;
    meaningTab: string;
    grammarTab: string;
    declensionTab: string;
    conjugationTab: string;
    examplesTab: string;
    synonymsTab: string;
    pluralLabel: string;
    casesLabel: string;
    meaningsLabel: string;
    examplesLabel: string;
    compoundLabel: string;
    addToFlashcards: string;
    inFlashcards: string;
    noResults: string;
  };
  grammar: {
    title: string;
    analyzerTab: string;
    tablesTab: string;
    inputPlaceholder: string;
    analyzeBtn: string;
    aiExplainBtn: string;
    detailedAnalysis: string;
    sentenceStructure: string;
    presetsLabel: string;
    confidenceHigh: string;
    confidenceMedium: string;
    confidenceLow: string;
  };
  learning: {
    title: string;
    courseAreas: string;
    yourExercises: string;
    showAll: string;
    startLesson: string;
    nextQuestion: string;
    checkAnswer: string;
    correct: string;
    incorrect: string;
    lessonComplete: string;
  };
  flashcards: {
    title: string;
    tapToFlip: string;
    wrong: string;
    hard: string;
    good: string;
    easy: string;
    dueToday: string;
    deckDone: string;
    reviewAgain: string;
  };
  tutor: {
    title: string;
    explanationLang: string;
    inputPlaceholder: string;
    send: string;
    welcomeMessage: string;
  };
  progress: {
    title: string;
    thisWeek: string;
    thisMonth: string;
    thisYear: string;
    streakDays: string;
    points: string;
    learnedWords: string;
    studyTime: string;
    greatJob: string;
    greatJobSub: string;
    cefrMastery: string;
  };
  settings: {
    title: string;
    languageRegion: string;
    appearance: string;
    darkMode: string;
    lightMode: string;
    notifications: string;
    dailyGoal: string;
    targetLanguages: string;
    activePack: string;
    upcomingPack: string;
    resetData: string;
    aboutApp: string;
  };
}

export const UI_STRINGS: Record<UILanguage, UIStrings> = {
  de: {
    appName: 'Wortiva',
    tagline: 'Lernen · Verstehen · Sprechen',
    nav: {
      home: 'Start',
      translator: 'Übersetzer',
      dictionary: 'Wörterbuch',
      grammar: 'Grammatik',
      learning: 'Lernen',
      progress: 'Statistik',
      settings: 'Profil',
      aiTutor: 'KI Tutor',
      flashcards: 'Vokabelkarten',
    },
    home: {
      heroTitle: 'Deutsch Meistern',
      heroSubtitle: 'Lernen · Verstehen · Sprechen',
      progressTitle: 'Dein Lernfortschritt',
      levelLabel: 'Stufe',
      streakSuffix: 'Tage in Folge',
      studyToday: 'Heute lernen',
      quickModules: 'Werkzeuge & Module',
      wordOfTheDay: 'Wort des Tages',
      openDetails: 'Wortdetails öffnen',
      moreTools: 'Vokabelkarten',
      architectureNote: '',
    },
    translator: {
      title: 'Übersetzer',
      autoDetect: 'Automatisch',
      detectedAs: 'Erkannt',
      placeholder: 'Deutschen, persischen oder englischen Text eingeben…',
      translateBtn: 'Übersetzen',
      aiContextBtn: 'KI-Kontextübersetzung',
      alternatives: 'Alternative Übersetzungen',
      wordBreakdown: 'Wort-für-Wort-Analyse',
      wordFamily: 'Wortfamilie & Variationen',
      copy: 'Kopieren',
      copied: 'Kopiert',
      share: 'Teilen',
      listen: 'Anhören',
      voiceInput: 'Spracheingabe',
      history: 'Verlauf',
      favorites: 'Favoriten',
      emptyHistory: 'Noch keine Übersetzungen gespeichert.',
    },
    dictionary: {
      title: 'Wörterbuch',
      searchPlaceholder: 'Deutsch, فارسی oder English suchen…',
      allLevels: 'Alle Stufen',
      allTypes: 'Alle Wortarten',
      meaningTab: 'Bedeutung',
      grammarTab: 'Grammatik',
      declensionTab: 'Deklination',
      conjugationTab: 'Konjugation',
      examplesTab: 'Beispiele',
      synonymsTab: 'Synonyme',
      pluralLabel: 'Plural',
      casesLabel: 'Fälle',
      meaningsLabel: 'Bedeutungen',
      examplesLabel: 'Beispiele',
      compoundLabel: 'Wortbildung',
      addToFlashcards: 'Zu Vokabelkarten',
      inFlashcards: 'Im Lernstapel',
      noResults: 'Kein passender Eintrag im Wörterbuch gefunden.',
    },
    grammar: {
      title: 'Grammatik-Analyse',
      analyzerTab: 'Satzanalyse',
      tablesTab: 'Grammatik-Tabellen',
      inputPlaceholder: 'Deutschen Satz zur Analyse eingeben…',
      analyzeBtn: 'Analysieren',
      aiExplainBtn: 'KI-Vertiefung',
      detailedAnalysis: 'Analyse im Detail',
      sentenceStructure: 'Satzstruktur',
      presetsLabel: 'Beispielsätze',
      confidenceHigh: 'Hohe Sicherheit',
      confidenceMedium: 'Teilweise erkannt',
      confidenceLow: 'Unbekannte Wörter enthalten',
    },
    learning: {
      title: 'Lernen',
      courseAreas: 'Kursbereiche',
      yourExercises: 'Deine Übungen',
      showAll: 'Alle anzeigen',
      startLesson: 'Lektion starten',
      nextQuestion: 'Nächste Aufgabe',
      checkAnswer: 'Prüfen',
      correct: 'Richtig!',
      incorrect: 'Nicht ganz — schau dir die Regel an:',
      lessonComplete: 'Lektion abgeschlossen!',
    },
    flashcards: {
      title: 'Vokabelkarten',
      tapToFlip: 'Tippen zum Umdrehen',
      wrong: 'Falsch',
      hard: 'Schwer',
      good: 'Gut',
      easy: 'Richtig',
      dueToday: 'Heute fällig',
      deckDone: 'Alle fälligen Karten wiederholt!',
      reviewAgain: 'Stapel erneut üben',
    },
    tutor: {
      title: 'KI Tutor',
      explanationLang: 'Erklärungssprache',
      inputPlaceholder: 'Deine Frage zur deutschen Grammatik…',
      send: 'Senden',
      welcomeMessage: 'Hallo! Ich bin dein Wortiva Sprachtutor. Frag mich alles über Fälle, Zeiten, Satzbau oder lass deine Sätze korrigieren.',
    },
    progress: {
      title: 'Mein Fortschritt',
      thisWeek: 'Diese Woche',
      thisMonth: 'Diesen Monat',
      thisYear: 'Dieses Jahr',
      streakDays: 'Tage in Folge',
      points: 'Punkte',
      learnedWords: 'Gelernte Wörter',
      studyTime: 'Lernzeit',
      greatJob: 'Großartig!',
      greatJobSub: 'Du machst große Fortschritte!',
      cefrMastery: 'GER-Stufenübersicht (A1–C2)',
    },
    settings: {
      title: 'Einstellungen',
      languageRegion: 'Sprache & Region',
      appearance: 'Design',
      darkMode: 'Dunkelmodus',
      lightMode: 'Hellmodus',
      notifications: 'Lern-Erinnerungen',
      dailyGoal: 'Tagesziel',
      targetLanguages: 'Sprachmodule (Erweiterbar)',
      activePack: 'Aktiv',
      upcomingPack: 'Demnächst',
      resetData: 'Lernstand zurücksetzen',
      aboutApp: 'Über Wortiva',
    },
  },
  fa: {
    appName: 'Wortiva',
    tagline: 'یادگیری · درک · مکالمه',
    nav: {
      home: 'خانه',
      translator: 'مترجم',
      dictionary: 'فرهنگ لغت',
      grammar: 'گرامر',
      learning: 'آموزش',
      progress: 'پیشرفت',
      settings: 'پروفایل',
      aiTutor: 'معلم هوشمند',
      flashcards: 'فلش‌کارت',
    },
    home: {
      heroTitle: 'تسلط بر زبان آلمانی',
      heroSubtitle: 'یادگیری · درک · مکالمه',
      progressTitle: 'پیشرفت یادگیری شما',
      levelLabel: 'سطح',
      streakSuffix: 'روز پیاپی',
      studyToday: 'شروع تمرین امروز',
      quickModules: 'ابزارها و بخش‌ها',
      wordOfTheDay: 'واژه روز',
      openDetails: 'مشاهده جزئیات واژه',
      moreTools: 'فلش‌کارت‌ها',
      architectureNote: '',
    },
    translator: {
      title: 'مترجم هوشمند',
      autoDetect: 'تشخیص خودکار',
      detectedAs: 'زبان شناسایی‌شده',
      placeholder: 'متن آلمانی، فارسی یا انگلیسی را وارد کنید…',
      translateBtn: 'ترجمه',
      aiContextBtn: 'ترجمه زمینه‌ای هوشمند',
      alternatives: 'ترجمه‌های جایگزین',
      wordBreakdown: 'تحلیل واژه‌به‌واژه',
      wordFamily: 'خانواده واژه و مشتقات',
      copy: 'کپی',
      copied: 'کپی شد',
      share: 'اشتراک‌گذاری',
      listen: 'تلفظ',
      voiceInput: 'ورودی صوتی',
      history: 'تاریخچه',
      favorites: 'علاقه‌مندی‌ها',
      emptyHistory: 'هنوز ترجمه‌ای ذخیره نشده است.',
    },
    dictionary: {
      title: 'فرهنگ لغت تخصصی',
      searchPlaceholder: 'جستجو به آلمانی، فارسی یا انگلیسی…',
      allLevels: 'همه سطوح',
      allTypes: 'همه نقش‌ها',
      meaningTab: 'معانی',
      grammarTab: 'دستور زبان',
      declensionTab: 'صرف حالت‌ها',
      conjugationTab: 'صرف فعل',
      examplesTab: 'مثال‌ها',
      synonymsTab: 'مترادف‌ها',
      pluralLabel: 'جمع',
      casesLabel: 'حالت‌های دستوری (Fälle)',
      meaningsLabel: 'معانی',
      examplesLabel: 'جملات نمونه',
      compoundLabel: 'ساختار واژه مرکب',
      addToFlashcards: 'افزودن به فلش‌کارت',
      inFlashcards: 'در دسته مرور',
      noResults: 'واژه‌ای در فرهنگ لغت یافت نشد.',
    },
    grammar: {
      title: 'تحلیلگر گرامر و جمله',
      analyzerTab: 'تحلیل جمله',
      tablesTab: 'جداول گرامر',
      inputPlaceholder: 'یک جمله آلمانی برای تحلیل وارد کنید…',
      analyzeBtn: 'تحلیل جمله',
      aiExplainBtn: 'توضیح عمیق هوش مصنوعی',
      detailedAnalysis: 'تحلیل دقیق واژگان',
      sentenceStructure: 'ساختار جمله (Satzstruktur)',
      presetsLabel: 'جملات نمونه',
      confidenceHigh: 'اطمینان بالا',
      confidenceMedium: 'تحلیل جزئی',
      confidenceLow: 'دارای واژگان ناشناخته',
    },
    learning: {
      title: 'مسیر یادگیری',
      courseAreas: 'حوزه‌های آموزشی',
      yourExercises: 'تمرین‌های شما',
      showAll: 'نمایش همه',
      startLesson: 'شروع درس',
      nextQuestion: 'سوال بعدی',
      checkAnswer: 'بررسی پاسخ',
      correct: 'آفرین! کاملاً درست است.',
      incorrect: 'دقیق نیست — به نکته دستوری توجه کنید:',
      lessonComplete: 'درس با موفقیت تمام شد!',
    },
    flashcards: {
      title: 'فلش‌کارت‌های مرور',
      tapToFlip: 'برای مشاهده معنی لمس کنید',
      wrong: 'نادرست',
      hard: 'سخت',
      good: 'خوب',
      easy: 'عالی',
      dueToday: 'آماده مرور امروز',
      deckDone: 'تمام کارت‌های امروز مرور شدند!',
      reviewAgain: 'مرور دوباره دسته',
    },
    tutor: {
      title: 'معلم هوشمند آلمانی',
      explanationLang: 'زبان توضیحات',
      inputPlaceholder: 'سوال گرامری یا جمله خود را بپرسید…',
      send: 'ارسال',
      welcomeMessage: 'سلام! من معلم هوشمند Wortiva هستم. هر سوالی درباره حالت‌های چهارگانه، زمان‌ها، ساختار جمله یا اصلاح متن دارید بپرسید.',
    },
    progress: {
      title: 'آمار و پیشرفت من',
      thisWeek: 'این هفته',
      thisMonth: 'این ماه',
      thisYear: 'امسال',
      streakDays: 'روز پیاپی',
      points: 'امتیاز',
      learnedWords: 'واژه آموخته‌شده',
      studyTime: 'زمان مطالعه',
      greatJob: 'فوق‌العاده!',
      greatJobSub: 'پیشرفت شما بسیار چشمگیر است!',
      cefrMastery: 'تسلط بر سطوح (A1 تا C2)',
    },
    settings: {
      title: 'تنظیمات و پروفایل',
      languageRegion: 'زبان رابط و منطقه',
      appearance: 'ظاهر برنامه',
      darkMode: 'حالت تاریک',
      lightMode: 'حالت روشن',
      notifications: 'یادآور مطالعه',
      dailyGoal: 'هدف روزانه',
      targetLanguages: 'بسته‌های زبانی (آماده توسعه)',
      activePack: 'فعال',
      upcomingPack: 'به زودی',
      resetData: 'بازنشانی پیشرفت',
      aboutApp: 'درباره Wortiva',
    },
  },
  en: {
    appName: 'Wortiva',
    tagline: 'Learn · Understand · Speak',
    nav: {
      home: 'Home',
      translator: 'Translator',
      dictionary: 'Dictionary',
      grammar: 'Grammar',
      learning: 'Learn',
      progress: 'Progress',
      settings: 'Profile',
      aiTutor: 'AI Tutor',
      flashcards: 'Flashcards',
    },
    home: {
      heroTitle: 'Master German',
      heroSubtitle: 'Learn · Understand · Speak',
      progressTitle: 'Your Learning Progress',
      levelLabel: 'Level',
      streakSuffix: 'Day Streak',
      studyToday: 'Study Today',
      quickModules: 'Tools & Modules',
      wordOfTheDay: 'Word of the Day',
      openDetails: 'Open Word Details',
      moreTools: 'Flashcards',
      architectureNote: '',
    },
    translator: {
      title: 'Translator',
      autoDetect: 'Auto-Detect',
      detectedAs: 'Detected',
      placeholder: 'Enter German, Persian, or English text…',
      translateBtn: 'Translate',
      aiContextBtn: 'AI Context Translation',
      alternatives: 'Alternative Translations',
      wordBreakdown: 'Word-by-Word Breakdown',
      wordFamily: 'Word Family & Variations',
      copy: 'Copy',
      copied: 'Copied',
      share: 'Share',
      listen: 'Listen',
      voiceInput: 'Voice Input',
      history: 'History',
      favorites: 'Favorites',
      emptyHistory: 'No saved translations yet.',
    },
    dictionary: {
      title: 'Dictionary',
      searchPlaceholder: 'Search German, فارسی, or English…',
      allLevels: 'All Levels',
      allTypes: 'All Parts of Speech',
      meaningTab: 'Meaning',
      grammarTab: 'Grammar',
      declensionTab: 'Declension',
      conjugationTab: 'Conjugation',
      examplesTab: 'Examples',
      synonymsTab: 'Synonyms',
      pluralLabel: 'Plural',
      casesLabel: 'Cases',
      meaningsLabel: 'Meanings',
      examplesLabel: 'Examples',
      compoundLabel: 'Compound Structure',
      addToFlashcards: 'Add to Flashcards',
      inFlashcards: 'In Review Deck',
      noResults: 'No matching entry found in the dictionary.',
    },
    grammar: {
      title: 'Grammar Analyzer',
      analyzerTab: 'Sentence Analyzer',
      tablesTab: 'Grammar Tables',
      inputPlaceholder: 'Enter a German sentence to analyze…',
      analyzeBtn: 'Analyze',
      aiExplainBtn: 'AI Deep Explain',
      detailedAnalysis: 'Detailed Token Analysis',
      sentenceStructure: 'Sentence Structure',
      presetsLabel: 'Example Sentences',
      confidenceHigh: 'High Confidence',
      confidenceMedium: 'Partial Match',
      confidenceLow: 'Contains Unknown Words',
    },
    learning: {
      title: 'Learning',
      courseAreas: 'Course Areas',
      yourExercises: 'Your Exercises',
      showAll: 'View all',
      startLesson: 'Start Lesson',
      nextQuestion: 'Next Question',
      checkAnswer: 'Check',
      correct: 'Correct!',
      incorrect: 'Not quite — review the grammar rule:',
      lessonComplete: 'Lesson Complete!',
    },
    flashcards: {
      title: 'Flashcards',
      tapToFlip: 'Tap to flip',
      wrong: 'Wrong',
      hard: 'Hard',
      good: 'Good',
      easy: 'Correct',
      dueToday: 'Due Today',
      deckDone: 'All due cards reviewed!',
      reviewAgain: 'Practice Deck Again',
    },
    tutor: {
      title: 'AI Tutor',
      explanationLang: 'Explanation Language',
      inputPlaceholder: 'Ask any German grammar question…',
      send: 'Send',
      welcomeMessage: 'Hello! I am your Wortiva language tutor. Ask me about cases, tenses, word order, or ask me to check your German sentences.',
    },
    progress: {
      title: 'My Progress',
      thisWeek: 'This Week',
      thisMonth: 'This Month',
      thisYear: 'This Year',
      streakDays: 'Day Streak',
      points: 'Points',
      learnedWords: 'Learned Words',
      studyTime: 'Study Time',
      greatJob: 'Great Job!',
      greatJobSub: 'You are making steady progress!',
      cefrMastery: 'CEFR Level Mastery (A1–C2)',
    },
    settings: {
      title: 'Settings',
      languageRegion: 'Language & Region',
      appearance: 'Appearance',
      darkMode: 'Dark Mode',
      lightMode: 'Light Mode',
      notifications: 'Study Reminders',
      dailyGoal: 'Daily Goal',
      targetLanguages: 'Language Modules (Extensible)',
      activePack: 'Active',
      upcomingPack: 'Planned',
      resetData: 'Reset Progress',
      aboutApp: 'About Wortiva',
    },
  },
  tr: {
    appName: 'Wortiva',
    tagline: 'Öğren · Anla · Konuş',
    nav: {
      home: 'Başlangıç',
      translator: 'Çevirmen',
      dictionary: 'Sözlük',
      grammar: 'Dilbilgisi',
      learning: 'Öğrenme',
      progress: 'İlerleme',
      settings: 'Profil',
      aiTutor: 'YZ Öğretmen',
      flashcards: 'Kartlar',
    },
    home: {
      heroTitle: 'Almancada Ustalaş',
      heroSubtitle: 'Öğren · Anla · Konuş',
      progressTitle: 'Öğrenme İlerlemen',
      levelLabel: 'Seviye',
      streakSuffix: 'Günlük Seri',
      studyToday: 'Bugün Çalış',
      quickModules: 'Araçlar ve Modüller',
      wordOfTheDay: 'Günün Kelimesi',
      openDetails: 'Kelime Detayları',
      moreTools: 'Kelime Kartları',
      architectureNote: '%75 deterministik dil motoru · %25 bağlamsal yapay zeka',
    },
    translator: {
      title: 'Çevirmen',
      autoDetect: 'Otomatik Algıla',
      detectedAs: 'Algılanan',
      placeholder: 'Almanca, Farsça, İngilizce veya Türkçe metin girin…',
      translateBtn: 'Çevir',
      aiContextBtn: 'YZ Bağlamsal Çeviri',
      alternatives: 'Alternatif Çeviriler',
      wordBreakdown: 'Kelime Kelime Analiz',
      wordFamily: 'Kelime Ailesi ve Türevler',
      copy: 'Kopyala',
      copied: 'Kopyalandı',
      share: 'Paylaş',
      listen: 'Dinle',
      voiceInput: 'Sesli Giriş',
      history: 'Geçmiş',
      favorites: 'Favoriler',
      emptyHistory: 'Henüz kayıtlı çeviri yok.',
    },
    dictionary: {
      title: 'Sözlük',
      searchPlaceholder: 'Deutsch, فارسی, English veya Türkçe ara…',
      allLevels: 'Tüm Seviyeler',
      allTypes: 'Tüm Türler',
      meaningTab: 'Anlam',
      grammarTab: 'Dilbilgisi',
      declensionTab: 'Çekim (Fälle)',
      conjugationTab: 'Fiil Çekimi',
      examplesTab: 'Örnekler',
      synonymsTab: 'Eş Anlamlılar',
      pluralLabel: 'Çoğul',
      casesLabel: 'İsmin Halleri',
      meaningsLabel: 'Anlamlar',
      examplesLabel: 'Örnek Cümleler',
      compoundLabel: 'Bileşik Yapı',
      addToFlashcards: 'Kartlara Ekle',
      inFlashcards: 'Destede',
      noResults: 'Sözlükte eşleşen kayıt bulunamadı.',
    },
    grammar: {
      title: 'Dilbilgisi Analizi',
      analyzerTab: 'Cümle Analizi',
      tablesTab: 'Dilbilgisi Tabloları',
      inputPlaceholder: 'Analiz için Almanca bir cümle girin…',
      analyzeBtn: 'Analiz Et',
      aiExplainBtn: 'YZ Detaylı Açıklama',
      detailedAnalysis: 'Detaylı Kelime Analizi',
      sentenceStructure: 'Cümle Yapısı',
      presetsLabel: 'Örnek Cümleler',
      confidenceHigh: 'Yüksek Güven',
      confidenceMedium: 'Kısmi Eşleşme',
      confidenceLow: 'Bilinmeyen Kelimeler Var',
    },
    learning: {
      title: 'Öğrenme',
      courseAreas: 'Kurs Alanları',
      yourExercises: 'Alıştırmaların',
      showAll: 'Tümünü Gör',
      startLesson: 'Derse Başla',
      nextQuestion: 'Sonraki Soru',
      checkAnswer: 'Kontrol Et',
      correct: 'Doğru!',
      incorrect: 'Tam değil — kuralı incele:',
      lessonComplete: 'Ders Tamamlandı!',
    },
    flashcards: {
      title: 'Kelime Kartları',
      tapToFlip: 'Çevirmek için dokun',
      wrong: 'Yanlış',
      hard: 'Zor',
      good: 'İyi',
      easy: 'Doğru',
      dueToday: 'Bugün Tekrar',
      deckDone: 'Bugünkü tüm kartlar tamamlandı!',
      reviewAgain: 'Desteyi Tekrar Et',
    },
    tutor: {
      title: 'YZ Öğretmen',
      explanationLang: 'Açıklama Dili',
      inputPlaceholder: 'Almanca dilbilgisi sorunuzu yazın…',
      send: 'Gönder',
      welcomeMessage: 'Merhaba! Ben Wortiva dil öğretmenin. İsmin halleri, zamanlar, cümle yapısı veya cümle düzeltme hakkında her şeyi sorabilirsin.',
    },
    progress: {
      title: 'İlerlemem',
      thisWeek: 'Bu Hafta',
      thisMonth: 'Bu Ay',
      thisYear: 'Bu Yıl',
      streakDays: 'Günlük Seri',
      points: 'Puan',
      learnedWords: 'Öğrenilen Kelime',
      studyTime: 'Çalışma Süresi',
      greatJob: 'Harika İş!',
      greatJobSub: 'Büyük bir ilerleme kaydediyorsun!',
      cefrMastery: 'CEFR Seviye Hakimiyeti (A1–C2)',
    },
    settings: {
      title: 'Ayarlar',
      languageRegion: 'Dil ve Bölge',
      appearance: 'Görünüm',
      darkMode: 'Karanlık Mod',
      lightMode: 'Aydınlık Mod',
      notifications: 'Çalışma Hatırlatıcıları',
      dailyGoal: 'Günlük Hedef',
      targetLanguages: 'Dil Modülleri (Genişletilebilir)',
      activePack: 'Aktif',
      upcomingPack: 'Planlanan',
      resetData: 'İlerlemeyi Sıfırla',
      aboutApp: 'Wortiva Hakkında',
    },
  },
};
