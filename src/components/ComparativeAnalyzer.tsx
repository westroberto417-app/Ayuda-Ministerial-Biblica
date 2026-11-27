import React, { useState } from 'react';
import { Sparkles, Loader2, ArrowLeft, BookOpen } from 'lucide-react';
import { BibleBook, BibleChapterData, BibleVerse } from '../types/bible';
import { BIBLE_BOOKS } from '../data/bibleBooks';
import { MarkdownProse } from './MarkdownProse';

interface ComparativeAnalyzerProps {
  chapterData: BibleChapterData;
  selectedBook: BibleBook;
  selectedChapter: number;
  loadingChapter: boolean;
  onSelectPassage: (bookId: string, chapter: number, verse?: number) => void;
  onBackToStudy: () => void;
}

export const ComparativeAnalyzer: React.FC<ComparativeAnalyzerProps> = ({
  chapterData,
  selectedBook,
  selectedChapter,
  loadingChapter,
  onSelectPassage,
  onBackToStudy,
}) => {
  const [selectedVerse, setSelectedVerse] = useState<BibleVerse | null>(
    chapterData.verses[0] ?? null
  );
  const [aiAnalysis, setAiAnalysis] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [analyzedRef, setAnalyzedRef] = useState('');

  const analyzeVerseComparison = async (v: BibleVerse) => {
    setSelectedVerse(v);
    setAiLoading(true);
    setAiError(null);
    setAiAnalysis('');
    const ref = `${selectedBook.name} ${selectedChapter}:${v.verse}`;
    setAnalyzedRef(ref);

    try {
      const response = await fetch('/api/ai/explain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(25000),
        body: JSON.stringify({
          reference: ref,
          rvr1960: v.rvr1960,
          diarioVivir: v.diarioVivir,
          tla: v.tla,
          originalScript: v.originalScript,
          originalLanguage: v.originalLanguage,
          manuscriptWitness: v.manuscriptWitness,
          historicalContext: chapterData.historicalContext,
          focusMode: 'comparative',
        }),
      });

      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(err.error || 'Error al analizar comparativamente el versículo.');
      }

      const reader = response.body?.getReader();
      if (!reader) throw new Error('Stream no disponible.');
      const decoder = new TextDecoder();
      let buffer = '';
      let acc = '';

      const processEvent = (evt: string) => {
        const line = evt.trim();
        if (!line.startsWith('data:')) return;
        const dataStr = line.slice(5).trim();
        if (dataStr === '[DONE]') return;
        try {
          const parsed = JSON.parse(dataStr);
          if (parsed.error) throw new Error(parsed.error);
          if (parsed.text) {
            acc += parsed.text;
            setAiAnalysis(acc);
          }
        } catch (e) {
          if (e instanceof Error && e.message !== 'Unexpected end of JSON input') {
            throw e;
          }
        }
      };

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const events = buffer.split('\n\n');
        buffer = events.pop() || '';
        for (const evt of events) {
          processEvent(evt);
        }
      }
      if (buffer.trim()) {
        processEvent(buffer);
      }
    } catch (err) {
      setAiError(
        err instanceof DOMException && err.name === 'TimeoutError'
          ? 'El análisis tardó demasiado. Intenta nuevamente.'
          : err instanceof Error
          ? err.message
          : 'Error inesperado.'
      );
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Passage Controls */}
      <section className="border border-[#D8CBB3] dark:border-stone-700 bg-[#FFFDF9] dark:bg-[#1D1A17] rounded-xl p-5 sm:p-6 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="text-sm text-stone-600 dark:text-stone-400 flex items-center gap-2">
              <span>Análisis Comparativo Sinóptico</span>
              <span aria-hidden="true">·</span>
              <span>4 Testigos Textuales Simultáneos</span>
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-stone-900 dark:text-stone-100 mt-1 text-balance">
              Comparador Multiversión — {selectedBook.name} {selectedChapter}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              aria-label="Libro bíblico en comparador"
              value={selectedBook.id}
              onChange={(e) => onSelectPassage(e.target.value, 1, 1)}
              className="px-3.5 py-2 text-sm font-medium bg-[#FAF5EA] dark:bg-stone-900 border border-[#CBBBA0] dark:border-stone-700 rounded-md text-stone-900 dark:text-stone-100"
            >
              {BIBLE_BOOKS.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>

            <select
              aria-label="Capítulo en comparador"
              value={selectedChapter}
              onChange={(e) => onSelectPassage(selectedBook.id, Number(e.target.value), 1)}
              className="px-3.5 py-2 text-sm font-mono tabular-nums bg-[#FAF5EA] dark:bg-stone-900 border border-[#CBBBA0] dark:border-stone-700 rounded-md text-stone-900 dark:text-stone-100"
            >
              {Array.from({ length: selectedBook.chapters }, (_, i) => i + 1).map((ch) => (
                <option key={ch} value={ch}>
                  Cap. {ch}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={onBackToStudy}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium border border-[#D8CBB3] dark:border-stone-700 bg-[#FAF5EA] dark:bg-stone-900 text-stone-800 dark:text-stone-200 hover:bg-[#F1E6D0] dark:hover:bg-stone-800 rounded-md transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Volver al Lector
            </button>
          </div>
        </div>
      </section>

      {/* AI Comparative Linguistic Explanation Panel (Shown when active) */}
      {(aiAnalysis || aiLoading || aiError) && (
        <section className="border border-[#C5D2EC] dark:border-blue-900/60 bg-[#F3F6FC] dark:bg-[#181D2A] rounded-xl p-6 space-y-3 shadow-xs">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#D5E0F3] dark:border-stone-800">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#1E3A8A] dark:text-blue-400" />
              <h2 className="font-serif text-2xl font-bold text-stone-900 dark:text-stone-100">
                Análisis Filológico y de Traducción · {analyzedRef}
              </h2>
            </div>
            {aiLoading && <Loader2 className="w-4 h-4 animate-spin text-[#1E3A8A] dark:text-blue-400" />}
          </div>

          {aiError && (
            <p className="text-sm text-red-700 dark:text-red-300">{aiError}</p>
          )}
          {aiAnalysis && <MarkdownProse content={aiAnalysis} />}
        </section>
      )}

      {/* 4-Column Comparative Table */}
      <section className="border border-[#D8CBB3] dark:border-stone-700 bg-[#FFFDF9] dark:bg-[#1D1A17] rounded-xl overflow-hidden shadow-xs">
        {loadingChapter ? (
          <div className="p-16 flex items-center justify-center gap-3 text-base text-stone-600 dark:text-stone-400">
            <Loader2 className="w-5 h-5 animate-spin text-[#9A3412] dark:text-amber-400" />
            Cargando columnas paralelas...
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[1000px]">
              <thead>
                <tr className="border-b border-[#D8CBB3] dark:border-stone-800 text-sm font-semibold text-stone-800 dark:text-stone-200">
                  <th className="py-4 px-4 w-20 font-mono bg-[#EFE5D1] dark:bg-stone-900">Vers.</th>
                  <th className="py-4 px-4 w-[22%] bg-[#FAF0E6] dark:bg-[#271D16]">
                    <span className="text-[#9A3412] dark:text-amber-400">Reina-Valera 1960</span>
                    <span className="block font-normal text-xs text-stone-600 dark:text-stone-400 mt-0.5">
                      Equivalencia formal clásica
                    </span>
                  </th>
                  <th className="py-4 px-4 w-[22%] bg-[#ECF5EE] dark:bg-[#16231B]">
                    <span className="text-[#14532D] dark:text-emerald-400">Biblia del Diario Vivir</span>
                    <span className="block font-normal text-xs text-stone-600 dark:text-stone-400 mt-0.5">
                      Claridad y notas de aplicación
                    </span>
                  </th>
                  <th className="py-4 px-4 w-[22%] bg-[#EDF3FC] dark:bg-[#171F2E]">
                    <span className="text-[#1E3A8A] dark:text-blue-400">Traducción Lenguaje Actual</span>
                    <span className="block font-normal text-xs text-stone-600 dark:text-stone-400 mt-0.5">
                      Equivalencia dinámica
                    </span>
                  </th>
                  <th className="py-4 px-4 w-[26%] bg-[#FBF3E1] dark:bg-[#261F13]">
                    <span className="text-[#B45309] dark:text-yellow-400">
                      {selectedBook.testament === 'AT'
                        ? 'Texto Masorético (Hebreo WLC)'
                        : 'Griego Koiné (SBLGNT)'}
                    </span>
                    <span className="block font-normal text-xs text-stone-600 dark:text-stone-400 mt-0.5">
                      Fuente manuscrita original
                    </span>
                  </th>
                  <th className="py-4 px-4 w-28 text-right bg-[#EFE5D1] dark:bg-stone-900">Análisis</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6DAC2] dark:divide-stone-800">
                {chapterData.verses.map((v) => {
                  const isActive = selectedVerse?.verse === v.verse;
                  return (
                    <tr
                      key={v.verse}
                      className={`align-top transition-colors ${
                        isActive
                          ? 'bg-[#FBF0DA]/80 dark:bg-[#2A2218]/70'
                          : 'hover:bg-[#FAF4E8]/70 dark:hover:bg-stone-900/30'
                      }`}
                    >
                      <td className="py-4 px-4 font-mono tabular-nums text-xs sm:text-sm font-semibold text-[#9A3412] dark:text-amber-400">
                        {selectedBook.abbrev} {selectedChapter}:{v.verse}
                      </td>
                      <td className="py-4 px-4 font-serif text-lg leading-relaxed text-stone-900 dark:text-stone-100">
                        {v.rvr1960}
                      </td>
                      <td className="py-4 px-4 text-[15px] leading-relaxed text-stone-800 dark:text-stone-200">
                        <p>{v.diarioVivir}</p>
                        <div className="mt-2.5 p-2.5 rounded-md bg-[#ECF5EE] dark:bg-emerald-950/30 border border-[#C6DFCB] dark:border-emerald-800/40 text-xs text-stone-700 dark:text-stone-300 leading-snug">
                          <strong className="text-[#14532D] dark:text-emerald-400">Nota: </strong>
                          {v.diarioVivirNote}
                        </div>
                      </td>
                      <td className="py-4 px-4 text-[15px] leading-relaxed text-stone-800 dark:text-stone-200">
                        {v.tla}
                      </td>
                      <td className="py-4 px-4 space-y-1.5">
                        <p
                          className={`${
                            v.originalLanguage === 'Hebreo'
                              ? 'font-hebrew text-xl leading-loose text-right'
                              : 'font-serif text-base leading-relaxed'
                          } text-stone-900 dark:text-stone-100`}
                        >
                          {v.originalScript}
                        </p>
                        <p className="text-xs italic text-stone-600 dark:text-stone-400">
                          {v.originalTranslit}
                        </p>
                        <p className="text-xs font-mono text-stone-500 dark:text-stone-400">
                          {v.manuscriptWitness}
                        </p>
                      </td>
                      <td className="py-4 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => analyzeVerseComparison(v)}
                          disabled={aiLoading}
                          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-medium bg-[#1E3A8A] dark:bg-blue-600 text-white rounded-md hover:opacity-90 transition-opacity whitespace-nowrap disabled:opacity-50"
                        >
                          <BookOpen className="w-3.5 h-3.5" />
                          Analizar IA
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
