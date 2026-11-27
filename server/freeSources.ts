export interface FreeGroundedSource {
  title: string;
  uri: string;
}

export interface FreeBibleVerseMatch {
  bookId: string;
  bookName: string;
  chapter: number;
  verse: number;
  reference: string;
  text: string;
}

export interface FreeChapterVerse {
  verse: number;
  rvr1960: string;
  diarioVivir: string;
  diarioVivirNote: string;
  tla: string;
  originalScript: string;
  originalTranslit: string;
  originalLanguage: 'Hebreo' | 'Griego';
  manuscriptWitness: string;
  lexicon: Array<{
    word: string;
    transliteration: string;
    strong: string;
    morphology: string;
    gloss: string;
    semanticNote: string;
  }>;
}

const CANONICAL_BOOKS: Array<{ id: string; name: string }> = [
  { id: 'gen', name: 'Génesis' },
  { id: 'exo', name: 'Éxodo' },
  { id: 'lev', name: 'Levítico' },
  { id: 'num', name: 'Números' },
  { id: 'deu', name: 'Deuteronomio' },
  { id: 'jos', name: 'Josué' },
  { id: 'jdg', name: 'Jueces' },
  { id: 'rut', name: 'Rut' },
  { id: '1sa', name: '1 Samuel' },
  { id: '2sa', name: '2 Samuel' },
  { id: '1ki', name: '1 Reyes' },
  { id: '2ki', name: '2 Reyes' },
  { id: '1ch', name: '1 Crónicas' },
  { id: '2ch', name: '2 Crónicas' },
  { id: 'ezr', name: 'Esdras' },
  { id: 'neh', name: 'Nehemías' },
  { id: 'est', name: 'Ester' },
  { id: 'job', name: 'Job' },
  { id: 'psa', name: 'Salmos' },
  { id: 'pro', name: 'Proverbios' },
  { id: 'ecc', name: 'Eclesiastés' },
  { id: 'sng', name: 'Cantares' },
  { id: 'isa', name: 'Isaías' },
  { id: 'jer', name: 'Jeremías' },
  { id: 'lam', name: 'Lamentaciones' },
  { id: 'ezk', name: 'Ezequiel' },
  { id: 'dan', name: 'Daniel' },
  { id: 'hos', name: 'Oseas' },
  { id: 'jol', name: 'Joel' },
  { id: 'amo', name: 'Amós' },
  { id: 'oba', name: 'Abdías' },
  { id: 'jon', name: 'Jonás' },
  { id: 'mic', name: 'Miqueas' },
  { id: 'nam', name: 'Nahúm' },
  { id: 'hab', name: 'Habacuc' },
  { id: 'zep', name: 'Sofonías' },
  { id: 'hag', name: 'Hageo' },
  { id: 'zec', name: 'Zacarías' },
  { id: 'mal', name: 'Malaquías' },
  { id: 'mat', name: 'Mateo' },
  { id: 'mrk', name: 'Marcos' },
  { id: 'luk', name: 'Lucas' },
  { id: 'jhn', name: 'Juan' },
  { id: 'act', name: 'Hechos' },
  { id: 'rom', name: 'Romanos' },
  { id: '1co', name: '1 Corintios' },
  { id: '2co', name: '2 Corintios' },
  { id: 'gal', name: 'Gálatas' },
  { id: 'eph', name: 'Efesios' },
  { id: 'php', name: 'Filipenses' },
  { id: 'col', name: 'Colosenses' },
  { id: '1th', name: '1 Tesalonicenses' },
  { id: '2th', name: '2 Tesalonicenses' },
  { id: '1ti', name: '1 Timoteo' },
  { id: '2ti', name: '2 Timoteo' },
  { id: 'tit', name: 'Tito' },
  { id: 'phm', name: 'Filemón' },
  { id: 'heb', name: 'Hebreos' },
  { id: 'jas', name: 'Santiago' },
  { id: '1pe', name: '1 Pedro' },
  { id: '2pe', name: '2 Pedro' },
  { id: '1jn', name: '1 Juan' },
  { id: '2jn', name: '2 Juan' },
  { id: '3jn', name: '3 Juan' },
  { id: 'jud', name: 'Judas' },
  { id: 'rev', name: 'Apocalipsis' },
];

