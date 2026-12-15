import type { CEFRLevel, LearningExercise, LearningLesson, LocalizedText } from '../types/linguistics';

interface MenschenBlueprintItem {
  volume: 'A1.1' | 'A1.2' | 'A2.1' | 'A2.2' | 'B1.1' | 'B1.2';
  level: CEFRLevel;
  modul: number;
  lektion: number;
  titleDe: string;
  isPlaceholder?: boolean;
  topic: LocalizedText;
  focus: LocalizedText;
  taughtWordIds: string[];
  aufgaben: Array<{
    aufgabe: number;
    skill: 'Lesen' | 'Hören' | 'Schreiben' | 'Sprechen' | 'Grammatik';
    exerciseTypeLabel: string;
    keyRule: LocalizedText;
    exercises: LearningExercise[];
  }>;
}

const MENSCHEN_BLUEPRINT: MenschenBlueprintItem[] = [
  // ================= A1.1 — Modul 1 (Lektionen 1–3) =================
  {
    volume: 'A1.1',
    level: 'A1',
    modul: 1,
    lektion: 1,
    titleDe: 'Hallo! Ich bin Nicole',
    topic: {
      de: 'Begrüßung, Namen & sich vorstellen',
      fa: 'احوال‌پرسی، نام و معرفی خود',
      en: 'Greetings, names & introductions',
      tr: 'Selamlaşma, isimler ve tanışma',
    },
    focus: {
      de: 'Präsens (ich/du/Sie), W-Fragen (Wer? Woher?)',
      fa: 'زمان حال (ich/du/Sie) و پرسش‌های W',
      en: 'Present tense (ich/du/Sie) & W-questions',
      tr: 'Şimdiki zaman (ich/du/Sie) ve W-soruları',
    },
    taughtWordIds: ['v-sein', 'n-sprache', 'adj-deutsch', 'adj-gut'],
    aufgaben: [
      {
        aufgabe: 1,
        skill: 'Sprechen',
        exerciseTypeLabel: 'Dialogübung',
        keyRule: {
          de: 'In der formellen Anrede „Sie“ endet das Verb auf -en (Woher kommen Sie?). Im Statement steht das Verb auf Position 2.',
          fa: 'در خطاب محترمانه Sie فعل با -en صرف می‌شود و در جمله خبری فعل در جایگاه دوم است.',
          en: 'With formal "Sie", verbs end in -en. In statements, the conjugated verb sits in position 2.',
          tr: 'Resmi "Sie" hitabında fiil -en ile biter. Düz cümlede fiil 2. sıradadır.',
        },
        exercises: [
          {
            id: 'm-a1-1-l1-a1-e1',
            level: 'A1',
            category: 'Konversation',
            type: 'multiple-choice',
            prompt: {
              de: 'Welche Form passt im Dialog?',
              fa: 'کدام شکل فعل در این گفتگو درست است؟',
              en: 'Which verb form fits the dialogue?',
              tr: 'Diyaloğa hangi fiil biçimi uyar?',
            },
            germanContext: 'Guten Tag! Woher ___ Sie? — Ich komme aus dem Iran.',
            options: ['komme', 'kommst', 'kommt', 'kommen'],
            correctAnswer: 'kommen',
            explanation: {
              de: 'Bei der Höflichkeitsform „Sie“ endet das Verb immer auf -en.',
              fa: 'برای ضمیر محترمانه Sie همیشه از شناسه -en استفاده می‌شود.',
              en: 'Formal "Sie" always takes the -en verb ending.',
              tr: 'Resmi "Sie" her zaman -en eki alır.',
            },
          },
          {
            id: 'm-a1-1-l1-a1-e2',
            level: 'A1',
            category: 'Konversation',
            type: 'fill-blank',
            prompt: {
              de: 'Ergänze die passende Begrüßungsform von „sein“:',
              fa: 'شکل درست فعل sein را بنویسید:',
              en: 'Fill in the correct form of "sein":',
              tr: '"sein" fiilinin doğru formunu yazın:',
            },
            germanContext: 'Hallo, ich ___ Sara. Und wer bist du?',
            correctAnswer: 'bin',
            explanation: {
              de: 'Mit „ich“ verwendet man die unregelmäßige Form „bin“.',
              fa: 'برای ضمیر ich فعل sein به صورت bin صرف می‌شود.',
              en: 'With "ich", the verb "sein" conjugates as "bin".',
              tr: '"ich" zamiri ile "sein" fiili "bin" olur.',
            },
          },
        ],
      },
      {
        aufgabe: 2,
        skill: 'Hören',
        exerciseTypeLabel: 'Hörverstehen',
        keyRule: {
          de: 'W-Fragen beginnen mit einem Fragewort (Wie? Woher? Was?) auf Position 1, das Verb folgt direkt auf Position 2.',
          fa: 'جملات پرسشی با W با کلمه پرسشی در جایگاه اول و فعل در جایگاه دوم ساخته می‌شوند.',
          en: 'W-questions start with a question word in position 1 followed immediately by the verb.',
          tr: 'W-soruları 1. sırada soru kelimesi, 2. sırada fiil ile kurulur.',
        },
        exercises: [
          {
            id: 'm-a1-1-l1-a2-e1',
            level: 'A1',
            category: 'Hören',
            type: 'multiple-choice',
            prompt: {
              de: 'Höre den Satz und wähle die richtige Frage nach der Herkunft:',
              fa: 'به جمله گوش دهید و پرسش درست برای ملیت را انتخاب کنید:',
              en: 'Listen and choose the right origin question:',
              tr: 'Cümleyi dinleyin ve doğru köken sorusunu seçin:',
            },
            germanContext: 'Audio anhören und Frage ergänzen',
            audioText: 'Woher kommst du? Ich komme aus Teheran.',
            options: ['Wie heißt du?', 'Woher kommst du?', 'Was machst du?', 'Wer ist das?'],
            correctAnswer: 'Woher kommst du?',
            explanation: {
              de: 'Nach dem Herkunftsland fragt man auf Deutsch mit „Woher …?“.',
              fa: 'برای پرسش درباره کشور یا شهر مبدا از «Woher» استفاده می‌شود.',
              en: 'You ask about origin in German using "Woher …?".',
              tr: 'Köken sormak için "Woher …?" kullanılır.',
            },
          },
        ],
      },
    ],
  },
  {
    volume: 'A1.1',
    level: 'A1',
    modul: 1,
    lektion: 2,
    titleDe: 'Ich bin Journalistin',
    topic: {
      de: 'Berufe, Arbeitsort & Tätigkeiten',
      fa: 'شغل‌ها، محل کار و فعالیت‌ها',
      en: 'Professions, workplaces & activities',
      tr: 'Meslekler, iş yeri ve faaliyetler',
    },
    focus: {
      de: 'Wortbildung mit -in, Verbkonjugation (du/er/sie/wir)',
      fa: 'ساخت اسم شغل مونث با -in و صرف فعل زمان حال',
      en: 'Feminine job suffix -in & verb conjugation',
      tr: '-in meslek eki ve fiil çekimi',
    },
    taughtWordIds: ['n-arbeit', 'v-wohnen', 'v-lernen', 'n-stadt'],
    aufgaben: [
      {
        aufgabe: 1,
        skill: 'Grammatik',
        exerciseTypeLabel: 'Lückentext',
        keyRule: {
          de: 'Berufsbezeichnungen für Frauen enden oft auf -in (Lehrer → Lehrerin, Arzt → Ärztin). Vor Berufen nach „sein“ steht meist kein Artikel.',
          fa: 'نام شغل‌های مونث اغلب پسوند -in می‌گیرند و پس از sein بدون حرف تعریف می‌آیند.',
          en: 'Feminine job titles usually end in -in, and no article is used after "sein" for professions.',
          tr: 'Kadın meslek adları genelde -in eki alır ve "sein" sonrası artikel kullanılmaz.',
        },
        exercises: [
          {
            id: 'm-a1-1-l2-a1-e1',
            level: 'A1',
            category: 'Grammatik',
            type: 'fill-blank',
            prompt: {
              de: 'Ergänze das Verb „arbeiten“ in der 3. Person Singular:',
              fa: 'فعل arbeiten را برای سوم شخص مفرد صرف کنید:',
              en: 'Conjugate "arbeiten" for 3rd person singular:',
              tr: '"arbeiten" fiilini 3. tekil şahısta çekin:',
            },
            germanContext: 'Mein Bruder ___ bei einer Bank in München.',
            correctAnswer: 'arbeitet',
            explanation: {
              de: 'Verbstämme auf -t/-d (arbeit-) erhalten ein zusätzliches -e-: er arbeitet.',
              fa: 'فعل‌هایی که ریشه آن‌ها به t ختم می‌شود، شناسه -et می‌گیرند: er arbeitet.',
              en: 'Verb stems ending in -t/-d insert an extra -e-: er arbeitet.',
              tr: 'Kökü -t/-d ile biten fiiller -et eki alır: er arbeitet.',
            },
          },
        ],
      },
      {
        aufgabe: 2,
        skill: 'Schreiben',
        exerciseTypeLabel: 'Satzbau',
        keyRule: {
          de: 'Aussagesatz: Subjekt oder Zeit/Ort (Pos. 1) + konjugiertes Verb (Pos. 2).',
          fa: 'در جمله خبری ساده، فعل همیشه در جایگاه دوم قرار می‌گیرد.',
          en: 'In declarative clauses, the conjugated verb holds position 2.',
          tr: 'Düz cümlede çekimli fiil her zaman 2. pozisyondadır.',
        },
        exercises: [
          {
            id: 'm-a1-1-l2-a2-e1',
            level: 'A1',
            category: 'Schreiben',
            type: 'sentence-order',
            prompt: {
              de: 'Bilde einen Satz über Beruf und Ort:',
              fa: 'یک جمله درست درباره شغل و محل زندگی بسازید:',
              en: 'Arrange a correct sentence about work and city:',
              tr: 'Meslek ve şehir hakkında doğru bir cümle kurun:',
            },
            germanContext: 'Ich / als / arbeite / Lehrerin / in Hamburg.',
            wordBank: ['Ich', 'arbeite', 'als', 'Lehrerin', 'in Hamburg.'],
            correctAnswer: 'Ich arbeite als Lehrerin in Hamburg.',
            explanation: {
              de: '„Ich“ (Pos. 1) + „arbeite“ (Pos. 2) + „als Lehrerin in Hamburg“.',
              fa: 'فاعل + فعل (arbeite) در جایگاه دوم + شغل و مکان.',
              en: 'Subject "Ich" + conjugated verb "arbeite" in pos. 2.',
              tr: 'Özne + 2. sırada çekimli fiil "arbeite".',
            },
          },
        ],
      },
    ],
  },
  {
    volume: 'A1.1',
    level: 'A1',
    modul: 1,
    lektion: 3,
    titleDe: 'Das ist meine Mutter',
    topic: {
      de: 'Familie, Verwandtschaft & Sprachen',
      fa: 'خانواده، بستگان و زبان‌ها',
      en: 'Family, relatives & languages',
      tr: 'Aile, akrabalar ve diller',
    },
    focus: {
      de: 'Possessivartikel mein/meine, Ja-/Nein-Fragen & doch',
      fa: 'صفت ملکی mein/meine، پرسش بله/خیر و واژه doch',
      en: 'Possessives mein/meine & yes/no/doch answers',
      tr: 'İyelik artikelleri mein/meine ve ja/nein/doch',
    },
    taughtWordIds: ['n-mann', 'n-frau', 'n-kind', 'n-haus', 'v-sprechen'],
    aufgaben: [
      {
        aufgabe: 1,
        skill: 'Lesen',
        exerciseTypeLabel: 'Multiple Choice',
        keyRule: {
          de: 'Possessivartikel passen sich dem Genus des Nomens an: mein Vater (mask.), meine Mutter (fem.), mein Kind (neutr.), meine Eltern (Plural).',
          fa: 'صفت ملکی بر اساس جنسیت اسم تغییر می‌کند: mein برای مذکر/خنثی، meine برای مونث/جمع.',
          en: 'Possessives follow noun gender: mein (masc/neut), meine (fem/plural).',
          tr: 'İyelik artikelleri ismin cinsine uyar: mein (eril/nötr), meine (dişil/çoğul).',
        },
        exercises: [
          {
            id: 'm-a1-1-l3-a1-e1',
            level: 'A1',
            category: 'Lesen',
            type: 'multiple-choice',
            prompt: {
              de: 'Wähle den richtigen Possessivartikel:',
              fa: 'صفت ملکی درست را انتخاب کنید:',
              en: 'Choose the right possessive article:',
              tr: 'Doğru iyelik artikelini seçin:',
            },
            germanContext: 'Das ist ___ Schwester. Sie wohnt in Köln.',
            options: ['mein', 'meine', 'meinen', 'meinem'],
            correctAnswer: 'meine',
            explanation: {
              de: '„die Schwester“ ist feminin, daher „meine Schwester“.',
              fa: 'واژه Schwester مونث (die) است؛ بنابراین meine به کار می‌رود.',
              en: '"die Schwester" is feminine, so use "meine".',
              tr: '"die Schwester" dişil olduğu için "meine" kullanılır.',
            },
          },
          {
            id: 'm-a1-1-l3-a1-e2',
            level: 'A1',
            category: 'Lesen',
            type: 'multiple-choice',
            prompt: {
              de: 'Beantworte eine negative Ja-/Nein-Frage positiv:',
              fa: 'به یک پرسش منفی پاسخ مثبت بدهید:',
              en: 'Give a positive reply to a negated question:',
              tr: 'Olumsuz bir soruya olumlu yanıt verin:',
            },
            germanContext: 'Spricht dein Vater kein Deutsch? — ___, er spricht sehr gut Deutsch!',
            options: ['Ja', 'Nein', 'Doch', 'Nicht'],
            correctAnswer: 'Doch',
            explanation: {
              de: 'Auf eine verneinte Frage (kein/nicht) antwortet man zustimmend/widersprechend mit „Doch“.',
              fa: 'برای رد کردن یک پرسش منفی و تایید مثبت بودن آن، در آلمانی از doch استفاده می‌شود.',
              en: 'Use "Doch" to say "yes, actually" in response to a negative question.',
              tr: 'Olumsuz bir soruyu olumluya çevirmek için "Doch" kullanılır.',
            },
          },
        ],
      },
    ],
  },

  // ================= A1.1 — Modul 2 (Lektionen 4–6) =================
  {
    volume: 'A1.1',
    level: 'A1',
    modul: 2,
    lektion: 4,
    titleDe: 'Das ist mein Tisch',
    topic: {
      de: 'Möbel, Wohnen & Gegenstände',
      fa: 'مبلمان، خانه و اشیا',
      en: 'Furniture, home & objects',
      tr: 'Mobilya, ev ve eşyalar',
    },
    focus: {
      de: 'Bestimmter & unbestimmter Artikel (der/die/das · ein/eine)',
      fa: 'حرف تعریف معین و نامعین (der/die/das و ein/eine)',
      en: 'Definite & indefinite articles (der/die/das, ein/eine)',
      tr: 'Belirli ve belirsiz artikeller',
    },
    taughtWordIds: ['n-tisch', 'n-buch', 'n-garten', 'adj-gross', 'adj-schoen'],
    aufgaben: [
      {
        aufgabe: 1,
        skill: 'Grammatik',
        exerciseTypeLabel: 'Multiple Choice',
        keyRule: {
          de: 'Maskulin: der / ein · Feminin: die / eine · Neutrum: das / ein.',
          fa: 'مذکر: der / ein · مونث: die / eine · خنثی: das / ein.',
          en: 'Masculine: der / ein · Feminine: die / eine · Neuter: das / ein.',
          tr: 'Eril: der / ein · Dişil: die / eine · Nötr: das / ein.',
        },
        exercises: [
          {
            id: 'm-a1-1-l4-a1-e1',
            level: 'A1',
            category: 'Grammatik',
            type: 'multiple-choice',
            prompt: {
              de: 'Welcher unbestimmte Artikel passt zu „Tisch“ (der Tisch)?',
              fa: 'حرف تعریف نامعین درست برای Tisch کدام است؟',
              en: 'Which indefinite article matches "Tisch"?',
              tr: '"Tisch" için hangi belirsiz artikel doğrudur?',
            },
            germanContext: 'Was ist das? — Das ist ___ Tisch.',
            options: ['ein', 'eine', 'einen', 'der'],
            correctAnswer: 'ein',
            explanation: {
              de: 'Im Nominativ maskulin heißt der unbestimmte Artikel „ein“.',
              fa: 'در حالت Nominativ مذکر از حرف تعریف نامعین ein استفاده می‌شود.',
              en: 'Nominative masculine indefinite article is "ein".',
              tr: 'Nominativ eril belirsiz artikel "ein"dir.',
            },
          },
        ],
      },
    ],
  },
  {
    volume: 'A1.1',
    level: 'A1',
    modul: 2,
    lektion: 5,
    titleDe: 'Der ist ja super!',
    topic: {
      de: 'Produkte, Farben & Preise',
      fa: 'محصولات، رنگ‌ها و قیمت‌ها',
      en: 'Products, colors & prices',
      tr: 'Ürünler, renkler ve fiyatlar',
    },
    focus: {
      de: 'Negativartikel kein/keine & Pluralbildung der Nomen',
      fa: 'حرف تعریف منفی kein/keine و جمع اسم‌ها',
      en: 'Negative article kein/keine & noun plurals',
      tr: 'Olumsuz artikel kein/keine ve çoğul ekleri',
    },
    taughtWordIds: ['n-woerterbuch', 'n-zeit', 'n-tag'],
    aufgaben: [
      {
        aufgabe: 1,
        skill: 'Grammatik',
        exerciseTypeLabel: 'Lückentext',
        keyRule: {
          de: 'Nomen verneint man mit kein (mask./neutr.) oder keine (fem./Plural). Im Plural gibt es keinen unbestimmten Artikel.',
          fa: 'اسم‌ها با kein/keine منفی می‌شوند. اسم‌های جمع حرف تعریف نامعین ندارند.',
          en: 'Negate nouns with kein/keine; plural nouns have no indefinite article.',
          tr: 'İsimler kein/keine ile olumsuz yapılır; çoğullarda belirsiz artikel yoktur.',
        },
        exercises: [
          {
            id: 'm-a1-1-l5-a1-e1',
            level: 'A1',
            category: 'Grammatik',
            type: 'fill-blank',
            prompt: {
              de: 'Verneine das Nomen richtig (Plural):',
              fa: 'اسم جمع را به شکل درست منفی کنید:',
              en: 'Negate the plural noun:',
              tr: 'Çoğul ismi olumsuz yapın:',
            },
            germanContext: 'Sind das Bücher? — Nein, das sind ___ Bücher, das sind Hefte.',
            correctAnswer: 'keine',
            explanation: {
              de: 'Im Plural steht immer „keine“.',
              fa: 'برای اسم‌های جمع همیشه از keine استفاده می‌شود.',
              en: 'Plural negation always uses "keine".',
              tr: 'Çoğul isimlerde her zaman "keine" kullanılır.',
            },
          },
        ],
      },
    ],
  },
  {
    volume: 'A1.1',
    level: 'A1',
    modul: 2,
    lektion: 6,
    titleDe: 'Ich brauche kein Büro',
    topic: {
      de: 'Büroalltag, Technik & Telefonieren',
      fa: 'محیط اداری، فناوری و مکالمه تلفنی',
      en: 'Office essentials & phone calls',
      tr: 'Ofis yaşamı ve telefon',
    },
    focus: {
      de: 'Akkusativ mit haben, brauchen, suchen (den / einen / keinen)',
      fa: 'حالت Akkusativ با افعال haben و brauchen (den / einen / keinen)',
      en: 'Accusative after haben/brauchen/suchen',
      tr: 'haben/brauchen/suchen ile Akkusativ',
    },
    taughtWordIds: ['v-haben', 'n-kaffee', 'n-wasser'],
    aufgaben: [
      {
        aufgabe: 1,
        skill: 'Grammatik',
        exerciseTypeLabel: 'Multiple Choice',
        keyRule: {
          de: 'Nur maskuline Artikel ändern sich im Akkusativ: der → den, ein → einen, kein → keinen.',
          fa: 'در حالت Akkusativ فقط اسم مذکر تغییر می‌کند: der→den، ein→einen، kein→keinen.',
          en: 'Only masculine nouns change form in the accusative: der → den, ein → einen.',
          tr: 'Akkusativ halinde sadece eril artikeller değişir: der → den, ein → einen.',
        },
        exercises: [
          {
            id: 'm-a1-1-l6-a1-e1',
            level: 'A1',
            category: 'Grammatik',
            type: 'multiple-choice',
            prompt: {
              de: 'Wähle die richtige Akkusativform nach „brauchen“:',
              fa: 'شکل درست مفعول مستقیم (Akkusativ) را انتخاب کنید:',
              en: 'Choose the right accusative form after "brauchen":',
              tr: '"brauchen" fiilinden sonra doğru Akkusativ halini seçin:',
            },
            germanContext: 'Wir brauchen ___ neuen Laptop (der Laptop).',
            options: ['ein', 'eine', 'einen', 'der'],
            correctAnswer: 'einen',
            explanation: {
              de: '„brauchen“ verlangt Akkusativ; „der Laptop“ (maskulin) wird zu „einen“.',
              fa: 'فعل brauchen مفعول Akkusativ می‌خواهد و در مذکر به einen تبدیل می‌شود.',
              en: '"brauchen" takes accusative; masculine "der Laptop" takes "einen".',
              tr: '"brauchen" Akkusativ ister; eril isimde "einen" olur.',
            },
          },
        ],
      },
    ],
  },

  // ================= A1.2 — Modul 3 (Lektionen 7–9) =================
  {
    volume: 'A1.2',
    level: 'A1',
    modul: 3,
    lektion: 7,
    titleDe: '[Lektion title]',
    isPlaceholder: true,
    topic: {
      de: 'Freizeit, Hobbys & Fähigkeiten',
      fa: 'اوقات فراغت، سرگرمی‌ها و توانایی‌ها',
      en: 'Free time, hobbies & abilities',
      tr: 'Boş zaman, hobiler ve yetenekler',
    },
    focus: {
      de: 'Modalverb können + Satzklammer (Infinitiv am Ende)',
      fa: 'فعل کمکی können و ساختار کمان جمله',
      en: 'Modal verb können + sentence bracket',
      tr: 'Modal fiil können ve cümle parantezi',
    },
    taughtWordIds: ['v-koennen', 'v-lesen', 'v-schreiben'],
    aufgaben: [
      {
        aufgabe: 1,
        skill: 'Grammatik',
        exerciseTypeLabel: 'Satzbau',
        keyRule: {
          de: 'Modalverb „können“ steht konjugiert auf Position 2 (ich kann / du kannst / er kann), der Infinitiv steht am Satzende.',
          fa: 'فعل کمکی können در جایگاه دوم صرف می‌شود و مصدر فعل اصلی در انتهای جمله می‌آید.',
          en: 'Conjugated "können" goes in position 2 while the infinitive sits at the end.',
          tr: '"können" 2. sırada çekilir, mastar fiil cümlenin sonuna gider.',
        },
        exercises: [
          {
            id: 'm-a1-2-l7-a1-e1',
            level: 'A1',
            category: 'Grammatik',
            type: 'sentence-order',
            prompt: {
              de: 'Ordne den Satz mit dem Modalverb „können“:',
              fa: 'جمله زیر را با فعل کمکی können مرتب کنید:',
              en: 'Order the sentence with "können":',
              tr: '"können" ile cümleyi sıralayın:',
            },
            germanContext: 'gut / Ich / Deutsch / kann / sprechen.',
            wordBank: ['Ich', 'kann', 'gut', 'Deutsch', 'sprechen.'],
            correctAnswer: 'Ich kann gut Deutsch sprechen.',
            explanation: {
              de: 'Konjugiertes Modalverb „kann“ auf Pos. 2, Infinitiv „sprechen“ am Satzende.',
              fa: 'فعل کمکی kann در جایگاه دوم و مصدر sprechen در پایان جمله است.',
              en: 'Modal "kann" in position 2, infinitive "sprechen" at the end.',
              tr: 'Modal fiil "kann" 2. sırada, mastar "sprechen" sonda.',
            },
          },
        ],
      },
    ],
  },
  {
    volume: 'A1.2',
    level: 'A1',
    modul: 3,
    lektion: 8,
    titleDe: '[Lektion title]',
    isPlaceholder: true,
    topic: {
      de: 'Tagesablauf, Termine & Verabredungen',
      fa: 'برنامه روزانه، قرارها و زمان‌بندی',
      en: 'Daily schedule, appointments & time',
      tr: 'Günlük plan, randevular ve zaman',
    },
    focus: {
      de: 'Uhrzeit, temporale Präpositionen (am / um) & trennbare Verben',
      fa: 'بیان ساعت، حروف اضافه زمانی (am / um) و افعال جداشدنی',
      en: 'Telling time, am/um & separable verbs',
      tr: 'Saatler, am/um edatları ve ayrılabilir fiiller',
    },
    taughtWordIds: ['v-aufstehen', 'adv-heute', 'n-schule'],
    aufgaben: [
      {
        aufgabe: 1,
        skill: 'Lesen',
        exerciseTypeLabel: 'Lückentext',
        keyRule: {
          de: 'Für Wochentage und Tageszeiten sagt man „am“ (am Montag), für Uhrzeiten „um“ (um 9 Uhr).',
          fa: 'برای روزهای هفته از am و برای ساعت دقیق از um استفاده می‌شود.',
          en: 'Use "am" for days/parts of day and "um" for clock times.',
          tr: 'Günler için "am", saatler için "um" kullanılır.',
        },
        exercises: [
          {
            id: 'm-a1-2-l8-a1-e1',
            level: 'A1',
            category: 'Lesen',
            type: 'multiple-choice',
            prompt: {
              de: 'Welche Präposition gehört vor Uhrzeiten?',
              fa: 'پیش از ساعت کدام حرف اضافه می‌آید؟',
              en: 'Which preposition precedes a clock time?',
              tr: 'Saatlerden önce hangi edat gelir?',
            },
            germanContext: 'Der Deutschkurs beginnt ___ 18 Uhr.',
            options: ['am', 'im', 'um', 'in'],
            correctAnswer: 'um',
            explanation: {
              de: 'Vor Uhrzeiten steht immer „um“: um 18 Uhr.',
              fa: 'پیش از ساعت همیشه از حرف اضافه um استفاده می‌شود.',
              en: 'Always use "um" before clock times.',
              tr: 'Saatlerden önce her zaman "um" kullanılır.',
            },
          },
        ],
      },
    ],
  },
  {
    volume: 'A1.2',
    level: 'A1',
    modul: 3,
    lektion: 9,
    titleDe: '[Lektion title]',
    isPlaceholder: true,
    topic: {
      de: 'Essen, Trinken & Restaurantbesuch',
      fa: 'غذا، نوشیدنی و سفارش در رستوران',
      en: 'Food, drinks & ordering out',
      tr: 'Yeme-içme ve restoran',
    },
    focus: {
      de: 'mögen / möchte + Nullartikel bei unzählbaren Nomen',
      fa: 'فعل möchte / mögen و اسم‌های غیرقابل‌شمارش',
      en: 'mögen / möchte & uncountable nouns',
      tr: 'mögen / möchte ve sayılamayan isimler',
    },
    taughtWordIds: ['n-kaffee', 'n-wasser', 'v-lieben'],
    aufgaben: [
      {
        aufgabe: 1,
        skill: 'Sprechen',
        exerciseTypeLabel: 'Multiple Choice',
        keyRule: {
          de: 'Höfliche Bestellungen formuliert man mit „Ich möchte …“ oder „Ich hätte gern …“.',
          fa: 'برای سفارش محترمانه در رستوران از «Ich möchte …» استفاده می‌شود.',
          en: 'Use "Ich möchte …" to order politely.',
          tr: 'Kibarca sipariş vermek için "Ich möchte …" kullanılır.',
        },
        exercises: [
          {
            id: 'm-a1-2-l9-a1-e1',
            level: 'A1',
            category: 'Konversation',
            type: 'multiple-choice',
            prompt: {
              de: 'Wie bestellst du höflich einen Kaffee?',
              fa: 'چگونه به شکل مودبانه یک قهوه سفارش می‌دهید؟',
              en: 'How do you politely order a coffee?',
              tr: 'Kibarca nasıl kahve sipariş edersiniz?',
            },
            germanContext: 'Was möchten Sie trinken? — ___',
            options: [
              'Ich möchte einen Kaffee, bitte.',
              'Gib mir Kaffee.',
              'Ich brauche Kaffee.',
              'Es ist Kaffee.',
            ],
            correctAnswer: 'Ich möchte einen Kaffee, bitte.',
            explanation: {
              de: '„Ich möchte einen Kaffee, bitte.“ ist im Alltag und Restaurant Standard.',
              fa: 'عبارت Ich möchte einen Kaffee, bitte شکل مودبانه و استاندارد سفارش است.',
              en: '"Ich möchte einen Kaffee, bitte." is polite and natural.',
              tr: '"Ich möchte einen Kaffee, bitte." kibar ve doğaldır.',
            },
          },
        ],
      },
    ],
  },

  // ================= A1.2 — Modul 4 (Lektionen 10–12) =================
  {
    volume: 'A1.2',
    level: 'A1',
    modul: 4,
    lektion: 10,
    titleDe: '[Lektion title]',
    isPlaceholder: true,
    topic: {
      de: 'Unterwegs, Verkehrsmittel & Reisen',
      fa: 'رفت‌وآمد، وسایل نقلیه و سفر',
      en: 'Transit, transport & getting around',
      tr: 'Ulaşım ve yolculuk',
    },
    focus: {
      de: 'Trennbare Verben (einsteigen, umsteigen, abfahren) & mit + Dativ',
      fa: 'افعال جداشدنی و حرف اضافه mit + Dativ',
      en: 'Separable verbs & mit + dative',
      tr: 'Ayrılabilir fiiller ve mit + Dativ',
    },
    taughtWordIds: ['n-bahnhof', 'prep-mit', 'v-gehen'],
    aufgaben: [
      {
        aufgabe: 1,
        skill: 'Grammatik',
        exerciseTypeLabel: 'Multiple Choice',
        keyRule: {
          de: 'Bei trennbaren Verben wandert das Präfix ans Satzende: „Der Zug fährt um 9 Uhr ab.“ Nach „mit“ steht immer Dativ.',
          fa: 'در افعال جداشدنی پیشوند به انتهای جمله می‌رود و پس از mit حالت Dativ می‌آید.',
          en: 'Separable prefixes move to the end of main clauses; "mit" always governs dative.',
          tr: 'Ayrılabilir ön ekler cümle sonuna gider; "mit" daima Dativ ister.',
        },
        exercises: [
          {
            id: 'm-a1-2-l10-a1-e1',
            level: 'A1',
            category: 'Grammatik',
            type: 'multiple-choice',
            prompt: {
              de: 'Ergänze das trennbare Verb „umsteigen“:',
              fa: 'فعل جداشدنی umsteigen را در جمله کامل کنید:',
              en: 'Complete the separable verb "umsteigen":',
              tr: '"umsteigen" fiilini tamamlayın:',
            },
            germanContext: 'Wir ___ am Hauptbahnhof in die Linie U2 ___.',
            options: ['steigen ... um', 'umsteigen ... —', 'steigt ... um', 'steige ... um'],
            correctAnswer: 'steigen ... um',
            explanation: {
              de: 'Zu „wir“ gehört „steigen“, das Präfix „um“ steht am Ende.',
              fa: 'برای ضمیر wir فعل steigen و پیشوند um در پایان جمله قرار می‌گیرد.',
              en: 'With "wir", conjugate "steigen" and place "um" at the end.',
              tr: '"wir" ile "steigen" çekilir, "um" cümle sonunda yer alır.',
            },
          },
        ],
      },
    ],
  },
  {
    volume: 'A1.2',
    level: 'A1',
    modul: 4,
    lektion: 11,
    titleDe: '[Lektion title]',
    isPlaceholder: true,
    topic: {
      de: 'Alltag in der Vergangenheit & Tagesrückblick',
      fa: 'کارهای روزمره در گذشته و مرور روز',
      en: 'Yesterday & past daily activities',
      tr: 'Dün ve günlük geçmiş etkinlikler',
    },
    focus: {
      de: 'Perfekt mit „haben“ + Partizip II (ge-...-t / ge-...-en)',
      fa: 'گذشته نقلی (Perfekt) با فعل کمکی haben و صفت مفعولی',
      en: 'Perfekt with haben + Partizip II',
      tr: 'haben ile Perfekt ve Partizip II',
    },
    taughtWordIds: ['adv-gestern', 'v-sehen', 'v-lesen'],
    aufgaben: [
      {
        aufgabe: 1,
        skill: 'Schreiben',
        exerciseTypeLabel: 'Lückentext',
        keyRule: {
          de: 'Perfekt = Hilfsverb (haben/sein) auf Position 2 + Partizip II am Satzende: Ich habe gestern ein Buch gelesen.',
          fa: 'زمان Perfekt از فعل کمکی در جایگاه دوم و Partizip II در انتهای جمله ساخته می‌شود.',
          en: 'Perfekt combines auxiliary in position 2 + Partizip II at the clause end.',
          tr: 'Perfekt, 2. sırada yardımcı fiil + sonda Partizip II ile kurulur.',
        },
        exercises: [
          {
            id: 'm-a1-2-l11-a1-e1',
            level: 'A1',
            category: 'Schreiben',
            type: 'fill-blank',
            prompt: {
              de: 'Bilde das Partizip II von „kaufen“:',
              fa: 'شکل Partizip II فعل kaufen را بنویسید:',
              en: 'Write the Partizip II of "kaufen":',
              tr: '"kaufen" fiilinin Partizip II halini yazın:',
            },
            germanContext: 'Gestern habe ich frisches Brot ___.',
            correctAnswer: 'gekauft',
            explanation: {
              de: 'Regelmäßige Verben bilden das Partizip II mit ge- + Stamm + -t: gekauft.',
              fa: 'افعال باقاعده با ge + ریشه + t ساخته می‌شوند: gekauft.',
              en: 'Regular verbs form Partizip II with ge- + stem + -t.',
              tr: 'Düzenli fiiller ge- + kök + -t ile Partizip II oluşturur.',
            },
          },
        ],
      },
    ],
  },
  {
    volume: 'A1.2',
    level: 'A1',
    modul: 4,
    lektion: 12,
    titleDe: '[Lektion title]',
    isPlaceholder: true,
    topic: {
      de: 'Feste, Reisen & besondere Erlebnisse',
      fa: 'جشن‌ها، سفرها و تجربه‌های ویژه',
      en: 'Celebrations, trips & experiences',
      tr: 'Kutlamalar, seyahatler ve deneyimler',
    },
    focus: {
      de: 'Perfekt mit „sein“ (gehen, fahren, fliegen, bleiben)',
      fa: 'گذشته نقلی با فعل کمکی sein برای افعال حرکتی',
      en: 'Perfekt with sein for movement & state change',
      tr: 'Hareket fiilleri için sein ile Perfekt',
    },
    taughtWordIds: ['v-gehen', 'v-bleiben', 'n-freund'],
    aufgaben: [
      {
        aufgabe: 1,
        skill: 'Grammatik',
        exerciseTypeLabel: 'Multiple Choice',
        keyRule: {
          de: 'Verben der Ortsveränderung (gehen, fahren, reisen) und sein/bleiben bilden das Perfekt mit „sein“.',
          fa: 'افعال تغییر مکان (gehen, fahren) و فعل‌های sein/bleiben گذشته نقلی خود را با sein می‌سازند.',
          en: 'Verbs of motion/change of place (gehen, fahren) plus sein/bleiben take "sein".',
          tr: 'Yer değiştirme fiilleri ve sein/bleiben Perfekt zamanında "sein" alır.',
        },
        exercises: [
          {
            id: 'm-a1-2-l12-a1-e1',
            level: 'A1',
            category: 'Grammatik',
            type: 'multiple-choice',
            prompt: {
              de: 'Wähle das passende Hilfsverb im Perfekt:',
              fa: 'فعل کمکی درست برای زمان Perfekt را انتخاب کنید:',
              en: 'Choose the right auxiliary in Perfekt:',
              tr: 'Perfekt zamanında doğru yardımcı fiili seçin:',
            },
            germanContext: 'Im Sommer ___ wir nach Österreich gefahren.',
            options: ['haben', 'sind', 'werden', 'waren'],
            correctAnswer: 'sind',
            explanation: {
              de: '„fahren“ beschreibt eine Fortbewegung → wir sind gefahren.',
              fa: 'فعل fahren نشان‌دهنده حرکت و جابجایی است، پس با sind صرف می‌شود.',
              en: '"fahren" denotes movement, so it uses "sind".',
              tr: '"fahren" hareket bildirdiği için "sind" alır.',
            },
          },
        ],
      },
    ],
  },

  // ================= A2.1 — Module 1–2 =================
  {
    volume: 'A2.1',
    level: 'A2',
    modul: 1,
    lektion: 1,
    titleDe: '[Lektion title]',
    isPlaceholder: true,
    topic: {
      de: 'Familie, Alltag & Gefühle',
      fa: 'خانواده، زندگی روزمره و احساسات',
      en: 'Family, daily life & emotions',
      tr: 'Aile, günlük yaşam ve duygular',
    },
    focus: {
      de: 'Possessivartikel im Dativ & Nebensätze mit „weil“',
      fa: 'صفت ملکی در Dativ و جمله پیرو با weil',
      en: 'Dative possessives & causal "weil" clauses',
      tr: 'Dativ iyelik ve "weil" yan cümleleri',
    },
    taughtWordIds: ['conj-weil', 'v-helfen', 'adj-freundlich'],
    aufgaben: [
      {
        aufgabe: 1,
        skill: 'Grammatik',
        exerciseTypeLabel: 'Satzbau',
        keyRule: {
          de: 'Nach „weil“ (Subjunktor) rutscht das konjugierte Verb ganz an das Satzende.',
          fa: 'پس از کلمه ربط weil، فعل صرف‌شده به انتهای جمله پیرو منتقل می‌شود.',
          en: 'After subordinating "weil", the conjugated verb moves to the end.',
          tr: '"weil" bağlacından sonra çekimli fiil cümle sonuna gider.',
        },
        exercises: [
          {
            id: 'm-a2-1-l1-a1-e1',
            level: 'A2',
            category: 'Grammatik',
            type: 'sentence-order',
            prompt: {
              de: 'Bilde einen Nebensatz mit „weil“:',
              fa: 'یک جمله پیرو درست با weil بسازید:',
              en: 'Build a subordinate clause with "weil":',
              tr: '"weil" ile yan cümle kurun:',
            },
            germanContext: 'Ich lerne Deutsch, weil …',
            wordBank: ['ich', 'in Deutschland', 'arbeiten', 'möchte.'],
            correctAnswer: 'ich in Deutschland arbeiten möchte.',
            explanation: {
              de: 'Im Nebensatz steht „möchte“ ganz am Schluss nach dem Infinitiv „arbeiten“.',
              fa: 'در جمله پیرو، فعل کمکی möchte در انتهای جمله و پس از مصدر قرار می‌گیرد.',
              en: 'In the subordinate clause, "möchte" comes last after "arbeiten".',
              tr: 'Yan cümlede çekimli fiil "möchte" en sona gelir.',
            },
          },
        ],
      },
    ],
  },
  {
    volume: 'A2.1',
    level: 'A2',
    modul: 2,
    lektion: 4,
    titleDe: '[Lektion title]',
    isPlaceholder: true,
    topic: {
      de: 'Wohnungssuche & Nachbarschaft',
      fa: 'پیدا کردن خانه و همسایگی',
      en: 'Apartment hunting & neighborhood',
      tr: 'Ev arama ve komşuluk',
    },
    focus: {
      de: 'Wechselpräpositionen (in, auf, an) + Dativ/Akkusativ',
      fa: 'حروف اضافه دوگانه (Wo? + Dativ / Wohin? + Akkusativ)',
      en: 'Two-way prepositions (location vs. direction)',
      tr: 'Çift yönlü edatlar',
    },
    taughtWordIds: ['n-haus', 'n-tisch', 'v-wohnen'],
    aufgaben: [
      {
        aufgabe: 1,
        skill: 'Lesen',
        exerciseTypeLabel: 'Multiple Choice',
        keyRule: {
          de: 'Wo? (Ruhe/Ort) → Dativ · Wohin? (Bewegung/Richtung) → Akkusativ.',
          fa: 'پرسش «کجا؟» (سکون) ← Dativ · پرسش «به کجا؟» (حرکت) ← Akkusativ.',
          en: 'Wo? (static location) → Dative · Wohin? (direction) → Accusative.',
          tr: 'Wo? (konum) → Dativ · Wohin? (yön) → Akkusativ.',
        },
        exercises: [
          {
            id: 'm-a2-1-l4-a1-e1',
            level: 'A2',
            category: 'Lesen',
            type: 'multiple-choice',
            prompt: {
              de: 'Wähle den richtigen Artikel (Wo? vs. Wohin?):',
              fa: 'حرف تعریف درست را بر اساس مکان یا جهت انتخاب کنید:',
              en: 'Pick the right article (location vs. direction):',
              tr: 'Doğru artikeli seçin:',
            },
            germanContext: 'Die Lampe hängt über ___ Tisch (der Tisch).',
            options: ['den', 'dem', 'der', 'des'],
            correctAnswer: 'dem',
            explanation: {
              de: '„hängen“ (Wo?) beschreibt hier eine Position → Dativ maskulin: dem Tisch.',
              fa: 'فعل hängen موقعیت ثابت (کجا؟) را نشان می‌دهد، پس Dativ است: dem Tisch.',
              en: '"hängen" describes a static position (Wo?) → dative: dem Tisch.',
              tr: '"hängen" sabit konum bildirdiği için Dativ: dem Tisch.',
            },
          },
        ],
      },
    ],
  },

  // ================= A2.2 — Module 3–4 =================
  {
    volume: 'A2.2',
    level: 'A2',
    modul: 3,
    lektion: 7,
    titleDe: '[Lektion title]',
    isPlaceholder: true,
    topic: {
      de: 'Gesundheit, Arztbesuch & Sport',
      fa: 'سلامتی، ویزیت پزشک و ورزش',
      en: 'Health, doctor visits & sports',
      tr: 'Sağlık, doktor ve spor',
    },
    focus: {
      de: 'Reflexive Verben (sich fühlen, sich ausruhen) & Modalverb sollen',
      fa: 'افعال انعکاسی و فعل کمکی sollen برای توصیه',
      en: 'Reflexive verbs & modal "sollen"',
      tr: 'Dönüşlü fiiller ve "sollen"',
    },
    taughtWordIds: ['n-krankenhaus', 'v-muessen', 'adj-wichtig'],
    aufgaben: [
      {
        aufgabe: 1,
        skill: 'Grammatik',
        exerciseTypeLabel: 'Multiple Choice',
        keyRule: {
          de: 'Empfehlungen und Ratschläge vom Arzt gibt man oft mit „sollen“: Sie sollen viel Wasser trinken.',
          fa: 'برای بیان توصیه و دستور پزشک معمولاً از فعل sollen استفاده می‌شود.',
          en: 'Use "sollen" to express advice or medical instructions.',
          tr: 'Tavsiye ve doktor önerileri için "sollen" kullanılır.',
        },
        exercises: [
          {
            id: 'm-a2-2-l7-a1-e1',
            level: 'A2',
            category: 'Grammatik',
            type: 'multiple-choice',
            prompt: {
              de: 'Ergänze den Ratschlag des Arztes:',
              fa: 'توصیه پزشک را کامل کنید:',
              en: 'Complete the doctor’s advice:',
              tr: 'Doktorun tavsiyesini tamamlayın:',
            },
            germanContext: 'Sie haben Fieber. Sie ___ zwei Tage im Bett bleiben.',
            options: ['sollen', 'dürfen', 'können', 'mögen'],
            correctAnswer: 'sollen',
            explanation: {
              de: '„sollen“ drückt eine Empfehlung oder ärztliche Anweisung aus.',
              fa: 'فعل sollen برای بیان توصیه یا دستور دیگران کاربرد دارد.',
              en: '"sollen" conveys a recommendation or instruction.',
              tr: '"sollen" bir tavsiye veya talimat bildirir.',
            },
          },
        ],
      },
    ],
  },
  {
    volume: 'A2.2',
    level: 'A2',
    modul: 4,
    lektion: 10,
    titleDe: '[Lektion title]',
    isPlaceholder: true,
    topic: {
      de: 'Berufswelt, Bewerbung & Pläne',
      fa: 'دنیای کار، درخواست شغل و برنامه‌ها',
      en: 'Workplace, applications & plans',
      tr: 'İş dünyası, başvuru ve planlar',
    },
    focus: {
      de: 'Adjektivdeklination nach unbestimmtem & bestimmtem Artikel',
      fa: 'صرف صفت پس از حروف تعریف معین و نامعین',
      en: 'Adjective endings after articles',
      tr: 'Artikel sonrası sıfat çekimi',
    },
    taughtWordIds: ['n-erfahrung', 'n-entscheidung', 'n-zukunft'],
    aufgaben: [
      {
        aufgabe: 1,
        skill: 'Schreiben',
        exerciseTypeLabel: 'Multiple Choice',
        keyRule: {
          de: 'Nach „ein/eine“ im Akkusativ maskulin bekommt das Adjektiv -en (einen interessanten Beruf).',
          fa: 'در حالت Akkusativ مذکر پس از einen، صفت پسوند -en می‌گیرد.',
          en: 'Masculine accusative after "einen" takes adjective ending -en.',
          tr: 'Eril Akkusativ "einen" sonrası sıfat -en eki alır.',
        },
        exercises: [
          {
            id: 'm-a2-2-l10-a1-e1',
            level: 'A2',
            category: 'Schreiben',
            type: 'multiple-choice',
            prompt: {
              de: 'Wähle die passende Adjektivendung:',
              fa: 'پسوند درست صفت را انتخاب کنید:',
              en: 'Pick the correct adjective ending:',
              tr: 'Doğru sıfat ekini seçin:',
            },
            germanContext: 'Sie sucht einen ___ Job (interessant).',
            options: ['interessante', 'interessanten', 'interessanter', 'interessantes'],
            correctAnswer: 'interessanten',
            explanation: {
              de: 'Akkusativ maskulin nach „einen“ → -en: einen interessanten Job.',
              fa: 'پس از einen در حالت Akkusativ همیشه پسوند -en می‌آید.',
              en: 'After "einen" (masc. accusative), adjectives take -en.',
              tr: '"einen" sonrasında sıfat -en eki alır.',
            },
          },
        ],
      },
    ],
  },

  // ================= B1.1 — Module 1–2 =================
  {
    volume: 'B1.1',
    level: 'B1',
    modul: 1,
    lektion: 1,
    titleDe: '[Lektion title]',
    isPlaceholder: true,
    topic: {
      de: 'Begegnungen, Kommunikation & Medien',
      fa: 'برخوردها، ارتباطات و رسانه‌ها',
      en: 'Encounters, communication & media',
      tr: 'Karşılaşmalar, iletişim ve medya',
    },
    focus: {
      de: 'Relativsätze im Nominativ & Akkusativ · Präteritum der Modalverben',
      fa: 'جملات موصولی در Nominativ و Akkusativ',
      en: 'Relative clauses & modal verb simple past',
      tr: 'İlgi cümleleri ve modal fiillerin Präteritum hali',
    },
    taughtWordIds: ['v-verstehen', 'n-gesellschaft', 'n-film'],
    aufgaben: [
      {
        aufgabe: 1,
        skill: 'Grammatik',
        exerciseTypeLabel: 'Multiple Choice',
        keyRule: {
          de: 'Das Relativpronomen richtet sich im Genus/Numerus nach dem Bezugswort, im Kasus nach dem Verb des Relativsatzes.',
          fa: 'ضمیر موصولی از نظر جنس و شمار تابع اسم مرجع و از نظر حالت تابع فعل جمله موصولی است.',
          en: 'Relative pronouns match the noun in gender/number and the clause verb in case.',
          tr: 'İlgi zamiri cinsiyet/sayıda isme, halde yan cümle fiiline uyar.',
        },
        exercises: [
          {
            id: 'm-b1-1-l1-a1-e1',
            level: 'B1',
            category: 'Grammatik',
            type: 'multiple-choice',
            prompt: {
              de: 'Ergänze das Relativpronomen:',
              fa: 'ضمیر موصولی مناسب را انتخاب کنید:',
              en: 'Choose the right relative pronoun:',
              tr: 'Doğru ilgi zamirini seçin:',
            },
            germanContext: 'Das ist der Film, ___ wir gestern gesehen haben.',
            options: ['der', 'den', 'dem', 'das'],
            correctAnswer: 'den',
            explanation: {
              de: '„der Film“ ist maskulin; im Relativsatz verlangt „sehen“ den Akkusativ → den.',
              fa: 'Film مذکر است و در جمله موصولی مفعول Akkusativ فعل sehen است ← den.',
              en: '"der Film" is masculine; "sehen" takes accusative → den.',
              tr: '"der Film" erildir; "sehen" Akkusativ istediği için "den" olur.',
            },
          },
        ],
      },
    ],
  },

  // ================= B1.2 — Module 3–4 =================
  {
    volume: 'B1.2',
    level: 'B1',
    modul: 3,
    lektion: 7,
    titleDe: '[Lektion title]',
    isPlaceholder: true,
    topic: {
      de: 'Umwelt, Gesellschaft & Wissenschaft',
      fa: 'محیط زیست، جامعه و علم',
      en: 'Environment, society & science',
      tr: 'Çevre, toplum ve bilim',
    },
    focus: {
      de: 'Passiv Präsens (werden + Partizip II) & Konjunktiv II (würde / hätte / wäre)',
      fa: 'ساختار مجهول (Passiv) و وجه التزامی (Konjunktiv II)',
      en: 'Passive voice (werden + Partizip II) & Konjunktiv II',
      tr: 'Edilgen çatı ve Konjunktiv II',
    },
    taughtWordIds: ['n-umwelt', 'n-wissenschaft', 'prep-wegen'],
    aufgaben: [
      {
        aufgabe: 1,
        skill: 'Grammatik',
        exerciseTypeLabel: 'Multiple Choice',
        keyRule: {
          de: 'Vorgangspassiv Präsens bildet man mit einer Form von „werden“ + Partizip II am Satzende.',
          fa: 'ساختار مجهول زمان حال با فعل کمکی werden و Partizip II در انتهای جمله ساخته می‌شود.',
          en: 'Present passive combines conjugated "werden" with Partizip II at the end.',
          tr: 'Şimdiki zaman edilgen yapı çekimli "werden" + Partizip II ile kurulur.',
        },
        exercises: [
          {
            id: 'm-b1-2-l7-a1-e1',
            level: 'B1',
            category: 'Grammatik',
            type: 'multiple-choice',
            prompt: {
              de: 'Ergänze den Passivsatz:',
              fa: 'جمله مجهول را کامل کنید:',
              en: 'Complete the passive sentence:',
              tr: 'Edilgen cümleyi tamamlayın:',
            },
            germanContext: 'In diesem Institut ___ wichtige Daten zur Umwelt gesammelt.',
            options: ['wird', 'werden', 'sind', 'haben'],
            correctAnswer: 'werden',
            explanation: {
              de: '„Daten“ steht im Plural, daher „werden … gesammelt“.',
              fa: 'واژه Daten جمع است، بنابراین فعل کمکی werden به کار می‌رود.',
              en: 'Plural subject "Daten" requires plural "werden".',
              tr: 'Çoğul özne "Daten" ile "werden" kullanılır.',
            },
          },
        ],
      },
    ],
  },
];

