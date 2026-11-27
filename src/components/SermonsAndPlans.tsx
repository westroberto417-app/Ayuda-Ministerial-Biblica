import React, { useState, useEffect } from 'react';
import {
  FileText,
  Printer,
  Plus,
  Sparkles,
  Loader2,
  CheckSquare,
  Square,
  ArrowUpRight,
  Trash2,
  Clock,
  Users,
} from 'lucide-react';
import { ActiveResearchSession, ReadingPlan, SermonOutline } from '../types/bible';
import { READING_PLANS } from '../data/manuscriptsAndAtlas';
import { BIBLE_BOOKS } from '../data/bibleBooks';

interface SermonsAndPlansProps {
  activeResearch: ActiveResearchSession | null;
  sermons: SermonOutline[];
  onSaveSermon: (sermon: SermonOutline) => void;
  onDeleteSermon: (id: string) => void;
  completedReadings: string[];
  onToggleReading: (key: string) => void;
  onOpenPassage: (bookId: string, chapter: number) => void;
}

const DURATION_OPTIONS = [
  '15 minutos (Devocional breve)',
  '30 minutos (Estudio o grupo pequeño)',
  '45 minutos (Sermón congregacional)',
  '60 minutos (Conferencia profunda)',
];

const AUDIENCE_OPTIONS = [
  'Toda la congregación (Público general)',
  'Jóvenes y universitarios',
  'Matrimonios y familias',
  'Nuevos creyentes / Buscadores',
  'Líderes y maestros',
  'Adultos mayores',
];

const STYLE_OPTIONS = [
  'Práctico para la vida diaria',
  'Expositivo claro paso a paso',
  'Basado en costumbres hebreas',
  'Evangelístico y de esperanza',
];