export function getBookNumberById(bookId: string): number {
  const idx = CANONICAL_BOOKS.findIndex((b) => b.id === bookId);
  return idx >= 0 ? idx + 1 : -1;
}

export function getBookMetaByNumber(bookNum: number): { id: string; name: string } | null {
  return CANONICAL_BOOKS[bookNum - 1] ?? null;
}

function cleanBollsText(raw: string): string {
  return raw
    .replace(/<S>\d+<\/S>/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/\s+/g, ' ')
    .replace(/^'+|'+$/g, '')
    .trim();
}

function extractGreekStrongs(raw: string): string[] {
  const matches = [...raw.matchAll(/<S>(\d+)<\/S>/gi)];
  const unique = new Set<string>();
  for (const m of matches) {
    if (m[1]) unique.add(`G${m[1]}`);
    if (unique.size >= 3) break;
  }
  return Array.from(unique);
}

interface BollsVerseRaw {
  verse: number;
  text: string;
}

async function fetchBollsTranslation(
  translation: string,
  bookNum: number,
  chapter: number
): Promise<BollsVerseRaw[]> {
  const url = `https://bolls.life/get-text/${translation}/${bookNum}/${chapter}/`;
  const res = await fetch(url, {
    signal: AbortSignal.timeout(7500),
    headers: { 'User-Agent': 'CodiceDelPredicador/1.0' },
  });
  if (!res.ok) return [];
  const data = await res.json();
  return Array.isArray(data) ? (data as BollsVerseRaw[]) : [];
}

/**
 * Fetches full authentic biblical chapter text across multiple translations + original Hebrew/Greek
 * from Bolls.life public endpoints using ZERO AI tokens.
 */
export async function fetchFreeChapterFromBolls(
  bookId: string,
  bookName: string,
  chapter: number,
  testament: 'AT' | 'NT'
): Promise<FreeChapterVerse[] | null> {
  const bookNum = getBookNumberById(bookId);
  if (bookNum < 1 || !Number.isInteger(chapter) || chapter < 1 || chapter > 150) {
    return null;
  }

  const origCode = testament === 'AT' ? 'WLC' : 'TISCH';
  const langLabel: 'Hebreo' | 'Griego' = testament === 'AT' ? 'Hebreo' : 'Griego';
  const witnessLabel =
    testament === 'AT'
      ? 'Texto Masorético (Códice de Leningrado B19ᴬ) · Rollos del Mar Muerto · LXX'
      : 'Códice Sinaítico (א) · Códice Vaticano (B) · Ed. Tischendorf';

  const [rvrRes, ntvRes, pdtRes, origRes] = await Promise.allSettled([
    fetchBollsTranslation('RV1960', bookNum, chapter),
    fetchBollsTranslation('NTV', bookNum, chapter),
    fetchBollsTranslation('PDT', bookNum, chapter),
    fetchBollsTranslation(origCode, bookNum, chapter),
  ]);

  const rvrList = rvrRes.status === 'fulfilled' ? rvrRes.value : [];
  if (rvrList.length === 0) return null;

  const ntvMap = new Map<number, string>();
  if (ntvRes.status === 'fulfilled') {
    for (const v of ntvRes.value) ntvMap.set(v.verse, cleanBollsText(v.text));
  }

  const pdtMap = new Map<number, string>();
  if (pdtRes.status === 'fulfilled') {
    for (const v of pdtRes.value) pdtMap.set(v.verse, cleanBollsText(v.text));
  }

  const origMap = new Map<number, { clean: string; raw: string }>();
  if (origRes.status === 'fulfilled') {
    for (const v of origRes.value) {
      origMap.set(v.verse, { clean: cleanBollsText(v.text), raw: v.text });
    }
  }

  return rvrList.map((rv) => {
    const rvrClean = cleanBollsText(rv.text);
    const ntvClean = ntvMap.get(rv.verse) || rvrClean;
    const pdtClean = pdtMap.get(rv.verse) || ntvClean;
    const origEntry = origMap.get(rv.verse);
    const strongs = origEntry && testament === 'NT' ? extractGreekStrongs(origEntry.raw) : [];

    return {
      verse: rv.verse,
      rvr1960: rvrClean,
      diarioVivir: ntvClean,
      diarioVivirNote: `${bookName} ${chapter}:${rv.verse} — Texto comparado entre Reina-Valera 1960 y NTV (base Diario Vivir).`,
      tla: pdtClean,
      originalScript: origEntry?.clean || '',
      originalTranslit: '',
      originalLanguage: langLabel,
      manuscriptWitness: witnessLabel,
      lexicon: strongs.map((s) => ({
        word: origEntry?.clean.split(' ')[0] || bookName,
        transliteration: 'Griego Koiné',
        strong: s,
        morphology: 'Ed. Tischendorf',
        gloss: `Referencia Strong ${s}`,
        semanticNote: `Término original indexado en ${bookName} ${chapter}:${rv.verse}.`,
      })),
    };
  });
}

