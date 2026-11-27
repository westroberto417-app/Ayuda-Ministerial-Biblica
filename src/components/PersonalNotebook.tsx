import React, { useState } from 'react';
import {
  Search,
  Plus,
  Trash2,
  ArrowUpRight,
  Sparkles,
  Loader2,
  Printer,
  BookMarked,
} from 'lucide-react';
import { BibleChapterData, TopicalStudy, VerseNote } from '../types/bible';
import { MarkdownProse } from './MarkdownProse';

interface PersonalNotebookProps {
  notes: VerseNote[];
  topics: TopicalStudy[];
  currentChapter: BibleChapterData;
  onDeleteNote: (id: string) => void;
  onSaveTopic: (topic: TopicalStudy) => void;
  onDeleteTopic: (id: string) => void;
  onOpenPassage: (bookId: string, chapter: number, verse?: number) => void;
}

export const PersonalNotebook: React.FC<PersonalNotebookProps> = ({
  notes,
  topics,
  currentChapter,
  onDeleteNote,
  onSaveTopic,
  onDeleteTopic,
  onOpenPassage,
}) => {
  const [tab, setTab] = useState<'topics' | 'notes'>('topics');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');

  const [selectedTopicId, setSelectedTopicId] = useState<string>(topics[0]?.id ?? '');
  const [creatingTopic, setCreatingTopic] = useState(false);

  // New Topic Draft
  const [newTitle, setNewTitle] = useState('');
  const [newSubtitle, setNewSubtitle] = useState('');
  const [newCategory, setNewCategory] = useState('Teología Bíblica');
  const [newThesis, setNewThesis] = useState('');

  // AI Thematic Synthesis
  const [synthesizing, setSynthesizing] = useState(false);
  const [synthError, setSynthError] = useState<string | null>(null);

  const activeTopic = topics.find((t) => t.id === selectedTopicId) ?? topics[0] ?? null;

  const filteredNotes = notes.filter((n) => {
    const matchesCat = categoryFilter === 'ALL' || n.category === categoryFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !q ||
      n.reference.toLowerCase().includes(q) ||
      n.title.toLowerCase().includes(q) ||
      n.content.toLowerCase().includes(q);
    return matchesCat && matchesQuery;
  });

  const handleCreateTopic = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const topic: TopicalStudy = {
      id: `topic-${Date.now()}`,
      title: newTitle.trim(),
      subtitle: newSubtitle.trim() || 'Investigación bíblica temática personalizada',
      category: newCategory.trim() || 'Teología Bíblica',
      thesis: newThesis.trim(),
      content: '',
      linkedReferences: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    onSaveTopic(topic);
    setSelectedTopicId(topic.id);
    setCreatingTopic(false);
    setNewTitle('');
    setNewSubtitle('');
    setNewThesis('');
  };

  const handleSynthesizeTopicWithAi = async () => {
    if (!activeTopic) return;
    setSynthesizing(true);
    setSynthError(null);

    const refsText = activeTopic.linkedReferences
      .map((r) => `${r.reference}: "${r.excerpt}"`)
      .join('\n');

    try {
      const response = await fetch('/api/ai/explain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(25000),
        body: JSON.stringify({
          reference: `Estudio Temático: ${activeTopic.title}`,
          rvr1960: refsText || activeTopic.thesis,
          historicalContext: `${activeTopic.subtitle}. Notas del usuario: ${activeTopic.content}`,
          focusMode: 'topic',
        }),
      });
      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(err.error || 'No se pudo sintetizar el tema.');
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
            onSaveTopic({
              ...activeTopic,
              aiSynthesis: acc,
              updatedAt: new Date().toISOString(),
            });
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
      setSynthError(
        err instanceof DOMException && err.name === 'TimeoutError'
          ? 'La síntesis tardó demasiado. Intenta nuevamente.'
          : err instanceof Error
          ? err.message
          : 'Error generando síntesis temática.'
      );
    } finally {
      setSynthesizing(false);
    }
  };

  const attachCurrentVerse = (verseNum: number) => {
    if (!activeTopic) return;
    const v = currentChapter.verses.find((item) => item.verse === verseNum);
    if (!v) return;
    const ref = `${currentChapter.bookName} ${currentChapter.chapter}:${v.verse}`;
    if (activeTopic.linkedReferences.some((r) => r.reference === ref)) return;

    onSaveTopic({
      ...activeTopic,
      linkedReferences: [
        ...activeTopic.linkedReferences,
        {
          reference: ref,
          bookId: currentChapter.bookId,
          chapter: currentChapter.chapter,
          verse: v.verse,
          excerpt: v.rvr1960,
        },
      ],
      updatedAt: new Date().toISOString(),
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="border border-[#D8CBB3] dark:border-stone-700 bg-[#FFFDF9] dark:bg-[#1D1A17] rounded-xl shadow-xs p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print">
        <div>
          <div className="text-sm font-medium text-[#7C5A34] dark:text-amber-400">
            Archivo Personal de Investigación · Comentarios y Temas Bíblicos
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-stone-900 dark:text-stone-100 mt-1">
            Cuaderno de Estudio y Temas Profundos
          </h1>
        </div>

        <div className="flex items-center gap-1 p-1 bg-[#E9DEC8] dark:bg-stone-900 rounded-lg self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setTab('topics')}
            className={`px-4 py-2 text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
              tab === 'topics'
                ? 'bg-[#FFFDF9] dark:bg-stone-800 text-stone-900 dark:text-stone-100 shadow-xs'
                : 'text-stone-700 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100'
            }`}
          >
            Estudios Temáticos ({topics.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('notes')}
            className={`px-4 py-2 text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
              tab === 'notes'
                ? 'bg-[#FFFDF9] dark:bg-stone-800 text-stone-900 dark:text-stone-100 shadow-xs'
                : 'text-stone-700 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100'
            }`}
          >
            Comentarios por Pasaje ({notes.length})
          </button>
        </div>
      </section>

      {tab === 'topics' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Topics Index */}
          <aside className="lg:col-span-4 border border-[#D8CBB3] dark:border-stone-700 bg-[#FFFDF9] dark:bg-[#1D1A17] rounded-xl shadow-xs p-5 space-y-4 no-print">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-stone-800 dark:text-stone-200">
                Temas en Profundización
              </h2>
              <button
                type="button"
                onClick={() => setCreatingTopic((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-semibold bg-[#78350F] dark:bg-amber-600 text-white rounded-md hover:opacity-90 whitespace-nowrap shrink-0"
              >
                <Plus className="w-4 h-4" />
                Nuevo Tema
              </button>
            </div>

            {creatingTopic && (
              <form
                onSubmit={handleCreateTopic}
                className="p-4 border border-[#DFD2BA] dark:border-stone-700 bg-[#FAF5EA] dark:bg-stone-900/60 rounded-lg space-y-3"
              >
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Título del tema (ej. El Pacto Abrámico)"
                  className="w-full px-3 py-2 text-base bg-[#FFFDF9] dark:bg-stone-900 border border-[#CBBBA0] dark:border-stone-700 rounded-md text-stone-900 dark:text-stone-100"
                />
                <input
                  type="text"
                  value={newSubtitle}
                  onChange={(e) => setNewSubtitle(e.target.value)}
                  placeholder="Subtítulo o enfoque..."
                  className="w-full px-3 py-2 text-base bg-[#FFFDF9] dark:bg-stone-900 border border-[#CBBBA0] dark:border-stone-700 rounded-md text-stone-900 dark:text-stone-100"
                />
                <input
                  type="text"
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  placeholder="Categoría (ej. Teología Bíblica)"
                  className="w-full px-3 py-2 text-base bg-[#FFFDF9] dark:bg-stone-900 border border-[#CBBBA0] dark:border-stone-700 rounded-md text-stone-900 dark:text-stone-100"
                />
                <textarea
                  rows={2}
                  value={newThesis}
                  onChange={(e) => setNewThesis(e.target.value)}
                  placeholder="Pregunta central o tesis a investigar..."
                  className="w-full px-3 py-2 text-base bg-[#FFFDF9] dark:bg-stone-900 border border-[#CBBBA0] dark:border-stone-700 rounded-md text-stone-900 dark:text-stone-100"
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setCreatingTopic(false)}
                    className="px-3 py-1.5 text-sm font-medium text-stone-700 dark:text-stone-400 hover:text-stone-900"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-3.5 py-1.5 text-sm font-semibold bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 rounded-md"
                  >
                    Crear Cuaderno
                  </button>
                </div>
              </form>
            )}

            <div className="divide-y divide-[#E7DCC8] dark:divide-stone-800">
              {topics.map((topic) => {
                const active = activeTopic?.id === topic.id;
                return (
                  <div
                    key={topic.id}
                    className={`py-3.5 flex items-start justify-between gap-2 transition-colors ${
                      active ? 'bg-[#FCEFD5] dark:bg-[#26211C]/80 -mx-2 px-2.5 rounded-lg' : ''
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedTopicId(topic.id)}
                      className="text-left flex-1 min-w-0"
                    >
                      <p className="text-base font-semibold text-stone-900 dark:text-stone-100">
                        {topic.title}
                      </p>
                      <p className="text-sm text-stone-600 dark:text-stone-400 mt-0.5">
                        {topic.category} · {topic.linkedReferences.length} pasajes
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteTopic(topic.id)}
                      aria-label="Eliminar estudio temático"
                      className="text-stone-400 hover:text-red-600 p-1.5"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                );
              })}
            </div>
          </aside>

          {/* Right Topical Research Workspace */}
          <article className="lg:col-span-8 border border-[#D8CBB3] dark:border-stone-700 bg-[#FFFDF9] dark:bg-[#1D1A17] rounded-xl shadow-xs p-6 sm:p-8 print-only-content">
            {activeTopic ? (
              <div className="space-y-6">
                <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-[#E7DCC8] dark:border-stone-800">
                  <div>
                    <div className="text-sm font-medium text-[#7C5A34] dark:text-amber-400">
                      {activeTopic.category}
                    </div>
                    <h2 className="font-serif text-2xl sm:text-3xl font-bold text-stone-900 dark:text-stone-100 mt-1">
                      {activeTopic.title}
                    </h2>
                    <p className="text-base text-stone-600 dark:text-stone-400 mt-1.5">
                      {activeTopic.subtitle}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 no-print">
                    <button
                      type="button"
                      disabled={synthesizing}
                      onClick={handleSynthesizeTopicWithAi}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-semibold bg-[#78350F] hover:bg-[#5c280b] dark:bg-amber-600 dark:hover:bg-amber-700 text-white rounded-md transition-colors disabled:opacity-50 whitespace-nowrap shrink-0"
                    >
                      {synthesizing ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Sparkles className="w-4 h-4" />
                      )}
                      Profundizar con IA
                    </button>
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-semibold border border-[#CBBBA0] dark:border-stone-700 bg-[#FAF5EA] dark:bg-stone-800/70 text-stone-800 dark:text-stone-200 rounded-md hover:bg-[#EFE4CF] dark:hover:bg-stone-800 whitespace-nowrap shrink-0"
                    >
                      <Printer className="w-4 h-4" />
                      Imprimir
                    </button>
                  </div>
                </div>

                {/* Editable Thesis & Notes */}
                <div className="space-y-5">
                  <div>
                    <label className="block text-sm font-semibold text-stone-700 dark:text-stone-300 mb-1.5">
                      Tesis o Pregunta Rectora
                    </label>
                    <textarea
                      rows={2}
                      value={activeTopic.thesis}
                      onChange={(e) =>
                        onSaveTopic({
                          ...activeTopic,
                          thesis: e.target.value,
                          updatedAt: new Date().toISOString(),
                        })
                      }
                      className="w-full px-3.5 py-2.5 text-base font-serif italic bg-[#FAF5EA] dark:bg-stone-900 border border-[#CBBBA0] dark:border-stone-700 rounded-lg text-stone-900 dark:text-stone-100"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-stone-700 dark:text-stone-300 mb-1.5">
                      Notas Personales de Investigación
                    </label>
                    <textarea
                      rows={6}
                      value={activeTopic.content}
                      onChange={(e) =>
                        onSaveTopic({
                          ...activeTopic,
                          content: e.target.value,
                          updatedAt: new Date().toISOString(),
                        })
                      }
                      placeholder="Desarrolla tus hallazgos exegéticos, definiciones de palabras hebreas/griegas y conclusiones..."
                      className="w-full px-3.5 py-3 text-base leading-relaxed bg-[#FAF5EA] dark:bg-stone-900 border border-[#CBBBA0] dark:border-stone-700 rounded-lg text-stone-900 dark:text-stone-100"
                    />
                  </div>
                </div>

                {/* Linked Scripture Verses */}
                <div className="space-y-3.5 pt-4 border-t border-[#E7DCC8] dark:border-stone-800">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-stone-800 dark:text-stone-200">
                      Pasajes Bíblicos Vinculados ({activeTopic.linkedReferences.length})
                    </h3>
                    <div className="flex items-center gap-2 no-print">
                      <span className="text-sm text-stone-600 dark:text-stone-400">
                        Añadir de {currentChapter.bookName} {currentChapter.chapter}:
                      </span>
                      <select
                        aria-label="Vincular versículo actual al estudio"
                        defaultValue=""
                        onChange={(e) => {
                          if (e.target.value) {
                            attachCurrentVerse(Number(e.target.value));
                            e.target.value = '';
                          }
                        }}
                        className="px-2.5 py-1.5 text-sm bg-[#FAF5EA] dark:bg-stone-900 border border-[#CBBBA0] dark:border-stone-700 rounded-md text-stone-900 dark:text-stone-100"
                      >
                        <option value="">Seleccionar versículo...</option>
                        {currentChapter.verses.map((v) => (
                          <option key={v.verse} value={v.verse}>
                            v. {v.verse}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {activeTopic.linkedReferences.length === 0 ? (
                    <p className="text-sm text-stone-600 dark:text-stone-400">
                      Vincula versículos desde el lector principal o usando el selector superior.
                    </p>
                  ) : (
                    <div className="space-y-2.5">
                      {activeTopic.linkedReferences.map((ref, idx) => (
                        <div
                          key={`${ref.reference}-${idx}`}
                          className="p-4 border border-[#C6D5EC] dark:border-stone-700 bg-[#F2F6FD] dark:bg-stone-900/60 rounded-lg flex items-start justify-between gap-3"
                        >
                          <div>
                            <button
                              type="button"
                              onClick={() => onOpenPassage(ref.bookId, ref.chapter, ref.verse)}
                              className="inline-flex items-center gap-1 text-sm font-semibold text-[#1E3A8A] dark:text-amber-400 hover:underline"
                            >
                              {ref.reference}
                              <ArrowUpRight className="w-3.5 h-3.5" />
                            </button>
                            <p className="font-serif text-base text-stone-800 dark:text-stone-200 mt-1 leading-relaxed">
                              {ref.excerpt}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              onSaveTopic({
                                ...activeTopic,
                                linkedReferences: activeTopic.linkedReferences.filter(
                                  (_, i) => i !== idx
                                ),
                                updatedAt: new Date().toISOString(),
                              })
                            }
                            aria-label="Quitar versículo vinculado"
                            className="text-stone-400 hover:text-red-600 p-1.5 no-print"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* AI Synthesis Section */}
                {synthError && (
                  <p className="text-sm text-red-600 dark:text-red-400">{synthError}</p>
                )}
                {activeTopic.aiSynthesis && (
                  <div className="p-5 border border-[#E5C185] dark:border-amber-900/60 bg-[#FCEFD5] dark:bg-amber-950/35 rounded-lg space-y-2.5">
                    <div className="flex items-center gap-2 text-sm font-bold text-[#9A3412] dark:text-amber-400 pb-2.5 border-b border-[#E5C185]/70 dark:border-amber-900/50">
                      <BookMarked className="w-4 h-4" />
                      Síntesis Teológica e Intertextual Asistida por IA
                    </div>
                    <MarkdownProse content={activeTopic.aiSynthesis} />
                  </div>
                )}
              </div>
            ) : (
              <p className="text-base text-stone-600 dark:text-stone-400">
                Crea tu primer estudio temático para organizar investigaciones bíblicas en profundidad.
              </p>
            )}
          </article>
        </div>
      ) : (
        /* Verse Comments Archive */
        <section className="border border-[#D8CBB3] dark:border-stone-700 bg-[#FFFDF9] dark:bg-[#1D1A17] rounded-xl shadow-xs p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-stone-500 dark:text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar por cita, palabra clave o título..."
                className="w-full pl-10 pr-3.5 py-2.5 text-base bg-[#FAF5EA] dark:bg-stone-900 border border-[#CBBBA0] dark:border-stone-700 rounded-lg text-stone-900 dark:text-stone-100"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1 p-1 bg-[#E9DEC8] dark:bg-stone-900 rounded-lg">
              {['ALL', 'Exégesis', 'Promesa', 'Historia', 'Aplicación', 'Homilética'].map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCategoryFilter(c)}
                  className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    categoryFilter === c
                      ? 'bg-[#FFFDF9] dark:bg-stone-800 text-stone-900 dark:text-stone-100 shadow-xs'
                      : 'text-stone-700 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100'
                  }`}
                >
                  {c === 'ALL' ? 'Todas' : c}
                </button>
              ))}
            </div>
          </div>

          {filteredNotes.length === 0 ? (
            <div className="py-12 text-center text-base text-stone-600 dark:text-stone-400">
              No hay comentarios que coincidan con tu búsqueda. Abre cualquier pasaje en el Estudio Bíblico para añadir notas personalizadas.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredNotes.map((n) => (
                <div
                  key={n.id}
                  className="p-5 border border-[#DFD2BA] dark:border-stone-700 bg-[#FAF4E8] dark:bg-stone-900/60 rounded-lg flex flex-col justify-between space-y-3"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenPassage(n.bookId, n.chapter, n.verse)}
                        className="inline-flex items-center gap-1 text-sm font-semibold text-[#78350F] dark:text-amber-400 hover:underline"
                      >
                        {n.reference}
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                      <span className="text-xs font-semibold text-[#7C5A34] dark:text-stone-400">
                        {n.category}
                      </span>
                    </div>

                    <h3 className="font-serif text-xl sm:text-2xl font-bold text-stone-900 dark:text-stone-100">
                      {n.title}
                    </h3>

                    <p className="text-sm italic font-serif text-stone-700 dark:text-stone-400 line-clamp-2">
                      “{n.verseText}”
                    </p>

                    <p className="text-base leading-relaxed text-stone-800 dark:text-stone-300 whitespace-pre-line">
                      {n.content}
                    </p>
                  </div>

                  <div className="pt-2.5 border-t border-[#E2D4BC] dark:border-stone-800 flex items-center justify-between text-xs text-stone-600 dark:text-stone-400">
                    <span>{new Date(n.updatedAt).toLocaleDateString('es-ES')}</span>
                    <button
                      type="button"
                      onClick={() => onDeleteNote(n.id)}
                      className="text-stone-500 hover:text-red-600 inline-flex items-center gap-1 font-medium"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Eliminar
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
};
