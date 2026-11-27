import React, { useState, useEffect, useRef } from 'react';
import {
  BookOpen,
  Sparkles,
  MessageSquarePlus,
  Languages,
  Send,
  BookmarkPlus,
  ChevronRight,
  Loader2,
  ScrollText,
  Trash2,
} from 'lucide-react';
import {
  ActiveResearchSession,
  BibleBook,
  BibleChapterData,
  BibleVerse,
  BibleVersionId,
  ChatMessage,
  LexiconToken,
  TopicalStudy,
  VerseNote,
} from '../types/bible';
import { BIBLE_BOOKS, FEATURED_STUDY_PASSAGES } from '../data/bibleBooks';
import { MarkdownProse } from './MarkdownProse';

interface StudyWorkspaceProps {
  activeResearch?: ActiveResearchSession | null;
  chapterData: BibleChapterData;
  loadingChapter: boolean;
  chapterError: string | null;
  selectedBook: BibleBook;
  selectedChapter: number;
  selectedVerseNum: number;
  onSelectPassage: (bookId: string, chapter: number, verse?: number) => void;
  onSelectVerseNum: (verse: number) => void;
  notes: VerseNote[];
  topics: TopicalStudy[];
  onSaveNote: (note: Omit<VerseNote, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onDeleteNote: (id: string) => void;
  onAttachVerseToTopic: (
    topicId: string,
    ref: { reference: string; bookId: string; chapter: number; verse: number; excerpt: string }
  ) => void;
  onOpenComparator: () => void;
}

const VERSION_LABELS: Record<BibleVersionId, string> = {
  rvr1960: 'Reina-Valera 1960',
  diarioVivir: 'Biblia del Diario Vivir',
  tla: 'Lenguaje Actual (TLA)',
  original: 'Original (TM / Koiné)',
};

const NOTE_CATEGORIES: VerseNote['category'][] = [
  'Exégesis',
  'Promesa',
  'Historia',
  'Aplicación',
  'Homilética',
];

export const StudyWorkspace: React.FC<StudyWorkspaceProps> = ({
  activeResearch,
  chapterData,
  loadingChapter,
  chapterError,
  selectedBook,
  selectedChapter,
  selectedVerseNum,
  onSelectPassage,
  onSelectVerseNum,
  notes,
  topics,
  onSaveNote,
  onDeleteNote,
  onAttachVerseToTopic,
  onOpenComparator,
}) => {
  const [activeVersion, setActiveVersion] = useState<BibleVersionId>('rvr1960');
  const [showInterlinear, setShowInterlinear] = useState(false);
  const [rightTab, setRightTab] = useState<'ai' | 'notes'>('ai');
  const [testamentFilter, setTestamentFilter] = useState<'ALL' | 'AT' | 'NT'>('ALL');
  const [activeLexicon, setActiveLexicon] = useState<LexiconToken | null>(null);

  // AI Exegesis State
  const [aiExplanation, setAiExplanation] = useState<string>('');
  const [aiLoading, setAiLoading] = useState<boolean>(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiTargetLabel, setAiTargetLabel] = useState<string>('');

  // AI Chat State
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);

  const explainAbortRef = useRef<AbortController | null>(null);

  // Quick Note Form State
  const [noteTitle, setNoteTitle] = useState('');
  const [noteCategory, setNoteCategory] = useState<VerseNote['category']>('Exégesis');
  const [noteContent, setNoteContent] = useState('');
  const [noteTopicId, setNoteTopicId] = useState('');
  const [attachedToast, setAttachedToast] = useState<string | null>(null);

  const selectedVerse: BibleVerse | undefined =
    chapterData.verses.find((v) => v.verse === selectedVerseNum) ?? chapterData.verses[0];

  useEffect(() => {
    setActiveLexicon(selectedVerse?.lexicon?.[0] ?? null);
  }, [selectedBook.id, selectedChapter, selectedVerse?.verse]);

  const filteredBooks = BIBLE_BOOKS.filter((b) =>
    testamentFilter === 'ALL' ? true : b.testament === testamentFilter
  );

  const chapterNotes = notes.filter(
    (n) => n.bookId === selectedBook.id && n.chapter === selectedChapter
  );

