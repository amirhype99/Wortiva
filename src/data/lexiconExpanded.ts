import type {
  CEFRLevel,
  DictionaryEntry,
  GermanArticle,
  GermanGender,
} from '../types/linguistics';

interface NounInput {
  id: string;
  word: string;
  article: GermanArticle;
  plural: string;
  pluralPattern: string;
  cefr: CEFRLevel;
  ipa: string;
  fa: string;
  en: string;
  tr: string;
  exDe: string;
  exFa: string;
  exEn: string;
  exTr: string;
  family?: string[];
  synonyms?: string[];
  related?: string[];
  compound?: string[];
  tags?: string[];
}

const ARTICLE_GENDER: Record<GermanArticle, GermanGender> = {
  der: 'Maskulin',
  die: 'Feminin',
  das: 'Neutrum',
};

function makeNoun(n: NounInput): DictionaryEntry {
  const gender = ARTICLE_GENDER[n.article];
  const genitiveSingular =
    gender === 'Feminin'
      ? `der ${n.word}`
      : n.word.endsWith('s') || n.word.endsWith('ß') || n.word.endsWith('z')
        ? `des ${n.word}es`
        : `des ${n.word}s`;

  return {
    id: n.id,
    languageCode: 'de',
    word: n.word,
    pos: 'Substantiv',
    cefr: n.cefr,
    ipa: n.ipa,
    article: n.article,
    gender,
    plural: n.plural,
    pluralPattern: n.pluralPattern,
    genitiveSingular,
    compoundParts: n.compound,
    meanings: { fa: n.fa, en: n.en, tr: n.tr },
    synonyms: n.synonyms ?? [],
    relatedWords: n.related ?? [],
    wordFamilyKeys: n.family,
    examples: [{ de: n.exDe, fa: n.exFa, en: n.exEn, tr: n.exTr }],
    tags: n.tags ?? [n.cefr, 'Substantiv'],
  };
}

interface AdjInput {
  id: string;
  word: string;
  cefr: CEFRLevel;
  ipa: string;
  comp: string;
  sup: string;
  fa: string;
  en: string;
  tr: string;
  exDe: string;
  exFa: string;
  exEn: string;
  exTr: string;
  pos?: 'Adjektiv' | 'Adverb';
  family?: string[];
  synonyms?: string[];
  related?: string[];
}

function makeAdj(a: AdjInput): DictionaryEntry {
  return {
    id: a.id,
    languageCode: 'de',
    word: a.word,
    pos: a.pos ?? 'Adjektiv',
    cefr: a.cefr,
    ipa: a.ipa,
    comparative: a.comp,
    superlative: a.sup,
    meanings: { fa: a.fa, en: a.en, tr: a.tr },
    synonyms: a.synonyms ?? [],
    relatedWords: a.related ?? [],
    wordFamilyKeys: a.family,
    examples: [{ de: a.exDe, fa: a.exFa, en: a.exEn, tr: a.exTr }],
    tags: [a.cefr, a.pos ?? 'Adjektiv'],
  };
}

interface VerbInput {
  id: string;
  word: string;
  cefr: CEFRLevel;
  ipa: string;
  ich: string;
  du: string;
  er: string;
  ihr: string;
  praet: string;
  p2: string;
  aux: 'haben' | 'sein';
  reg: boolean;
  imp: string;
  konj2: string;
  sep?: string;
  govCase?: 'Nominativ' | 'Akkusativ' | 'Dativ' | 'Genitiv' | 'Reflexiv' | 'Präpositional';
  fa: string;
  en: string;
  tr: string;
  exDe: string;
  exFa: string;
  exEn: string;
  exTr: string;
  family?: string[];
  synonyms?: string[];
  related?: string[];
}

function makeVerb(v: VerbInput): DictionaryEntry {
  return {
    id: v.id,
    languageCode: 'de',
    word: v.word,
    pos: 'Verb',
    cefr: v.cefr,
    ipa: v.ipa,
    meanings: { fa: v.fa, en: v.en, tr: v.tr },
    conjugation: {
      ich: v.ich,
      du: v.du,
      erSieEs: v.er,
      wir: v.word,
      ihr: v.ihr,
      sieSie: v.word,
      praeteritumIch: v.praet,
      praeteritumEr: v.praet,
      partizipII: v.p2,
      auxiliary: v.aux,
      imperativDu: v.imp,
      imperativIhr: v.ihr,
      konjunktivII: v.konj2,
      separablePrefix: v.sep,
      isRegular: v.reg,
      governedCase: v.govCase,
    },
    synonyms: v.synonyms ?? [],
    relatedWords: v.related ?? [],
    wordFamilyKeys: v.family,
    examples: [{ de: v.exDe, fa: v.exFa, en: v.exEn, tr: v.exTr }],
    tags: [v.cefr, 'Verb'],
  };
}