async function searchWikipediaEs(
  query: string
): Promise<{ snippets: string[]; sources: FreeGroundedSource[] }> {
  const searchQuery = `${query} Biblia`;
  const searchUrl = `https://es.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(
    searchQuery
  )}&utf8=&format=json&srlimit=3`;

  const searchRes = await fetch(searchUrl, {
    signal: AbortSignal.timeout(3500),
    headers: { 'User-Agent': 'CodiceDelPredicador/1.0' },
  });
  if (!searchRes.ok) return { snippets: [], sources: [] };
  const searchData = (await searchRes.json()) as {
    query?: { search?: Array<{ title: string; snippet: string }> };
  };
  let hits = searchData.query?.search ?? [];

  if (hits.length === 0) {
    const fallbackUrl = `https://es.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(
      query
    )}&utf8=&format=json&srlimit=2`;
    const fbRes = await fetch(fallbackUrl, {
      signal: AbortSignal.timeout(3000),
      headers: { 'User-Agent': 'CodiceDelPredicador/1.0' },
    });
    if (fbRes.ok) {
      const fbData = (await fbRes.json()) as {
        query?: { search?: Array<{ title: string; snippet: string }> };
      };
      hits = fbData.query?.search ?? [];
    }
  }

  const snippets: string[] = [];
  const sources: FreeGroundedSource[] = [];

  for (const hit of hits.slice(0, 3)) {
    const cleanSnippet = hit.snippet.replace(/<[^>]+>/g, '').trim();
    const pageUrl = `https://es.wikipedia.org/wiki/${encodeURIComponent(hit.title.replace(/ /g, '_'))}`;
    snippets.push(`Wikipedia (${hit.title}): ${cleanSnippet}`);
    sources.push({ title: `${hit.title} — Wikipedia`, uri: pageUrl });
  }

  return { snippets, sources };
}

async function searchSefaria(
  query: string
): Promise<{ snippets: string[]; sources: FreeGroundedSource[] }> {
  const res = await fetch('https://www.sefaria.org/api/search-wrapper', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'User-Agent': 'CodiceDelPredicador/1.0' },
    body: JSON.stringify({ query, size: 3 }),
    signal: AbortSignal.timeout(3500),
  });
  if (!res.ok) return { snippets: [], sources: [] };

  const data = (await res.json()) as {
    hits?: {
      hits?: Array<{
        _source?: { ref?: string; path?: string; exact?: string; naive_lemmatizer?: string };
        highlight?: { exact?: string[]; naive_lemmatizer?: string[] };
      }>;
    };
  };

  const hits = data.hits?.hits ?? [];
  const snippets: string[] = [];
  const sources: FreeGroundedSource[] = [];

  for (const hit of hits.slice(0, 3)) {
    const ref = hit._source?.ref || 'Sefaria';
    const rawHighlight =
      hit.highlight?.exact?.[0] ||
      hit.highlight?.naive_lemmatizer?.[0] ||
      hit._source?.exact ||
      '';
    const clean = rawHighlight.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    if (clean) {
      snippets.push(`Sefaria (${ref}): ${clean.slice(0, 260)}`);
    }
    const slug = ref.replace(/ /g, '_');
    sources.push({
      title: `${ref} — Sefaria (Fuentes Hebreas)`,
      uri: `https://www.sefaria.org/${encodeURIComponent(slug)}`,
    });
  }

  return { snippets, sources };
}

