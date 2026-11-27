import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { Type } from '@google/genai';
import {
  generateContentResilient,
  generateContentStreamResilient,
  getCachedAiResult,
  runDeduplicated,
  setCachedAiResult,
} from './server/aiEngine.ts';
import {
  fetchFreeChapterFromBolls,
  searchBiblicalEnvironmentImages,
  searchFreeBiblicalKnowledge,
} from './server/freeSources.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.resolve(__dirname, 'data');
const WORKSPACE_FILE = path.join(DATA_DIR, 'workspace.json');
const PASSAGE_CACHE_FILE = path.join(DATA_DIR, 'passage-cache.json');

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function readJsonFile<T>(filePath: string, fallback: T): T {
  try {
    if (!fs.existsSync(filePath)) return fallback;
    const raw = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJsonFile(filePath: string, data: unknown) {
  ensureDataDir();
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
}

function safeJsonParse<T>(raw: string | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw.trim()) as T;
  } catch {
    const start = raw.indexOf('{');
    const end = raw.lastIndexOf('}');
    if (start >= 0 && end > start) {
      try {
        return JSON.parse(raw.slice(start, end + 1)) as T;
      } catch {
        return fallback;
      }
    }
    return fallback;
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '8mb' }));

  // Workspace persistence API (notes, topical studies, sermons, reading progress, topic environment images)
  app.get('/api/workspace', (_req, res) => {
    const data = readJsonFile(WORKSPACE_FILE, {
      notes: null,
      topics: null,
      sermons: null,
      completedReadings: [],
      topicImages: [],
    });
    res.json(data);
  });

  app.post('/api/workspace', (req, res) => {
    try {
      const body = req.body && typeof req.body === 'object' ? req.body : {};
      const current = readJsonFile<Record<string, unknown>>(WORKSPACE_FILE, {});
      const updated = {
        ...current,
        ...body,
        updatedAt: new Date().toISOString(),
      };
      writeJsonFile(WORKSPACE_FILE, updated);
      res.json({ ok: true, updatedAt: updated.updatedAt });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Error al guardar el espacio de estudio.',
      });
    }
  });

  // Real-time AI exegetical explanation (streaming SSE + disk cache)
  app.post('/api/ai/explain', async (req, res) => {
    const {
      reference,
      rvr1960,
      diarioVivir,
      tla,
      originalScript,
      originalLanguage,
      manuscriptWitness,
      historicalContext,
      focusMode = 'exegesis',
    } = req.body ?? {};

    if (!reference || typeof reference !== 'string') {
      res.status(400).json({ error: 'Se requiere una referencia bíblica.' });
      return;
    }

    const cleanRef = reference.trim().slice(0, 160);
    const cleanMode = String(focusMode).slice(0, 30);
    const cacheKey = `explain:${cleanMode}:${cleanRef.toLowerCase()}:${String(rvr1960 || '').slice(0, 48)}`;

    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    const cachedText = getCachedAiResult<string>(cacheKey);
    if (cachedText) {
      // Stream cached explanation smoothly with 0 AI tokens
      const chunkSize = 180;
      for (let i = 0; i < cachedText.length; i += chunkSize) {
        res.write(`data: ${JSON.stringify({ text: cachedText.slice(i, i + chunkSize) })}\n\n`);
      }
      res.write('data: [DONE]\n\n');
      res.end();
      return;
    }

    try {
      const modeInstructions: Record<string, string> = {
        exegesis:
          'Explica de forma clara y profunda: 1) Contexto histórico-cultural, 2) Palabras clave originales (hebreo/griego) con pronunciación sencilla, 3) Testigos manuscritos relevantes si aporta claridad, 4) Enseñanza central y 5) Aplicación práctica.',
        comparative:
          'Compara de forma clara las diferencias entre Reina-Valera 1960, Diario Vivir, Traducción en Lenguaje Actual y el texto original hebreo o griego, señalando qué matiz destaca cada versión.',
        topic:
          'Sintetiza este tema bíblico con conexiones entre Antiguo y Nuevo Testamento, conceptos clave originales y líneas de estudio claras.',
      };

      const prompt = `Pasaje: ${cleanRef}
Idioma: ${originalLanguage || 'Hebreo / Griego'} | Testigos: ${manuscriptWitness || 'Texto Masorético / Koiné'}
Contexto: ${String(historicalContext || '').slice(0, 280)}
RVR1960: "${String(rvr1960 || '').slice(0, 500)}"
Diario Vivir: "${String(diarioVivir || '').slice(0, 400)}"
TLA: "${String(tla || '').slice(0, 400)}"
Original: "${String(originalScript || '').slice(0, 300)}"

Tarea: ${modeInstructions[cleanMode] || modeInstructions.exegesis}`;

      const stream = await generateContentStreamResilient({
        contents: prompt,
        config: {
          systemInstruction:
            'Eres un erudito bíblico y mentor pastoral en español. Responde de forma concisa, fiel, cálida y accesible para lectores sin formación técnica, usando subtítulos limpios en Markdown.',
        },
      });

      let clientClosed = false;
      req.on('close', () => {
        clientClosed = true;
      });

      let fullText = '';
      for await (const chunk of stream) {
        if (clientClosed) break;
        const text = chunk.text;
        if (text) {
          fullText += text;
          res.write(`data: ${JSON.stringify({ text })}\n\n`);
        }
      }
      if (fullText.trim()) {
        setCachedAiResult(cacheKey, fullText);
      }
      if (!clientClosed) {
        res.write('data: [DONE]\n\n');
        res.end();
      }
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Error al consultar la explicación exegética.';
      if (!res.writableEnded) {
        res.write(`data: ${JSON.stringify({ error: message })}\n\n`);
        res.end();
      }
    }
  });

  // Real-time interactive exegetical chat grounded in active passage
  app.post('/api/ai/chat', async (req, res) => {
    const { reference, passageSummary, history = [], question } = req.body ?? {};
    if (!question || typeof question !== 'string' || !question.trim()) {
      res.status(400).json({ error: 'Escribe una pregunta bíblica o teológica.' });
      return;
    }

    try {
      const conversationContext = (Array.isArray(history) ? history : [])
        .slice(-6)
        .map((m: { role: string; content: string }) =>
          `${m.role === 'user' ? 'Lector' : 'Guía'}: ${String(m.content || '').slice(0, 300)}`
        )
        .join('\n');

      const prompt = `Pasaje activo: ${String(reference || 'Estudio bíblico').slice(0, 120)}
Texto base: ${String(passageSummary || '').slice(0, 450)}
Historial:
${conversationContext || '(Inicio)'}

Pregunta: ${question.trim().slice(0, 600)}`;

      const response = await generateContentResilient({
        contents: prompt,
        config: {
          systemInstruction:
            'Eres un guía bíblico y profesor de lenguas originales (hebreo y griego) que explica con claridad, calidez y precisión en español para todo público.',
        },
      });

      res.json({ answer: response.text ?? 'No se pudo generar una respuesta.' });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Error al procesar la consulta.',
      });
    }
  });

  // AI Sermon Outline generator grounded in passage, duration, audience, and Hebrew customs
  app.post('/api/ai/sermon', async (req, res) => {
    const {
      reference,
      theme,
      occasion,
      passageText,
      duration = '35-45 minutos (Sermón dominical)',
      audience = 'Toda la congregación (público general)',
      style = 'Expositivo claro y práctico',
      hebrewContext = '',
    } = req.body ?? {};

    if ((!reference || typeof reference !== 'string') && (!theme || typeof theme !== 'string')) {
      res.status(400).json({ error: 'Indica el tema o pasaje bíblico base para el bosquejo.' });
      return;
    }

    const cleanTheme = String(theme || reference).trim().slice(0, 160);
    const cleanRef = String(reference || 'Según el tema').trim().slice(0, 120);
    const cacheKey = `sermon:${cleanTheme.toLowerCase()}:${cleanRef.toLowerCase()}:${String(duration).toLowerCase()}:${String(audience).toLowerCase()}:${String(style).toLowerCase()}`;

    try {
      const parsed = await runDeduplicated(cacheKey, async () => {
        const response = await generateContentResilient({
          contents: `Crea un bosquejo homilético completo en español:
Tema: ${cleanTheme}
Pasaje base: ${cleanRef}
Apoyo: ${String(passageText || '').slice(0, 450)}
Costumbre hebrea a integrar: ${String(hebrewContext || 'Contexto bíblico antiguo claro').slice(0, 350)}
Tiempo disponible: ${String(duration).slice(0, 80)}
Público: ${String(audience).slice(0, 100)}
Estilo: ${String(style).slice(0, 80)}
Ocasión: ${String(occasion || `${audience} · ${duration}`).slice(0, 120)}`,
          config: {
            systemInstruction:
              'Eres un maestro de homilética bíblica expositiva. Crea bosquejos claros, fieles al texto, enriquecidos con costumbres hebreas sencillas y adaptados exactamente al tiempo y público solicitados.',
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                passage: { type: Type.STRING },
                centralProposition: { type: Type.STRING },
                introduction: { type: Type.STRING },
                points: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      heading: { type: Type.STRING },
                      subpoints: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING },
                      },
                      illustration: { type: Type.STRING },
                    },
                  },
                },
                conclusion: { type: Type.STRING },
              },
            },
          },
        });

        return safeJsonParse<Record<string, unknown>>(response.text, {});
      });

      res.json(parsed);
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Error al generar el bosquejo de sermón.',
      });
    }
  });

  // Orchestrated cross-module biblical research triggered from Inicio ("Descubrir Ahora")
  // Step 1 (0 AI tokens): Free parallel web/biblical search on Wikipedia ES, Sefaria, and Bolls.life RVR1960
  // Step 2 (1 lightweight free-tier AI call + persistent disk cache): Structure findings across all modules
  app.post('/api/ai/orchestrate', async (req, res) => {
    const { query, mode = 'tema' } = req.body ?? {};
    if (!query || typeof query !== 'string' || !query.trim()) {
      res.status(400).json({ error: 'Escribe un tema o pasaje bíblico para comenzar la investigación.' });
      return;
    }

    const cleanQuery = query.trim().slice(0, 180);
    const cleanMode = String(mode).slice(0, 30);
    const cacheKey = `orchestrate:v7:${cleanMode}:${cleanQuery.toLowerCase()}`;

    try {
      const payload = await runDeduplicated(cacheKey, async () => {
        const freeResearch = await searchFreeBiblicalKnowledge(cleanQuery);

        const hintVerse = freeResearch.matchedVerses[0]
          ? `Referencia detectada en concordancia RVR1960: ${freeResearch.matchedVerses[0].reference} (bookId: "${freeResearch.matchedVerses[0].bookId}", chapter: ${freeResearch.matchedVerses[0].chapter}, verse: ${freeResearch.matchedVerses[0].verse}) — "${freeResearch.matchedVerses[0].text}"`
          : '';

        const response = await generateContentResilient({
          contents: `Investiga y estructura en español claro y accesible el tema/pasaje: "${cleanQuery}" (enfoque: ${cleanMode}).

FUENTES GRATUITAS CONSULTADAS (Wikipedia, Sefaria, RVR1960):
${freeResearch.contextText || '(Usa el canon bíblico e historia del Antiguo Cercano Oriente)'}
${hintVerse}

REGLAS PARA bookId (estrictamente 3 letras minúsculas):
AT: gen, exo, lev, num, deu, jos, jdg, rut, 1sa, 2sa, 1ki, 2ki, 1ch, 2ch, ezr, neh, est, job, psa, pro, ecc, sng, isa, jer, lam, ezk, dan, hos, jol, amo, oba, jon, mic, nam, hab, zep, hag, zec, mal
NT: mat, mrk, luk, jhn, act, rom, 1co, 2co, gal, eph, php, col, 1th, 2th, 1ti, 2ti, tit, phm, heb, jas, 1pe, 2pe, 1jn, 2jn, 3jn, jud, rev.

Incluye todos los campos completos y concisos:
- primaryPassage: pasaje bíblico principal más representativo.
- hiddenTruth: verdad profunda o detalle poco difundido de las costumbres antiguas / texto original.
- hebrewCustoms: costumbre hebrea antigua relacionada (época, práctica cotidiana, importancia bíblica y 2-3 términos hebreos con pronunciación fácil).
- dictionaryItems: 2-3 conceptos bíblicos clave explicados con sencillez.
- lifeAnswer: respuesta práctica a "¿Qué dice la Biblia sobre ${cleanQuery}?" + un paso diario.
- keyVerses: 3 versículos exactos (estilo RVR1960) con bookId y chapter válidos.
- suggestedSermonAngles: 3 ideas de bosquejos para distintos públicos y tiempos.
- imageSearchQueries: 3 búsquedas MUY CORTAS en INGLÉS (2 a 3 palabras exactas, sin palabras de relleno como "ancient", "archaeological" o "discovery") para Wikimedia Commons sobre "${cleanQuery}", ej. "Herodian oil lamp", "Israel clay lamp", "Arch of Titus menorah".
- extras: complementos completos sobre el entorno bíblico (geographyAndSetting, 3 dailyLifeObjects cotidianos de la época, 2-3 keyCharacters bíblicos relacionados, mythVsReality contrastando mito común vs realidad bíblica, 3 historicalCuriosities poco conocidas y 3 reflectionQuestions para estudio o grupo).`,
          config: {
            systemInstruction:
              'Eres un editor bíblico cercano que transforma investigación histórica, costumbres hebreas, arqueología y textos bíblicos en contenido comprensible, cálido y sin jerga académica para todo público.',
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              required: [
                'title',
                'subtitle',
                'summary',
                'hiddenTruth',
                'primaryPassage',
                'hebrewCustoms',
                'dictionaryItems',
                'lifeAnswer',
                'keyVerses',
                'suggestedSermonAngles',
                'imageSearchQueries',
                'extras',
              ],
              properties: {
                title: { type: Type.STRING },
                subtitle: { type: Type.STRING },
                summary: { type: Type.STRING },
                hiddenTruth: { type: Type.STRING },
                primaryPassage: {
                  type: Type.OBJECT,
                  required: ['bookId', 'bookName', 'chapter', 'verse', 'reference'],
                  properties: {
                    bookId: { type: Type.STRING },
                    bookName: { type: Type.STRING },
                    chapter: { type: Type.INTEGER },
                    verse: { type: Type.INTEGER },
                    reference: { type: Type.STRING },
                  },
                },
                hebrewCustoms: {
                  type: Type.OBJECT,
                  required: [
                    'title',
                    'historicalEra',
                    'everydayPractice',
                    'biblicalSignificance',
                    'hebrewTerms',
                  ],
                  properties: {
                    title: { type: Type.STRING },
                    historicalEra: { type: Type.STRING },
                    everydayPractice: { type: Type.STRING },
                    biblicalSignificance: { type: Type.STRING },
                    hebrewTerms: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        required: ['term', 'pronunciation', 'meaning'],
                        properties: {
                          term: { type: Type.STRING },
                          pronunciation: { type: Type.STRING },
                          meaning: { type: Type.STRING },
                        },
                      },
                    },
                  },
                },
                dictionaryItems: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    required: ['term', 'pronunciation', 'shortMeaning', 'explanation'],
                    properties: {
                      term: { type: Type.STRING },
                      pronunciation: { type: Type.STRING },
                      shortMeaning: { type: Type.STRING },
                      explanation: { type: Type.STRING },
                    },
                  },
                },
                lifeAnswer: {
                  type: Type.OBJECT,
                  required: ['question', 'clearAnswer', 'dailyStep'],
                  properties: {
                    question: { type: Type.STRING },
                    clearAnswer: { type: Type.STRING },
                    dailyStep: { type: Type.STRING },
                  },
                },
                keyVerses: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    required: ['reference', 'text', 'bookId', 'chapter'],
                    properties: {
                      reference: { type: Type.STRING },
                      text: { type: Type.STRING },
                      bookId: { type: Type.STRING },
                      chapter: { type: Type.INTEGER },
                    },
                  },
                },
                suggestedSermonAngles: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    required: ['title', 'focus', 'targetAudience', 'durationLabel'],
                    properties: {
                      title: { type: Type.STRING },
                      focus: { type: Type.STRING },
                      targetAudience: { type: Type.STRING },
                      durationLabel: { type: Type.STRING },
                    },
                  },
                },
                imageSearchQueries: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                extras: {
                  type: Type.OBJECT,
                  required: [
                    'geographyAndSetting',
                    'dailyLifeObjects',
                    'keyCharacters',
                    'mythVsReality',
                    'historicalCuriosities',
                    'reflectionQuestions',
                  ],
                  properties: {
                    geographyAndSetting: { type: Type.STRING },
                    dailyLifeObjects: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        required: ['name', 'role'],
                        properties: {
                          name: { type: Type.STRING },
                          role: { type: Type.STRING },
                        },
                      },
                    },
                    keyCharacters: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        required: ['name', 'role', 'lesson'],
                        properties: {
                          name: { type: Type.STRING },
                          role: { type: Type.STRING },
                          lesson: { type: Type.STRING },
                        },
                      },
                    },
                    mythVsReality: {
                      type: Type.OBJECT,
                      required: ['commonMyth', 'biblicalReality'],
                      properties: {
                        commonMyth: { type: Type.STRING },
                        biblicalReality: { type: Type.STRING },
                      },
                    },
                    historicalCuriosities: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                    },
                    reflectionQuestions: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                    },
                  },
                },
              },
            },
          },
        });

        const structured = safeJsonParse<Record<string, any>>(response.text, {});
        if (!structured.summary && !structured.hiddenTruth && !Array.isArray(structured.keyVerses)) {
          throw new Error('La respuesta de investigación llegó incompleta. Intenta nuevamente.');
        }
        const rawPrimary = structured.primaryPassage && typeof structured.primaryPassage === 'object'
          ? structured.primaryPassage
          : {};
        const fallbackMatch = freeResearch.matchedVerses[0];
        const safeBookId = String(rawPrimary.bookId || fallbackMatch?.bookId || 'psa')
          .trim()
          .toLowerCase();
        const safeChapter = Math.max(1, Number(rawPrimary.chapter || fallbackMatch?.chapter || 23) || 23);
        const safeVerse = Math.max(1, Number(rawPrimary.verse || fallbackMatch?.verse || 1) || 1);

        const rawCustoms = structured.hebrewCustoms && typeof structured.hebrewCustoms === 'object'
          ? structured.hebrewCustoms
          : {};
        const rawLife = structured.lifeAnswer && typeof structured.lifeAnswer === 'object'
          ? structured.lifeAnswer
          : {};

        const rawExtras = structured.extras && typeof structured.extras === 'object'
          ? structured.extras
          : {};
        const rawMyth = rawExtras.mythVsReality && typeof rawExtras.mythVsReality === 'object'
          ? rawExtras.mythVsReality
          : {};

        const aiVisualQueries = Array.isArray(structured.imageSearchQueries)
          ? structured.imageSearchQueries
              .map((q: unknown) => String(q || '').trim())
              .filter(Boolean)
              .slice(0, 3)
          : [];
        const envImageResults = await searchBiblicalEnvironmentImages(
          aiVisualQueries.length > 0 ? aiVisualQueries : [`${cleanQuery} bible archaeology`],
          cleanQuery
        ).catch(() => []);

        return {
          id: `res-${Date.now()}`,
          query: cleanQuery,
          createdAt: new Date().toISOString(),
          title: structured.title || `Estudio sobre ${cleanQuery}`,
          subtitle: structured.subtitle || 'Investigación bíblica e histórica integral',
          summary: structured.summary || '',
          hiddenTruth: structured.hiddenTruth || '',
          primaryPassage: {
            bookId: safeBookId,
            bookName: rawPrimary.bookName || fallbackMatch?.bookName || 'Salmos',
            chapter: safeChapter,
            verse: safeVerse,
            reference: rawPrimary.reference || fallbackMatch?.reference || 'Salmos 23:1',
          },
          hebrewCustoms: {
            title: rawCustoms.title || `Costumbres hebreas en torno a ${cleanQuery}`,
            historicalEra: rawCustoms.historicalEra || 'Antiguo Israel y Siglo I',
            everydayPractice: rawCustoms.everydayPractice || '',
            biblicalSignificance: rawCustoms.biblicalSignificance || '',
            hebrewTerms: Array.isArray(rawCustoms.hebrewTerms) ? rawCustoms.hebrewTerms : [],
          },
          dictionaryItems: Array.isArray(structured.dictionaryItems) ? structured.dictionaryItems : [],
          lifeAnswer: {
            question: rawLife.question || `¿Qué dice la Biblia sobre ${cleanQuery}?`,
            clearAnswer: rawLife.clearAnswer || '',
            dailyStep: rawLife.dailyStep || '',
          },
          keyVerses: Array.isArray(structured.keyVerses)
            ? structured.keyVerses.map((v: any) => ({
                reference: String(v?.reference || ''),
                text: String(v?.text || ''),
                bookId: String(v?.bookId || safeBookId).trim().toLowerCase(),
                chapter: Math.max(1, Number(v?.chapter || safeChapter) || safeChapter),
              }))
            : [],
          suggestedSermonAngles: Array.isArray(structured.suggestedSermonAngles)
            ? structured.suggestedSermonAngles
            : [],
          extras: {
            geographyAndSetting: String(
              rawExtras.geographyAndSetting ||
                `Escenario histórico de ${cleanQuery} en la tierra de Israel y el entorno del Antiguo Cercano Oriente.`
            ),
            dailyLifeObjects: Array.isArray(rawExtras.dailyLifeObjects)
              ? rawExtras.dailyLifeObjects
              : [],
            keyCharacters: Array.isArray(rawExtras.keyCharacters)
              ? rawExtras.keyCharacters
              : [],
            mythVsReality: {
              commonMyth: String(rawMyth.commonMyth || ''),
              biblicalReality: String(rawMyth.biblicalReality || ''),
            },
            historicalCuriosities: Array.isArray(rawExtras.historicalCuriosities)
              ? rawExtras.historicalCuriosities.map((c: unknown) => String(c || ''))
              : [],
            reflectionQuestions: Array.isArray(rawExtras.reflectionQuestions)
              ? rawExtras.reflectionQuestions.map((q: unknown) => String(q || ''))
              : [],
          },
          suggestedImages: (envImageResults || []).slice(0, 6).map((img, idx) => ({
            id: img.id || `orch-img-${idx}`,
            topicQuery: cleanQuery,
            title: img.title,
            caption: img.caption,
            era: rawCustoms.historicalEra || 'Tiempos Bíblicos',
            environmentCategory: 'Archivo Histórico del Entorno',
            imageUrl: img.imageUrl,
            sourceLabel: img.sourceLabel,
            sourceUrl: img.sourceUrl,
            createdAt: new Date().toISOString(),
          })),
          sources: freeResearch.sources,
        };
      });

      res.json(payload);
    } catch (err) {
      res.status(500).json({
        error:
          err instanceof Error
            ? err.message
            : 'No se pudo completar la investigación en fuentes bíblicas.',
      });
    }
  });

  // Accessible AI discovery endpoint for standalone lookups in Descubrir (free search + cached lightweight AI + environment images)
  app.post('/api/ai/discover', async (req, res) => {
    const { mode = 'tema', query } = req.body ?? {};
    if (!query || typeof query !== 'string' || !query.trim()) {
      res.status(400).json({ error: 'Escribe una palabra, tema o pregunta para explorar.' });
      return;
    }

    const cleanQuery = query.trim().slice(0, 180);
    const cleanMode = String(mode).slice(0, 30);
    const cacheKey = `discover:v5:${cleanMode}:${cleanQuery.toLowerCase()}`;

    try {
      const parsed = await runDeduplicated(cacheKey, async () => {
        const freeResearch = await searchFreeBiblicalKnowledge(cleanQuery);

        const modePrompts: Record<string, string> = {
          tema: `Explica el tema bíblico "${cleanQuery}" de forma clara, cálida y reveladora, destacando una verdad poco difundida, el entorno de vida en los tiempos bíblicos, 2 curiosidades históricas, 2 preguntas de reflexión y 3 versículos clave.`,
          diccionario: `Define como diccionario bíblico sencillo "${cleanQuery}": significado cotidiano, raíz hebrea/griega, entorno cultural de los tiempos bíblicos, 2 curiosidades históricas y pasajes clave.`,
          costumbre: `Explica la costumbre antigua hebrea o curiosidad cultural detrás de "${cleanQuery}", objetos o vestimentas asociadas, 2 curiosidades y cómo ilumina la lectura bíblica.`,
          que_dice: `Responde con claridad y esperanza bíblica: "¿Qué dice la Biblia acerca de ${cleanQuery}?", con contexto histórico antiguo, citas exactas, curiosidades y consejo práctico.`,
        };

        const response = await generateContentResilient({
          contents: `${modePrompts[cleanMode] || modePrompts.tema}
Incluye "imageSearchQueries": 3 búsquedas MUY CORTAS en INGLÉS (2 a 3 palabras exactas, sin relleno como "ancient" o "discovery") para Wikimedia Commons sobre "${cleanQuery}", ej. "Herodian oil lamp", "Noah Ark painting".
REGLA PARA bookId en keyVerses (estrictamente 3 letras minúsculas): gen, exo, lev, num, deu, jos, jdg, rut, 1sa, 2sa, 1ki, 2ki, psa, pro, isa, jer, ezk, dan, mat, mrk, luk, jhn, act, rom, 1co, 2co, gal, eph, php, col, heb, jas, rev.

Contexto abierto consultado:
${freeResearch.contextText || '(Canon bíblico e historia bíblica)'}`,
          config: {
            systemInstruction:
              'Eres un guía bíblico cercano y amigable para personas sin formación técnica. Explica con ejemplos cotidianos, entorno histórico antiguo y citas bíblicas exactas.',
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              required: [
                'title',
                'subtitle',
                'summary',
                'hiddenTruth',
                'environmentNote',
                'curiosities',
                'reflectionQuestions',
                'imageSearchQueries',
                'keyVerses',
                'practicalTakeaway',
              ],
              properties: {
                title: { type: Type.STRING },
                subtitle: { type: Type.STRING },
                summary: { type: Type.STRING },
                hiddenTruth: { type: Type.STRING },
                environmentNote: { type: Type.STRING },
                curiosities: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                reflectionQuestions: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                imageSearchQueries: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                keyVerses: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    required: ['reference', 'text', 'bookId', 'chapter'],
                    properties: {
                      reference: { type: Type.STRING },
                      text: { type: Type.STRING },
                      bookId: { type: Type.STRING },
                      chapter: { type: Type.INTEGER },
                    },
                  },
                },
                practicalTakeaway: { type: Type.STRING },
              },
            },
          },
        });

        const parsedJson = safeJsonParse<Record<string, unknown>>(response.text, {});
        const aiVisualQueries = Array.isArray(parsedJson.imageSearchQueries)
          ? parsedJson.imageSearchQueries
              .map((q) => String(q || '').trim())
              .filter(Boolean)
              .slice(0, 3)
          : [];
        const envImages = await searchBiblicalEnvironmentImages(
          aiVisualQueries.length > 0 ? aiVisualQueries : [`${cleanQuery} bible archaeology`],
          cleanQuery
        ).catch(() => []);

        return {
          ...parsedJson,
          suggestedImages: (envImages || []).slice(0, 4).map((img, idx) => ({
            id: img.id || `disc-img-${idx}`,
            topicQuery: cleanQuery,
            title: img.title,
            caption: img.caption,
            era: 'Tiempos Bíblicos',
            environmentCategory: 'Entorno Bíblico',
            imageUrl: img.imageUrl,
            sourceLabel: img.sourceLabel,
            sourceUrl: img.sourceUrl,
            createdAt: new Date().toISOString(),
          })),
          sources: freeResearch.sources,
        };
      });

      res.json(parsed);
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'No se pudo completar la búsqueda bíblica.',
      });
    }
  });

  // Historical & archaeological biblical environment image discovery for Descubrir
  app.post('/api/discover/images', async (req, res) => {
    const { topic, aspect = '' } = req.body ?? {};
    if (!topic || typeof topic !== 'string' || !topic.trim()) {
      res.status(400).json({ error: 'Indica un tema bíblico para buscar imágenes de su entorno histórico.' });
      return;
    }

    const cleanTopic = topic.trim().slice(0, 140);
    const cleanAspect = String(aspect || '').trim().slice(0, 100);
    const cacheKey = `env-images:v4:${cleanTopic.toLowerCase()}:${cleanAspect.toLowerCase()}`;

    try {
      const payload = await runDeduplicated(cacheKey, async () => {
        let visualQueries = [
          `${cleanTopic}${cleanAspect ? ` ${cleanAspect}` : ''} biblical archaeology`,
          `${cleanTopic} ancient Israel museum`,
        ];
        let environmentsMeta: Array<{
          category: string;
          era: string;
          spanishNote: string;
        }> = [
          {
            category: 'Arquitectura y Lugares',
            era: 'Tiempos del Antiguo y Nuevo Testamento',
            spanishNote: `Escenario arqueológico y geográfico vinculado con ${cleanTopic}.`,
          },
          {
            category: 'Objetos y Cultura Material',
            era: 'Antiguo Israel · Siglo I',
            spanishNote: `Vestigios cotidianos, utensilios y arte histórico de la época bíblica sobre ${cleanTopic}.`,
          },
          {
            category: 'Entorno Cotidiano',
            era: 'Judea y Galilea Antiguas',
            spanishNote: `Vida diaria y contexto ambiental vinculado a ${cleanTopic}.`,
          },
        ];

        // Best-effort lightweight keyword translation for sharper museum photography matches
        if (process.env.GEMINI_API_KEY) {
          try {
            const kwResp = await generateContentResilient({
              contents: `Para el tema bíblico "${cleanTopic}"${
                cleanAspect ? ` (enfoque: ${cleanAspect})` : ''
              }, sugiere 3 búsquedas MUY CORTAS en INGLÉS (2 a 3 palabras exactas, sin palabras de relleno como "ancient" o "discovery") para encontrar fotografías reales sobre "${cleanTopic}" en Wikimedia Commons (ej. "Herodian oil lamp", "Galilee fishing boat"), más una breve nota explicativa en español para cada una.`,
              config: {
                systemInstruction:
                  'Responde en JSON conciso con términos arqueológicos e históricos reales estrictamente centrados en el tema solicitado.',
                responseMimeType: 'application/json',
                responseSchema: {
                  type: Type.OBJECT,
                  required: ['queries', 'contexts'],
                  properties: {
                    queries: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                    },
                    contexts: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        required: ['category', 'era', 'spanishNote'],
                        properties: {
                          category: { type: Type.STRING },
                          era: { type: Type.STRING },
                          spanishNote: { type: Type.STRING },
                        },
                      },
                    },
                  },
                },
              },
            });

            const parsedKw = safeJsonParse<{
              queries?: string[];
              contexts?: Array<{ category: string; era: string; spanishNote: string }>;
            }>(kwResp.text, {});

            if (Array.isArray(parsedKw.queries) && parsedKw.queries.length > 0) {
              visualQueries = parsedKw.queries.slice(0, 3);
            }
            if (Array.isArray(parsedKw.contexts) && parsedKw.contexts.length > 0) {
              environmentsMeta = parsedKw.contexts;
            }
          } catch {
            // Fall back smoothly to deterministic topic-centered queries
          }
        }

        const rawImages = await searchBiblicalEnvironmentImages(visualQueries, cleanTopic);
        const images = rawImages.map((img, idx) => {
          const meta = environmentsMeta[idx % environmentsMeta.length];
          return {
            id: img.id,
            topicQuery: cleanTopic,
            title: img.title,
            caption: img.caption || meta.spanishNote,
            era: meta.era,
            environmentCategory: meta.category,
            imageUrl: img.imageUrl,
            sourceLabel: img.sourceLabel,
            sourceUrl: img.sourceUrl,
          };
        });

        return {
          topic: cleanTopic,
          queriesUsed: visualQueries,
          images,
        };
      });

      res.json(payload);
    } catch (err) {
      res.status(500).json({
        error:
          err instanceof Error
            ? err.message
            : 'No se pudieron buscar imágenes del entorno bíblico.',
      });
    }
  });

  // Dynamic chapter loader for all 66 books:
  // Step 1 (0 AI tokens!): Fetches real RVR1960, NTV (Diario Vivir), PDT (TLA-style), and WLC/TISCH original text from Bolls.life
  // Step 2: Optional lightweight free-tier historical context enrichment, cached permanently in passage-cache.json
  app.post('/api/bible/passage', async (req, res) => {
    const { bookId, bookName, chapter, testament, originalLanguage } = req.body ?? {};
    if (!bookId || !bookName || !chapter) {
      res.status(400).json({ error: 'Libro y capítulo requeridos.' });
      return;
    }

    const chapterNum = Number(chapter);
    if (!Number.isInteger(chapterNum) || chapterNum < 1 || chapterNum > 150) {
      res.status(400).json({ error: 'Número de capítulo no válido.' });
      return;
    }

    const cleanBookId = String(bookId).trim().toLowerCase().slice(0, 10);
    const cleanBookName = String(bookName).trim().slice(0, 60);
    const cleanTestament: 'AT' | 'NT' = testament === 'NT' ? 'NT' : 'AT';

    const cacheKey = `${cleanBookId}-${chapterNum}`;
    const cache = readJsonFile<Record<string, unknown>>(PASSAGE_CACHE_FILE, {});
    if (cache[cacheKey]) {
      res.json(cache[cacheKey]);
      return;
    }

    try {
      // 1. Free real-time Scripture loading from Bolls.life (0 AI tokens consumed)
      const freeVerses = await fetchFreeChapterFromBolls(
        cleanBookId,
        cleanBookName,
        chapterNum,
        cleanTestament
      );

      if (freeVerses && freeVerses.length > 0) {
        let historicalContext = `Lectura integral de ${cleanBookName} ${chapterNum} con texto comparado en Reina-Valera 1960, NTV (Diario Vivir), Palabra de Dios para Todos y lengua original.`;

        // Best-effort ultra-light context note without ever blocking Scripture reading
        if (process.env.GEMINI_API_KEY) {
          try {
            const ctxResp = await generateContentResilient({
              contents: `En 2 oraciones claras y accesibles en español, resume el contexto histórico-cultural de ${cleanBookName} capítulo ${chapterNum}.`,
              config: {
                systemInstruction: 'Responde en español claro en máximo 2 oraciones breves.',
              },
            });
            if (ctxResp.text?.trim()) {
              historicalContext = ctxResp.text.trim();
            }
          } catch {
            // Keep clean factual context so Scripture text still opens instantaneously
          }
        }

        const chapterPayload = {
          bookId: cleanBookId,
          bookName: cleanBookName,
          chapter: chapterNum,
          testament: cleanTestament,
          historicalContext,
          primaryManuscript:
            cleanTestament === 'AT'
              ? 'Texto Masorético (Códice de Leningrado B19ᴬ) · Rollos del Mar Muerto · LXX'
              : 'Códice Sinaítico (א) · Códice Vaticano (B) · Ed. Tischendorf',
          source: 'dynamic',
          verses: freeVerses,
        };

        cache[cacheKey] = chapterPayload;
        writeJsonFile(PASSAGE_CACHE_FILE, cache);
        res.json(chapterPayload);
        return;
      }

      // 2. Fallback to lightweight free-tier AI if external Bible mirror is unreachable
      const langLabel = cleanTestament === 'AT' ? 'Hebreo' : 'Griego';
      const response = await generateContentResilient({
        contents: `Proporciona los primeros 8 versículos de ${cleanBookName} ${chapterNum} (${cleanTestament}, ${originalLanguage || langLabel}) en formato multiversión (rvr1960, diarioVivir, diarioVivirNote, tla, originalScript, originalTranslit, manuscriptWitness, lexicon).`,
        config: {
          systemInstruction:
            'Devuelve únicamente datos bíblicos auténticos y precisos para estudio multiversión en español y lenguas originales.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              historicalContext: { type: Type.STRING },
              primaryManuscript: { type: Type.STRING },
              verses: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    verse: { type: Type.INTEGER },
                    rvr1960: { type: Type.STRING },
                    diarioVivir: { type: Type.STRING },
                    diarioVivirNote: { type: Type.STRING },
                    tla: { type: Type.STRING },
                    originalScript: { type: Type.STRING },
                    originalTranslit: { type: Type.STRING },
                    manuscriptWitness: { type: Type.STRING },
                    lexicon: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          word: { type: Type.STRING },
                          transliteration: { type: Type.STRING },
                          strong: { type: Type.STRING },
                          morphology: { type: Type.STRING },
                          gloss: { type: Type.STRING },
                          semanticNote: { type: Type.STRING },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      });

      const parsed = safeJsonParse<{
        historicalContext?: string;
        primaryManuscript?: string;
        verses?: Array<Record<string, unknown>>;
      }>(response.text, {});

      const chapterPayload = {
        bookId: cleanBookId,
        bookName: cleanBookName,
        chapter: chapterNum,
        testament: cleanTestament,
        historicalContext:
          parsed.historicalContext || `Contexto histórico y literario de ${cleanBookName} ${chapterNum}.`,
        primaryManuscript:
          parsed.primaryManuscript ||
          (cleanTestament === 'AT'
            ? 'Texto Masorético (Leningrado B19ᴬ) · Septuaginta (LXX)'
            : 'Códice Sinaítico (א) · Códice Vaticano (B) · Papiros Tempranos'),
        source: 'dynamic',
        verses: (parsed.verses || []).map((v) => ({
          ...v,
          originalLanguage: langLabel,
        })),
      };

      cache[cacheKey] = chapterPayload;
      writeJsonFile(PASSAGE_CACHE_FILE, cache);
      res.json(chapterPayload);
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'No se pudo cargar el capítulo solicitado.',
      });
    }
  });

  // Vite dev middleware or static production build
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const PORT = Number(process.env.PORT) || 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Códice server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
