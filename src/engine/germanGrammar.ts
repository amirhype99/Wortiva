import type { DictionaryEntry, GermanCase, GermanGender } from '../types/linguistics';

export interface NounDeclensionRow {
  grammaticalCase: GermanCase;
  definite: string;
  indefinite: string;
  negative: string;
  possessive: string;
  nounForm: string;
  pluralForm: string;
}

const DEFINITE_ARTICLE: Record<GermanGender, Record<GermanCase, string>> = {
  Maskulin: { Nominativ: 'der', Akkusativ: 'den', Dativ: 'dem', Genitiv: 'des' },
  Feminin: { Nominativ: 'die', Akkusativ: 'die', Dativ: 'der', Genitiv: 'der' },
  Neutrum: { Nominativ: 'das', Akkusativ: 'das', Dativ: 'dem', Genitiv: 'des' },
};

const INDEFINITE_ARTICLE: Record<GermanGender, Record<GermanCase, string>> = {
  Maskulin: { Nominativ: 'ein', Akkusativ: 'einen', Dativ: 'einem', Genitiv: 'eines' },
  Feminin: { Nominativ: 'eine', Akkusativ: 'eine', Dativ: 'einer', Genitiv: 'einer' },
  Neutrum: { Nominativ: 'ein', Akkusativ: 'ein', Dativ: 'einem', Genitiv: 'eines' },
};

const NEGATIVE_ARTICLE: Record<GermanGender, Record<GermanCase, string>> = {
  Maskulin: { Nominativ: 'kein', Akkusativ: 'keinen', Dativ: 'keinem', Genitiv: 'keines' },
  Feminin: { Nominativ: 'keine', Akkusativ: 'keine', Dativ: 'keiner', Genitiv: 'keiner' },
  Neutrum: { Nominativ: 'kein', Akkusativ: 'kein', Dativ: 'keinem', Genitiv: 'keines' },
};

const POSSESSIVE_ARTICLE: Record<GermanGender, Record<GermanCase, string>> = {
  Maskulin: { Nominativ: 'mein', Akkusativ: 'meinen', Dativ: 'meinem', Genitiv: 'meines' },
  Feminin: { Nominativ: 'meine', Akkusativ: 'meine', Dativ: 'meiner', Genitiv: 'meiner' },
  Neutrum: { Nominativ: 'mein', Akkusativ: 'mein', Dativ: 'meinem', Genitiv: 'meines' },
};

const PLURAL_ARTICLES: Record<GermanCase, { def: string; neg: string; poss: string }> = {
  Nominativ: { def: 'die', neg: 'keine', poss: 'meine' },
  Akkusativ: { def: 'die', neg: 'keine', poss: 'meine' },
  Dativ: { def: 'den', neg: 'keinen', poss: 'meinen' },
  Genitiv: { def: 'der', neg: 'keiner', poss: 'meiner' },
};

export function generateNounDeclension(entry: DictionaryEntry): NounDeclensionRow[] {
  const gender: GermanGender = entry.gender ?? 'Maskulin';
  const base = entry.word;
  const cases: GermanCase[] = ['Nominativ', 'Akkusativ', 'Dativ', 'Genitiv'];

  const cleanPlural = entry.plural && !entry.plural.startsWith('—')
    ? entry.plural.replace(/^die\s+/i, '')
    : null;

  const genitiveNoun = entry.genitiveSingular
    ? entry.genitiveSingular.replace(/^(des|der)\s+/i, '')
    : gender === 'Feminin'
      ? base
      : `${base}s`;

  return cases.map((c) => {
    const nounSingular = c === 'Genitiv' ? genitiveNoun : base;
    let pluralDisplay = '—';
    if (cleanPlural) {
      let pluralWord = cleanPlural;
      // Dativ Plural receives -n unless ending in -n or -s
      if (c === 'Dativ' && !pluralWord.endsWith('n') && !pluralWord.endsWith('s')) {
        pluralWord = `${pluralWord}n`;
      }
      pluralDisplay = `${PLURAL_ARTICLES[c].def} ${pluralWord}`;
    }

    return {
      grammaticalCase: c,
      definite: `${DEFINITE_ARTICLE[gender][c]} ${nounSingular}`,
      indefinite: `${INDEFINITE_ARTICLE[gender][c]} ${nounSingular}`,
      negative: `${NEGATIVE_ARTICLE[gender][c]} ${nounSingular}`,
      possessive: `${POSSESSIVE_ARTICLE[gender][c]} ${nounSingular}`,
      nounForm: nounSingular,
      pluralForm: pluralDisplay,
    };
  });
}

// Grammar reference tables (deterministic rules)
export const ARTICLE_DECLENSION_MATRIX = {
  definite: [
    { case: 'Nominativ' as GermanCase, m: 'der', f: 'die', n: 'das', pl: 'die' },
    { case: 'Akkusativ' as GermanCase, m: 'den', f: 'die', n: 'das', pl: 'die' },
    { case: 'Dativ' as GermanCase, m: 'dem', f: 'der', n: 'dem', pl: 'den (+n)' },
    { case: 'Genitiv' as GermanCase, m: 'des (+s/es)', f: 'der', n: 'des (+s/es)', pl: 'der' },
  ],
  indefinite: [
    { case: 'Nominativ' as GermanCase, m: 'ein', f: 'eine', n: 'ein', pl: 'keine (Neg.)' },
    { case: 'Akkusativ' as GermanCase, m: 'einen', f: 'eine', n: 'ein', pl: 'keine' },
    { case: 'Dativ' as GermanCase, m: 'einem', f: 'einer', n: 'einem', pl: 'keinen (+n)' },
    { case: 'Genitiv' as GermanCase, m: 'eines (+s/es)', f: 'einer', n: 'eines (+s/es)', pl: 'keiner' },
  ],
};