async function searchBollsVerses(query: string): Promise<{
  snippets: string[];
  matches: FreeBibleVerseMatch[];
  sources: FreeGroundedSource[];
}> {
  const cleanTerm = query
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .trim()
    .split(/\s+/)
    .filter((w) => w.length > 3)
    .slice(0, 3)
    .join(' ');

  if (!cleanTerm) return { snippets: [], matches: [], sources: [] };

  const url = `https://bolls.life/v2/find/RV1960?search=${encodeURIComponent(
    cleanTerm
  )}&match_case=false&match_whole=false`;

  const res = await fetch(url, {
    signal: AbortSignal.timeout(3500),
    headers: { 'User-Agent': 'CodiceDelPredicador/1.0' },
  });
  if (!res.ok) return { snippets: [], matches: [], sources: [] };

  const data = (await res.json()) as {
    results?: Array<{ book: number; chapter: number; verse: number; text: string }>;
  };
  const results = data.results ?? [];
  const snippets: string[] = [];
  const matches: FreeBibleVerseMatch[] = [];
  const sources: FreeGroundedSource[] = [];

  for (const r of results.slice(0, 3)) {
    const meta = getBookMetaByNumber(r.book);
    if (!meta) continue;
    const text = cleanBollsText(r.text);
    const reference = `${meta.name} ${r.chapter}:${r.verse}`;
    snippets.push(`${reference} (RVR1960): "${text}"`);
    matches.push({
      bookId: meta.id,
      bookName: meta.name,
      chapter: r.chapter,
      verse: r.verse,
      reference,
      text,
    });
  }

  if (matches.length > 0) {
    sources.push({
      title: `Concordancia RVR1960 (${matches[0].reference}) — Bolls Bible`,
      uri: `https://bolls.life/RV1960/${getBookNumberById(matches[0].bookId)}/${matches[0].chapter}/`,
    });
  }

  return { snippets, matches, sources };
}

/**
 * Runs free, parallel zero-token open web/biblical research across Wikipedia ES, Sefaria, and Bolls RVR1960.
 */
export async function searchFreeBiblicalKnowledge(query: string): Promise<{
  contextText: string;
  sources: FreeGroundedSource[];
  matchedVerses: FreeBibleVerseMatch[];
}> {
  const [wikiRes, sefariaRes, bollsRes] = await Promise.allSettled([
    searchWikipediaEs(query),
    searchSefaria(query),
    searchBollsVerses(query),
  ]);

  const snippets: string[] = [];
  const sources: FreeGroundedSource[] = [];
  const matchedVerses: FreeBibleVerseMatch[] = [];

  if (bollsRes.status === 'fulfilled') {
    snippets.push(...bollsRes.value.snippets);
    matchedVerses.push(...bollsRes.value.matches);
    sources.push(...bollsRes.value.sources);
  }
  if (wikiRes.status === 'fulfilled') {
    snippets.push(...wikiRes.value.snippets);
    sources.push(...wikiRes.value.sources);
  }
  if (sefariaRes.status === 'fulfilled') {
    snippets.push(...sefariaRes.value.snippets);
    sources.push(...sefariaRes.value.sources);
  }

  const seen = new Set<string>();
  const uniqueSources = sources.filter((s) => {
    if (seen.has(s.uri)) return false;
    seen.add(s.uri);
    return true;
  });

  return {
    contextText: snippets.join('\n'),
    sources: uniqueSources.slice(0, 6),
    matchedVerses,
  };
}

export interface FreeEnvironmentImageCandidate {
  id: string;
  title: string;
  caption: string;
  imageUrl: string;
  sourceLabel: string;
  sourceUrl: string;
}

function stripHtmlTags(raw: string): string {
  return raw
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&quot;/gi, '"')
    .replace(/&amp;/gi, '&')
    .replace(/\s+/g, ' ')
    .trim();
}

const BANNED_IMAGE_TERMS = [
  'icon',
  'logo',
  'flag_of',
  'commons-logo',
  'question_book',
  'ambox',
  'padlock',
  'erotik',
  'erotic',
  'eroticism',
  'sexual',
  'intercourse',
  'phallic',
  'phallus',
  'priapus',
  'porn',
  'nude',
  'nudity',
  'brothel',
  'satyr',
  'dionysus',
  'bacchus',
  'aphrodite',
  'venus',
];