// Generate all Mensch lessons + other German coursebooks (Schritte plus Neu & Netzwerk neu)
function buildCurriculumLessons(): LearningLesson[] {
  const result: LearningLesson[] = [];

  for (const item of MENSCHEN_BLUEPRINT) {
    for (const auf of item.aufgaben) {
      const cat: LearningLesson['category'] =
        auf.skill === 'Sprechen' ? 'Konversation' : auf.skill;
      result.push({
        id: `menschen-${item.volume.toLowerCase().replace('.', '-')}-l${item.lektion}-a${auf.aufgabe}`,
        level: item.level,
        bookId: 'menschen-hueber',
        bookTitle: 'Menschen',
        bookEdition: 'Hueber · Neueste Ausgabe',
        bookGroup: 'menschen',
        volume: item.volume,
        modul: item.modul,
        lektion: item.lektion,
        aufgabe: auf.aufgabe,
        skillLabel: auf.skill,
        exerciseTypeLabel: auf.exerciseTypeLabel,
        topic: item.topic,
        focus: item.focus,
        taughtWordIds: item.taughtWordIds,
        isPlaceholder: item.isPlaceholder,
        menschenUnit: `Menschen ${item.volume} · Modul ${item.modul} · Lektion ${item.lektion} · Aufgabe ${auf.aufgabe}`,
        title: {
          de: `${item.isPlaceholder ? '[Lektion title]' : item.titleDe} — Aufgabe ${auf.aufgabe}`,
          fa: `${item.isPlaceholder ? '[Lektion title]' : item.titleDe} — تمرین ${auf.aufgabe}`,
          en: `${item.isPlaceholder ? '[Lektion title]' : item.titleDe} — Task ${auf.aufgabe}`,
          tr: `${item.isPlaceholder ? '[Lektion title]' : item.titleDe} — Görev ${auf.aufgabe}`,
        },
        subtitle: item.focus,
        category: cat,
        durationMinutes: 5,
        xpReward: 35,
        keyRules: [auf.keyRule],
        exercises: auf.exercises,
      });
    }
  }

  // Separate group: Other German Coursebooks (Schritte plus Neu & Netzwerk neu)
  result.push(
    {
      id: 'schritte-plus-a1-1-m1-l1-a1',
      level: 'A1',
      bookId: 'schritte-plus-neu',
      bookTitle: 'Schritte plus Neu',
      bookEdition: 'Hueber · Aktuelle Ausgabe',
      bookGroup: 'other',
      volume: 'A1.1',
      modul: 1,
      lektion: 1,
      aufgabe: 1,
      skillLabel: 'Sprechen',
      exerciseTypeLabel: 'Multiple Choice',
      topic: {
        de: 'Guten Tag · Mein Name ist…',
        fa: 'روز بخیر · نام من ... است',
        en: 'Good day · My name is…',
        tr: 'İyi günler · Benim adım…',
      },
      focus: {
        de: 'Vorstellung, Zahlen & Telefonnummern',
        fa: 'معرفی، اعداد و شماره تلفن',
        en: 'Introductions, numbers & phone numbers',
        tr: 'Tanışma, sayılar ve telefon',
      },
      taughtWordIds: ['v-sein', 'v-wohnen'],
      menschenUnit: 'Schritte plus Neu A1.1 · Modul 1 · Lektion 1 · Aufgabe 1',
      title: {
        de: 'Guten Tag. Mein Name ist… — Aufgabe 1',
        fa: 'Guten Tag. Mein Name ist… — تمرین ۱',
        en: 'Guten Tag. Mein Name ist… — Task 1',
        tr: 'Guten Tag. Mein Name ist… — Görev 1',
      },
      subtitle: {
        de: 'Höfliche vs. informelle Begrüßung (Sie / du)',
        fa: 'احوال‌پرسی رسمی و غیررسمی',
        en: 'Formal vs. informal greetings',
        tr: 'Resmi ve samimi selamlaşma',
      },
      category: 'Konversation',
      durationMinutes: 5,
      xpReward: 30,
      keyRules: [
        {
          de: '„Wie heißen Sie?“ ist formell; „Wie heißt du?“ verwendet man mit Freunden.',
          fa: 'برای حالت رسمی Wie heißen Sie و برای دوستان Wie heißt du به کار می‌رود.',
          en: 'Use "Wie heißen Sie?" formally and "Wie heißt du?" casually.',
          tr: 'Resmi olarak "Wie heißen Sie?", samimi olarak "Wie heißt du?" kullanılır.',
        },
      ],
      exercises: [
        {
          id: 'ex-schritte-1',
          level: 'A1',
          category: 'Konversation',
          type: 'multiple-choice',
          prompt: {
            de: 'Wie fragst du eine fremde Person nach dem Namen?',
            fa: 'از یک فرد غریبه چگونه نامش را می‌پرسید؟',
            en: 'How do you politely ask a stranger their name?',
            tr: 'Bir yabancıya adını nasıl sorarsınız?',
          },
          germanContext: 'Guten Tag! Entschuldigung, ___?',
          options: ['wie heißen Sie', 'wie heißt du', 'wer bist du', 'was ist das'],
          correctAnswer: 'wie heißen Sie',
          explanation: {
            de: 'Mit fremden Erwachsenen verwendet man die Sie-Form.',
            fa: 'با افراد غریبه و بزرگسال از ضمیر محترمانه Sie استفاده می‌شود.',
            en: 'Use the polite "Sie" form with unfamiliar adults.',
            tr: 'Tanımadığınız yetişkinlerle "Sie" kullanılır.',
          },
        },
      ],
    },
    {
      id: 'netzwerk-neu-a1-1-m1-l2-a1',
      level: 'A1',
      bookId: 'netzwerk-neu',
      bookTitle: 'Netzwerk neu',
      bookEdition: 'Klett · Neubearbeitung',
      bookGroup: 'other',
      volume: 'A1.1',
      modul: 1,
      lektion: 2,
      aufgabe: 1,
      skillLabel: 'Grammatik',
      exerciseTypeLabel: 'Multiple Choice',
      isPlaceholder: true,
      topic: {
        de: '[Lektion title] · Freunde, Kollegen & Ich',
        fa: '[Lektion title] · دوستان، همکاران و من',
        en: '[Lektion title] · Friends, colleagues & me',
        tr: '[Lektion title] · Arkadaşlar ve iş arkadaşları',
      },
      focus: {
        de: 'Verben im Präsens (ihr / sie) & Zahlen bis 100',
        fa: 'صرف افعال در زمان حال و اعداد تا ۱۰۰',
        en: 'Present verbs (ihr/sie) & numbers to 100',
        tr: 'Şimdiki zaman fiilleri ve 100’e kadar sayılar',
      },
      taughtWordIds: ['n-freund', 'n-arbeit'],
      menschenUnit: 'Netzwerk neu A1.1 · Modul 1 · Lektion 2 · Aufgabe 1',
      title: {
        de: '[Lektion title] — Aufgabe 1',
        fa: '[Lektion title] — تمرین ۱',
        en: '[Lektion title] — Task 1',
        tr: '[Lektion title] — Görev 1',
      },
      subtitle: {
        de: 'Verben im Präsens (ihr / sie) & Zahlen bis 100',
        fa: 'صرف افعال در زمان حال و اعداد تا ۱۰۰',
        en: 'Present tense verbs & numbers up to 100',
        tr: 'Şimdiki zaman fiilleri',
      },
      category: 'Grammatik',
      durationMinutes: 5,
      xpReward: 30,
      keyRules: [
        {
          de: 'In der 2. Person Plural (ihr) endet das Verb auf -t: ihr wohnt, ihr lernt.',
          fa: 'برای ضمیر ihr شناسه فعل -t است: ihr wohnt، ihr lernt.',
          en: '2nd person plural "ihr" takes ending -t.',
          tr: '2. çoğul şahıs "ihr" -t eki alır.',
        },
      ],
      exercises: [
        {
          id: 'ex-netzwerk-1',
          level: 'A1',
          category: 'Grammatik',
          type: 'multiple-choice',
          prompt: {
            de: 'Welche Verbform passt zu „ihr“?',
            fa: 'کدام شکل فعل برای ihr درست است؟',
            en: 'Which verb form fits "ihr"?',
            tr: '"ihr" için hangi fiil doğrudur?',
          },
          germanContext: 'Wann ___ ihr heute nach Hause?',
          options: ['gehe', 'gehst', 'geht', 'gehen'],
          correctAnswer: 'geht',
          explanation: {
            de: 'Mit „ihr“ verwendet man „geht“: Wann geht ihr nach Hause?',
            fa: 'برای ضمیر ihr فعل geht به کار می‌رود.',
            en: 'With "ihr", conjugate "gehen" as "geht".',
            tr: '"ihr" zamiri ile "geht" kullanılır.',
          },
        },
      ],
    }
  );

  return result;
}

export const LEARNING_LESSONS: LearningLesson[] = buildCurriculumLessons();
