export type Testament = 'AT' | 'NT';

export type BibleVersionId = 'rvr1960' | 'diarioVivir' | 'tla' | 'original';

export type AppSection =
  | 'inicio'
  | 'descubrir'
  | 'estudio'
  | 'comparador'
  | 'manuscritos'
  | 'sermones'
  | 'cuaderno';

export interface BibleBook {
  id: string;
  name: string;
  abbrev: string;
  testament: Testament;
  chapters: number;
  category: string;
  originalLanguage: 'Hebreo (TM)' | 'Hebreo / Arameo' | 'Griego Koiné';
  dateEstimate: string;
}

export interface LexiconToken {
  word: string;
  transliteration: string;
  strong: string;
  morphology: string;
  gloss: string;
  semanticNote: string;
}

export interface TextualVariant {
  witness: string;
  date: string;
  reading: string;
  significance: string;
}

export interface BibleVerse {
  verse: number;
  rvr1960: string;
  diarioVivir: string;
  diarioVivirNote: string;
  tla: string;
  originalScript: string;
  originalTranslit: string;
  originalLanguage: 'Hebreo' | 'Griego';
  manuscriptWitness: string;
  lexicon: LexiconToken[];
  variants?: TextualVariant[];
}

export interface BibleChapterData {
  bookId: string;
  bookName: string;
  chapter: number;
  testament: Testament;
  historicalContext: string;
  primaryManuscript: string;
  verses: BibleVerse[];
  source: 'corpus' | 'dynamic';
}

export interface ManuscriptDocument {
  id: string;
  title: string;
  hebrewOrGreekName: string;
  date: string;
  origin: string;
  repository: string;
  language: string;
  material: string;
  imageUrl: string;
  significance: string;
  famousVariant: {
    reference: string;
    readingA: string;
    readingB: string;
    commentary: string;
  };
  linkedBookId: string;
  linkedChapter: number;
}

export interface AtlasSite {
  id: string;
  name: string;
  ancientName: string;
  region: string;
  era: string;
  xPercent: number;
  yPercent: number;
  description: string;
  archaeologicalEvidence: string;
  keyPassage: {
    label: string;
    bookId: string;
    chapter: number;
  };
}

export interface VerseNote {
  id: string;
  bookId: string;
  bookName: string;
  chapter: number;
  verse: number;
  reference: string;
  verseText: string;
  category: 'Exégesis' | 'Promesa' | 'Historia' | 'Aplicación' | 'Homilética';
  title: string;
  content: string;
  topicId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface TopicalStudy {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  thesis: string;
  content: string;
  linkedReferences: Array<{
    reference: string;
    bookId: string;
    chapter: number;
    verse: number;
    excerpt: string;
  }>;
  aiSynthesis?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SermonOutline {
  id: string;
  title: string;
  passage: string;
  bookId: string;
  chapter: number;
  occasion: string;
  centralProposition: string;
  introduction: string;
  points: Array<{
    heading: string;
    subpoints: string[];
    illustration: string;
  }>;
  conclusion: string;
  isCustom?: boolean;
  createdAt: string;
}

export interface ReadingPlan {
  id: string;
  title: string;
  durationDays: number;
  description: string;
  readings: Array<{
    day: number;
    title: string;
    bookId: string;
    chapter: number;
    reference: string;
  }>;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface GroundedSource {
  title: string;
  uri: string;
}

export interface BiblicalEnvironmentImage {
  id: string;
  topicQuery: string;
  title: string;
  caption: string;
  era: string;
  environmentCategory: string;
  imageUrl: string;
  sourceLabel?: string;
  sourceUrl?: string;
  isUserAdded?: boolean;
  createdAt: string;
}

export interface ActiveResearchSession {
  id: string;
  query: string;
  createdAt: string;
  title: string;
  subtitle: string;
  summary: string;
  hiddenTruth: string;
  primaryPassage: {
    bookId: string;
    bookName: string;
    chapter: number;
    verse: number;
    reference: string;
  };
  hebrewCustoms: {
    title: string;
    historicalEra: string;
    everydayPractice: string;
    biblicalSignificance: string;
    hebrewTerms: Array<{
      term: string;
      pronunciation: string;
      meaning: string;
    }>;
  };
  dictionaryItems: Array<{
    term: string;
    pronunciation: string;
    shortMeaning: string;
    explanation: string;
  }>;
  lifeAnswer: {
    question: string;
    clearAnswer: string;
    dailyStep: string;
  };
  keyVerses: Array<{
    reference: string;
    text: string;
    bookId: string;
    chapter: number;
  }>;
  suggestedSermonAngles: Array<{
    title: string;
    focus: string;
    targetAudience: string;
    durationLabel: string;
  }>;
  extras?: {
    geographyAndSetting: string;
    dailyLifeObjects: Array<{
      name: string;
      role: string;
    }>;
    keyCharacters: Array<{
      name: string;
      role: string;
      lesson: string;
    }>;
    mythVsReality: {
      commonMyth: string;
      biblicalReality: string;
    };
    historicalCuriosities: string[];
    reflectionQuestions: string[];
  };
  suggestedImages?: BiblicalEnvironmentImage[];
  sources: GroundedSource[];
}

