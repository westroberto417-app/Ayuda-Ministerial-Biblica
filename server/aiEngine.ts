import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import type {
  GenerateContentConfig,
  GenerateContentResponse,
} from '@google/genai';
import {
  GoogleGenAI,
  ThinkingLevel,
} from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.resolve(__dirname, '..', 'data');
const AI_CACHE_FILE = path.join(DATA_DIR, 'ai-cache.json');
const MAX_CACHE_ENTRIES = 250;

interface CacheEntry<T> {
  value: T;
  createdAt: string;
}

const memoryCache = new Map<string, CacheEntry<unknown>>();
const inFlightRequests = new Map<string, Promise<unknown>>();
let diskLoaded = false;

function ensureCacheLoaded() {
  if (diskLoaded) return;
  diskLoaded = true;
  try {
    if (!fs.existsSync(AI_CACHE_FILE)) return;
    const raw = fs.readFileSync(AI_CACHE_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as Record<string, CacheEntry<unknown>>;
    for (const [k, v] of Object.entries(parsed)) {
      if (v && typeof v === 'object' && 'value' in v) {
        memoryCache.set(k, v);
      }
    }
  } catch {
    // ignore corrupt cache file
  }
}

function persistCache() {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    const obj: Record<string, CacheEntry<unknown>> = {};
    for (const [k, v] of memoryCache.entries()) {
      obj[k] = v;
    }
    fs.writeFileSync(AI_CACHE_FILE, JSON.stringify(obj), 'utf-8');
  } catch {
    // non-fatal cache write failure
  }
}

export function getCachedAiResult<T>(key: string): T | null {
  ensureCacheLoaded();
  const entry = memoryCache.get(key);
  if (!entry) return null;
  // Refresh insertion order for simple LRU
  memoryCache.delete(key);
  memoryCache.set(key, entry);
  return entry.value as T;
}

export function setCachedAiResult<T>(key: string, value: T): void {
  ensureCacheLoaded();
  if (memoryCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = memoryCache.keys().next().value;
    if (oldestKey) memoryCache.delete(oldestKey);
  }
  memoryCache.set(key, {
    value,
    createdAt: new Date().toISOString(),
  });
  persistCache();
}

export function runDeduplicated<T>(key: string, task: () => Promise<T>): Promise<T> {
  const cached = getCachedAiResult<T>(key);
  if (cached !== null) {
    return Promise.resolve(cached);
  }
  const existing = inFlightRequests.get(key) as Promise<T> | undefined;
  if (existing) {
    return existing;
  }
  const promise = task()
    .then((result) => {
      setCachedAiResult(key, result);
      return result;
    })
    .finally(() => {
      inFlightRequests.delete(key);
    });
  inFlightRequests.set(key, promise);
  return promise;
}

export function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      'No hay una clave configurada en Settings > Secrets (GEMINI_API_KEY) para el procesamiento con IA.'
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// Active free-tier Gemini models ordered for lowest latency, reliable structured JSON, and free quota resilience
const FREE_TIER_CHAIN: Array<{ model: string; thinkingLevel: ThinkingLevel }> = [
  { model: 'gemini-4-hydrogen', thinkingLevel: ThinkingLevel.LOW },
  { model: 'gemini-3.1-flash-lite', thinkingLevel: ThinkingLevel.MINIMAL },
];

function isRetryableOrFallbackError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message.toLowerCase() : String(err).toLowerCase();
  return (
    msg.includes('429') ||
    msg.includes('resource_exhausted') ||
    msg.includes('quota') ||
    msg.includes('503') ||
    msg.includes('unavailable') ||
    msg.includes('500') ||
    msg.includes('404') ||
    msg.includes('not_found') ||
    msg.includes('timeout') ||
    msg.includes('tiempo de espera') ||
    msg.includes('overloaded')
  );
}

function formatFriendlyAiError(err: unknown): Error {
  const raw = err instanceof Error ? err.message : String(err);
  const lower = raw.toLowerCase();
  if (lower.includes('api_key_invalid') || lower.includes('permission_denied') || lower.includes('403')) {
    return new Error(
      'Verifica tu clave de Gemini en el panel Settings > Secrets para continuar usando el análisis con IA.'
    );
  }
  if (lower.includes('429') || lower.includes('resource_exhausted') || lower.includes('quota')) {
    return new Error(
      'El servicio gratuito de IA alcanzó temporalmente su límite de solicitudes por minuto. Espera unos segundos e inténtalo nuevamente.'
    );
  }
  return new Error(raw || 'No se pudo completar la consulta con IA en este momento.');
}

async function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeoutPromise = new Promise<never>((_resolve, reject) => {
    timer = setTimeout(() => {
      reject(new Error(`Tiempo de espera agotado (${label}). Intenta nuevamente.`));
    }, ms);
  });
  try {
    return await Promise.race([promise, timeoutPromise]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export async function generateContentResilient(options: {
  contents: string;
  config?: Omit<GenerateContentConfig, 'thinkingConfig'>;
}): Promise<GenerateContentResponse> {
  const ai = getAiClient();
  let lastError: unknown;

  for (let i = 0; i < FREE_TIER_CHAIN.length; i++) {
    const candidate = FREE_TIER_CHAIN[i];
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        return await withTimeout(
          ai.models.generateContent({
            model: candidate.model,
            contents: options.contents,
            config: {
              ...options.config,
              thinkingConfig: { thinkingLevel: candidate.thinkingLevel },
            },
          }),
          18000,
          candidate.model
        );
      } catch (err) {
        lastError = err;
        const msg = err instanceof Error ? err.message.toLowerCase() : '';
        if (!isRetryableOrFallbackError(err)) {
          throw formatFriendlyAiError(err);
        }
        // Switch immediately to next model if this model timed out
        if (msg.includes('tiempo de espera') || msg.includes('timeout')) {
          break;
        }
        if (attempt === 0) {
          await delay(300 + Math.floor(Math.random() * 200));
        }
      }
    }
  }

  throw formatFriendlyAiError(lastError);
}

export async function generateContentStreamResilient(options: {
  contents: string;
  config?: Omit<GenerateContentConfig, 'thinkingConfig'>;
}): Promise<AsyncIterable<GenerateContentResponse>> {
  const ai = getAiClient();
  let lastError: unknown;

  for (let i = 0; i < FREE_TIER_CHAIN.length; i++) {
    const candidate = FREE_TIER_CHAIN[i];
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        return await withTimeout(
          ai.models.generateContentStream({
            model: candidate.model,
            contents: options.contents,
            config: {
              ...options.config,
              thinkingConfig: { thinkingLevel: candidate.thinkingLevel },
            },
          }),
          18000,
          candidate.model
        );
      } catch (err) {
        lastError = err;
        if (!isRetryableOrFallbackError(err)) {
          throw formatFriendlyAiError(err);
        }
        if (attempt === 0) {
          await delay(250 + Math.floor(Math.random() * 150));
        }
      }
    }
  }

  throw formatFriendlyAiError(lastError);
}