  const runAiExplanation = async (scope: 'verse' | 'chapter', focusMode: 'exegesis' | 'comparative' = 'exegesis') => {
    if (!selectedVerse) return;
    setRightTab('ai');
    setAiLoading(true);
    setAiError(null);
    setAiExplanation('');

    const reference =
      scope === 'verse'
        ? `${selectedBook.name} ${selectedChapter}:${selectedVerse.verse}`
        : `${selectedBook.name} ${selectedChapter} (panorama exegético)`;

    setAiTargetLabel(reference);

    const payload =
      scope === 'verse'
        ? {
            reference,
            rvr1960: selectedVerse.rvr1960,
            diarioVivir: selectedVerse.diarioVivir,
            tla: selectedVerse.tla,
            originalScript: selectedVerse.originalScript,
            originalLanguage: selectedVerse.originalLanguage,
            manuscriptWitness: selectedVerse.manuscriptWitness,
            historicalContext: chapterData.historicalContext,
            focusMode,
          }
        : {
            reference,
            rvr1960: chapterData.verses.map((v) => `${v.verse}. ${v.rvr1960}`).join(' '),
            diarioVivir: chapterData.verses.map((v) => `${v.verse}. ${v.diarioVivir}`).join(' '),
            tla: chapterData.verses.map((v) => `${v.verse}. ${v.tla}`).join(' '),
            originalScript: chapterData.verses.map((v) => `${v.verse}. ${v.originalScript}`).join(' '),
            originalLanguage: selectedBook.originalLanguage,
            manuscriptWitness: chapterData.primaryManuscript,
            historicalContext: chapterData.historicalContext,
            focusMode,
          };

    explainAbortRef.current?.abort();
    const controller = new AbortController();
    explainAbortRef.current = controller;
    const timeoutId = window.setTimeout(() => controller.abort(), 25000);

    try {
      const response = await fetch('/api/ai/explain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || 'No se pudo conectar con el servicio de exégesis IA.');
      }

      const reader = response.body?.getReader();
      if (!reader) throw new Error('Stream de respuesta no disponible.');
      const decoder = new TextDecoder();
      let buffer = '';
      let accumulated = '';

      const processEvent = (evt: string) => {
        const line = evt.trim();
        if (!line.startsWith('data:')) return;
        const dataStr = line.slice(5).trim();
        if (dataStr === '[DONE]') return;
        try {
          const parsed = JSON.parse(dataStr);
          if (parsed.error) throw new Error(parsed.error);
          if (parsed.text) {
            accumulated += parsed.text;
            if (explainAbortRef.current === controller) {
              setAiExplanation(accumulated);
            }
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
      if (err instanceof DOMException && err.name === 'AbortError') {
        if (explainAbortRef.current === controller) {
          setAiError('La consulta tardó demasiado o fue detenida. Puedes intentarlo de nuevo.');
        }
        return;
      }
      if (explainAbortRef.current === controller) {
        setAiError(err instanceof Error ? err.message : 'Error inesperado al generar la explicación.');
      }
    } finally {
      window.clearTimeout(timeoutId);
      if (explainAbortRef.current === controller) {
        setAiLoading(false);
      }
    }
  };

  const handleSendChat = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = chatInput.trim();
    if (!q || chatLoading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: q,
      timestamp: new Date().toISOString(),
    };
    const nextHistory = [...chatMessages, userMsg];
    setChatMessages(nextHistory);
    setChatInput('');
    setChatLoading(true);

    try {
      const ref = selectedVerse
        ? `${selectedBook.name} ${selectedChapter}:${selectedVerse.verse}`
        : `${selectedBook.name} ${selectedChapter}`;
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(25000),
        body: JSON.stringify({
          reference: ref,
          passageSummary: selectedVerse
            ? `RVR1960: ${selectedVerse.rvr1960} | Original: ${selectedVerse.originalScript}`
            : chapterData.historicalContext,
          history: nextHistory,
          question: q,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Error en consulta.');
      setChatMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          content: data.answer,
          timestamp: new Date().toISOString(),
        },
      ]);
    } catch (err) {
      setChatMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          content: `No se pudo completar la consulta: ${err instanceof Error ? err.message : 'Error de red'}.`,
          timestamp: new Date().toISOString(),
        },
      ]);
    } finally {
      setChatLoading(false);
    }
  };

  const handleCreateNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedVerse || !noteContent.trim()) return;
    const ref = `${selectedBook.name} ${selectedChapter}:${selectedVerse.verse}`;
    onSaveNote({
      bookId: selectedBook.id,
      bookName: selectedBook.name,
      chapter: selectedChapter,
      verse: selectedVerse.verse,
      reference: ref,
      verseText: selectedVerse.rvr1960,
      category: noteCategory,
      title: noteTitle.trim() || `Comentario sobre ${ref}`,
      content: noteContent.trim(),
      topicId: noteTopicId || undefined,
    });
    if (noteTopicId) {
      onAttachVerseToTopic(noteTopicId, {
        reference: ref,
        bookId: selectedBook.id,
        chapter: selectedChapter,
        verse: selectedVerse.verse,
        excerpt: selectedVerse.rvr1960,
      });
    }
    setNoteTitle('');
    setNoteContent('');
    setAttachedToast('Nota guardada en tu cuaderno personal');
    setTimeout(() => setAttachedToast(null), 2800);
  };

  const getVerseTextByVersion = (v: BibleVerse): string => {
    if (activeVersion === 'diarioVivir') return v.diarioVivir;
    if (activeVersion === 'tla') return v.tla;
    if (activeVersion === 'original') return v.originalScript;
    return v.rvr1960;
  };

  return (
    <div className="space-y-6">
      {/* Passage Navigator & Version Control Toolbar */}
      <section className="border border-[#D8CBB3] dark:border-stone-700 bg-[#FFFDF9] dark:bg-[#1D1A17] rounded-xl p-4 sm:p-5 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Book + Chapter + Testament Selector */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1 p-1 bg-[#E9DEC8] dark:bg-stone-900 rounded-md">
              {(['ALL', 'AT', 'NT'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTestamentFilter(t)}
                  className={`px-3 py-1.5 text-sm font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                    testamentFilter === t
                      ? 'bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100 shadow-xs font-semibold'
                      : 'text-stone-700 dark:text-stone-300 hover:text-stone-900 dark:hover:text-stone-100'
                  }`}
                >
                  {t === 'ALL' ? 'Canon (66)' : t === 'AT' ? 'Antiguo T.' : 'Nuevo T.'}
                </button>
              ))}
            </div>

            <label className="sr-only" htmlFor="book-select">
              Libro bíblico
            </label>
            <select
              id="book-select"
              value={selectedBook.id}
              onChange={(e) => onSelectPassage(e.target.value, 1, 1)}
              className="px-3.5 py-2 text-sm font-medium bg-[#FAF5EA] dark:bg-stone-900 border border-[#CBBBA0] dark:border-stone-700 rounded-md text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-[#9A3412]/40"
            >
              {filteredBooks.map((book) => (
                <option key={book.id} value={book.id}>
                  {book.name} ({book.testament})
                </option>
              ))}
            </select>

            <label className="sr-only" htmlFor="chapter-select">
              Capítulo
            </label>
            <select
              id="chapter-select"
              value={selectedChapter}
              onChange={(e) => onSelectPassage(selectedBook.id, Number(e.target.value), 1)}
              className="px-3.5 py-2 text-sm font-mono tabular-nums bg-[#FAF5EA] dark:bg-stone-900 border border-[#CBBBA0] dark:border-stone-700 rounded-md text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-[#9A3412]/40"
            >
              {Array.from({ length: selectedBook.chapters }, (_, i) => i + 1).map((ch) => (
                <option key={ch} value={ch}>
                  Cap. {ch}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={onOpenComparator}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium border border-[#C5D2EC] dark:border-blue-800/60 bg-[#EDF3FC] dark:bg-[#172033] text-[#1E3A8A] dark:text-blue-300 hover:opacity-90 rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              <Languages className="w-4 h-4" />
              Comparar 4 Versiones
            </button>
          </div>

          {/* Version Segmented Tabs */}
          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-[#E9DEC8] dark:bg-stone-900 rounded-md">
            {(Object.keys(VERSION_LABELS) as BibleVersionId[]).map((vid) => (
              <button
                key={vid}
                type="button"
                onClick={() => setActiveVersion(vid)}
                className={`px-3 py-1.5 text-sm font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                  activeVersion === vid
                    ? 'bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100 shadow-xs font-semibold'
                    : 'text-stone-700 dark:text-stone-300 hover:text-stone-950 dark:hover:text-stone-100'
                }`}
              >
                {VERSION_LABELS[vid]}
              </button>
            ))}
          </div>
        </div>

        {/* Featured Scholarly Passages Quick Strip */}
        <div className="mt-4 pt-3 border-t border-[#E6DAC2] dark:border-stone-800 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
          <span className="text-stone-600 dark:text-stone-400 font-medium">
            Lecturas críticas destacadas:
          </span>
          {FEATURED_STUDY_PASSAGES.map((p) => {
            const isCurrent = p.bookId === selectedBook.id && p.chapter === selectedChapter;
            return (
              <button
                key={`${p.bookId}-${p.chapter}`}
                type="button"
                onClick={() => onSelectPassage(p.bookId, p.chapter)}
                className={`transition-colors whitespace-nowrap shrink-0 ${
                  isCurrent
                    ? 'text-[#9A3412] dark:text-amber-400 font-semibold underline underline-offset-4'
                    : 'text-stone-700 dark:text-stone-300 hover:text-stone-950 dark:hover:text-stone-100'
                }`}
              >
                {p.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Main 70 / 30 Asymmetric Study Canvas */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left/Center Reading Column */}
        <article className="lg:col-span-7 border border-[#D8CBB3] dark:border-stone-700 bg-[#FFFDF9] dark:bg-[#1D1A17] rounded-xl p-6 sm:p-8 shadow-xs">
          {/* Editorial Accession Header (Zero pills, clean unboxed metadata) */}
          <div className="pb-5 border-b border-[#E6DAC2] dark:border-stone-800">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="text-sm tracking-wide text-stone-600 dark:text-stone-400 flex flex-wrap items-center gap-2">
                <span>{selectedBook.category}</span>
                <span aria-hidden="true">·</span>
                <span>{selectedBook.originalLanguage}</span>
                <span aria-hidden="true">·</span>
                <span>{selectedBook.dateEstimate}</span>
              </div>

              <button
                type="button"
                onClick={() => setShowInterlinear((v) => !v)}
                className="text-sm font-semibold text-[#9A3412] dark:text-amber-400 hover:underline whitespace-nowrap shrink-0"
              >
                {showInterlinear ? 'Ocultar hebreo/griego original' : 'Ver hebreo/griego original'}
              </button>
            </div>

            <h1 className="font-serif text-3xl sm:text-4xl lg:text-[2.65rem] font-bold text-stone-900 dark:text-stone-100 mt-2 text-balance">
              {selectedBook.name} {selectedChapter}
            </h1>
            <p className="text-base text-stone-700 dark:text-stone-300 mt-2 leading-relaxed">
              {chapterData.historicalContext}
            </p>
            <p className="text-sm font-mono text-stone-600 dark:text-stone-400 mt-2">
              Testigos manuscritos: {chapterData.primaryManuscript}
            </p>
          </div>

          {/* Chapter Loading or Error State */}
          {loadingChapter ? (
            <div className="py-16 flex flex-col items-center justify-center text-center gap-3">
              <Loader2 className="w-6 h-6 animate-spin text-[#9A3412] dark:text-amber-400" />
              <p className="text-base text-stone-700 dark:text-stone-300">
                Recuperando texto multiversión y aparato crítico de {selectedBook.name} {selectedChapter}...
              </p>
            </div>
          ) : chapterError ? (
            <div className="my-6 p-5 border border-red-300 dark:border-red-900/50 bg-red-50 dark:bg-red-950/30 rounded-lg">
              <p className="text-base font-medium text-red-900 dark:text-red-200">
                No se pudo cargar el capítulo solicitado
              </p>
              <p className="text-sm text-red-700 dark:text-red-300 mt-1">{chapterError}</p>
            </div>
          ) : (
            <div className="mt-6 space-y-5">
              {chapterData.verses.map((v) => {
                const isSelected = selectedVerse?.verse === v.verse;
                const verseNoteCount = chapterNotes.filter((n) => n.verse === v.verse).length;
                const isOriginalHebrew =
                  activeVersion === 'original' && v.originalLanguage === 'Hebreo';

                return (
                  <div
                    key={v.verse}
                    onClick={() => onSelectVerseNum(v.verse)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onSelectVerseNum(v.verse);
                      }
                    }}
                    className={`group rounded-lg p-4 sm:p-5 transition-colors cursor-pointer border ${
                      isSelected
                        ? 'bg-[#FBF0DA] dark:bg-[#2A2218] border-[#D9B679] dark:border-amber-600/50'
                        : 'border-transparent hover:bg-[#FAF4E8] dark:hover:bg-stone-900/50 hover:border-[#E5D7BE] dark:hover:border-stone-800'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <span className="font-mono tabular-nums text-sm font-semibold text-[#9A3412] dark:text-amber-400 pt-1.5 shrink-0 select-none">
                        {v.verse}
                      </span>
                      <div className="flex-1 min-w-0 space-y-2.5">
                        <p
                          className={`${
                            isOriginalHebrew
                              ? 'font-hebrew text-2xl sm:text-[1.75rem] leading-loose text-right'
                              : 'font-serif text-[1.45rem] sm:text-[1.58rem] leading-relaxed'
                          } text-stone-900 dark:text-stone-100`}
                        >
                          {getVerseTextByVersion(v)}
                        </p>

                        {activeVersion === 'original' && (
                          <p className="text-sm italic text-stone-600 dark:text-stone-400">
                            {v.originalTranslit}
                          </p>
                        )}

                        {showInterlinear && (
                          <div className="pt-2.5 border-t border-[#DFD2BA] dark:border-stone-800/80 space-y-2">
                            {activeVersion !== 'original' && (
                              <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
                                <p
                                  className={`${
                                    v.originalLanguage === 'Hebreo'
                                      ? 'font-hebrew text-lg text-right'
                                      : 'font-serif text-base'
                                  } text-stone-800 dark:text-stone-200`}
                                >
                                  {v.originalScript}
                                </p>
                                <span className="text-xs font-mono text-stone-500 dark:text-stone-400 shrink-0">
                                  {v.manuscriptWitness}
                                </span>
                              </div>
                            )}

                            {/* Clickable Lexicon Word Buttons */}
                            {v.lexicon && v.lexicon.length > 0 && (
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-xs text-stone-600 dark:text-stone-400">
                                  Léxico:
                                </span>
                                {v.lexicon.map((lex, idx) => {
                                  const active =
                                    isSelected && activeLexicon?.strong === lex.strong && activeLexicon?.word === lex.word;
                                  return (
                                    <button
                                      key={`${lex.strong}-${idx}`}
                                      type="button"
                                      onClick={(ev) => {
                                        ev.stopPropagation();
                                        onSelectVerseNum(v.verse);
                                        setActiveLexicon(lex);
                                      }}
                                      className={`px-2.5 py-1 text-sm rounded border transition-colors ${
                                        active
                                          ? 'bg-[#9A3412] text-white border-[#9A3412] dark:bg-amber-600 dark:border-amber-600'
                                          : 'bg-white dark:bg-stone-900 border-[#D8CBB3] dark:border-stone-700 text-stone-800 dark:text-stone-200 hover:border-stone-400'
                                      }`}
                                    >
                                      <span className="font-serif mr-1">{lex.word}</span>
                                      <span className="font-mono text-[11px] opacity-80">
                                        {lex.strong}
                                      </span>
                                    </button>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        )}

                        {/* Diario Vivir Contextual Study Note when verse is selected */}
                        {isSelected && (
                          <div className="mt-2.5 p-3.5 rounded-lg bg-[#ECF5EE] dark:bg-emerald-950/35 border border-[#C1DBC6] dark:border-emerald-800/50 space-y-1">
                            <p className="text-sm font-semibold text-[#14532D] dark:text-emerald-400">
                              Explicación práctica (Biblia del Diario Vivir)
                            </p>
                            <p className="text-sm leading-relaxed text-stone-800 dark:text-stone-200">
                              {v.diarioVivirNote}
                            </p>
                          </div>
                        )}

                        {verseNoteCount > 0 && (
                          <div className="text-xs text-[#9A3412] dark:text-amber-400 font-semibold">
                            {verseNoteCount} {verseNoteCount === 1 ? 'comentario personal' : 'comentarios personales'} en este versículo
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Selected Lexicon Inspector Box */}
          {activeLexicon && (
            <div className="mt-6 p-5 border border-[#DEC498] dark:border-amber-800/50 bg-[#F8EEDC] dark:bg-[#251E15] rounded-lg">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div className="flex items-baseline gap-2.5">
                  <span className="font-serif text-2xl font-bold text-stone-900 dark:text-stone-100">
                    {activeLexicon.word}
                  </span>
                  <span className="text-sm italic text-stone-700 dark:text-stone-300">
                    {activeLexicon.transliteration}
                  </span>
                  <span className="font-mono text-xs font-semibold text-[#9A3412] dark:text-amber-400">
                    Strong {activeLexicon.strong}
                  </span>
                </div>
                <span className="text-xs font-medium text-stone-600 dark:text-stone-400">
                  {activeLexicon.morphology}
                </span>
              </div>
              <p className="text-base font-semibold text-stone-900 dark:text-stone-100 mt-2">
                Glosa: {activeLexicon.gloss}
              </p>
              <p className="text-sm leading-relaxed text-stone-800 dark:text-stone-200 mt-1">
                {activeLexicon.semanticNote}
              </p>
            </div>
          )}

          {/* Textual Variants for Selected Verse (if any) */}
          {selectedVerse?.variants && selectedVerse.variants.length > 0 && (
            <div className="mt-4 p-5 border border-[#CBD5E8] dark:border-blue-900/50 bg-[#F2F5FA] dark:bg-[#181D27] rounded-lg space-y-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#1E3A8A] dark:text-blue-400">
                <ScrollText className="w-4 h-4" />
                Aparato de Variantes Manuscritas — {selectedBook.name} {selectedChapter}:{selectedVerse.verse}
              </div>
              <div className="divide-y divide-[#D6DFEE] dark:divide-stone-800">
                {selectedVerse.variants.map((vr, i) => (
                  <div key={i} className="py-2.5 first:pt-0 last:pb-0">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                      <span className="font-semibold text-stone-900 dark:text-stone-100">
                        {vr.witness}
                      </span>
                      <span className="font-mono text-xs text-stone-600 dark:text-stone-400">
                        {vr.date}
                      </span>
                    </div>
                    <p className="text-base font-serif text-stone-900 dark:text-stone-100 mt-1">
                      {vr.reading}
                    </p>
                    <p className="text-sm text-stone-700 dark:text-stone-300 mt-0.5">
                      {vr.significance}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </article>

        {/* Right Exegetical AI & Personal Notes Margin Rail (5 cols on lg) */}
        <aside className="lg:col-span-5 space-y-4 lg:sticky lg:top-6">
          {activeResearch && (
            <div className="border border-[#E4BF82] dark:border-amber-700/60 bg-[#FCEFD6] dark:bg-[#281F14] rounded-xl p-4 sm:p-5 space-y-1.5 shadow-xs">
              <p className="text-xs font-semibold uppercase tracking-wide text-[#9A3412] dark:text-amber-400">
                Investigación Activa: “{activeResearch.query}”
              </p>
              <p className="font-serif text-lg font-bold text-stone-900 dark:text-stone-100">
                {activeResearch.hebrewCustoms.title}
              </p>
              <p className="text-sm text-stone-800 dark:text-stone-200 leading-relaxed">
                {activeResearch.hebrewCustoms.biblicalSignificance}
              </p>
            </div>
          )}
          <div className="border border-[#D8CBB3] dark:border-stone-700 bg-[#FFFDF9] dark:bg-[#1D1A17] rounded-xl overflow-hidden shadow-xs">
            {/* Segmented Switcher */}
            <div className="p-2 border-b border-[#DFD2BA] dark:border-stone-800 bg-[#EFE5D1] dark:bg-stone-900/60 flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setRightTab('ai')}
                className={`flex-1 inline-flex items-center justify-center gap-2 px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                  rightTab === 'ai'
                    ? 'bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100 shadow-xs font-semibold'
                    : 'text-stone-700 dark:text-stone-300 hover:text-stone-950 dark:hover:text-stone-100'
                }`}
              >
                <Sparkles className="w-4 h-4" />
                Exégesis IA en Tiempo Real
              </button>
              <button
                type="button"
                onClick={() => setRightTab('notes')}
                className={`flex-1 inline-flex items-center justify-center gap-2 px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                  rightTab === 'notes'
                    ? 'bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100 shadow-xs font-semibold'
                    : 'text-stone-700 dark:text-stone-300 hover:text-stone-950 dark:hover:text-stone-100'
                }`}
              >
                <MessageSquarePlus className="w-4 h-4" />
                Notas y Temas ({chapterNotes.length})
              </button>
            </div>

            {rightTab === 'ai' ? (
              <div className="p-5 sm:p-6 space-y-4">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-serif text-2xl font-bold text-stone-900 dark:text-stone-100">
                      {selectedVerse
                        ? `${selectedBook.name} ${selectedChapter}:${selectedVerse.verse}`
                        : `${selectedBook.name} ${selectedChapter}`}
                    </h2>
                    <span className="text-xs font-medium text-stone-600 dark:text-stone-400">
                      Asistente Exegético
                    </span>
                  </div>
                  <p className="text-sm text-stone-700 dark:text-stone-300 mt-1">
                    Analiza pasajes complejos, matices del hebreo/griego, variantes manuscritas y aplicación homilética al instante.
                  </p>
                </div>

                {/* Action Triggers */}
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={aiLoading || !selectedVerse}
                    onClick={() => runAiExplanation('verse', 'exegesis')}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold bg-[#9A3412] hover:bg-[#7c290d] dark:bg-amber-600 dark:hover:bg-amber-700 text-white rounded-md transition-colors disabled:opacity-50"
                  >
                    {aiLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <BookOpen className="w-4 h-4" />}
                    Explicar Versículo
                  </button>

                  <button
                    type="button"
                    disabled={aiLoading || !selectedVerse}
                    onClick={() => runAiExplanation('verse', 'comparative')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium border border-[#D8CBB3] dark:border-stone-700 bg-[#FAF5EA] dark:bg-stone-900 text-stone-800 dark:text-stone-200 hover:bg-[#F3E9D4] dark:hover:bg-stone-800 rounded-md transition-colors disabled:opacity-50"
                  >
                    Comparar Traducciones
                  </button>

                  <button
                    type="button"
                    disabled={aiLoading}
                    onClick={() => runAiExplanation('chapter', 'exegesis')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium border border-[#D8CBB3] dark:border-stone-700 bg-[#FAF5EA] dark:bg-stone-900 text-stone-800 dark:text-stone-200 hover:bg-[#F3E9D4] dark:hover:bg-stone-800 rounded-md transition-colors disabled:opacity-50"
                  >
                    Panorama del Capítulo
                  </button>
                </div>

                {/* Streaming Exegetical Output */}
                {aiError && (
                  <div className="p-3.5 border border-red-300 dark:border-red-900/50 bg-red-50 dark:bg-red-950/30 rounded-lg text-sm text-red-800 dark:text-red-200">
                    {aiError}
                  </div>
                )}

                {aiExplanation ? (
                  <div className="p-4 sm:p-5 border border-[#DFCFAF] dark:border-stone-700 bg-[#FDF9F0] dark:bg-[#191614] rounded-lg max-h-[400px] overflow-y-auto space-y-2.5">
                    <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#E5D7BE] dark:border-stone-800">
                      <span className="text-sm font-semibold text-[#9A3412] dark:text-amber-400">
                        Exégesis · {aiTargetLabel}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setNoteTitle(`Exégesis IA: ${aiTargetLabel}`);
                          setNoteContent(aiExplanation);
                          setRightTab('notes');
                        }}
                        className="inline-flex items-center gap-1 text-sm font-medium text-stone-800 dark:text-stone-200 hover:text-[#9A3412] dark:hover:text-amber-400"
                      >
                        <BookmarkPlus className="w-4 h-4" />
                        Pasar a Nota
                      </button>
                    </div>
                    <MarkdownProse content={aiExplanation} />
                  </div>
                ) : (
                  !aiLoading && (
                    <div className="p-4 border border-dashed border-[#D8CBB3] dark:border-stone-700 bg-[#FAF5EA]/70 dark:bg-stone-900/30 rounded-lg text-sm text-stone-700 dark:text-stone-300 leading-relaxed">
                      Selecciona cualquier versículo en el lector y presiona <strong className="text-stone-900 dark:text-stone-100">Explicar Versículo</strong> para recibir un análisis histórico, léxico y teológico en tiempo real, o haz una pregunta directa abajo.
                    </div>
                  )
                )}

                {/* Interactive Exegetical Chat */}
                <div className="pt-3.5 border-t border-[#E6DAC2] dark:border-stone-800 space-y-3">
                  <h3 className="text-sm font-semibold text-stone-800 dark:text-stone-200">
                    Diálogo teológico y lingüístico sobre el pasaje
                  </h3>

                  {chatMessages.length > 0 && (
                    <div className="space-y-2.5 max-h-[260px] overflow-y-auto pr-1">
                      {chatMessages.map((msg) => (
                        <div
                          key={msg.id}
                          className={`p-3.5 rounded-lg text-sm leading-relaxed ${
                            msg.role === 'user'
                              ? 'bg-[#E9F0FC] dark:bg-blue-950/40 text-stone-900 dark:text-stone-100 ml-6 border border-[#C6D5EC] dark:border-blue-900/50'
                              : 'bg-[#FAF5EA] dark:bg-stone-900 border border-[#DFD2BA] dark:border-stone-800 mr-2'
                          }`}
                        >
                          {msg.role === 'assistant' ? (
                            <MarkdownProse content={msg.content} />
                          ) : (
                            <p>{msg.content}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  <form onSubmit={handleSendChat} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      placeholder="Ej: ¿Por qué Qumrán dice 'verá la luz' en Is 53:11?"
                      className="flex-1 min-w-0 px-3.5 py-2.5 text-sm bg-[#FAF5EA] dark:bg-stone-900 border border-[#CBBBA0] dark:border-stone-700 rounded-md text-stone-900 dark:text-stone-100 placeholder:text-stone-500 focus:outline-none focus:ring-2 focus:ring-[#9A3412]/40"
                    />
                    <button
                      type="submit"
                      disabled={chatLoading || !chatInput.trim()}
                      aria-label="Enviar pregunta teológica"
                      className="p-2.5 bg-[#1E3A8A] dark:bg-blue-600 text-white rounded-md hover:opacity-90 disabled:opacity-40 transition-opacity shrink-0"
                    >
                      {chatLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                    </button>
                  </form>
                </div>
              </div>
            ) : (
              <div className="p-5 sm:p-6 space-y-5">
                {selectedVerse ? (
                  <form onSubmit={handleCreateNote} className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h2 className="font-serif text-xl font-bold text-stone-900 dark:text-stone-100">
                        Nota sobre {selectedBook.name} {selectedChapter}:{selectedVerse.verse}
                      </h2>
                      <span className="text-xs text-stone-600 dark:text-stone-400">
                        Guardado automático
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div>
                        <label className="block text-xs font-medium text-stone-700 dark:text-stone-300 mb-1">
                          Categoría
                        </label>
                        <select
                          value={noteCategory}
                          onChange={(e) => setNoteCategory(e.target.value as VerseNote['category'])}
                          className="w-full px-3 py-2 text-sm bg-[#FAF5EA] dark:bg-stone-900 border border-[#CBBBA0] dark:border-stone-700 rounded-md text-stone-900 dark:text-stone-100"
                        >
                          {NOTE_CATEGORIES.map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-stone-700 dark:text-stone-300 mb-1">
                          Vincular a Tema (opcional)
                        </label>
                        <select
                          value={noteTopicId}
                          onChange={(e) => setNoteTopicId(e.target.value)}
                          className="w-full px-3 py-2 text-sm bg-[#FAF5EA] dark:bg-stone-900 border border-[#CBBBA0] dark:border-stone-700 rounded-md text-stone-900 dark:text-stone-100"
                        >
                          <option value="">Sin tema asignado</option>
                          {topics.map((t) => (
                            <option key={t.id} value={t.id}>
                              {t.title}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <input
                      type="text"
                      value={noteTitle}
                      onChange={(e) => setNoteTitle(e.target.value)}
                      placeholder="Título breve de tu observación..."
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FAF5EA] dark:bg-stone-900 border border-[#CBBBA0] dark:border-stone-700 rounded-md text-stone-900 dark:text-stone-100"
                    />

                    <textarea
                      rows={4}
                      value={noteContent}
                      onChange={(e) => setNoteContent(e.target.value)}
                      placeholder="Escribe tu comentario exegético, observación histórica o aplicación pastoral..."
                      className="w-full px-3.5 py-2.5 text-sm leading-relaxed bg-[#FAF5EA] dark:bg-stone-900 border border-[#CBBBA0] dark:border-stone-700 rounded-md text-stone-900 dark:text-stone-100"
                    />

                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="submit"
                        disabled={!noteContent.trim()}
                        className="px-4 py-2 text-sm font-semibold bg-[#9A3412] hover:bg-[#7c290d] dark:bg-amber-600 dark:hover:bg-amber-700 text-white rounded-md transition-colors disabled:opacity-40"
                      >
                        Guardar Comentario
                      </button>
                      {attachedToast && (
                        <span className="text-sm font-medium text-[#14532D] dark:text-emerald-400">
                          {attachedToast}
                        </span>
                      )}
                    </div>
                  </form>
                ) : null}

                {/* Chapter Notes List */}
                <div className="pt-4 border-t border-[#E6DAC2] dark:border-stone-800 space-y-3">
                  <h3 className="text-sm font-semibold text-stone-800 dark:text-stone-200">
                    Comentarios en {selectedBook.name} {selectedChapter}
                  </h3>
                  {chapterNotes.length === 0 ? (
                    <p className="text-sm text-stone-600 dark:text-stone-400">
                      Aún no tienes notas en este capítulo. Selecciona un versículo arriba para registrar tu primer comentario.
                    </p>
                  ) : (
                    <div className="space-y-2.5 max-h-[280px] overflow-y-auto pr-1">
                      {chapterNotes.map((n) => (
                        <div
                          key={n.id}
                          className="p-3.5 border border-[#DFD2BA] dark:border-stone-800 bg-[#FAF5EA] dark:bg-stone-900/50 rounded-lg space-y-1"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <button
                              type="button"
                              onClick={() => onSelectVerseNum(n.verse)}
                              className="text-sm font-semibold text-[#9A3412] dark:text-amber-400 hover:underline inline-flex items-center gap-1"
                            >
                              {n.reference} · {n.category}
                              <ChevronRight className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteNote(n.id)}
                              aria-label="Eliminar nota"
                              className="text-stone-500 hover:text-red-600 dark:hover:text-red-400 p-1"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                          <p className="text-sm font-semibold text-stone-900 dark:text-stone-100">
                            {n.title}
                          </p>
                          <p className="text-sm text-stone-700 dark:text-stone-300 leading-relaxed whitespace-pre-line">
                            {n.content}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
};