export const ADJECTIVE_DECLENSION_TABLES = {
  weak: {
    title: 'Schwache Deklination (nach der, die, das, dieser, jeder)',
    rows: [
      { case: 'Nominativ' as GermanCase, m: 'der gute Mann', f: 'die gute Frau', n: 'das gute Kind', pl: 'die guten Leute' },
      { case: 'Akkusativ' as GermanCase, m: 'den guten Mann', f: 'die gute Frau', n: 'das gute Kind', pl: 'die guten Leute' },
      { case: 'Dativ' as GermanCase, m: 'dem guten Mann', f: 'der guten Frau', n: 'dem guten Kind', pl: 'den guten Leuten' },
      { case: 'Genitiv' as GermanCase, m: 'des guten Mannes', f: 'der guten Frau', n: 'des guten Kindes', pl: 'der guten Leute' },
    ],
  },
  mixed: {
    title: 'Gemischte Deklination (nach ein, kein, mein, dein)',
    rows: [
      { case: 'Nominativ' as GermanCase, m: 'ein guter Mann', f: 'eine gute Frau', n: 'ein gutes Kind', pl: 'meine guten Leute' },
      { case: 'Akkusativ' as GermanCase, m: 'einen guten Mann', f: 'eine gute Frau', n: 'ein gutes Kind', pl: 'meine guten Leute' },
      { case: 'Dativ' as GermanCase, m: 'einem guten Mann', f: 'einer guten Frau', n: 'einem guten Kind', pl: 'meinen guten Leuten' },
      { case: 'Genitiv' as GermanCase, m: 'eines guten Mannes', f: 'einer guten Frau', n: 'eines guten Kindes', pl: 'meiner guten Leute' },
    ],
  },
  strong: {
    title: 'Starke Deklination (ohne Artikel)',
    rows: [
      { case: 'Nominativ' as GermanCase, m: 'guter Wein', f: 'frische Milch', n: 'kaltes Wasser', pl: 'gute Bücher' },
      { case: 'Akkusativ' as GermanCase, m: 'guten Wein', f: 'frische Milch', n: 'kaltes Wasser', pl: 'gute Bücher' },
      { case: 'Dativ' as GermanCase, m: 'gutem Wein', f: 'frischer Milch', n: 'kaltem Wasser', pl: 'guten Büchern' },
      { case: 'Genitiv' as GermanCase, m: 'guten Weines', f: 'frischer Milch', n: 'kalten Wassers', pl: 'guter Bücher' },
    ],
  },
};

export const PREPOSITION_GROUPS = [
  {
    caseName: 'Akkusativ' as GermanCase,
    description: 'Präpositionen, die immer den Akkusativ verlangen (FUDGO):',
    items: [
      { prep: 'für', example: 'Das ist für meinen Freund.', meaning: 'for / برای / için' },
      { prep: 'um', example: 'Wir treffen uns um acht Uhr.', meaning: 'around, at / در ساعت / saat ...' },
      { prep: 'durch', example: 'Wir gehen durch den Park.', meaning: 'through / از میان / içinden' },
      { prep: 'gegen', example: 'Er ist gegen den Plan.', meaning: 'against / علیه / karşı' },
      { prep: 'ohne', example: 'Ohne dich gehe ich nicht.', meaning: 'without / بدون / -sız' },
    ],
  },
  {
    caseName: 'Dativ' as GermanCase,
    description: 'Präpositionen, die immer den Dativ verlangen:',
    items: [
      { prep: 'mit', example: 'Ich fahre mit dem Zug.', meaning: 'with, by / با / ile' },
      { prep: 'nach', example: 'Nach der Arbeit ruhe ich mich aus.', meaning: 'after, to / بعد از / sonra' },
      { prep: 'aus', example: 'Sie kommt aus dem Iran.', meaning: 'from, out of / از / -den' },
      { prep: 'bei', example: 'Ich wohne bei meinen Eltern.', meaning: 'at, near / نزد / yanında' },
      { prep: 'seit', example: 'Seit einem Jahr lerne ich Deutsch.', meaning: 'since, for / از ... پیش / -den beri' },
      { prep: 'von', example: 'Das Buch ist von meinem Lehrer.', meaning: 'from, of / از طرف / tarafından' },
      { prep: 'zu', example: 'Ich gehe zum (= zu dem) Bahnhof.', meaning: 'to / به سوی / -e doğru' },
    ],
  },
  {
    caseName: 'Genitiv' as GermanCase,
    description: 'Präpositionen mit Genitiv (gehobener Stil / B1–C1):',
    items: [
      { prep: 'wegen', example: 'Wegen des Regens bleiben wir hier.', meaning: 'because of / به دلیل / nedeniyle' },
      { prep: 'trotz', example: 'Trotz der Kälte gehen wir spazieren.', meaning: 'despite / با وجود / rağmen' },
      { prep: 'während', example: 'Während des Unterrichts sprechen wir Deutsch.', meaning: 'during / در طول / sırasında' },
      { prep: 'statt', example: 'Statt eines Kaffees trinke ich Tee.', meaning: 'instead of / به جای / yerine' },
    ],
  },
];