export const SermonsAndPlans: React.FC<SermonsAndPlansProps> = ({
  activeResearch,
  sermons,
  onSaveSermon,
  onDeleteSermon,
  completedReadings,
  onToggleReading,
  onOpenPassage,
}) => {
  const [subTab, setSubTab] = useState<'sermones' | 'planes'>('sermones');
  const [selectedSermonId, setSelectedSermonId] = useState<string>(sermons[0]?.id ?? '');
  const [editing, setEditing] = useState(false);

  // Tailored AI Sermon Generator Form
  const [aiBookId, setAiBookId] = useState(activeResearch?.primaryPassage.bookId || 'psa');
  const [aiChapter, setAiChapter] = useState(activeResearch?.primaryPassage.chapter || 23);
  const [aiTheme, setAiTheme] = useState(activeResearch?.query || '');
  const [duration, setDuration] = useState(DURATION_OPTIONS[2]);
  const [audience, setAudience] = useState(AUDIENCE_OPTIONS[0]);
  const [style, setStyle] = useState(STYLE_OPTIONS[2]);
  const [includeHebrewCustoms, setIncludeHebrewCustoms] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [genError, setGenError] = useState<string | null>(null);

  // Sync defaults whenever activeResearch updates from Inicio
  useEffect(() => {
    if (activeResearch) {
      setAiBookId(activeResearch.primaryPassage?.bookId || 'psa');
      setAiChapter(activeResearch.primaryPassage?.chapter || 23);
      setAiTheme(activeResearch.title || activeResearch.query);
    }
  }, [activeResearch?.id]);

  // Editor state
  const [draft, setDraft] = useState<SermonOutline | null>(null);
  const [selectedPlan, setSelectedPlan] = useState<ReadingPlan>(READING_PLANS[0]);

  const activeSermon =
    sermons.find((s) => s.id === selectedSermonId) ?? sermons[0] ?? null;

  const startNewSermon = () => {
    const newOutline: SermonOutline = {
      id: `sermon-${Date.now()}`,
      title: activeResearch ? `Sermón: ${activeResearch.title}` : 'Nuevo Bosquejo Expositivo',
      passage: activeResearch ? activeResearch.primaryPassage.reference : 'Génesis 1:1–5',
      bookId: activeResearch ? activeResearch.primaryPassage.bookId : 'gen',
      chapter: activeResearch ? activeResearch.primaryPassage.chapter : 1,
      occasion: `${audience} · ${duration}`,
      centralProposition: activeResearch?.hiddenTruth || '',
      introduction: '',
      points: [
        {
          heading: '1. Primer punto expositivo',
          subpoints: ['Subpunto textual'],
          illustration: '',
        },
      ],
      conclusion: '',
      isCustom: true,
      createdAt: new Date().toISOString(),
    };
    setDraft(newOutline);
    setEditing(true);
  };

  const generateTailoredSermon = async (overrides?: {
    theme?: string;
    duration?: string;
    audience?: string;
  }) => {
    const book = BIBLE_BOOKS.find((b) => b.id === aiBookId) ?? BIBLE_BOOKS[0];
    const usedTheme = overrides?.theme ?? aiTheme;
    const usedDuration = overrides?.duration ?? duration;
    const usedAudience = overrides?.audience ?? audience;

    setGenerating(true);
    setGenError(null);
    try {
      const hebrewContext =
        includeHebrewCustoms && activeResearch?.hebrewCustoms
          ? `${activeResearch.hebrewCustoms.title}: ${activeResearch.hebrewCustoms.everydayPractice} (${activeResearch.hebrewCustoms.biblicalSignificance})`
          : '';

      const res = await fetch('/api/ai/sermon', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(25000),
        body: JSON.stringify({
          reference: `${book.name} ${aiChapter}`,
          theme: usedTheme || activeResearch?.query || `${book.name} ${aiChapter}`,
          duration: usedDuration,
          audience: usedAudience,
          style,
          occasion: `${usedAudience} · ${usedDuration}`,
          passageText: activeResearch?.summary || '',
          hebrewContext,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'No se pudo generar el bosquejo.');

      const generated: SermonOutline = {
        id: `sermon-${Date.now()}`,
        title: data.title || usedTheme || `Exposición de ${book.name} ${aiChapter}`,
        passage: data.passage || `${book.name} ${aiChapter}`,
        bookId: book.id,
        chapter: aiChapter,
        occasion: `${usedAudience} · ${usedDuration}`,
        centralProposition: data.centralProposition || '',
        introduction: data.introduction || '',
        points: Array.isArray(data.points) ? data.points : [],
        conclusion: data.conclusion || '',
        isCustom: true,
        createdAt: new Date().toISOString(),
      };
      onSaveSermon(generated);
      setSelectedSermonId(generated.id);
      setEditing(false);
    } catch (err) {
      setGenError(err instanceof Error ? err.message : 'Error generando bosquejo IA.');
    } finally {
      setGenerating(false);
    }
  };

  const saveDraft = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft) return;
    onSaveSermon(draft);
    setSelectedSermonId(draft.id);
    setEditing(false);
    setDraft(null);
  };

  const selectedBookForAi = BIBLE_BOOKS.find((b) => b.id === aiBookId) ?? BIBLE_BOOKS[0];

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="border border-[#D8CBB3] dark:border-stone-700 bg-[#FFFDF9] dark:bg-[#1D1A17] rounded-xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs no-print">
        <div>
          <div className="text-sm text-stone-600 dark:text-stone-400">
            Ministerio de la Palabra · Bosquejos a Medida por Tiempo y Público
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-stone-900 dark:text-stone-100 mt-1">
            Sermones, Bosquejos y Planes de Lectura
          </h1>
        </div>

        <div className="flex items-center gap-1.5 p-1.5 bg-[#E9DEC8] dark:bg-stone-900 rounded-lg self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setSubTab('sermones')}
            className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
              subTab === 'sermones'
                ? 'bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100 shadow-xs font-semibold'
                : 'text-stone-700 dark:text-stone-300 hover:text-stone-950'
            }`}
          >
            Sermones y Bosquejos ({sermons.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('planes')}
            className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
              subTab === 'planes'
                ? 'bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100 shadow-xs font-semibold'
                : 'text-stone-700 dark:text-stone-300 hover:text-stone-950'
            }`}
          >
            Planes de Lectura
          </button>
        </div>
      </section>

      {subTab === 'sermones' ? (
        <div className="space-y-6">
          {/* Suggested Sermon Angles from Active Research on Inicio */}
          {activeResearch && (
            <section className="rounded-xl border border-[#BFD0EE] dark:border-blue-800/60 bg-gradient-to-r from-[#E9F0FC] to-[#FFFDF9] dark:from-[#172033] dark:to-[#1D1A17] p-6 space-y-4 shadow-xs no-print">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-wide text-[#1E3A8A] dark:text-blue-400">
                    Bosquejos Sugeridos sobre tu Investigación Activa
                  </p>
                  <h2 className="font-serif text-2xl sm:text-3xl font-bold text-stone-900 dark:text-stone-100 mt-0.5">
                    Tema: “{activeResearch.query}” ({activeResearch.primaryPassage?.reference || 'Pasaje clave'})
                  </h2>
                </div>
                <span className="text-sm text-stone-700 dark:text-stone-300">
                  Elige una sugerencia o personaliza tiempo y público abajo
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {(activeResearch.suggestedSermonAngles || []).map((angle, idx) => (
                  <div
                    key={idx}
                    className="p-4 sm:p-5 rounded-lg border border-[#CEDBF2] dark:border-stone-700 bg-white dark:bg-stone-900 flex flex-col justify-between gap-3.5"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs font-medium text-[#1E3A8A] dark:text-blue-400">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" />
                          {angle.durationLabel}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Users className="w-3.5 h-3.5" />
                          {angle.targetAudience}
                        </span>
                      </div>
                      <h3 className="font-serif text-xl font-bold text-stone-900 dark:text-stone-100 leading-snug">
                        {angle.title}
                      </h3>
                      <p className="text-sm text-stone-700 dark:text-stone-300 leading-relaxed">
                        {angle.focus}
                      </p>
                    </div>

                    <button
                      type="button"
                      disabled={generating}
                      onClick={() => {
                        setAiTheme(angle.title);
                        setDuration(angle.durationLabel);
                        setAudience(angle.targetAudience);
                        generateTailoredSermon({
                          theme: `${angle.title} — ${angle.focus}`,
                          duration: angle.durationLabel,
                          audience: angle.targetAudience,
                        });
                      }}
                      className="w-full inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 text-sm font-semibold bg-[#1E3A8A] hover:bg-[#172e6e] dark:bg-blue-600 text-white rounded-md transition-colors disabled:opacity-50"
                    >
                      {generating ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Sparkles className="w-4 h-4" />
                      )}
                      Crear este Bosquejo
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Library & Customizer */}
            <aside className="lg:col-span-4 space-y-4 no-print">
              {/* Tailored AI Sermon Builder with Time, Audience & Style */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  generateTailoredSermon();
                }}
                className="border border-[#E6CFC0] dark:border-amber-900/50 bg-[#FDF8F2] dark:bg-[#221B17] rounded-xl p-5 space-y-3.5 shadow-xs"
              >
                <div className="flex items-center gap-2 text-sm font-semibold text-[#9A3412] dark:text-amber-400">
                  <Sparkles className="w-4 h-4" />
                  Generador de Bosquejo a Medida
                </div>
                <p className="text-sm text-stone-700 dark:text-stone-300">
                  Ajusta el pasaje, duración disponible, público específico y costumbres hebreas.
                </p>

                <div className="grid grid-cols-2 gap-2">
                  <select
                    aria-label="Libro para bosquejo"
                    value={aiBookId}
                    onChange={(e) => {
                      setAiBookId(e.target.value);
                      setAiChapter(1);
                    }}
                    className="px-3 py-2 text-sm bg-white dark:bg-stone-900 border border-[#DFC4B2] dark:border-stone-700 rounded-md text-stone-900 dark:text-stone-100"
                  >
                    {BIBLE_BOOKS.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name}
                      </option>
                    ))}
                  </select>
                  <select
                    aria-label="Capítulo para bosquejo"
                    value={aiChapter}
                    onChange={(e) => setAiChapter(Number(e.target.value))}
                    className="px-3 py-2 text-sm font-mono tabular-nums bg-white dark:bg-stone-900 border border-[#DFC4B2] dark:border-stone-700 rounded-md text-stone-900 dark:text-stone-100"
                  >
                    {Array.from({ length: selectedBookForAi.chapters }, (_, i) => i + 1).map((c) => (
                      <option key={c} value={c}>
                        Cap. {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-stone-700 dark:text-stone-300 mb-1">
                    Tema o enfoque del sermón
                  </label>
                  <input
                    type="text"
                    value={aiTheme}
                    onChange={(e) => setAiTheme(e.target.value)}
                    placeholder="Ej: El perdón que sana, Salmo 23..."
                    className="w-full px-3 py-2 text-sm bg-white dark:bg-stone-900 border border-[#DFC4B2] dark:border-stone-700 rounded-md text-stone-900 dark:text-stone-100"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-stone-700 dark:text-stone-300 mb-1">
                    Tiempo / Duración
                  </label>
                  <select
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white dark:bg-stone-900 border border-[#DFC4B2] dark:border-stone-700 rounded-md text-stone-900 dark:text-stone-100"
                  >
                    {DURATION_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-stone-700 dark:text-stone-300 mb-1">
                    Público específico
                  </label>
                  <select
                    value={audience}
                    onChange={(e) => setAudience(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white dark:bg-stone-900 border border-[#DFC4B2] dark:border-stone-700 rounded-md text-stone-900 dark:text-stone-100"
                  >
                    {AUDIENCE_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-stone-700 dark:text-stone-300 mb-1">
                    Estilo de enseñanza
                  </label>
                  <select
                    value={style}
                    onChange={(e) => setStyle(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white dark:bg-stone-900 border border-[#DFC4B2] dark:border-stone-700 rounded-md text-stone-900 dark:text-stone-100"
                  >
                    {STYLE_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                <label className="flex items-center gap-2 text-sm text-stone-800 dark:text-stone-200 cursor-pointer pt-1">
                  <input
                    type="checkbox"
                    checked={includeHebrewCustoms}
                    onChange={(e) => setIncludeHebrewCustoms(e.target.checked)}
                    className="rounded border-stone-300"
                  />
                  Incluir costumbres hebreas antiguas
                </label>

                {genError && <p className="text-sm text-red-600 dark:text-red-400">{genError}</p>}

                <button
                  type="submit"
                  disabled={generating}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold bg-[#9A3412] hover:bg-[#7c290d] dark:bg-amber-600 dark:hover:bg-amber-700 text-white rounded-md transition-colors disabled:opacity-50"
                >
                  {generating ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <FileText className="w-4 h-4" />
                  )}
                  {generating ? 'Preparando bosquejo...' : 'Generar Bosquejo Adaptado'}
                </button>
              </form>

              {/* Saved Sermon Outlines List */}
              <div className="border border-[#D8CBB3] dark:border-stone-700 bg-[#FFFDF9] dark:bg-[#1D1A17] rounded-xl p-5 space-y-3 shadow-xs">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-stone-900 dark:text-stone-100">
                    Biblioteca de Bosquejos
                  </h2>
                  <button
                    type="button"
                    onClick={startNewSermon}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs sm:text-sm font-medium bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 rounded-md hover:opacity-90"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Manual
                  </button>
                </div>

                <div className="divide-y divide-[#E6DAC2] dark:divide-stone-800">
                  {sermons.map((s) => {
                    const active = activeSermon?.id === s.id && !editing;
                    return (
                      <div
                        key={s.id}
                        className={`py-3 flex items-start justify-between gap-2 ${
                          active ? 'bg-[#FBF0DA] dark:bg-[#2A2218] -mx-2 px-2.5 rounded-md' : ''
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedSermonId(s.id);
                            setEditing(false);
                          }}
                          className="text-left flex-1 min-w-0"
                        >
                          <p className="text-base font-medium text-stone-900 dark:text-stone-100 truncate">
                            {s.title}
                          </p>
                          <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-400 mt-0.5 truncate">
                            {s.passage} · {s.occasion}
                          </p>
                        </button>
                        {s.isCustom && (
                          <button
                            type="button"
                            onClick={() => onDeleteSermon(s.id)}
                            aria-label="Eliminar sermón"
                            className="text-stone-500 hover:text-red-600 p-1"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </aside>

            {/* Right Sermon Reader / Editor */}
            <article className="lg:col-span-8 border border-[#D8CBB3] dark:border-stone-700 bg-[#FFFDF9] dark:bg-[#1D1A17] rounded-xl p-6 sm:p-8 shadow-xs print-only-content">
              {editing && draft ? (
                <form onSubmit={saveDraft} className="space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-[#E6DAC2] dark:border-stone-800">
                    <h2 className="font-serif text-2xl sm:text-3xl font-bold text-stone-900 dark:text-stone-100">
                      Editor de Sermón
                    </h2>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setEditing(false);
                          setDraft(null);
                        }}
                        className="px-3.5 py-2 text-sm border border-[#D8CBB3] dark:border-stone-700 rounded-md text-stone-700 dark:text-stone-300"
                      >
                        Cancelar
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-2 text-sm font-semibold bg-[#9A3412] text-white rounded-md"
                      >
                        Guardar Bosquejo
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-stone-600 dark:text-stone-400 mb-1">Título del Sermón</label>
                      <input
                        type="text"
                        value={draft.title}
                        onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                        className="w-full px-3.5 py-2 text-base bg-[#FAF5EA] dark:bg-stone-900 border border-[#CBBBA0] dark:border-stone-700 rounded-md"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-stone-600 dark:text-stone-400 mb-1">Pasaje Base</label>
                      <input
                        type="text"
                        value={draft.passage}
                        onChange={(e) => setDraft({ ...draft, passage: e.target.value })}
                        className="w-full px-3.5 py-2 text-base bg-[#FAF5EA] dark:bg-stone-900 border border-[#CBBBA0] dark:border-stone-700 rounded-md"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-stone-600 dark:text-stone-400 mb-1">Proposición Central</label>
                    <textarea
                      rows={2}
                      value={draft.centralProposition}
                      onChange={(e) => setDraft({ ...draft, centralProposition: e.target.value })}
                      className="w-full px-3.5 py-2 text-base bg-[#FAF5EA] dark:bg-stone-900 border border-[#CBBBA0] dark:border-stone-700 rounded-md"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-stone-600 dark:text-stone-400 mb-1">Introducción</label>
                    <textarea
                      rows={3}
                      value={draft.introduction}
                      onChange={(e) => setDraft({ ...draft, introduction: e.target.value })}
                      className="w-full px-3.5 py-2 text-base bg-[#FAF5EA] dark:bg-stone-900 border border-[#CBBBA0] dark:border-stone-700 rounded-md"
                    />
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <label className="text-sm font-semibold text-stone-800 dark:text-stone-200">
                        Divisiones del Bosquejo
                      </label>
                      <button
                        type="button"
                        onClick={() =>
                          setDraft({
                            ...draft,
                            points: [
                              ...draft.points,
                              {
                                heading: `${draft.points.length + 1}. Nuevo punto`,
                                subpoints: [''],
                                illustration: '',
                              },
                            ],
                          })
                        }
                        className="text-sm font-semibold text-[#9A3412] dark:text-amber-400 hover:underline"
                      >
                        + Añadir punto
                      </button>
                    </div>

                    {draft.points.map((pt, idx) => (
                      <div
                        key={idx}
                        className="p-3.5 border border-[#DFD2BA] dark:border-stone-800 rounded-lg space-y-2"
                      >
                        <input
                          type="text"
                          value={pt.heading}
                          onChange={(e) => {
                            const next = [...draft.points];
                            next[idx] = { ...pt, heading: e.target.value };
                            setDraft({ ...draft, points: next });
                          }}
                          className="w-full px-3 py-2 text-base font-medium bg-[#FAF5EA] dark:bg-stone-900 border border-[#CBBBA0] dark:border-stone-700 rounded"
                        />
                        <textarea
                          rows={2}
                          placeholder="Subpuntos (uno por línea)"
                          value={pt.subpoints.join('\n')}
                          onChange={(e) => {
                            const next = [...draft.points];
                            next[idx] = { ...pt, subpoints: e.target.value.split('\n') };
                            setDraft({ ...draft, points: next });
                          }}
                          className="w-full px-3 py-2 text-sm bg-[#FAF5EA] dark:bg-stone-900 border border-[#CBBBA0] dark:border-stone-700 rounded"
                        />
                        <input
                          type="text"
                          placeholder="Ilustración o aplicación"
                          value={pt.illustration}
                          onChange={(e) => {
                            const next = [...draft.points];
                            next[idx] = { ...pt, illustration: e.target.value };
                            setDraft({ ...draft, points: next });
                          }}
                          className="w-full px-3 py-2 text-sm bg-[#FAF5EA] dark:bg-stone-900 border border-[#CBBBA0] dark:border-stone-700 rounded"
                        />
                      </div>
                    ))}
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-stone-600 dark:text-stone-400 mb-1">Conclusión y Llamado</label>
                    <textarea
                      rows={3}
                      value={draft.conclusion}
                      onChange={(e) => setDraft({ ...draft, conclusion: e.target.value })}
                      className="w-full px-3.5 py-2 text-base bg-[#FAF5EA] dark:bg-stone-900 border border-[#CBBBA0] dark:border-stone-700 rounded-md"
                    />
                  </div>
                </form>
              ) : activeSermon ? (
                <div className="space-y-6">
                  <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-[#E6DAC2] dark:border-stone-800">
                    <div>
                      <div className="text-sm text-stone-600 dark:text-stone-400">
                        {activeSermon.passage} · {activeSermon.occasion}
                      </div>
                      <h2 className="font-serif text-3xl sm:text-4xl font-bold text-stone-900 dark:text-stone-100 mt-1">
                        {activeSermon.title}
                      </h2>
                    </div>

                    <div className="flex items-center gap-2 no-print">
                      <button
                        type="button"
                        onClick={() => onOpenPassage(activeSermon.bookId, activeSermon.chapter)}
                        className="inline-flex items-center gap-1 px-3.5 py-2 text-sm font-medium border border-[#D8CBB3] dark:border-stone-700 bg-[#FAF5EA] dark:bg-stone-900 rounded-md hover:bg-[#F1E6D0] dark:hover:bg-stone-800"
                      >
                        Abrir Texto
                        <ArrowUpRight className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setDraft(activeSermon);
                          setEditing(true);
                        }}
                        className="px-3.5 py-2 text-sm font-medium border border-[#D8CBB3] dark:border-stone-700 bg-[#FAF5EA] dark:bg-stone-900 rounded-md hover:bg-[#F1E6D0] dark:hover:bg-stone-800"
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        onClick={() => window.print()}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-semibold bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 rounded-md hover:opacity-90"
                      >
                        <Printer className="w-4 h-4" />
                        Imprimir / PDF
                      </button>
                    </div>
                  </div>

                  {activeSermon.centralProposition && (
                    <div className="p-5 bg-[#FCEFD7] dark:bg-amber-950/35 border border-[#E6C48B] dark:border-amber-800/50 rounded-lg">
                      <p className="text-xs font-semibold uppercase tracking-wide text-[#9A3412] dark:text-amber-400">
                        Idea Central del Mensaje
                      </p>
                      <p className="font-serif text-xl italic text-stone-900 dark:text-stone-100 mt-1.5 leading-snug">
                        {activeSermon.centralProposition}
                      </p>
                    </div>
                  )}

                  <div>
                    <h3 className="text-sm font-semibold text-stone-600 dark:text-stone-400 mb-2">
                      Introducción Contextual
                    </h3>
                    <p className="text-base leading-relaxed text-stone-800 dark:text-stone-200">
                      {activeSermon.introduction}
                    </p>
                  </div>

                  <div className="space-y-5">
                    <h3 className="text-sm font-semibold text-stone-600 dark:text-stone-400">
                      Desarrollo del Bosquejo
                    </h3>
                    {activeSermon.points.map((pt, idx) => (
                      <div
                        key={idx}
                        className="pb-5 border-b border-[#E6DAC2] dark:border-stone-800 last:border-b-0 space-y-2.5"
                      >
                        <h4 className="font-serif text-2xl font-bold text-stone-900 dark:text-stone-100">
                          {pt.heading}
                        </h4>
                        <ul className="list-disc pl-5 space-y-1.5 text-base text-stone-800 dark:text-stone-200">
                          {pt.subpoints.filter(Boolean).map((sub, si) => (
                            <li key={si}>{sub}</li>
                          ))}
                        </ul>
                        {pt.illustration && (
                          <div className="mt-2 p-3.5 rounded-lg bg-[#ECF5EE] dark:bg-emerald-950/30 border border-[#C5DEC9] dark:border-emerald-900/40 text-sm text-stone-800 dark:text-stone-200 italic">
                            <strong className="not-italic text-[#14532D] dark:text-emerald-400">
                              Ejemplo / Costumbre bíblica:{' '}
                            </strong>
                            {pt.illustration}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>

                  <div className="p-4 sm:p-5 rounded-lg bg-[#F2F6FD] dark:bg-[#171F2E] border border-[#C7D6F5] dark:border-blue-900/50">
                    <h3 className="text-sm font-semibold text-[#1E3A8A] dark:text-blue-400 mb-1.5">
                      Conclusión y Aplicación Práctica
                    </h3>
                    <p className="text-base leading-relaxed text-stone-800 dark:text-stone-200">
                      {activeSermon.conclusion}
                    </p>
                  </div>
                </div>
              ) : null}
            </article>
          </div>
        </div>
      ) : (
        /* Reading Plans View */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 space-y-3">
            {READING_PLANS.map((plan) => {
              const doneCount = plan.readings.filter((r) =>
                completedReadings.includes(`${plan.id}-${r.day}`)
              ).length;
              const pct = Math.round((doneCount / plan.readings.length) * 100);
              const active = selectedPlan.id === plan.id;

              return (
                <button
                  key={plan.id}
                  type="button"
                  onClick={() => setSelectedPlan(plan)}
                  className={`w-full text-left p-5 rounded-xl border transition-colors shadow-xs ${
                    active
                      ? 'bg-[#FCF3E1] dark:bg-[#271E14] border-[#9A3412] dark:border-amber-500'
                      : 'bg-[#FFFDF9] dark:bg-[#1D1A17] border-[#D8CBB3] dark:border-stone-700 hover:border-[#B45309]'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs sm:text-sm text-stone-600 dark:text-stone-400">
                    <span>{plan.durationDays} sesiones</span>
                    <span className="font-mono tabular-nums font-semibold text-[#9A3412] dark:text-amber-400">{pct}%</span>
                  </div>
                  <h3 className="font-serif text-2xl font-bold text-stone-900 dark:text-stone-100 mt-1">
                    {plan.title}
                  </h3>
                  <p className="text-sm text-stone-700 dark:text-stone-300 mt-1.5 leading-relaxed">
                    {plan.description}
                  </p>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-8 border border-[#D8CBB3] dark:border-stone-700 bg-[#FFFDF9] dark:bg-[#1D1A17] rounded-xl p-6 sm:p-8 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#E6DAC2] dark:border-stone-800">
              <div>
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-stone-900 dark:text-stone-100">
                  {selectedPlan.title}
                </h2>
                <p className="text-sm text-stone-600 dark:text-stone-400 mt-1">
                  Marca cada lectura completada y abre el capítulo directamente con notas claras.
                </p>
              </div>
              <span className="font-mono tabular-nums text-base font-semibold text-[#9A3412] dark:text-amber-400">
                {
                  selectedPlan.readings.filter((r) =>
                    completedReadings.includes(`${selectedPlan.id}-${r.day}`)
                  ).length
                }{' '}
                / {selectedPlan.readings.length} completados
              </span>
            </div>

            <div className="divide-y divide-[#E6DAC2] dark:divide-stone-800 mt-2">
              {selectedPlan.readings.map((item) => {
                const key = `${selectedPlan.id}-${item.day}`;
                const done = completedReadings.includes(key);
                return (
                  <div key={key} className="py-4 flex items-center justify-between gap-4">
                    <button
                      type="button"
                      onClick={() => onToggleReading(key)}
                      className="flex items-center gap-3 text-left flex-1 min-w-0"
                    >
                      {done ? (
                        <CheckSquare className="w-5 h-5 text-[#9A3412] dark:text-amber-400 shrink-0" />
                      ) : (
                        <Square className="w-5 h-5 text-stone-400 shrink-0" />
                      )}
                      <div>
                        <p
                          className={`text-base font-medium ${
                            done
                              ? 'line-through text-stone-400 dark:text-stone-500'
                              : 'text-stone-900 dark:text-stone-100'
                          }`}
                        >
                          {item.title}
                        </p>
                        <p className="text-xs sm:text-sm font-mono text-stone-600 dark:text-stone-400">
                          {item.reference}
                        </p>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => onOpenPassage(item.bookId, item.chapter)}
                      className="inline-flex items-center gap-1 px-3.5 py-2 text-sm font-medium border border-[#D8CBB3] dark:border-stone-700 bg-[#FAF5EA] dark:bg-stone-900 rounded-md hover:bg-[#F1E6D0] dark:hover:bg-stone-800 whitespace-nowrap shrink-0"
                    >
                      Leer capítulo
                      <ArrowUpRight className="w-4 h-4" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