function isCleanPhotoFile(titleOrUrl: string, mime?: string, caption = ''): boolean {
  const combined = `${titleOrUrl} ${caption}`.toLowerCase();
  if (mime && !['image/jpeg', 'image/jpg', 'image/png', 'image/webp'].includes(mime.toLowerCase())) {
    return false;
  }
  const lower = titleOrUrl.toLowerCase();
  if (
    lower.endsWith('.svg') ||
    lower.endsWith('.pdf') ||
    lower.endsWith('.tif') ||
    lower.endsWith('.tiff') ||
    lower.endsWith('.djvu')
  ) {
    return false;
  }
  return !BANNED_IMAGE_TERMS.some((b) => combined.includes(b));
}

const FILLER_QUERY_WORDS = new Set([
  'ancient',
  'biblical',
  'bible',
  'archaeology',
  'archaeological',
  'discovery',
  'museum',
  'artifact',
  'historical',
  'history',
  'middle',
  'east',
  'times',
  'era',
]);

async function queryWikimediaRaw(searchPhrase: string) {
  const url = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrsearch=${encodeURIComponent(
    `${searchPhrase} filetype:bitmap -erotic -erotik -phallus -nude -sexual`
  )}&gsrlimit=8&prop=imageinfo&iiprop=url|mime|extmetadata&iiurlwidth=900&format=json`;

  const res = await fetch(url, {
    signal: AbortSignal.timeout(5000),
    headers: { 'User-Agent': 'CodiceDelPredicador/1.0' },
  });
  if (!res.ok) return [];
  const data = (await res.json()) as {
    query?: {
      pages?: Record<
        string,
        {
          pageid?: number;
          title?: string;
          imageinfo?: Array<{
            url?: string;
            thumburl?: string;
            descriptionurl?: string;
            mime?: string;
            extmetadata?: {
              ImageDescription?: { value?: string };
              ObjectName?: { value?: string };
            };
          }>;
        }
      >;
    };
  };
  return Object.values(data.query?.pages ?? {});
}

async function fetchWikimediaImagesForQuery(
  searchQuery: string
): Promise<FreeEnvironmentImageCandidate[]> {
  const cleanSearch = searchQuery.trim();
  if (!cleanSearch) return [];

  let pages = await queryWikimediaRaw(cleanSearch);

  // If overly specific multi-word query yields 0 results, retry with core 2-3 subject words
  if (pages.length === 0) {
    const coreWords = cleanSearch
      .split(/\s+/)
      .filter((w) => !FILLER_QUERY_WORDS.has(w.toLowerCase()))
      .slice(0, 3);
    if (coreWords.length >= 2 && coreWords.join(' ').toLowerCase() !== cleanSearch.toLowerCase()) {
      pages = await queryWikimediaRaw(coreWords.join(' '));
    }
  }

  const queryTokens = cleanSearch
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length > 2 && !FILLER_QUERY_WORDS.has(w) && w !== 'the' && w !== 'and');

  const scoredResults: Array<{ item: FreeEnvironmentImageCandidate; score: number }> = [];

  for (const p of pages) {
    const info = p.imageinfo?.[0];
    const imageUrl = info?.thumburl || info?.url;
    const rawTitle = (p.title || '').replace(/^File:/i, '').replace(/\.[^.]+$/, '').replace(/_/g, ' ');
    const rawDesc =
      info?.extmetadata?.ImageDescription?.value ||
      info?.extmetadata?.ObjectName?.value ||
      rawTitle;
    const cleanCaption = stripHtmlTags(rawDesc).slice(0, 190) || rawTitle;

    if (!imageUrl || !isCleanPhotoFile(imageUrl, info?.mime, `${rawTitle} ${cleanCaption}`)) continue;

    const hay = `${rawTitle} ${cleanCaption}`.toLowerCase();
    const matchCount = queryTokens.reduce((acc, tok) => (hay.includes(tok) ? acc + 1 : acc), 0);
    if (queryTokens.length > 0 && matchCount === 0) continue;

    scoredResults.push({
      score: matchCount,
      item: {
        id: `wm-${p.pageid ?? scoredResults.length}-${Math.abs(rawTitle.length)}`,
        title: rawTitle.slice(0, 85) || 'Archivo Histórico Bíblico',
        caption: cleanCaption,
        imageUrl,
        sourceLabel: 'Wikimedia Commons · Archivo Histórico',
        sourceUrl: info?.descriptionurl || 'https://commons.wikimedia.org',
      },
    });
  }

  return scoredResults
    .sort((a, b) => b.score - a.score)
    .map((entry) => entry.item)
    .slice(0, 4);
}

const MODERN_NON_BIBLICAL_TITLES = [
  'tilley',
  'diwali',
  'petrolio',
  'petroleo',
  'queroseno',
  'kerosene',
  'reloj',
  'electric',
  'led',
  'halogen',
  'neón',
  'neon',
];

async function fetchWikipediaEsLeadImages(
  spanishTopic: string
): Promise<FreeEnvironmentImageCandidate[]> {
  const cleanTopic = spanishTopic.trim();
  if (!cleanTopic) return [];

  const topicWords = cleanTopic
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .split(/\s+/)
    .filter((w) => w.length > 3 && !['para', 'sobre', 'como', 'biblia', 'biblico', 'biblica', 'acerca'].includes(w));

  const url = `https://es.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(
    `${cleanTopic} Biblia historia`
  )}&gsrlimit=5&prop=pageimages|info&pithumbsize=900&inprop=url&format=json`;

  const res = await fetch(url, {
    signal: AbortSignal.timeout(4500),
    headers: { 'User-Agent': 'CodiceDelPredicador/1.0' },
  });
  if (!res.ok) return [];
  const data = (await res.json()) as {
    query?: {
      pages?: Record<
        string,
        {
          pageid?: number;
          title?: string;
          fullurl?: string;
          thumbnail?: { source?: string };
        }
      >;
    };
  };

  const pages = Object.values(data.query?.pages ?? {});
  const results: FreeEnvironmentImageCandidate[] = [];

  for (const p of pages) {
    const thumb = p.thumbnail?.source;
    const titleStr = p.title || '';
    if (!thumb || !isCleanPhotoFile(thumb, undefined, titleStr)) continue;

    const normTitle = titleStr
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');

    if (MODERN_NON_BIBLICAL_TITLES.some((bad) => normTitle.includes(bad) || thumb.toLowerCase().includes(bad))) {
      continue;
    }
    if (topicWords.length > 0 && !topicWords.some((w) => normTitle.includes(w))) {
      continue;
    }

    results.push({
      id: `wpes-${p.pageid ?? results.length}`,
      title: titleStr || 'Enciclopedia Histórica',
      caption: `Referencia visual histórica sobre ${titleStr || cleanTopic}.`,
      imageUrl: thumb,
      sourceLabel: 'Wikipedia · Archivo Histórico',
      sourceUrl: p.fullurl || 'https://es.wikipedia.org',
    });
  }

  return results;
}

/**
 * Searches free public historical & archaeological image archives (Wikimedia Commons first,
 * Wikipedia ES historical articles only as secondary fallback) strictly matching the topic.
 */
export async function searchBiblicalEnvironmentImages(
  queries: string[],
  spanishTopic?: string
): Promise<FreeEnvironmentImageCandidate[]> {
  const cleanQueries = queries.map((q) => q.trim()).filter(Boolean).slice(0, 3);
  if (cleanQueries.length === 0 && !spanishTopic?.trim()) return [];

  const wmSettled = await Promise.allSettled(
    cleanQueries.map((q) => fetchWikimediaImagesForQuery(q))
  );

  const combined: FreeEnvironmentImageCandidate[] = [];
  for (const item of wmSettled) {
    if (item.status === 'fulfilled') {
      combined.push(...item.value);
    }
  }

  // Only add historical Wikipedia ES lead images if Wikimedia returned fewer than 3 photos
  if (combined.length < 3 && spanishTopic && spanishTopic.trim()) {
    const wpImgs = await fetchWikipediaEsLeadImages(spanishTopic).catch(() => []);
    combined.push(...wpImgs);
  }

  const seenUrls = new Set<string>();
  return combined
    .filter((img) => {
      if (seenUrls.has(img.imageUrl)) return false;
      seenUrls.add(img.imageUrl);
      return true;
    })
    .slice(0, 8);
}