export const EXPANDED_GERMAN_LEXICON: DictionaryEntry[] = [
  // === WORD FAMILY: LIEBEN / LIEBE / LIEBLICH ===
  makeNoun({
    id: 'n-liebe', word: 'Liebe', article: 'die', plural: 'die Lieben', pluralPattern: 'Endung -n',
    cefr: 'A2', ipa: '[ˈliːbə]', fa: 'عشق، محبت، علاقه', en: 'love, affection', tr: 'aşk, sevgi',
    exDe: 'Die Liebe zur Musik verbindet uns.', exFa: 'عشق به موسیقی ما را به هم پیوند می‌دهد.',
    exEn: 'The love of music connects us.', exTr: 'Müzik sevgisi bizi birleştiriyor.',
    family: ['fam-lieb'], synonyms: ['Zuneigung', 'Herzlichkeit'], related: ['lieben', 'lieblich', 'Liebling'],
  }),
  makeAdj({
    id: 'adj-lieblich', word: 'lieblich', cefr: 'B2', ipa: '[ˈliːplɪç]', comp: 'lieblicher', sup: 'am lieblichsten',
    fa: 'دلپذیر، دوست‌داشتنی، دلنشین', en: 'lovely, charming, sweet', tr: 'sevimli, hoş',
    exDe: 'Das Tal hat eine liebliche Landschaft.', exFa: 'این دره چشم‌انداز دلنشینی دارد.',
    exEn: 'The valley has a lovely landscape.', exTr: 'Vadinin hoş bir manzarası var.',
    family: ['fam-lieb'], synonyms: ['reizend', 'anmutig'], related: ['Liebe', 'lieben'],
  }),

  // === WORD FAMILY: SPRECHEN / SPRACHE / GESPRÄCH / SPRACHLICH ===
  makeNoun({
    id: 'n-gespraech', word: 'Gespräch', article: 'das', plural: 'die Gespräche', pluralPattern: 'Endung -e',
    cefr: 'A2', ipa: '[ɡəˈʃpʁɛːç]', fa: 'گفتگو، مصاحبه، مکالمه', en: 'conversation, talk, interview', tr: 'sohbet, görüşme',
    exDe: 'Wir führen ein wichtiges Gespräch.', exFa: 'ما گفتگوی مهمی انجام می‌دهیم.',
    exEn: 'We are having an important conversation.', exTr: 'Önemli bir görüşme yapıyoruz.',
    family: ['fam-sprech'], synonyms: ['Dialog', 'Unterhaltung'], related: ['sprechen', 'Sprache'],
  }),
  makeAdj({
    id: 'adj-sprachlich', word: 'sprachlich', cefr: 'B1', ipa: '[ˈʃpʁaːxlɪç]', comp: '—', sup: '—',
    fa: 'زبانی، از نظر زبانی', en: 'linguistic, language-related', tr: 'dilsel, dil ile ilgili',
    exDe: 'Die sprachliche Genauigkeit ist entscheidend.', exFa: 'دقت زبانی تعیین‌کننده است.',
    exEn: 'Linguistic accuracy is crucial.', exTr: 'Dilsel doğruluk belirleyicidir.',
    family: ['fam-sprech'], synonyms: ['linguistisch'], related: ['Sprache', 'sprechen'],
  }),

  // === WORD FAMILY: LERNEN / LERNER / LERNFÄHIG ===
  makeNoun({
    id: 'n-lehrer', word: 'Lehrer', article: 'der', plural: 'die Lehrer', pluralPattern: 'Nullendung (-)',
    cefr: 'A1', ipa: '[ˈleːʁɐ]', fa: 'معلم، آموزگار، استاد', en: 'teacher, instructor', tr: 'öğretmen',
    exDe: 'Der Lehrer erklärt die Grammatik klar.', exFa: 'معلم گرامر را روشن توضیح می‌دهد.',
    exEn: 'The teacher explains the grammar clearly.', exTr: 'Öğretmen dilbilgisini net açıklıyor.',
    family: ['fam-lehr'], synonyms: ['Dozent', 'Pädagoge'], related: ['lehren', 'Lehrerin', 'Schule'],
  }),
  makeNoun({
    id: 'n-lehrerin', word: 'Lehrerin', article: 'die', plural: 'die Lehrerinnen', pluralPattern: 'Endung -innen',
    cefr: 'A1', ipa: '[ˈleːʁəʁɪn]', fa: 'معلم (خانم)', en: 'female teacher', tr: 'kadın öğretmen',
    exDe: 'Meine Lehrerin kommt aus Hamburg.', exFa: 'معلم من اهل هامبورگ است.',
    exEn: 'My teacher comes from Hamburg.', exTr: 'Öğretmenim Hamburg’dan geliyor.',
    family: ['fam-lehr'], related: ['Lehrer', 'lehren'],
  }),
  makeVerb({
    id: 'v-lehren', word: 'lehren', cefr: 'B1', ipa: '[ˈleːʁən]',
    ich: 'lehre', du: 'lehrst', er: 'lehrt', ihr: 'lehrt', praet: 'lehrte', p2: 'gelehrt',
    aux: 'haben', reg: true, imp: 'lehr', konj2: 'lehrte', govCase: 'Akkusativ',
    fa: 'تدریس کردن، آموزش دادن', en: 'to teach, to instruct', tr: 'öğretmek, ders vermek',
    exDe: 'Sie lehrt deutsche Literatur an der Universität.', exFa: 'او ادبیات آلمانی در دانشگاه تدریس می‌کند.',
    exEn: 'She teaches German literature at the university.', exTr: 'Üniversitede Alman edebiyatı öğretiyor.',
    family: ['fam-lehr'], synonyms: ['unterrichten'], related: ['Lehrer', 'Lehre'],
  }),
  makeNoun({
    id: 'n-schueler', word: 'Schüler', article: 'der', plural: 'die Schüler', pluralPattern: 'Nullendung (-)',
    cefr: 'A1', ipa: '[ˈʃyːlɐ]', fa: 'دانش‌آموز، شاگرد', en: 'pupil, school student', tr: 'öğrenci',
    exDe: 'Der Schüler macht seine Hausaufgaben.', exFa: 'دانش‌آموز تکالیفش را انجام می‌دهد.',
    exEn: 'The student is doing his homework.', exTr: 'Öğrenci ödevlerini yapıyor.',
    family: ['fam-schul'], related: ['Schule', 'Schülerin'],
  }),

  // === WORD FAMILY: ARBEITEN / ARBEIT / ARBEITER / ARBEITSLOS ===
  makeVerb({
    id: 'v-arbeiten', word: 'arbeiten', cefr: 'A1', ipa: '[ˈaʁbaɪ̯tn̩]',
    ich: 'arbeite', du: 'arbeitest', er: 'arbeitet', ihr: 'arbeitet', praet: 'arbeitete', p2: 'gearbeitet',
    aux: 'haben', reg: true, imp: 'arbeite', konj2: 'arbeitete', govCase: 'Präpositional',
    fa: 'کار کردن، فعالیت کردن', en: 'to work', tr: 'çalışmak',
    exDe: 'Ich arbeite als Ingenieur in München.', exFa: 'من به‌عنوان مهندس در مونیخ کار می‌کنم.',
    exEn: 'I work as an engineer in Munich.', exTr: 'Münih’te mühendis olarak çalışıyorum.',
    family: ['fam-arbeit'], synonyms: ['tätig sein', 'schaffen'], related: ['Arbeit', 'Arbeiter', 'Arbeitsplatz'],
  }),
  makeNoun({
    id: 'n-arbeiter', word: 'Arbeiter', article: 'der', plural: 'die Arbeiter', pluralPattern: 'Nullendung (-)',
    cefr: 'A2', ipa: '[ˈaʁbaɪ̯tɐ]', fa: 'کارگر، کارمند', en: 'worker, laborer', tr: 'işçi, çalışan',
    exDe: 'Der Arbeiter beginnt früh am Morgen.', exFa: 'کارگر صبح زود شروع به کار می‌کند.',
    exEn: 'The worker starts early in the morning.', exTr: 'İşçi sabah erkenden başlar.',
    family: ['fam-arbeit'], related: ['arbeiten', 'Arbeit'],
  }),
  makeAdj({
    id: 'adj-arbeitslos', word: 'arbeitslos', cefr: 'A2', ipa: '[ˈaʁbaɪ̯t͡sloːs]', comp: '—', sup: '—',
    fa: 'بیکار', en: 'unemployed', tr: 'işsiz',
    exDe: 'Er war drei Monate lang arbeitslos.', exFa: 'او سه ماه بیکار بود.',
    exEn: 'He was unemployed for three months.', exTr: 'Üç ay boyunca işsizdi.',
    family: ['fam-arbeit'], synonyms: ['ohne Anstellung'], related: ['Arbeit', 'arbeiten'],
  }),

  // === WORD FAMILY: LEBEN / LEBENDIG ===
  makeVerb({
    id: 'v-leben', word: 'leben', cefr: 'A1', ipa: '[ˈleːbn̩]',
    ich: 'lebe', du: 'lebst', er: 'lebt', ihr: 'lebt', praet: 'lebte', p2: 'gelebt',
    aux: 'haben', reg: true, imp: 'leb', konj2: 'lebte',
    fa: 'زندگی کردن، زیستن', en: 'to live, to be alive', tr: 'yaşamak',
    exDe: 'Meine Familie lebt in Berlin.', exFa: 'خانواده من در برلین زندگی می‌کند.',
    exEn: 'My family lives in Berlin.', exTr: 'Ailem Berlin’de yaşıyor.',
    family: ['fam-leb'], synonyms: ['existieren', 'wohnen'], related: ['Leben', 'lebendig', 'Lebensmittel'],
  }),
  makeNoun({
    id: 'n-leben', word: 'Leben', article: 'das', plural: 'die Leben', pluralPattern: 'Nullendung (-)',
    cefr: 'A1', ipa: '[ˈleːbn̩]', fa: 'زندگی، حیات', en: 'life, existence', tr: 'hayat, yaşam',
    exDe: 'Das Leben in der Stadt ist spannend.', exFa: 'زندگی در شهر هیجان‌انگیز است.',
    exEn: 'Life in the city is exciting.', exTr: 'Şehirdeki hayat heyecan vericidir.',
    family: ['fam-leb'], synonyms: ['Existenz', 'Dasein'], related: ['leben', 'lebendig'],
  }),
  makeAdj({
    id: 'adj-lebendig', word: 'lebendig', cefr: 'B1', ipa: '[leˈbɛndɪç]', comp: 'lebendiger', sup: 'am lebendigsten',
    fa: 'زنده، پرجنب‌وجوش، سرزنده', en: 'alive, lively, vibrant', tr: 'canlı, hareketli',
    exDe: 'Berlin ist eine sehr lebendige Stadt.', exFa: 'برلین شهر بسیار سرزنده‌ای است.',
    exEn: 'Berlin is a very lively city.', exTr: 'Berlin çok canlı bir şehir.',
    family: ['fam-leb'], synonyms: ['munter', 'vital'], related: ['leben', 'Leben'],
  }),

  // === WORD FAMILY: HELFEN / HILFE / HILFREICH ===
  makeNoun({
    id: 'n-hilfe', word: 'Hilfe', article: 'die', plural: 'die Hilfen', pluralPattern: 'Endung -n',
    cefr: 'A1', ipa: '[ˈhɪlfə]', fa: 'کمک، یاری، امداد', en: 'help, aid, assistance', tr: 'yardım, destek',
    exDe: 'Vielen Dank für Ihre schnelle Hilfe!', exFa: 'بسیار سپاسگزارم بابت کمک سریع شما!',
    exEn: 'Thank you very much for your quick help!', exTr: 'Hızlı yardımınız için çok teşekkürler!',
    family: ['fam-helf'], synonyms: ['Unterstützung', 'Beistand'], related: ['helfen', 'hilfreich'],
  }),
  makeAdj({
    id: 'adj-hilfreich', word: 'hilfreich', cefr: 'B1', ipa: '[ˈhɪlfʁaɪ̯ç]', comp: 'hilfreicher', sup: 'am hilfreichsten',
    fa: 'مفید، یاری‌رسان، کمک‌کننده', en: 'helpful, useful', tr: 'yardımcı, faydalı',
    exDe: 'Dein Tipp zur Grammatik war sehr hilfreich.', exFa: 'نکته گرامری تو بسیار مفید بود.',
    exEn: 'Your grammar tip was very helpful.', exTr: 'Dilbilgisi ipucun çok faydalıydı.',
    family: ['fam-helf'], synonyms: ['nützlich', 'förderlich'], related: ['helfen', 'Hilfe'],
  }),

  // === WORD FAMILY: WOHNEN / WOHNUNG / WOHNHAFT ===
  makeNoun({
    id: 'n-wohnung', word: 'Wohnung', article: 'die', plural: 'die Wohnungen', pluralPattern: 'Suffix -ung + -en',
    cefr: 'A1', ipa: '[ˈvoːnʊŋ]', fa: 'آپارتمان، منزل مسکونی', en: 'apartment, flat', tr: 'daire, konut',
    exDe: 'Die Wohnung hat drei helle Zimmer.', exFa: 'این آپارتمان سه اتاق نورگیر دارد.',
    exEn: 'The apartment has three bright rooms.', exTr: 'Dairenin üç aydınlık odası var.',
    family: ['fam-wohn'], synonyms: ['Apartment', 'Bleibe'], related: ['wohnen', 'Wohnzimmer'],
  }),

  // === WORD FAMILY: FREUND / FREUNDSCHAFT / FREUNDLICH ===
  makeNoun({
    id: 'n-freundschaft', word: 'Freundschaft', article: 'die', plural: 'die Freundschaften', pluralPattern: 'Suffix -schaft + -en',
    cefr: 'A2', ipa: '[ˈfʁɔɪ̯ntʃaft]', fa: 'دوستی، رفاقت', en: 'friendship', tr: 'arkadaşlık, dostluk',
    exDe: 'Unsere Freundschaft dauert schon zehn Jahre.', exFa: 'دوستی ما ده سال است که ادامه دارد.',
    exEn: 'Our friendship has lasted ten years already.', exTr: 'Dostluğumuz on yıldır devam ediyor.',
    family: ['fam-freund'], synonyms: ['Kameradschaft'], related: ['Freund', 'freundlich'],
  }),

  // === WORD FAMILY: SCHÖN / SCHÖNHEIT / VERSCHÖNERN ===
  makeNoun({
    id: 'n-schoenheit', word: 'Schönheit', article: 'die', plural: 'die Schönheiten', pluralPattern: 'Suffix -heit + -en',
    cefr: 'B1', ipa: '[ˈʃøːnhaɪ̯t]', fa: 'زیبایی', en: 'beauty', tr: 'güzellik',
    exDe: 'Die Schönheit der Natur beeindruckt mich.', exFa: 'زیبایی طبیعت مرا شگفت‌زده می‌کند.',
    exEn: 'The beauty of nature impresses me.', exTr: 'Doğanın güzelliği beni etkiliyor.',
    family: ['fam-schoen'], synonyms: ['Anmut', 'Pracht'], related: ['schön'],
  }),

  // === WORD FAMILY: GESUND / GESUNDHEIT ===
  makeAdj({
    id: 'adj-gesund', word: 'gesund', cefr: 'A1', ipa: '[ɡəˈzʊnt]', comp: 'gesünder', sup: 'am gesündesten',
    fa: 'سالم، تندرست، مفید برای سلامتی', en: 'healthy, wholesome', tr: 'sağlıklı',
    exDe: 'Obst und Gemüse sind sehr gesund.', exFa: 'میوه و سبزیجات بسیار سالم هستند.',
    exEn: 'Fruit and vegetables are very healthy.', exTr: 'Meyve ve sebzeler çok sağlıklıdır.',
    family: ['fam-gesund'], synonyms: ['fit', 'wohlauf'], related: ['Gesundheit', 'krank'],
  }),
  makeNoun({
    id: 'n-gesundheit', word: 'Gesundheit', article: 'die', plural: '— (Singularetantum)', pluralPattern: 'Kein Plural',
    cefr: 'A1', ipa: '[ɡəˈzʊnthaɪ̯t]', fa: 'سلامتی، تندرستی (عافیت باشد)', en: 'health (bless you)', tr: 'sağlık (çok yaşa)',
    exDe: 'Gesundheit ist das wichtigste Gut.', exFa: 'سلامتی مهم‌ترین سرمایه است.',
    exEn: 'Health is the most important asset.', exTr: 'Sağlık en önemli varlıktır.',
    family: ['fam-gesund'], synonyms: ['Wohlbefinden'], related: ['gesund', 'Krankenhaus'],
  }),

  // === WORD FAMILY: ENTSCHEIDEN / ENTSCHEIDUNG / ENTSCHEIDEND ===
  makeVerb({
    id: 'v-entscheiden', word: 'entscheiden', cefr: 'B1', ipa: '[ɛntˈʃaɪ̯dn̩]',
    ich: 'entscheide', du: 'entscheidest', er: 'entscheidet', ihr: 'entscheidet', praet: 'entschied', p2: 'entschieden',
    aux: 'haben', reg: false, imp: 'entscheide', konj2: 'entschiede', govCase: 'Akkusativ',
    fa: 'تصمیم گرفتن، تعیین کردن', en: 'to decide, to determine', tr: 'karar vermek',
    exDe: 'Wir müssen uns heute noch entscheiden.', exFa: 'ما باید امروز تصمیم بگیریم.',
    exEn: 'We still have to decide today.', exTr: 'Bugün karar vermemiz gerekiyor.',
    family: ['fam-entscheid'], synonyms: ['beschließen', 'wählen'], related: ['Entscheidung', 'entscheidend'],
  }),
  makeAdj({
    id: 'adj-entscheidend', word: 'entscheidend', cefr: 'B2', ipa: '[ɛntˈʃaɪ̯dn̩t]', comp: 'entscheidender', sup: 'am entscheidendsten',
    fa: 'سرنوشت‌ساز، تعیین‌کننده، قاطع', en: 'decisive, crucial', tr: 'belirleyici, kritik',
    exDe: 'Übung spielt eine entscheidende Rolle.', exFa: 'تمرین نقش تعیین‌کننده‌ای دارد.',
    exEn: 'Practice plays a decisive role.', exTr: 'Pratik belirleyici bir rol oynar.',
    family: ['fam-entscheid'], synonyms: ['ausschlaggebend', 'wesentlich'], related: ['entscheiden', 'Entscheidung'],
  }),

  // === WORD FAMILY: WISSEN / WISSENSCHAFT / WISSENSCHAFTLICH ===
  makeVerb({
    id: 'v-wissen', word: 'wissen', cefr: 'A1', ipa: '[ˈvɪsn̩]',
    ich: 'weiß', du: 'weißt', er: 'weiß', ihr: 'wisst', praet: 'wusste', p2: 'gewusst',
    aux: 'haben', reg: false, imp: 'wisse', konj2: 'wüsste', govCase: 'Akkusativ',
    fa: 'دانستن، اطلاع داشتن', en: 'to know (a fact)', tr: 'bilmek',
    exDe: 'Ich weiß nicht, wann der Zug abfährt.', exFa: 'نمی‌دانم قطار چه ساعتی حرکت می‌کند.',
    exEn: 'I do not know when the train departs.', exTr: 'Trenin ne zaman kalkacağını bilmiyorum.',
    family: ['fam-wiss'], synonyms: ['kennen', 'bescheid wissen'], related: ['Wissen', 'Wissenschaft', 'wissenschaftlich'],
  }),
  makeNoun({
    id: 'n-wissen', word: 'Wissen', article: 'das', plural: '— (Singularetantum)', pluralPattern: 'Substantivierter Infinitiv',
    cefr: 'B1', ipa: '[ˈvɪsn̩]', fa: 'دانش، آگاهی، علم', en: 'knowledge', tr: 'bilgi, birikim',
    exDe: 'Wissen erweitert unseren Horizont.', exFa: 'دانش افق دید ما را گسترش می‌دهد.',
    exEn: 'Knowledge broadens our horizon.', exTr: 'Bilgi ufkumuzu genişletir.',
    family: ['fam-wiss'], synonyms: ['Kenntnis', 'Bildung'], related: ['wissen', 'Wissenschaft'],
  }),
  makeAdj({
    id: 'adj-wissenschaftlich', word: 'wissenschaftlich', cefr: 'B2', ipa: '[ˈvɪsn̩ʃaftlɪç]', comp: 'wissenschaftlicher', sup: 'am wissenschaftlichsten',
    fa: 'علمی، پژوهشی', en: 'scientific, scholarly', tr: 'bilimsel',
    exDe: 'Das ist eine wissenschaftliche Methode.', exFa: 'این یک روش علمی است.',
    exEn: 'That is a scientific method.', exTr: 'Bu bilimsel bir yöntemdir.',
    family: ['fam-wiss'], related: ['Wissenschaft', 'wissen'],
  }),

  // === WORD FAMILY: FAHREN / FAHRT / FAHRZEUG ===
  makeVerb({
    id: 'v-fahren', word: 'fahren', cefr: 'A1', ipa: '[ˈfaːʁən]',
    ich: 'fahre', du: 'fährst', er: 'fährt', ihr: 'fahrt', praet: 'fuhr', p2: 'gefahren',
    aux: 'sein', reg: false, imp: 'fahr', konj2: 'führe',
    fa: 'راندن، سفر کردن با وسیله نقلیه', en: 'to drive, to ride, to travel', tr: 'sürmek, araçla gitmek',
    exDe: 'Wir fahren am Wochenende nach Köln.', exFa: 'آخر هفته به کلن می‌رویم.',
    exEn: 'We are traveling to Cologne on the weekend.', exTr: 'Hafta sonu Köln’e gidiyoruz.',
    family: ['fam-fahr'], synonyms: ['reisen', 'lenken'], related: ['Fahrt', 'Fahrzeug', 'Fahrrad'],
  }),
  makeNoun({
    id: 'n-fahrt', word: 'Fahrt', article: 'die', plural: 'die Fahrten', pluralPattern: 'Endung -en',
    cefr: 'A2', ipa: '[faːɐ̯t]', fa: 'سفر (با خودرو/قطار)، رانندگی', en: 'drive, ride, trip', tr: 'yolculuk, sürüş',
    exDe: 'Ich wünsche dir eine gute Fahrt!', exFa: 'سفر خوشی برایت آرزو می‌کنم!',
    exEn: 'I wish you a safe trip!', exTr: 'İyi yolculuklar dilerim!',
    family: ['fam-fahr'], synonyms: ['Reise', 'Tour'], related: ['fahren', 'Abfahrt'],
  }),
  makeNoun({
    id: 'n-fahrrad', word: 'Fahrrad', article: 'das', plural: 'die Fahrräder', pluralPattern: 'Umlaut + -er',
    cefr: 'A1', ipa: '[ˈfaːɐ̯ˌʁaːt]', fa: 'دوچرخه', en: 'bicycle, bike', tr: 'bisiklet',
    exDe: 'Ich fahre jeden Tag mit dem Fahrrad zur Arbeit.', exFa: 'هر روز با دوچرخه سر کار می‌روم.',
    exEn: 'I ride my bike to work every day.', exTr: 'Her gün işe bisikletle gidiyorum.',
    compound: ['fahren', 'Rad'], family: ['fam-fahr'], related: ['fahren'],
  }),

  // === WORD FAMILY: KAUFEN / KAUF / EINKAUFEN / VERKÄUFER ===
  makeVerb({
    id: 'v-kaufen', word: 'kaufen', cefr: 'A1', ipa: '[ˈkaʊ̯fn̩]',
    ich: 'kaufe', du: 'kaufst', er: 'kauft', ihr: 'kauft', praet: 'kaufte', p2: 'gekauft',
    aux: 'haben', reg: true, imp: 'kauf', konj2: 'kaufte', govCase: 'Akkusativ',
    fa: 'خریدن، خرید کردن', en: 'to buy, to purchase', tr: 'satın almak',
    exDe: 'Ich kaufe frisches Brot beim Bäcker.', exFa: 'نان تازه از نانوایی می‌خرم.',
    exEn: 'I buy fresh bread at the bakery.', exTr: 'Fırından taze ekmek alıyorum.',
    family: ['fam-kauf'], synonyms: ['erwerben', 'einkaufen'], related: ['Kauf', 'einkaufen', 'Verkäufer'],
  }),
  makeVerb({
    id: 'v-einkaufen', word: 'einkaufen', cefr: 'A1', ipa: '[ˈaɪ̯nˌkaʊ̯fn̩]',
    ich: 'kaufe ein', du: 'kaufst ein', er: 'kauft ein', ihr: 'kauft ein', praet: 'kaufte ein', p2: 'eingekauft',
    aux: 'haben', reg: true, imp: 'kauf ein', konj2: 'kaufte ein', sep: 'ein', govCase: 'Akkusativ',
    fa: 'خرید روزانه کردن', en: 'to shop, to go shopping', tr: 'alışveriş yapmak',
    exDe: 'Am Samstag kaufen wir im Supermarkt ein.', exFa: 'شنبه در سوپرمارکت خرید می‌کنیم.',
    exEn: 'On Saturday we shop at the supermarket.', exTr: 'Cumartesi süpermarkette alışveriş yapıyoruz.',
    family: ['fam-kauf'], related: ['kaufen', 'Kauf'],
  }),
  makeNoun({
    id: 'n-kauf', word: 'Kauf', article: 'der', plural: 'die Käufe', pluralPattern: 'Umlaut + -e',
    cefr: 'B1', ipa: '[kaʊ̯f]', fa: 'خرید، معامله', en: 'purchase, buy', tr: 'satın alma',
    exDe: 'Der Kauf einer Wohnung will gut überlegt sein.', exFa: 'خرید آپارتمان نیاز به فکر دقیق دارد.',
    exEn: 'Buying an apartment should be carefully considered.', exTr: 'Daire satın almak iyi düşünülmelidir.',
    family: ['fam-kauf'], related: ['kaufen', 'einkaufen'],
  }),

  // === MENSCHEN A1–B1 CORE EVERYDAY NOUNS (70+ ESSENTIAL ENTRIES) ===
  makeNoun({
    id: 'n-familie', word: 'Familie', article: 'die', plural: 'die Familien', pluralPattern: 'Endung -n',
    cefr: 'A1', ipa: '[faˈmiːli̯ə]', fa: 'خانواده، فامیل', en: 'family', tr: 'aile',
    exDe: 'Meine Familie wohnt zusammen in einem Haus.', exFa: 'خانواده من با هم در یک خانه زندگی می‌کنند.',
    exEn: 'My family lives together in one house.', exTr: 'Ailem birlikte bir evde yaşıyor.',
    related: ['Mutter', 'Vater', 'Kind'],
  }),
  makeNoun({
    id: 'n-mutter', word: 'Mutter', article: 'die', plural: 'die Mütter', pluralPattern: 'Umlaut (u → ü)',
    cefr: 'A1', ipa: '[ˈmʊtɐ]', fa: 'مادر', en: 'mother', tr: 'anne',
    exDe: 'Meine Mutter kocht heute Abend persisches Essen.', exFa: 'مادرم امشب غذای ایرانی می‌پزد.',
    exEn: 'My mother is cooking Persian food tonight.', exTr: 'Annem bu akşam İran yemeği pişiriyor.',
    related: ['Vater', 'Eltern', 'Familie'],
  }),
  makeNoun({
    id: 'n-vater', word: 'Vater', article: 'der', plural: 'die Väter', pluralPattern: 'Umlaut (a → ä)',
    cefr: 'A1', ipa: '[ˈfaːtɐ]', fa: 'پدر', en: 'father', tr: 'baba',
    exDe: 'Mein Vater liest jeden Morgen die Nachrichten.', exFa: 'پدرم هر صبح اخبار را می‌خواند.',
    exEn: 'My father reads the news every morning.', exTr: 'Babam her sabah haberleri okur.',
    related: ['Mutter', 'Eltern', 'Familie'],
  }),
  makeNoun({
    id: 'n-bruder', word: 'Bruder', article: 'der', plural: 'die Brüder', pluralPattern: 'Umlaut (u → ü)',
    cefr: 'A1', ipa: '[ˈbʁuːdɐ]', fa: 'برادر', en: 'brother', tr: 'erkek kardeş',
    exDe: 'Mein Bruder studiert Medizin in Wien.', exFa: 'برادرم در وین پزشکی می‌خواند.',
    exEn: 'My brother studies medicine in Vienna.', exTr: 'Erkek kardeşim Viyana’da tıp okuyor.',
  }),
  makeNoun({
    id: 'n-schwester', word: 'Schwester', article: 'die', plural: 'die Schwestern', pluralPattern: 'Endung -n',
    cefr: 'A1', ipa: '[ˈʃvɛstɐ]', fa: 'خواهر', en: 'sister', tr: 'kız kardeş',
    exDe: 'Meine Schwester spricht drei Sprachen.', exFa: 'خواهرم سه زبان صحبت می‌کند.',
    exEn: 'My sister speaks three languages.', exTr: 'Kız kardeşim üç dil konuşuyor.',
  }),
  makeNoun({
    id: 'n-name', word: 'Name', article: 'der', plural: 'die Namen', pluralPattern: 'N-Deklination (-n)',
    cefr: 'A1', ipa: '[ˈnaːmə]', fa: 'نام، اسم', en: 'name', tr: 'isim, ad',
    exDe: 'Wie ist Ihr Name, bitte?', exFa: 'لطفاً نام شما چیست؟',
    exEn: 'What is your name, please?', exTr: 'Adınız nedir lütfen?',
  }),
  makeNoun({
    id: 'n-beruf', word: 'Beruf', article: 'der', plural: 'die Berufe', pluralPattern: 'Endung -e',
    cefr: 'A1', ipa: '[bəˈʁuːf]', fa: 'شغل، حرفه، پیشه', en: 'profession, occupation', tr: 'meslek, iş',
    exDe: 'Was sind Sie von Beruf?', exFa: 'شغل شما چیست؟',
    exEn: 'What is your profession?', exTr: 'Mesleğiniz nedir?',
    family: ['fam-arbeit'], related: ['Arbeit', 'arbeiten'],
  }),
  makeNoun({
    id: 'n-land', word: 'Land', article: 'das', plural: 'die Länder', pluralPattern: 'Umlaut + -er',
    cefr: 'A1', ipa: '[lant]', fa: 'کشور، سرزمین، روستا', en: 'country, land, countryside', tr: 'ülke, memleket, kır',
    exDe: 'Deutschland ist ein vielfältiges Land.', exFa: 'آلمان کشوری متنوع است.',
    exEn: 'Germany is a diverse country.', exTr: 'Almanya çok çeşitli bir ülkedir.',
  }),
  makeNoun({
    id: 'n-zimmer', word: 'Zimmer', article: 'das', plural: 'die Zimmer', pluralPattern: 'Nullendung (-)',
    cefr: 'A1', ipa: '[ˈt͡sɪmɐ]', fa: 'اتاق', en: 'room', tr: 'oda',
    exDe: 'Das Zimmer ist hell und ruhig.', exFa: 'اتاق روشن و آرام است.',
    exEn: 'The room is bright and quiet.', exTr: 'Oda aydınlık ve sessiz.',
    related: ['Wohnzimmer', 'Schlafzimmer', 'Wohnung'],
  }),
  makeNoun({
    id: 'n-stuhl', word: 'Stuhl', article: 'der', plural: 'die Stühle', pluralPattern: 'Umlaut + -e',
    cefr: 'A1', ipa: '[ʃtuːl]', fa: 'صندلی', en: 'chair', tr: 'sandalye',
    exDe: 'Der Stuhl steht neben dem Tisch.', exFa: 'صندلی کنار میز قرار دارد.',
    exEn: 'The chair is next to the table.', exTr: 'Sandalye masanın yanında duruyor.',
  }),
  makeNoun({
    id: 'n-fenster', word: 'Fenster', article: 'das', plural: 'die Fenster', pluralPattern: 'Nullendung (-)',
    cefr: 'A1', ipa: '[ˈfɛnstɐ]', fa: 'پنجره', en: 'window', tr: 'pencere',
    exDe: 'Bitte mach das Fenster auf!', exFa: 'لطفاً پنجره را باز کن!',
    exEn: 'Please open the window!', exTr: 'Lütfen pencereyi aç!',
  }),
  makeNoun({
    id: 'n-tuer', word: 'Tür', article: 'die', plural: 'die Türen', pluralPattern: 'Endung -en',
    cefr: 'A1', ipa: '[tyːɐ̯]', fa: 'در، درب', en: 'door', tr: 'kapı',
    exDe: 'Schließen Sie bitte die Tür.', exFa: 'لطفاً در را ببندید.',
    exEn: 'Please close the door.', exTr: 'Lütfen kapıyı kapatın.',
  }),
  makeNoun({
    id: 'n-lampe', word: 'Lampe', article: 'die', plural: 'die Lampen', pluralPattern: 'Endung -n',
    cefr: 'A1', ipa: '[ˈlampə]', fa: 'چراغ، لامپ', en: 'lamp, light', tr: 'lamba',
    exDe: 'Die Lampe hängt über dem Tisch.', exFa: 'چراغ بالای میز آویزان است.',
    exEn: 'The lamp hangs above the table.', exTr: 'Lamba masanın üzerinde asılı.',
  }),
  makeNoun({
    id: 'n-schluessel', word: 'Schlüssel', article: 'der', plural: 'die Schlüssel', pluralPattern: 'Nullendung (-)',
    cefr: 'A1', ipa: '[ˈʃlʏsl̩]', fa: 'کلید', en: 'key', tr: 'anahtar',
    exDe: 'Ich suche meinen Wohnungsschlüssel.', exFa: 'دنبال کلید خانه‌ام می‌گردم.',
    exEn: 'I am looking for my apartment key.', exTr: 'Ev anahtarımı arıyorum.',
  }),
  makeNoun({
    id: 'n-uhr', word: 'Uhr', article: 'die', plural: 'die Uhren', pluralPattern: 'Endung -en',
    cefr: 'A1', ipa: '[uːɐ̯]', fa: 'ساعت', en: 'clock, watch, o’clock', tr: 'saat',
    exDe: 'Der Kurs beginnt um neun Uhr.', exFa: 'کلاس ساعت نه شروع می‌شود.',
    exEn: 'The course starts at nine o’clock.', exTr: 'Kurs saat dokuzda başlıyor.',
  }),
  makeNoun({
    id: 'n-woche', word: 'Woche', article: 'die', plural: 'die Wochen', pluralPattern: 'Endung -n',
    cefr: 'A1', ipa: '[ˈvɔxə]', fa: 'هفته', en: 'week', tr: 'hafta',
    exDe: 'Nächste Woche habe ich eine Prüfung.', exFa: 'هفته آینده امتحان دارم.',
    exEn: 'Next week I have an exam.', exTr: 'Gelecek hafta sınavım var.',
  }),
  makeNoun({
    id: 'n-jahr', word: 'Jahr', article: 'das', plural: 'die Jahre', pluralPattern: 'Endung -e',
    cefr: 'A1', ipa: '[jaːɐ̯]', fa: 'سال', en: 'year', tr: 'yıl, sene',
    exDe: 'Ein Jahr hat zwölf Monate.', exFa: 'یک سال دوازده ماه دارد.',
    exEn: 'A year has twelve months.', exTr: 'Bir yıl on iki aydır.',
  }),
  makeNoun({
    id: 'n-morgen', word: 'Morgen', article: 'der', plural: 'die Morgen', pluralPattern: 'Nullendung (-)',
    cefr: 'A1', ipa: '[ˈmɔʁɡn̩]', fa: 'صبح، بامداد', en: 'morning', tr: 'sabah',
    exDe: 'Guten Morgen! Hast du gut geschlafen?', exFa: 'صبح بخیر! خوب خوابیدی؟',
    exEn: 'Good morning! Did you sleep well?', exTr: 'Günaydın! İyi uyudun mu?',
  }),
  makeNoun({
    id: 'n-abend', word: 'Abend', article: 'der', plural: 'die Abende', pluralPattern: 'Endung -e',
    cefr: 'A1', ipa: '[ˈaːbn̩t]', fa: 'عصر، شب', en: 'evening', tr: 'akşam',
    exDe: 'Heute Abend kochen wir zusammen.', exFa: 'امشب با هم آشپزی می‌کنیم.',
    exEn: 'Tonight we are cooking together.', exTr: 'Bu akşam birlikte yemek pişiriyoruz.',
  }),
  makeNoun({
    id: 'n-brot', word: 'Brot', article: 'das', plural: 'die Brote', pluralPattern: 'Endung -e',
    cefr: 'A1', ipa: '[bʁoːt]', fa: 'نان', en: 'bread', tr: 'ekmek',
    exDe: 'Zum Frühstück esse ich gern frisches Brot.', exFa: 'برای صبحانه دوست دارم نان تازه بخورم.',
    exEn: 'For breakfast I like eating fresh bread.', exTr: 'Kahvaltıda taze ekmek yemeyi severim.',
  }),
  makeNoun({
    id: 'n-apfel', word: 'Apfel', article: 'der', plural: 'die Äpfel', pluralPattern: 'Umlaut (a → ä)',
    cefr: 'A1', ipa: '[ˈap͡fl̩]', fa: 'سیب', en: 'apple', tr: 'elma',
    exDe: 'Ein Apfel am Tag hält gesund.', exFa: 'روزی یک سیب آدم را سالم نگه می‌دارد.',
    exEn: 'An apple a day keeps you healthy.', exTr: 'Günde bir elma sağlıklı tutar.',
  }),
  makeNoun({
    id: 'n-tee', word: 'Tee', article: 'der', plural: 'die Tees', pluralPattern: 'Endung -s',
    cefr: 'A1', ipa: '[teː]', fa: 'چای', en: 'tea', tr: 'çay',
    exDe: 'Trinken Sie lieber Tee oder Kaffee?', exFa: 'چای ترجیح می‌دهید یا قهوه؟',
    exEn: 'Do you prefer drinking tea or coffee?', exTr: 'Çay mı yoksa kahve mi tercih edersiniz?',
  }),
  makeNoun({
    id: 'n-milch', word: 'Milch', article: 'die', plural: '— (Singularetantum)', pluralPattern: 'Stoffname ohne Plural',
    cefr: 'A1', ipa: '[mɪlç]', fa: 'شیر', en: 'milk', tr: 'süt',
    exDe: 'Möchtest du Milch und Zucker im Kaffee?', exFa: 'در قهوه‌ات شیر و شکر می‌خواهی؟',
    exEn: 'Would you like milk and sugar in your coffee?', exTr: 'Kahvene süt ve şeker ister misin?',
  }),
  makeNoun({
    id: 'n-essen', word: 'Essen', article: 'das', plural: 'die Essen', pluralPattern: 'Nullendung (-)',
    cefr: 'A1', ipa: '[ˈɛsn̩]', fa: 'غذا، خوراک', en: 'food, meal', tr: 'yemek',
    exDe: 'Das Essen im Restaurant schmeckt wunderbar.', exFa: 'غذای رستوران فوق‌العاده خوشمزه است.',
    exEn: 'The food in the restaurant tastes wonderful.', exTr: 'Restorandaki yemek harika.',
    family: ['fam-ess'], related: ['essen'],
  }),
  makeNoun({
    id: 'n-geld', word: 'Geld', article: 'das', plural: 'die Gelder', pluralPattern: 'Endung -er (selten)',
    cefr: 'A1', ipa: '[ɡɛlt]', fa: 'پول', en: 'money', tr: 'para',
    exDe: 'Kann ich hier mit Karte oder bar Geld bezahlen?', exFa: 'آیا اینجا می‌توانم با کارت یا پول نقد پرداخت کنم؟',
    exEn: 'Can I pay here by card or cash?', exTr: 'Burada kartla veya nakit ödeyebilir miyim?',
  }),
  makeNoun({
    id: 'n-auto', word: 'Auto', article: 'das', plural: 'die Autos', pluralPattern: 'Endung -s',
    cefr: 'A1', ipa: '[ˈaʊ̯to]', fa: 'خودرو، ماشین', en: 'car, automobile', tr: 'araba, otomobil',
    exDe: 'Das blaue Auto steht vor dem Haus.', exFa: 'ماشین آبی جلوی خانه پارک است.',
    exEn: 'The blue car is parked in front of the house.', exTr: 'Mavi araba evin önünde duruyor.',
  }),
  makeNoun({
    id: 'n-zug', word: 'Zug', article: 'der', plural: 'die Züge', pluralPattern: 'Umlaut + -e',
    cefr: 'A1', ipa: '[t͡suːk]', fa: 'قطار', en: 'train', tr: 'tren',
    exDe: 'Der Zug hat zehn Minuten Verspätung.', exFa: 'قطار ده دقیقه تاخیر دارد.',
    exEn: 'The train is ten minutes late.', exTr: 'Tren on dakika gecikmeli.',
  }),
  makeNoun({
    id: 'n-flugzeug', word: 'Flugzeug', article: 'das', plural: 'die Flugzeuge', pluralPattern: 'Endung -e',
    cefr: 'A1', ipa: '[ˈfluːkt͡sɔɪ̯k]', fa: 'هواپیما', en: 'airplane', tr: 'uçak',
    exDe: 'Das Flugzeug landet um 14 Uhr in Frankfurt.', exFa: 'هواپیما ساعت ۱۴ در فرانکفورت فرود می‌آید.',
    exEn: 'The plane lands in Frankfurt at 2 PM.', exTr: 'Uçak saat 14’te Frankfurt’a iniyor.',
    compound: ['Flug', 'Zeug'],
  }),
  makeNoun({
    id: 'n-flughafen', word: 'Flughafen', article: 'der', plural: 'die Flughäfen', pluralPattern: 'Umlaut (a → ä)',
    cefr: 'A1', ipa: '[ˈfluːkˌhaːfn̩]', fa: 'فرودگاه', en: 'airport', tr: 'havalimanı',
    exDe: 'Wie komme ich zum Flughafen?', exFa: 'چطور به فرودگاه بروم؟',
    exEn: 'How do I get to the airport?', exTr: 'Havalimanına nasıl giderim?',
    compound: ['Flug', 'Hafen'],
  }),
  makeNoun({
    id: 'n-strasse', word: 'Straße', article: 'die', plural: 'die Straßen', pluralPattern: 'Endung -n',
    cefr: 'A1', ipa: '[ˈʃtʁaːsə]', fa: 'خیابان، جاده', en: 'street, road', tr: 'cadde, sokak',
    exDe: 'In welcher Straße wohnen Sie?', exFa: 'در کدام خیابان زندگی می‌کنید؟',
    exEn: 'Which street do you live on?', exTr: 'Hangi caddede oturuyorsunuz?',
  }),
  makeNoun({
    id: 'n-weg', word: 'Weg', article: 'der', plural: 'die Wege', pluralPattern: 'Endung -e',
    cefr: 'A1', ipa: '[veːk]', fa: 'راه، مسیر', en: 'way, path, route', tr: 'yol, güzergah',
    exDe: 'Können Sie mir den Weg zum Zentrum zeigen?', exFa: 'می‌توانید مسیر مرکز شهر را به من نشان دهید؟',
    exEn: 'Can you show me the way to the center?', exTr: 'Bana merkeze giden yolu gösterebilir misiniz?',
  }),
  makeNoun({
    id: 'n-hotel', word: 'Hotel', article: 'das', plural: 'die Hotels', pluralPattern: 'Endung -s',
    cefr: 'A1', ipa: '[hoˈtɛl]', fa: 'هتل', en: 'hotel', tr: 'otel',
    exDe: 'Wir haben ein ruhiges Hotel gebucht.', exFa: 'ما یک هتل آرام رزرو کرده‌ایم.',
    exEn: 'We booked a quiet hotel.', exTr: 'Sakin bir otel ayırttık.',
  }),
  makeNoun({
    id: 'n-restaurant', word: 'Restaurant', article: 'das', plural: 'die Restaurants', pluralPattern: 'Endung -s',
    cefr: 'A1', ipa: '[ʁɛstoˈʁɑ̃ː]', fa: 'رستوران', en: 'restaurant', tr: 'restoran',
    exDe: 'Das Restaurant bietet regionale Küche.', exFa: 'این رستوران غذای محلی ارائه می‌دهد.',
    exEn: 'The restaurant offers regional cuisine.', exTr: 'Restoran yöresel mutfak sunuyor.',
  }),
  makeNoun({
    id: 'n-arzt', word: 'Arzt', article: 'der', plural: 'die Ärzte', pluralPattern: 'Umlaut + -e',
    cefr: 'A1', ipa: '[aːɐ̯t͡st]', fa: 'پزشک، دکتر', en: 'doctor, physician', tr: 'doktor, hekim',
    exDe: 'Ich habe morgen einen Termin beim Arzt.', exFa: 'فردا نزد پزشک وقت دارم.',
    exEn: 'I have an appointment at the doctor tomorrow.', exTr: 'Yarın doktorda randevum var.',
  }),
  makeNoun({
    id: 'n-termin', word: 'Termin', article: 'der', plural: 'die Termine', pluralPattern: 'Endung -e',
    cefr: 'A1', ipa: '[tɛʁˈmiːn]', fa: 'قرار ملاقات، نوبت، وقت', en: 'appointment, deadline', tr: 'randevu, tarih',
    exDe: 'Kann ich den Termin auf Freitag verschieben?', exFa: 'می‌توانم نوبت را به جمعه منتقل کنم؟',
    exEn: 'Can I move the appointment to Friday?', exTr: 'Randevuyu cumaya erteleyebilir miyim?',
  }),
  makeNoun({
    id: 'n-telefon', word: 'Telefon', article: 'das', plural: 'die Telefone', pluralPattern: 'Endung -e',
    cefr: 'A1', ipa: '[ˈteːləfoːn]', fa: 'تلفن', en: 'telephone', tr: 'telefon',
    exDe: 'Das Telefon klingelt im Büro.', exFa: 'تلفن در دفتر زنگ می‌خورد.',
    exEn: 'The phone is ringing in the office.', exTr: 'Ofiste telefon çalıyor.',
  }),
  makeNoun({
    id: 'n-computer', word: 'Computer', article: 'der', plural: 'die Computer', pluralPattern: 'Nullendung (-)',
    cefr: 'A1', ipa: '[kɔmˈpjuːtɐ]', fa: 'رایانه، کامپیوتر', en: 'computer', tr: 'bilgisayar',
    exDe: 'Ich brauche einen schnellen Computer für die Arbeit.', exFa: 'برای کار به یک کامپیوتر سریع نیاز دارم.',
    exEn: 'I need a fast computer for work.', exTr: 'İş için hızlı bir bilgisayara ihtiyacım var.',
  }),
  makeNoun({
    id: 'n-brief', word: 'Brief', article: 'der', plural: 'die Briefe', pluralPattern: 'Endung -e',
    cefr: 'A1', ipa: '[bʁiːf]', fa: 'نامه', en: 'letter', tr: 'mektup',
    exDe: 'Ich habe heute einen wichtigen Brief bekommen.', exFa: 'امروز یک نامه مهم دریافت کردم.',
    exEn: 'I received an important letter today.', exTr: 'Bugün önemli bir mektup aldım.',
    family: ['fam-schreib'], related: ['schreiben'],
  }),
  makeNoun({
    id: 'n-wort', word: 'Wort', article: 'das', plural: 'die Wörter / Worte', pluralPattern: 'Umlaut + -er (Einzelwörter)',
    cefr: 'A1', ipa: '[vɔʁt]', fa: 'واژه، کلمه، سخن', en: 'word', tr: 'kelime, söz',
    exDe: 'Wie spricht man dieses Wort aus?', exFa: 'این کلمه چطور تلفظ می‌شود؟',
    exEn: 'How do you pronounce this word?', exTr: 'Bu kelime nasıl telaffuz edilir?',
    related: ['Wörterbuch', 'Antwort'],
  }),
  makeNoun({
    id: 'n-satz', word: 'Satz', article: 'der', plural: 'die Sätze', pluralPattern: 'Umlaut + -e',
    cefr: 'A1', ipa: '[zat͡s]', fa: 'جمله، عبارت', en: 'sentence', tr: 'cümle',
    exDe: 'Bitte übersetzen Sie den ganzen Satz.', exFa: 'لطفاً کل جمله را ترجمه کنید.',
    exEn: 'Please translate the whole sentence.', exTr: 'Lütfen tüm cümleyi çevirin.',
  }),
  makeNoun({
    id: 'n-frage', word: 'Frage', article: 'die', plural: 'die Fragen', pluralPattern: 'Endung -n',
    cefr: 'A1', ipa: '[ˈfʁaːɡə]', fa: 'سوال، پرسش', en: 'question', tr: 'soru',
    exDe: 'Darf ich Ihnen eine kurze Frage stellen?', exFa: 'اجازه هست یک سوال کوتاه بپرسم؟',
    exEn: 'May I ask you a short question?', exTr: 'Size kısa bir soru sorabilir miyim?',
    family: ['fam-frag'], related: ['fragen', 'Antwort'],
  }),
  makeNoun({
    id: 'n-antwort', word: 'Antwort', article: 'die', plural: 'die Antworten', pluralPattern: 'Endung -en',
    cefr: 'A1', ipa: '[ˈantvɔʁt]', fa: 'پاسخ، جواب', en: 'answer, reply', tr: 'cevap, yanıt',
    exDe: 'Ich warte noch auf eine Antwort.', exFa: 'هنوز منتظر پاسخ هستم.',
    exEn: 'I am still waiting for an answer.', exTr: 'Hâlâ bir cevap bekliyorum.',
    family: ['fam-antwort'], related: ['antworten', 'Frage'],
  }),
  makeNoun({
    id: 'n-beispiel', word: 'Beispiel', article: 'das', plural: 'die Beispiele', pluralPattern: 'Endung -e',
    cefr: 'A2', ipa: '[ˈbaɪ̯ʃpiːl]', fa: 'مثال، نمونه', en: 'example', tr: 'örnek',
    exDe: 'Kannst du ein klares Beispiel nennen?', exFa: 'می‌توانی یک مثال روشن بزنی؟',
    exEn: 'Can you name a clear example?', exTr: 'Net bir örnek verebilir misin?',
  }),
  makeNoun({
    id: 'n-regel', word: 'Regel', article: 'die', plural: 'die Regeln', pluralPattern: 'Endung -n',
    cefr: 'A2', ipa: '[ˈʁeːɡl̩]', fa: 'قانون، قاعده', en: 'rule, regulation', tr: 'kural',
    exDe: 'Jede Regel hat manchmal eine Ausnahme.', exFa: 'هر قاعده‌ای گاهی استثنا دارد.',
    exEn: 'Every rule sometimes has an exception.', exTr: 'Her kuralın bazen bir istisnası vardır.',
    family: ['fam-regel'], related: ['regelmäßig'],
  }),
  makeNoun({
    id: 'n-problem', word: 'Problem', article: 'das', plural: 'die Probleme', pluralPattern: 'Endung -e',
    cefr: 'A1', ipa: '[pʁoˈbleːm]', fa: 'مشکل، مسئله', en: 'problem, issue', tr: 'sorun, problem',
    exDe: 'Gemeinsam lösen wir dieses Problem.', exFa: 'با هم این مشکل را حل می‌کنیم.',
    exEn: 'Together we will solve this problem.', exTr: 'Birlikte bu sorunu çözeceğiz.',
  }),
  makeNoun({
    id: 'n-loesung', word: 'Lösung', article: 'die', plural: 'die Lösungen', pluralPattern: 'Suffix -ung + -en',
    cefr: 'A2', ipa: '[ˈløːzʊŋ]', fa: 'راه‌حل، پاسخ', en: 'solution', tr: 'çözüm',
    exDe: 'Wir haben eine gute Lösung gefunden.', exFa: 'ما راه‌حل خوبی پیدا کردیم.',
    exEn: 'We found a good solution.', exTr: 'İyi bir çözüm bulduk.',
    family: ['fam-loes'], related: ['lösen'],
  }),
  makeNoun({
    id: 'n-wetter', word: 'Wetter', article: 'das', plural: '— (Singularetantum)', pluralPattern: 'Kein Plural',
    cefr: 'A1', ipa: '[ˈvɛtɐ]', fa: 'آب‌وهوا', en: 'weather', tr: 'hava durumu',
    exDe: 'Das Wetter ist heute sonnig und warm.', exFa: 'امروز هوا آفتابی و گرم است.',
    exEn: 'The weather is sunny and warm today.', exTr: 'Bugün hava güneşli ve sıcak.',
  }),
  makeNoun({
    id: 'n-regen', word: 'Regen', article: 'der', plural: '— (Singularetantum)', pluralPattern: 'Kein Plural',
    cefr: 'A1', ipa: '[ˈʁeːɡn̩]', fa: 'باران', en: 'rain', tr: 'yağmur',
    exDe: 'Bei starkem Regen nehme ich den Bus.', exFa: 'در باران شدید با اتوبوس می‌روم.',
    exEn: 'In heavy rain I take the bus.', exTr: 'Şiddetli yağmurda otobüse binerim.',
    family: ['fam-regen'], related: ['regnen'],
  }),
  makeNoun({
    id: 'n-sonne', word: 'Sonne', article: 'die', plural: 'die Sonnen', pluralPattern: 'Endung -n',
    cefr: 'A1', ipa: '[ˈzɔnə]', fa: 'خورشید، آفتاب', en: 'sun', tr: 'güneş',
    exDe: 'Die Sonne scheint am blauen Himmel.', exFa: 'خورشید در آسمان آبی می‌درخشد.',
    exEn: 'The sun is shining in the blue sky.', exTr: 'Güneş mavi gökyüzünde parlıyor.',
    family: ['fam-sonn'], related: ['sonnig'],
  }),
  makeNoun({
    id: 'n-hund', word: 'Hund', article: 'der', plural: 'die Hunde', pluralPattern: 'Endung -e',
    cefr: 'A1', ipa: '[hʊnt]', fa: 'سگ', en: 'dog', tr: 'köpek',
    exDe: 'Der Hund läuft fröhlich durch den Park.', exFa: 'سگ با خوشحالی در پارک می‌دود.',
    exEn: 'The dog runs happily through the park.', exTr: 'Köpek parkta neşeyle koşuyor.',
  }),
  makeNoun({
    id: 'n-katze', word: 'Katze', article: 'die', plural: 'die Katzen', pluralPattern: 'Endung -n',
    cefr: 'A1', ipa: '[ˈkat͡sə]', fa: 'گربه', en: 'cat', tr: 'kedi',
    exDe: 'Die kleine Katze schläft auf dem Sofa.', exFa: 'گربه کوچک روی مبل خوابیده است.',
    exEn: 'The little cat is sleeping on the sofa.', exTr: 'Küçük kedi kanepede uyuyor.',
  }),
  makeNoun({
    id: 'n-musik', word: 'Musik', article: 'die', plural: '— (Singularetantum)', pluralPattern: 'Kein Plural',
    cefr: 'A1', ipa: '[muˈziːk]', fa: 'موسیقی، آهنگ', en: 'music', tr: 'müzik',
    exDe: 'Beim Lernen höre ich ruhige Musik.', exFa: 'هنگام مطالعه موسیقی آرام گوش می‌دهم.',
    exEn: 'While studying I listen to calm music.', exTr: 'Ders çalışırken sakin müzik dinlerim.',
    family: ['fam-musik'], related: ['musikalisch'],
  }),
  makeNoun({
    id: 'n-sport', word: 'Sport', article: 'der', plural: '— (meist Singular)', pluralPattern: 'Sportarten (Plural)',
    cefr: 'A1', ipa: '[ʃpɔʁt]', fa: 'ورزش', en: 'sport, exercise', tr: 'spor',
    exDe: 'Dreimal pro Woche treibe ich Sport.', exFa: 'هفته‌ای سه بار ورزش می‌کنم.',
    exEn: 'Three times a week I do sports.', exTr: 'Haftada üç kez spor yapıyorum.',
    family: ['fam-sport'], related: ['sportlich'],
  }),
  makeNoun({
    id: 'n-urlaub', word: 'Urlaub', article: 'der', plural: 'die Urlaube', pluralPattern: 'Endung -e',
    cefr: 'A1', ipa: '[ˈuːɐ̯laʊ̯p]', fa: 'تعطیلات، مرخصی، مسافرت', en: 'vacation, holiday', tr: 'tatil, izin',
    exDe: 'Im August machen wir Urlaub am Meer.', exFa: 'در ماه اوت کنار دریا تعطیلات می‌گذرانیم.',
    exEn: 'In August we take a vacation by the sea.', exTr: 'Ağustosta deniz kenarında tatil yapıyoruz.',
  }),
  makeNoun({
    id: 'n-geschenk', word: 'Geschenk', article: 'das', plural: 'die Geschenke', pluralPattern: 'Endung -e',
    cefr: 'A1', ipa: '[ɡəˈʃɛŋk]', fa: 'هدیه، کادو', en: 'gift, present', tr: 'hediye, armağan',
    exDe: 'Das Geschenk ist für meine Schwester.', exFa: 'این هدیه برای خواهرم است.',
    exEn: 'The gift is for my sister.', exTr: 'Bu hediye kız kardeşim için.',
    family: ['fam-schenk'], related: ['schenken'],
  }),
  makeNoun({
    id: 'n-gedanke', word: 'Gedanke', article: 'der', plural: 'die Gedanken', pluralPattern: 'N-Deklination (-n)',
    cefr: 'B1', ipa: '[ɡəˈdaŋkə]', fa: 'فکر، اندیشه، ایده', en: 'thought, idea', tr: 'düşünce, fikir',
    exDe: 'Das ist ein interessanter Gedanke.', exFa: 'این فکر جالبی است.',
    exEn: 'That is an interesting thought.', exTr: 'Bu ilginç bir düşünce.',
    family: ['fam-denk'], related: ['denken', 'nachdenklich'],
  }),
  makeNoun({
    id: 'n-bildung', word: 'Bildung', article: 'die', plural: 'die Bildungen', pluralPattern: 'Suffix -ung + -en',
    cefr: 'B1', ipa: '[ˈbɪldʊŋ]', fa: 'آموزش، تحصیلات، فرهنگ', en: 'education, formation', tr: 'eğitim, kültür',
    exDe: 'Gute Bildung eröffnet neue Chancen.', exFa: 'آموزش خوب فرصت‌های جدیدی ایجاد می‌کند.',
    exEn: 'Good education opens new opportunities.', exTr: 'İyi eğitim yeni fırsatlar açar.',
  }),
  makeNoun({
    id: 'n-wirtschaft', word: 'Wirtschaft', article: 'die', plural: 'die Wirtschaften', pluralPattern: 'Suffix -schaft + -en',
    cefr: 'B1', ipa: '[ˈvɪʁtʃaft]', fa: 'اقتصاد، کسب‌وکار', en: 'economy, business', tr: 'ekonomi, işletme',
    exDe: 'Die Wirtschaft wächst in diesem Jahr stabil.', exFa: 'اقتصاد امسال به شکل پایداری رشد می‌کند.',
    exEn: 'The economy is growing steadily this year.', exTr: 'Ekonomi bu yıl istikrarlı büyüyor.',
  }),
  makeNoun({
    id: 'n-moeglichkeit', word: 'Möglichkeit', article: 'die', plural: 'die Möglichkeiten', pluralPattern: 'Suffix -keit + -en',
    cefr: 'B1', ipa: '[ˈmøːklɪçkaɪ̯t]', fa: 'امکان، فرصت، احتمال', en: 'possibility, opportunity', tr: 'olanak, imkan, olasılık',
    exDe: 'Es gibt viele Möglichkeiten, Deutsch zu üben.', exFa: 'امکانات زیادی برای تمرین آلمانی وجود دارد.',
    exEn: 'There are many possibilities to practice German.', exTr: 'Almanca pratik yapmak için birçok imkan var.',
    family: ['fam-moeg'], related: ['möglich', 'mögen'],
  }),

  // === CORE A1–B2 VERBS ===
  makeVerb({
    id: 'v-kommen', word: 'kommen', cefr: 'A1', ipa: '[ˈkɔmən]',
    ich: 'komme', du: 'kommst', er: 'kommt', ihr: 'kommt', praet: 'kam', p2: 'gekommen',
    aux: 'sein', reg: false, imp: 'komm', konj2: 'käme',
    fa: 'آمدن، اهل جایی بودن', en: 'to come', tr: 'gelmek',
    exDe: 'Woher kommen Sie? — Ich komme aus Teheran.', exFa: 'اهل کجا هستید؟ — اهل تهران هستم.',
    exEn: 'Where do you come from? — I come from Tehran.', exTr: 'Nereden geliyorsunuz? — Tahran’dan geliyorum.',
  }),
  makeVerb({
    id: 'v-heissen', word: 'heißen', cefr: 'A1', ipa: '[ˈhaɪ̯sn̩]',
    ich: 'heiße', du: 'heißt', er: 'heißt', ihr: 'heißt', praet: 'hieß', p2: 'geheißen',
    aux: 'haben', reg: false, imp: 'heiß', konj2: 'hieße', govCase: 'Nominativ',
    fa: 'نام داشتن، معنی دادن', en: 'to be called, to mean', tr: 'adı olmak, anlamına gelmek',
    exDe: 'Wie heißt das auf Deutsch?', exFa: 'این به آلمانی چه می‌شود؟',
    exEn: 'What is that called in German?', exTr: 'Bunun Almancası nedir?',
  }),
  makeVerb({
    id: 'v-machen', word: 'machen', cefr: 'A1', ipa: '[ˈmaxn̩]',
    ich: 'mache', du: 'machst', er: 'macht', ihr: 'macht', praet: 'machte', p2: 'gemacht',
    aux: 'haben', reg: true, imp: 'mach', konj2: 'machte', govCase: 'Akkusativ',
    fa: 'انجام دادن، ساختن، درست کردن', en: 'to do, to make', tr: 'yapmak, etmek',
    exDe: 'Was machst du am Wochenende?', exFa: 'آخر هفته چکار می‌کنی؟',
    exEn: 'What are you doing on the weekend?', exTr: 'Hafta sonu ne yapıyorsun?',
  }),
  makeVerb({
    id: 'v-nehmen', word: 'nehmen', cefr: 'A1', ipa: '[ˈneːmən]',
    ich: 'nehme', du: 'nimmst', er: 'nimmt', ihr: 'nehmt', praet: 'nahm', p2: 'genommen',
    aux: 'haben', reg: false, imp: 'nimm', konj2: 'nähme', govCase: 'Akkusativ',
    fa: 'گرفتن، برداشتن، سوار شدن', en: 'to take', tr: 'almak',
    exDe: 'Ich nehme heute die U-Bahn.', exFa: 'امروز با مترو می‌روم.',
    exEn: 'I am taking the subway today.', exTr: 'Bugün metroya biniyorum.',
  }),
  makeVerb({
    id: 'v-essen', word: 'essen', cefr: 'A1', ipa: '[ˈɛsn̩]',
    ich: 'esse', du: 'isst', er: 'isst', ihr: 'esst', praet: 'aß', p2: 'gegessen',
    aux: 'haben', reg: false, imp: 'iss', konj2: 'äße', govCase: 'Akkusativ',
    fa: 'خوردن', en: 'to eat', tr: 'yemek',
    exDe: 'Wir essen um 13 Uhr zu Mittag.', exFa: 'ساعت ۱۳ ناهار می‌خوریم.',
    exEn: 'We eat lunch at 1 PM.', exTr: 'Saat 13’te öğle yemeği yiyoruz.',
    family: ['fam-ess'], related: ['Essen'],
  }),
  makeVerb({
    id: 'v-trinken', word: 'trinken', cefr: 'A1', ipa: '[ˈtʁɪŋkn̩]',
    ich: 'trinke', du: 'trinkst', er: 'trinkt', ihr: 'trinkt', praet: 'trank', p2: 'getrunken',
    aux: 'haben', reg: false, imp: 'trink', konj2: 'tränke', govCase: 'Akkusativ',
    fa: 'نوشیدن', en: 'to drink', tr: 'içmek',
    exDe: 'Morgens trinke ich ein Glas Wasser.', exFa: 'صبح‌ها یک لیوان آب می‌نوشم.',
    exEn: 'In the morning I drink a glass of water.', exTr: 'Sabahları bir bardak su içerim.',
  }),
  makeVerb({
    id: 'v-schlafen', word: 'schlafen', cefr: 'A1', ipa: '[ˈʃlaːfn̩]',
    ich: 'schlafe', du: 'schläfst', er: 'schläft', ihr: 'schlaft', praet: 'schlief', p2: 'geschlafen',
    aux: 'haben', reg: false, imp: 'schlaf', konj2: 'schliefe',
    fa: 'خوابیدن', en: 'to sleep', tr: 'uyumak',
    exDe: 'Ich schlafe acht Stunden pro Nacht.', exFa: 'هر شب هشت ساعت می‌خوابم.',
    exEn: 'I sleep eight hours per night.', exTr: 'Her gece sekiz saat uyurum.',
  }),
  makeVerb({
    id: 'v-hoeren', word: 'hören', cefr: 'A1', ipa: '[ˈhøːʁən]',
    ich: 'höre', du: 'hörst', er: 'hört', ihr: 'hört', praet: 'hörte', p2: 'gehört',
    aux: 'haben', reg: true, imp: 'hör', konj2: 'hörte', govCase: 'Akkusativ',
    fa: 'شنیدن، گوش دادن', en: 'to hear, to listen', tr: 'duymak, dinlemek',
    exDe: 'Ich höre gern deutsche Podcasts.', exFa: 'دوست دارم پادکست‌های آلمانی گوش دهم.',
    exEn: 'I like listening to German podcasts.', exTr: 'Almanca podcast dinlemeyi severim.',
  }),
  makeVerb({
    id: 'v-finden', word: 'finden', cefr: 'A1', ipa: '[ˈfɪndn̩]',
    ich: 'finde', du: 'findest', er: 'findet', ihr: 'findet', praet: 'fand', p2: 'gefunden',
    aux: 'haben', reg: false, imp: 'find', konj2: 'fände', govCase: 'Akkusativ',
    fa: 'پیدا کردن، یافتن، نظر داشتن', en: 'to find, to think (opinion)', tr: 'bulmak',
    exDe: 'Wie findest du den neuen Kurs?', exFa: 'نظرت درباره دوره جدید چیست؟',
    exEn: 'How do you find the new course?', exTr: 'Yeni kursu nasıl buluyorsun?',
  }),
  makeVerb({
    id: 'v-fragen', word: 'fragen', cefr: 'A1', ipa: '[ˈfʁaːɡn̩]',
    ich: 'frage', du: 'fragst', er: 'fragt', ihr: 'fragt', praet: 'fragte', p2: 'gefragt',
    aux: 'haben', reg: true, imp: 'frag', konj2: 'fragte', govCase: 'Akkusativ',
    fa: 'پرسیدن، سوال کردن', en: 'to ask', tr: 'sormak',
    exDe: 'Wenn du etwas nicht verstehst, frag einfach!', exFa: 'اگر چیزی را نمی‌فهمی، راحت بپرس!',
    exEn: 'If you do not understand something, just ask!', exTr: 'Bir şeyi anlamazsan, sadece sor!',
    family: ['fam-frag'], related: ['Frage'],
  }),
  makeVerb({
    id: 'v-antworten', word: 'antworten', cefr: 'A1', ipa: '[ˈantvɔʁtn̩]',
    ich: 'antworte', du: 'antwortest', er: 'antwortet', ihr: 'antwortet', praet: 'antwortete', p2: 'geantwortet',
    aux: 'haben', reg: true, imp: 'antworte', konj2: 'antwortete', govCase: 'Dativ',
    fa: 'پاسخ دادن (+ Dativ)', en: 'to answer (+ Dativ)', tr: 'cevap vermek (+ Dativ)',
    exDe: 'Bitte antworte mir schnell auf die E-Mail.', exFa: 'لطفاً سریع به ایمیل من پاسخ بده.',
    exEn: 'Please reply to my email quickly.', exTr: 'Lütfen e-postama hızlıca cevap ver.',
    family: ['fam-antwort'], related: ['Antwort'],
  }),
  makeVerb({
    id: 'v-denken', word: 'denken', cefr: 'A2', ipa: '[ˈdɛŋkn̩]',
    ich: 'denke', du: 'denkst', er: 'denkt', ihr: 'denkt', praet: 'dachte', p2: 'gedacht',
    aux: 'haben', reg: false, imp: 'denk', konj2: 'dächte', govCase: 'Präpositional',
    fa: 'فکر کردن، اندیشیدن (an + Akk)', en: 'to think', tr: 'düşünmek',
    exDe: 'Ich denke oft an meine nächste Reise.', exFa: 'اغلب به سفر بعدی‌ام فکر می‌کنم.',
    exEn: 'I often think about my next trip.', exTr: 'Sık sık bir sonraki seyahatimi düşünüyorum.',
    family: ['fam-denk'], related: ['Gedanke', 'nachdenklich'],
  }),
  makeVerb({
    id: 'v-glauben', word: 'glauben', cefr: 'A2', ipa: '[ˈɡlaʊ̯bn̩]',
    ich: 'glaube', du: 'glaubst', er: 'glaubt', ihr: 'glaubt', praet: 'glaubte', p2: 'geglaubt',
    aux: 'haben', reg: true, imp: 'glaub', konj2: 'glaubte', govCase: 'Dativ',
    fa: 'باور داشتن، گمان کردن', en: 'to believe, to think', tr: 'inanmak, sanmak',
    exDe: 'Ich glaube, dass diese Übung hilft.', exFa: 'فکر می‌کنم این تمرین کمک می‌کند.',
    exEn: 'I believe that this exercise helps.', exTr: 'Bu alıştırmanın yardımcı olduğuna inanıyorum.',
  }),
  makeVerb({
    id: 'v-anfangen', word: 'anfangen', cefr: 'A1', ipa: '[ˈanˌfaŋən]',
    ich: 'fange an', du: 'fängst an', er: 'fängt an', ihr: 'fangt an', praet: 'fing an', p2: 'angefangen',
    aux: 'haben', reg: false, imp: 'fang an', konj2: 'finge an', sep: 'an',
    fa: 'شروع کردن، آغاز کردن', en: 'to begin, to start', tr: 'başlamak',
    exDe: 'Der Unterricht fängt pünktlich um acht Uhr an.', exFa: 'کلاس رأس ساعت هشت شروع می‌شود.',
    exEn: 'The class starts promptly at eight o’clock.', exTr: 'Ders tam saat sekizde başlıyor.',
  }),
  makeVerb({
    id: 'v-mitkommen', word: 'mitkommen', cefr: 'A1', ipa: '[ˈmɪtˌkɔmən]',
    ich: 'komme mit', du: 'kommst mit', er: 'kommt mit', ihr: 'kommt mit', praet: 'kam mit', p2: 'mitgekommen',
    aux: 'sein', reg: false, imp: 'komm mit', konj2: 'käme mit', sep: 'mit',
    fa: 'همراه آمدن', en: 'to come along', tr: 'birlikte gelmek, katılmak',
    exDe: 'Wir gehen ins Kino. Kommst du mit?', exFa: 'ما به سینما می‌رویم. با ما می‌آیی؟',
    exEn: 'We are going to the cinema. Are you coming along?', exTr: 'Sinemaya gidiyoruz. Sen de geliyor musun?',
  }),
  makeVerb({
    id: 'v-besuchen', word: 'besuchen', cefr: 'A1', ipa: '[bəˈzuːxn̩]',
    ich: 'besuche', du: 'besuchst', er: 'besucht', ihr: 'besucht', praet: 'besuchte', p2: 'besucht',
    aux: 'haben', reg: true, imp: 'besuch', konj2: 'besuchte', govCase: 'Akkusativ',
    fa: 'دیدار کردن، سر زدن، شرکت در کلاس', en: 'to visit, to attend', tr: 'ziyaret etmek, katılmak',
    exDe: 'Ich besuche jeden Dienstag einen Sprachkurs.', exFa: 'هر سه‌شنبه در یک کلاس زبان شرکت می‌کنم.',
    exEn: 'Every Tuesday I attend a language course.', exTr: 'Her salı bir dil kursuna katılıyorum.',
  }),
  makeVerb({
    id: 'v-erklaeren', word: 'erklären', cefr: 'A2', ipa: '[ɛɐ̯ˈklɛːʁən]',
    ich: 'erkläre', du: 'erklärst', er: 'erklärt', ihr: 'erklärt', praet: 'erklärte', p2: 'erklärt',
    aux: 'haben', reg: true, imp: 'erklär', konj2: 'erklärte', govCase: 'Akkusativ',
    fa: 'توضیح دادن، شرح دادن', en: 'to explain', tr: 'açıklamak',
    exDe: 'Kannst du mir diese Regel erklären?', exFa: 'می‌توانی این قاعده را برایم توضیح دهی؟',
    exEn: 'Can you explain this rule to me?', exTr: 'Bana bu kuralı açıklayabilir misin?',
  }),
  makeVerb({
    id: 'v-vergessen', word: 'vergessen', cefr: 'A2', ipa: '[fɛɐ̯ˈɡɛsn̩]',
    ich: 'vergesse', du: 'vergisst', er: 'vergisst', ihr: 'vergesst', praet: 'vergaß', p2: 'vergessen',
    aux: 'haben', reg: false, imp: 'vergiss', konj2: 'vergäße', govCase: 'Akkusativ',
    fa: 'فراموش کردن', en: 'to forget', tr: 'unutmak',
    exDe: 'Vergiss deinen Regenschirm nicht!', exFa: 'چترت را فراموش نکن!',
    exEn: 'Don’t forget your umbrella!', exTr: 'Şemsiyeni unutma!',
  }),
  makeVerb({
    id: 'v-werden', word: 'werden', cefr: 'A1', ipa: '[ˈveːɐ̯dn̩]',
    ich: 'werde', du: 'wirst', er: 'wird', ihr: 'werdet', praet: 'wurde', p2: 'geworden',
    aux: 'sein', reg: false, imp: 'werde', konj2: 'würde', govCase: 'Nominativ',
    fa: 'شدن (فعل کمکی آینده و مجهول)', en: 'to become, will (future)', tr: 'olmak, gelecek zaman eki',
    exDe: 'Morgen wird es bestimmt sonnig.', exFa: 'فردا حتماً آفتابی خواهد شد.',
    exEn: 'Tomorrow it will definitely become sunny.', exTr: 'Yarın kesinlikle güneşli olacak.',
  }),
  makeVerb({
    id: 'v-wollen', word: 'wollen', cefr: 'A1', ipa: '[ˈvɔlən]',
    ich: 'will', du: 'willst', er: 'will', ihr: 'wollt', praet: 'wollte', p2: 'gewollt',
    aux: 'haben', reg: false, imp: '—', konj2: 'wollte',
    fa: 'خواستن، قصد داشتن', en: 'to want to', tr: 'istemek',
    exDe: 'Ich will fließend Deutsch sprechen.', exFa: 'می‌خواهم روان آلمانی صحبت کنم.',
    exEn: 'I want to speak German fluently.', exTr: 'Akıcı Almanca konuşmak istiyorum.',
  }),
  makeVerb({
    id: 'v-sollen', word: 'sollen', cefr: 'A1', ipa: '[ˈzɔlən]',
    ich: 'soll', du: 'sollst', er: 'soll', ihr: 'sollt', praet: 'sollte', p2: 'gesollt',
    aux: 'haben', reg: false, imp: '—', konj2: 'sollte',
    fa: 'باید (توصیه یا دستور دیگری)', en: 'should, ought to', tr: 'gerekmek, -meli',
    exDe: 'Der Arzt sagt, ich soll viel Wasser trinken.', exFa: 'پزشک می‌گوید باید زیاد آب بنوشم.',
    exEn: 'The doctor says I should drink plenty of water.', exTr: 'Doktor çok su içmem gerektiğini söylüyor.',
  }),
  makeVerb({
    id: 'v-duerfen', word: 'dürfen', cefr: 'A1', ipa: '[ˈdʏʁfn̩]',
    ich: 'darf', du: 'darfst', er: 'darf', ihr: 'dürft', praet: 'durfte', p2: 'gedurft',
    aux: 'haben', reg: false, imp: '—', konj2: 'dürfte',
    fa: 'اجازه داشتن', en: 'may, to be allowed to', tr: 'izni olmak, -ebilmek',
    exDe: 'Darf ich hier Platz nehmen?', exFa: 'اجازه دارم اینجا بنشینم؟',
    exEn: 'May I take a seat here?', exTr: 'Buraya oturabilir miyim?',
  }),
  makeVerb({
    id: 'v-schenken', word: 'schenken', cefr: 'A2', ipa: '[ˈʃɛŋkn̩]',
    ich: 'schenke', du: 'schenkst', er: 'schenkt', ihr: 'schenkt', praet: 'schenkte', p2: 'geschenkt',
    aux: 'haben', reg: true, imp: 'schenk', konj2: 'schenkte', govCase: 'Dativ',
    fa: 'هدیه دادن (به کسی Dativ + چیزی Akkusativ)', en: 'to gift, to give as present', tr: 'hediye etmek',
    exDe: 'Ich schenke meinem Freund ein Buch.', exFa: 'به دوستم یک کتاب هدیه می‌دهم.',
    exEn: 'I am giving my friend a book.', exTr: 'Arkadaşıma bir kitap hediye ediyorum.',
    family: ['fam-schenk'], related: ['Geschenk'],
  }),
  makeVerb({
    id: 'v-loesen', word: 'lösen', cefr: 'A2', ipa: '[ˈløːzn̩]',
    ich: 'löse', du: 'löst', er: 'löst', ihr: 'löst', praet: 'löste', p2: 'gelöst',
    aux: 'haben', reg: true, imp: 'lös', konj2: 'löste', govCase: 'Akkusativ',
    fa: 'حل کردن', en: 'to solve', tr: 'çözmek',
    exDe: 'Wir können die Aufgabe gemeinsam lösen.', exFa: 'می‌توانیم تمرین را با هم حل کنیم.',
    exEn: 'We can solve the exercise together.', exTr: 'Alıştırmayı birlikte çözebiliriz.',
    family: ['fam-loes'], related: ['Lösung'],
  }),
  makeVerb({
    id: 'v-regnen', word: 'regnen', cefr: 'A1', ipa: '[ˈʁeːɡnən]',
    ich: 'regne', du: 'regnest', er: 'regnet', ihr: 'regnet', praet: 'regnete', p2: 'geregnet',
    aux: 'haben', reg: true, imp: 'regne', konj2: 'regnete',
    fa: 'باران باریدن', en: 'to rain', tr: 'yağmur yağmak',
    exDe: 'Es regnet heute den ganzen Tag.', exFa: 'امروز تمام روز باران می‌بارد.',
    exEn: 'It is raining all day today.', exTr: 'Bugün bütün gün yağmur yağıyor.',
    family: ['fam-regen'], related: ['Regen'],
  }),

  // === CORE A1–B2 ADJECTIVES & ADVERBS ===
  makeAdj({
    id: 'adj-klein', word: 'klein', cefr: 'A1', ipa: '[klaɪ̯n]', comp: 'kleiner', sup: 'am kleinsten',
    fa: 'کوچک، کم، کوتاه', en: 'small, little, short', tr: 'küçük, kısa',
    exDe: 'Unsere Küche ist klein, aber gemütlich.', exFa: 'آشپزخانه ما کوچک ولی دنج است.',
    exEn: 'Our kitchen is small, yet cozy.', exTr: 'Mutfağımız küçük ama rahat.',
  }),
  makeAdj({
    id: 'adj-neu', word: 'neu', cefr: 'A1', ipa: '[nɔɪ̯]', comp: 'neuer', sup: 'am neuesten',
    fa: 'جدید، نو، تازه', en: 'new', tr: 'yeni',
    exDe: 'Ich habe ein neues Wörterbuch gekauft.', exFa: 'یک فرهنگ لغت جدید خریده‌ام.',
    exEn: 'I bought a new dictionary.', exTr: 'Yeni bir sözlük aldım.',
  }),
  makeAdj({
    id: 'adj-alt', word: 'alt', cefr: 'A1', ipa: '[alt]', comp: 'älter', sup: 'am ältesten',
    fa: 'قدیمی، پیر، کهنه', en: 'old, ancient', tr: 'eski, yaşlı',
    exDe: 'Das Gebäude ist über zweihundert Jahre alt.', exFa: 'این ساختمان بیش از دویست سال قدمت دارد.',
    exEn: 'The building is over two hundred years old.', exTr: 'Bina iki yüz yıldan daha eski.',
  }),
  makeAdj({
    id: 'adj-jung', word: 'jung', cefr: 'A1', ipa: '[jʊŋ]', comp: 'jünger', sup: 'am jüngsten',
    fa: 'جوان، کم‌سن', en: 'young', tr: 'genç',
    exDe: 'Viele junge Menschen lernen Sprachen online.', exFa: 'بسیاری از جوانان زبان‌ها را آنلاین یاد می‌گیرند.',
    exEn: 'Many young people learn languages online.', exTr: 'Birçok genç dilleri çevrimiçi öğreniyor.',
  }),
  makeAdj({
    id: 'adj-schnell', word: 'schnell', cefr: 'A1', ipa: '[ʃnɛl]', comp: 'schneller', sup: 'am schnellsten',
    fa: 'سریع، تند', en: 'fast, quick', tr: 'hızlı, çabuk',
    exDe: 'Der ICE fährt sehr schnell.', exFa: 'قطار سریع‌السیر بسیار سریع حرکت می‌کند.',
    exEn: 'The ICE train travels very fast.', exTr: 'ICE treni çok hızlı gidiyor.',
  }),
  makeAdj({
    id: 'adj-langsam', word: 'langsam', cefr: 'A1', ipa: '[ˈlaŋzaːm]', comp: 'langsamer', sup: 'am langsamsten',
    fa: 'آهسته، کند، آرام', en: 'slow, slowly', tr: 'yavaş',
    exDe: 'Können Sie bitte etwas langsamer sprechen?', exFa: 'می‌توانید لطفاً کمی آهسته‌تر صحبت کنید؟',
    exEn: 'Could you please speak a little slower?', exTr: 'Lütfen biraz daha yavaş konuşabilir misiniz?',
  }),
  makeAdj({
    id: 'adj-interessant', word: 'interessant', cefr: 'A1', ipa: '[ɪntəʁɛˈsant]', comp: 'interessanter', sup: 'am interessantesten',
    fa: 'جالب، جذاب', en: 'interesting', tr: 'ilginç',
    exDe: 'Die deutsche Satzstruktur ist sehr interessant.', exFa: 'ساختار جمله آلمانی بسیار جالب است.',
    exEn: 'German sentence structure is very interesting.', exTr: 'Almanca cümle yapısı çok ilginç.',
  }),
  makeAdj({
    id: 'adj-schwierig', word: 'schwierig', cefr: 'A2', ipa: '[ˈʃviːʁɪç]', comp: 'schwieriger', sup: 'am schwierigsten',
    fa: 'دشوار، سخت', en: 'difficult, hard', tr: 'zor, güç',
    exDe: 'Am Anfang wirkt der Dativ etwas schwierig.', exFa: 'در ابتدا حالت Dativ کمی دشوار به نظر می‌رسد.',
    exEn: 'At first, the Dativ case seems a bit difficult.', exTr: 'Başlangıçta Dativ biraz zor görünür.',
  }),
  makeAdj({
    id: 'adj-einfach', word: 'einfach', cefr: 'A1', ipa: '[ˈaɪ̯nfax]', comp: 'einfacher', sup: 'am einfachsten',
    fa: 'ساده، آسان', en: 'simple, easy', tr: 'basit, kolay',
    exDe: 'Mit System wird Grammatik einfach.', exFa: 'با روش منظم، گرامر آسان می‌شود.',
    exEn: 'With a system, grammar becomes easy.', exTr: 'Bir sistemle dilbilgisi kolaylaşır.',
  }),
  makeAdj({
    id: 'adj-ruhig', word: 'ruhig', cefr: 'A1', ipa: '[ˈʁuːɪç]', comp: 'ruhiger', sup: 'am ruhigsten',
    fa: 'آرام، ساکت، بی‌سروصدا', en: 'calm, quiet', tr: 'sakin, sessiz',
    exDe: 'Am Morgen ist die Straße ganz ruhig.', exFa: 'صبح‌ها خیابان کاملاً آرام است.',
    exEn: 'In the morning the street is completely quiet.', exTr: 'Sabahları sokak tamamen sakin.',
  }),
  makeAdj({
    id: 'adj-sonnig', word: 'sonnig', cefr: 'A1', ipa: '[ˈzɔnɪç]', comp: 'sonniger', sup: 'am sonnigsten',
    fa: 'آفتابی', en: 'sunny', tr: 'güneşli',
    exDe: 'Wir genießen den sonnigen Nachmittag.', exFa: 'از بعدازظهر آفتابی لذت می‌بریم.',
    exEn: 'We enjoy the sunny afternoon.', exTr: 'Güneşli öğleden sonranın tadını çıkarıyoruz.',
    family: ['fam-sonn'], related: ['Sonne'],
  }),
  makeAdj({
    id: 'adj-moeglich', word: 'möglich', cefr: 'A2', ipa: '[ˈmøːklɪç]', comp: '—', sup: '—',
    fa: 'ممکن، شدنی', en: 'possible', tr: 'mümkün, olası',
    exDe: 'Alles ist möglich, wenn man regelmäßig übt.', exFa: 'وقتی منظم تمرین کنی همه چیز ممکن است.',
    exEn: 'Everything is possible if you practice regularly.', exTr: 'Düzenli pratik yaparsan her şey mümkündür.',
    family: ['fam-moeg'], related: ['Möglichkeit'],
  }),
  makeAdj({
    id: 'adj-nachdenklich', word: 'nachdenklich', cefr: 'B2', ipa: '[ˈnaːxdɛŋklɪç]', comp: 'nachdenklicher', sup: 'am nachdenklichsten',
    fa: 'متفکر، در فکر فرورفته', en: 'thoughtful, pensive', tr: 'düşünceli',
    exDe: 'Der Film machte mich nachdenklich.', exFa: 'فیلم مرا به فکر فرو برد.',
    exEn: 'The movie made me thoughtful.', exTr: 'Film beni düşüncelere daldırdı.',
    family: ['fam-denk'], related: ['denken', 'Gedanke'],
  }),
  makeAdj({
    id: 'adj-sportlich', word: 'sportlich', cefr: 'A2', ipa: '[ˈʃpɔʁtlɪç]', comp: 'sportlicher', sup: 'am sportlichsten',
    fa: 'ورزشی، چابک', en: 'athletic, sporty', tr: 'sportif',
    exDe: 'Sie ist sehr sportlich und joggt jeden Tag.', exFa: 'او بسیار ورزشکار است و هر روز می‌دود.',
    exEn: 'She is very athletic and jogs every day.', exTr: 'O çok sportif ve her gün koşuyor.',
    family: ['fam-sport'], related: ['Sport'],
  }),
  makeAdj({
    id: 'adj-regelm', word: 'regelmäßig', cefr: 'B1', ipa: '[ˈʁeːɡl̩ˌmɛːsɪç]', comp: 'regelmäßiger', sup: 'am regelmäßigsten',
    fa: 'منظم، مرتب، باقاعده', en: 'regular, regularly', tr: 'düzenli',
    exDe: 'Regelmäßiges Wiederholen stärkt das Gedächtnis.', exFa: 'مرور منظم حافظه را تقویت می‌کند.',
    exEn: 'Regular review strengthens memory.', exTr: 'Düzenli tekrar hafızayı güçlendirir.',
    family: ['fam-regel'], related: ['Regel'],
  }),
  makeAdj({
    id: 'adv-gern', word: 'gern', cefr: 'A1', ipa: '[ɡɛʁn]', comp: 'lieber', sup: 'am liebsten',
    pos: 'Adverb',
    fa: 'با کمال میل، دوست داشتن (در ترکیب با فعل)', en: 'gladly, like to', tr: 'severek, memnuniyetle',
    exDe: 'Ich trinke gern grünen Tee.', exFa: 'دوست دارم چای سبز بنوشم.',
    exEn: 'I like drinking green tea.', exTr: 'Yeşil çay içmeyi severim.',
  }),
  makeAdj({
    id: 'adv-immer', word: 'immer', cefr: 'A1', ipa: '[ˈɪmɐ]', comp: '—', sup: '—',
    pos: 'Adverb',
    fa: 'همیشه، پیوسته', en: 'always', tr: 'her zaman, daima',
    exDe: 'Das Verb steht im Aussagesatz immer an Position 2.', exFa: 'فعل در جمله خبری همیشه در جایگاه دوم است.',
    exEn: 'In a statement, the verb is always in position 2.', exTr: 'Kurallı cümlede fiil her zaman 2. sıradadır.',
  }),
  makeAdj({
    id: 'adv-morgen', word: 'morgen', cefr: 'A1', ipa: '[ˈmɔʁɡn̩]', comp: '—', sup: '—',
    pos: 'Adverb',
    fa: 'فردا', en: 'tomorrow', tr: 'yarın',
    exDe: 'Morgen beginnen wir mit Lektion 4.', exFa: 'فردا درس ۴ را شروع می‌کنیم.',
    exEn: 'Tomorrow we start lesson 4.', exTr: 'Yarın 4. derse başlıyoruz.',
  }),
  makeAdj({
    id: 'adv-zusammen', word: 'zusammen', cefr: 'A1', ipa: '[t͡suˈzamən]', comp: '—', sup: '—',
    pos: 'Adverb',
    fa: 'با هم، در کنار هم', en: 'together', tr: 'birlikte, beraber',
    exDe: 'Wir lernen zusammen für die Prüfung.', exFa: 'با هم برای امتحان درس می‌خوانیم.',
    exEn: 'We are studying together for the exam.', exTr: 'Sınav için birlikte çalışıyoruz.',
  }),
];
