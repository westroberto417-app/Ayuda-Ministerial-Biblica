import React, { useState } from 'react';
import {
  Search,
  Compass,
  BookOpen,
  BookMarked,
  Landmark,
  HelpCircle,
  ScrollText,
  ArrowRight,
  Loader2,
  BookmarkPlus,
  Sparkles,
  ExternalLink,
  CheckCircle2,
} from 'lucide-react';
import { ActiveResearchSession, AppSection, TopicalStudy } from '../types/bible';
import { HIDDEN_TRUTHS_SPOTLIGHT } from '../data/discoveryLibrary';
import { BIBLE_BOOKS } from '../data/bibleBooks';

export type DiscoverSubTab = 'diccionario' | 'glosario' | 'costumbres' | 'que_dice' | 'manuscritos' | 'entorno';

interface HomeDiscoveryHubProps {
  activeResearch: ActiveResearchSession | null;
  researchLoading: boolean;
  researchError: string | null;
  onRunOrchestratedResearch: (
    query: string,
    mode: 'tema' | 'que_dice' | 'diccionario' | 'costumbre'
  ) => Promise<void>;
  onCancelResearch?: () => void;
  onNavigateSection: (section: AppSection) => void;
  onOpenDiscoverTab: (tab: DiscoverSubTab) => void;
  onOpenPassage: (bookId: string, chapter: number, verse?: number) => void;
  onSaveTopicFromDiscovery: (topic: TopicalStudy) => void;
}

export const HomeDiscoveryHub: React.FC<HomeDiscoveryHubProps> = ({
  activeResearch,
  researchLoading,
  researchError,
  onRunOrchestratedResearch,
  onCancelResearch,
  onNavigateSection,
  onOpenDiscoverTab,
  onOpenPassage,
  onSaveTopicFromDiscovery,
}) => {
  const [searchMode, setSearchMode] = useState<'tema' | 'que_dice' | 'diccionario' | 'costumbre'>(
    'tema'
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [savedToast, setSavedToast] = useState(false);

  // Quick passage jump state inside the "Leer un pasaje" card
  const [quickBookId, setQuickBookId] = useState('psa');
  const [quickChapter, setQuickChapter] = useState(23);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;
    setSavedToast(false);
    await onRunOrchestratedResearch(q, searchMode);
  };

  const handleSaveResearchToNotebook = () => {
    if (!activeResearch) return;
    const sourcesList =
      activeResearch.sources.length > 0
        ? `\n\nFuentes consultadas:\n${activeResearch.sources
            .map((s) => `- ${s.title} (${s.uri})`)
            .join('\n')}`
        : '';

    const topic: TopicalStudy = {
      id: `topic-${Date.now()}`,
      title: activeResearch.title,
      subtitle: activeResearch.subtitle,
      category: `Investigación: ${activeResearch.query}`,
      thesis: activeResearch.hiddenTruth,
      content: `${activeResearch.summary}\n\nCostumbres Hebreas (${activeResearch.hebrewCustoms.historicalEra}):\n${activeResearch.hebrewCustoms.everydayPractice}\n\nSignificado Bíblico:\n${activeResearch.hebrewCustoms.biblicalSignificance}\n\nAplicación práctica:\n${activeResearch.lifeAnswer.dailyStep}${sourcesList}`,
      linkedReferences: (activeResearch.keyVerses || []).map((v) => ({
        reference: v.reference,
        bookId: v.bookId || activeResearch.primaryPassage.bookId,
        chapter: v.chapter || activeResearch.primaryPassage.chapter,
        verse: 1,
        excerpt: v.text,
      })),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    onSaveTopicFromDiscovery(topic);
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 3000);
  };

  const quickBook = BIBLE_BOOKS.find((b) => b.id === quickBookId) ?? BIBLE_BOOKS[0];

  return (
    <div className="space-y-10">
      {/* Hero Discovery Banner */}
      <section className="rounded-xl border border-[#D7C19C] dark:border-amber-800/50 bg-gradient-to-br from-[#F8EBD2] via-[#FFFDF7] to-[#E3ECF9] dark:from-[#2A2016] dark:via-[#1F1A16] dark:to-[#172132] p-6 sm:p-10 shadow-xs">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-5">
            <p className="text-sm font-semibold tracking-wider uppercase text-[#9A3412] dark:text-amber-400">
              Investigación Bíblica Integral y Costumbres Hebreas
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-[3.35rem] font-bold text-stone-900 dark:text-stone-100 leading-[1.1] text-balance">
              ¿Por dónde quieres empezar a explorar hoy?
            </h1>
            <p className="text-base sm:text-lg text-stone-800 dark:text-stone-200 leading-relaxed max-w-2xl">
              Escribe cualquier tema o pasaje bíblico y presiona <strong>Descubrir Ahora</strong>: buscaremos en fuentes bíblicas serias, revisaremos las costumbres hebreas antiguas y prepararemos los módulos de lectura, diccionario y sermones listos para ti.
            </p>

            {/* Accessible Universal Search Orchestrator */}
            <form onSubmit={handleSubmit} className="space-y-3 pt-1">
              <div className="flex flex-wrap items-center gap-2">
                {[
                  { id: 'tema', label: 'Tema o pasaje' },
                  { id: 'que_dice', label: '¿Qué dice la Biblia de...?' },
                  { id: 'diccionario', label: 'Diccionario claro' },
                  { id: 'costumbre', label: 'Costumbres hebreas' },
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setSearchMode(m.id as typeof searchMode)}
                    className={`px-3.5 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                      searchMode === m.id
                        ? 'bg-[#1E3A8A] text-white dark:bg-blue-600'
                        : 'bg-[#FFFDF9]/90 dark:bg-stone-800 text-stone-800 dark:text-stone-200 border border-[#D8CBB3] dark:border-stone-700 hover:bg-white'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-stone-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={
                      searchMode === 'que_dice'
                        ? 'Ej: la ansiedad, el perdón, el matrimonio, la provisión...'
                        : searchMode === 'diccionario'
                        ? 'Ej: Shalom, Pacto, Abba, Primicias...'
                        : searchMode === 'costumbre'
                        ? 'Ej: el lavamiento de pies, las bodas judías, el shabat...'
                        : 'Ej: El buen pastor, Salmo 23, el perdón, la hospitalidad...'
                    }
                    className="w-full pl-10 pr-4 py-3 text-base bg-[#FFFDF9] dark:bg-stone-900 border border-[#CBBBA0] dark:border-stone-700 rounded-lg text-stone-900 dark:text-stone-100 placeholder:text-stone-500 focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/40"
                  />
                </div>
                <button
                  type="submit"
                  disabled={!searchQuery.trim()}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 text-base font-semibold bg-[#9A3412] hover:bg-[#7c290d] dark:bg-amber-600 dark:hover:bg-amber-700 text-white rounded-lg transition-colors whitespace-nowrap shrink-0 disabled:opacity-50"
                >
                  {researchLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Sparkles className="w-4 h-4" />
                  )}
                  {researchLoading ? 'Buscando de nuevo...' : 'Descubrir Ahora'}
                </button>
              </div>
            </form>

            {researchLoading && (
              <div className="p-4 rounded-lg border border-[#BFD0EE] dark:border-blue-800/60 bg-[#EDF3FC] dark:bg-[#172033] text-sm text-stone-800 dark:text-stone-200 flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-1 flex-1 min-w-[240px]">
                  <p className="font-semibold text-[#1E3A8A] dark:text-blue-400">
                    Investigando en fuentes bíblicas oficiales y costumbres hebreas...
                  </p>
                  <p>
                    Al terminar, se actualizarán automáticamente Pasajes, Comparador, Diccionario, Costumbres Hebreas y Sermones.
                  </p>
                </div>
                {onCancelResearch && (
                  <button
                    type="button"
                    onClick={onCancelResearch}
                    className="px-3.5 py-2 text-sm font-semibold border border-[#9FB6E2] dark:border-blue-700 bg-white dark:bg-stone-900 text-[#1E3A8A] dark:text-blue-300 rounded-md hover:bg-[#E1EAF9] transition-colors whitespace-nowrap shrink-0"
                  >
                    Cancelar búsqueda
                  </button>
                )}
              </div>
            )}

            {researchError && (
              <p className="text-sm text-red-700 dark:text-red-300">{researchError}</p>
            )}
          </div>

          {/* Warm Visual Anchor */}
          <div className="lg:col-span-5">
            <div className="rounded-lg overflow-hidden border border-[#D8CBB3] dark:border-stone-800 bg-stone-900">
              <img
                src="/src/assets/images/archival_study_desk_1795475059566.jpg"
                alt="Mesa de estudio bíblico con Biblias abiertas y notas personales"
                referrerPolicy="no-referrer"
                className="w-full h-[260px] sm:h-[310px] object-cover"
              />
              <div className="p-4 bg-[#FFFDF8] dark:bg-[#1D1A17] border-t border-[#DFD2BA] dark:border-stone-800">
                <p className="font-serif italic text-lg text-stone-900 dark:text-stone-100">
                  “Lámpara es a mis pies tu palabra, y lumbrera a mi camino.”
                </p>
                <p className="text-sm font-mono text-stone-600 dark:text-stone-400 mt-1">
                  Salmos 119:105 · Reina-Valera 1960
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Orchestrated Cross-Module Research Dossier */}
        {activeResearch && (
          <div className="mt-8 pt-6 border-t border-[#DFD2BA] dark:border-stone-800">
            <div className="rounded-xl border border-[#DFD2BA] dark:border-stone-700 bg-[#FFFDF9] dark:bg-[#1D1A17] p-6 sm:p-7 space-y-6">
              {/* Header + Save Action */}
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-sm font-semibold text-[#14532D] dark:text-emerald-400">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Todos los módulos actualizados sobre: “{activeResearch.query}”</span>
                  </div>
                  <h2 className="font-serif text-3xl sm:text-4xl font-bold text-stone-900 dark:text-stone-100 mt-1">
                    {activeResearch.title}
                  </h2>
                  <p className="text-base text-stone-700 dark:text-stone-300 mt-1">
                    {activeResearch.subtitle}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleSaveResearchToNotebook}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold bg-[#14532D] hover:bg-[#0f3f22] dark:bg-emerald-700 text-white rounded-md transition-colors whitespace-nowrap shrink-0"
                >
                  <BookmarkPlus className="w-4 h-4" />
                  {savedToast ? 'Guardado en tu Cuaderno' : 'Guardar Investigación Completa'}
                </button>
              </div>

              {/* Summary & Hidden Truth */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-7 space-y-4">
                  <p className="text-base leading-relaxed text-stone-800 dark:text-stone-200">
                    {activeResearch.summary}
                  </p>

                  <div className="p-4 sm:p-5 rounded-lg bg-[#FCEFD5] dark:bg-amber-950/40 border border-[#E5C185] dark:border-amber-700/60">
                    <p className="text-sm font-semibold text-[#9A3412] dark:text-amber-400">
                      Verdad profunda poco difundida
                    </p>
                    <p className="text-base text-stone-900 dark:text-stone-100 mt-1.5 leading-relaxed">
                      {activeResearch.hiddenTruth}
                    </p>
                  </div>
                </div>

                {/* Hebrew Customs Spotlight */}
                <div className="lg:col-span-5 p-5 rounded-lg border border-[#DFC79F] dark:border-amber-800/50 bg-[#F7ECD9] dark:bg-[#271E14] space-y-3">
                  <p className="text-sm font-semibold text-[#B45309] dark:text-yellow-400">
                    Costumbres Hebreas Antiguas · {activeResearch.hebrewCustoms?.historicalEra || 'Época Bíblica'}
                  </p>
                  <h3 className="font-serif text-2xl font-bold text-stone-900 dark:text-stone-100">
                    {activeResearch.hebrewCustoms?.title || 'Contexto Histórico Hebreo'}
                  </h3>
                  <p className="text-[15px] text-stone-800 dark:text-stone-200 leading-relaxed">
                    {activeResearch.hebrewCustoms?.everydayPractice || ''}
                  </p>
                  <p className="text-sm text-stone-700 dark:text-stone-300 leading-relaxed">
                    <strong className="text-stone-900 dark:text-stone-100">Cómo ilumina la Biblia: </strong>
                    {activeResearch.hebrewCustoms?.biblicalSignificance || ''}
                  </p>
                  {activeResearch.hebrewCustoms?.hebrewTerms && activeResearch.hebrewCustoms.hebrewTerms.length > 0 && (
                    <div className="pt-2.5 border-t border-[#DFC79F] dark:border-stone-800 space-y-1.5">
                      {activeResearch.hebrewCustoms.hebrewTerms.map((ht, i) => (
                        <p key={i} className="text-sm text-stone-800 dark:text-stone-200">
                          <strong className="font-serif text-base text-stone-900 dark:text-stone-100">
                            {ht.term}
                          </strong>{' '}
                          <span className="font-mono text-xs text-stone-600 dark:text-stone-400">
                            ({ht.pronunciation})
                          </span>
                          : {ht.meaning}
                        </p>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Key Verses */}
              {activeResearch.keyVerses?.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                  {activeResearch.keyVerses.map((v, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-lg border border-[#C6D5EC] dark:border-blue-900/50 bg-[#F2F6FD] dark:bg-stone-900/60 flex flex-col justify-between gap-2.5"
                    >
                      <div>
                        <p className="font-mono text-xs font-semibold text-[#1E3A8A] dark:text-blue-400">
                          {v.reference}
                        </p>
                        <p className="font-serif text-lg text-stone-900 dark:text-stone-100 mt-1.5 leading-snug">
                          “{v.text}”
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onOpenPassage(v.bookId, v.chapter)}
                        className="text-left text-sm font-semibold text-[#9A3412] dark:text-amber-400 hover:underline"
                      >
                        Abrir en Lector y Comparador →
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* Verified Authoritative Sources from Google Search Grounding */}
              {activeResearch.sources && activeResearch.sources.length > 0 && (
                <div className="pt-3 border-t border-[#DFD2BA] dark:border-stone-800 space-y-2">
                  <p className="text-sm font-semibold text-stone-800 dark:text-stone-200">
                    Fuentes bíblicas e históricas consultadas en la web:
                  </p>
                  <div className="flex flex-wrap gap-x-4 gap-y-1.5">
                    {activeResearch.sources.map((src, idx) => (
                      <a
                        key={idx}
                        href={src.uri}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-sm text-[#1E3A8A] dark:text-blue-400 hover:underline"
                      >
                        <span>{src.title}</span>
                        <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {/* Direct Jump Bar Across All Populated Modules */}
              <div className="pt-4 border-t border-[#DFD2BA] dark:border-stone-800 flex flex-wrap items-center gap-2.5">
                <span className="text-sm font-semibold text-stone-700 dark:text-stone-300 mr-1">
                  Continuar en el módulo:
                </span>
                <button
                  type="button"
                  onClick={() =>
                    onOpenPassage(
                      activeResearch.primaryPassage?.bookId || 'psa',
                      activeResearch.primaryPassage?.chapter || 23,
                      activeResearch.primaryPassage?.verse || 1
                    )
                  }
                  className="px-3.5 py-2 text-sm font-semibold bg-[#9A3412] text-white rounded-md hover:opacity-90"
                >
                  Pasajes ({activeResearch.primaryPassage?.reference || 'Abrir pasaje'})
                </button>
                <button
                  type="button"
                  onClick={() => onNavigateSection('comparador')}
                  className="px-3.5 py-2 text-sm font-semibold bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 rounded-md hover:opacity-90"
                >
                  Comparar 4 Versiones
                </button>
                <button
                  type="button"
                  onClick={() => onOpenDiscoverTab('costumbres')}
                  className="px-3.5 py-2 text-sm font-semibold bg-[#B45309] text-white rounded-md hover:opacity-90"
                >
                  Costumbres Hebreas y Diccionario
                </button>
                <button
                  type="button"
                  onClick={() => onOpenDiscoverTab('entorno')}
                  className="px-3.5 py-2 text-sm font-semibold bg-[#14532D] text-white rounded-md hover:opacity-90"
                >
                  Imágenes del Entorno Bíblico
                </button>
                <button
                  type="button"
                  onClick={() => onNavigateSection('sermones')}
                  className="px-3.5 py-2 text-sm font-semibold bg-[#1E3A8A] text-white rounded-md hover:opacity-90"
                >
                  Bosquejos de Sermón Sugeridos
                </button>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* 6 Separated Colorful Discovery Blocks ("¿Por dónde quieres empezar?") */}
      <section className="space-y-6">
        <div>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-stone-900 dark:text-stone-100">
            Elige tu puerta de entrada
          </h2>
          <p className="text-base text-stone-700 dark:text-stone-300 mt-1">
            Cada bloque está diseñado para guiarte de manera sencilla según lo que necesites hoy.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Block 1: Buscar un Tema Específico */}
          <div className="rounded-xl border border-[#C7D6F5] dark:border-blue-900/60 bg-[#F4F7FE] dark:bg-[#171E2E] overflow-hidden flex flex-col justify-between shadow-xs">
            <div>
              <div className="h-1.5 bg-[#1E3A8A] dark:bg-blue-500" />
              <div className="p-6 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-[#1E3A8A] dark:text-blue-400">
                    01 · Estudio Guiado
                  </span>
                  <Compass className="w-5 h-5 text-[#1E3A8A] dark:text-blue-400" />
                </div>
                <h3 className="font-serif text-2xl sm:text-[1.65rem] font-bold text-stone-900 dark:text-stone-100">
                  Buscar un Tema Específico
                </h3>
                <p className="text-[15.5px] text-stone-700 dark:text-stone-300 leading-relaxed">
                  Elige cualquier asunto bíblico que quieras investigar a fondo; haz clic en uno abajo para disparar todos los módulos automáticamente.
                </p>
                <div className="pt-2 flex flex-wrap gap-2 text-sm">
                  {['El perdón', 'La paz interior', 'Las promesas de Dios'].map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => {
                        setSearchMode('tema');
                        setSearchQuery(t);
                        onRunOrchestratedResearch(t, 'tema');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="px-3 py-1.5 rounded bg-[#E0EAFC] dark:bg-blue-950/60 text-[#1E3A8A] dark:text-blue-300 font-medium hover:opacity-80"
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="px-6 py-4 bg-[#E6EEFC] dark:bg-[#1D263B] border-t border-[#C7D6F5] dark:border-blue-900/50">
              <button
                type="button"
                onClick={() => onNavigateSection('cuaderno')}
                className="w-full inline-flex items-center justify-between text-sm font-semibold text-[#1E3A8A] dark:text-blue-400 hover:underline"
              >
                Abrir Mis Estudios Temáticos
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Block 2: Leer un Pasaje Bíblico */}
          <div className="rounded-xl border border-[#EED1BA] dark:border-amber-900/60 bg-[#FDF6F0] dark:bg-[#261B16] overflow-hidden flex flex-col justify-between shadow-xs">
            <div>
              <div className="h-1.5 bg-[#9A3412] dark:bg-amber-500" />
              <div className="p-6 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-[#9A3412] dark:text-amber-400">
                    02 · Lectura y Comparación
                  </span>
                  <BookOpen className="w-5 h-5 text-[#9A3412] dark:text-amber-400" />
                </div>
                <h3 className="font-serif text-2xl sm:text-[1.65rem] font-bold text-stone-900 dark:text-stone-100">
                  Leer un Pasaje Bíblico
                </h3>
                <p className="text-[15.5px] text-stone-700 dark:text-stone-300 leading-relaxed">
                  Lee con claridad en Reina-Valera 1960, Biblia del Diario Vivir o Lenguaje Actual, y compara versiones al instante.
                </p>
                <div className="pt-2 flex items-center gap-2">
                  <select
                    aria-label="Elegir libro rápido"
                    value={quickBookId}
                    onChange={(e) => {
                      setQuickBookId(e.target.value);
                      setQuickChapter(1);
                    }}
                    className="flex-1 px-3 py-2 text-sm bg-white dark:bg-stone-900 border border-[#E3C2AA] dark:border-stone-700 rounded text-stone-900 dark:text-stone-100"
                  >
                    {BIBLE_BOOKS.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name}
                      </option>
                    ))}
                  </select>
                  <select
                    aria-label="Elegir capítulo rápido"
                    value={quickChapter}
                    onChange={(e) => setQuickChapter(Number(e.target.value))}
                    className="w-24 px-2.5 py-2 text-sm font-mono tabular-nums bg-white dark:bg-stone-900 border border-[#E3C2AA] dark:border-stone-700 rounded text-stone-900 dark:text-stone-100"
                  >
                    {Array.from({ length: quickBook.chapters }, (_, i) => i + 1).map((c) => (
                      <option key={c} value={c}>
                        Cap. {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
            <div className="px-6 py-4 bg-[#F9E9DC] dark:bg-[#31211A] border-t border-[#EED1BA] dark:border-amber-900/50 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => onOpenPassage(quickBookId, quickChapter)}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#9A3412] dark:text-amber-400 hover:underline"
              >
                Abrir {quickBook.name} {quickChapter}
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigateSection('comparador')}
                className="text-sm font-medium text-stone-700 dark:text-stone-300 hover:text-stone-900 dark:hover:text-white"
              >
                Comparar 4 Versiones
              </button>
            </div>
          </div>

          {/* Block 3: Diccionario Bíblico Claro */}
          <div className="rounded-xl border border-[#C3DEC9] dark:border-emerald-900/60 bg-[#F2F8F4] dark:bg-[#15221A] overflow-hidden flex flex-col justify-between shadow-xs">
            <div>
              <div className="h-1.5 bg-[#14532D] dark:bg-emerald-500" />
              <div className="p-6 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-[#14532D] dark:text-emerald-400">
                    03 · Palabras con Significado
                  </span>
                  <BookMarked className="w-5 h-5 text-[#14532D] dark:text-emerald-400" />
                </div>
                <h3 className="font-serif text-2xl sm:text-[1.65rem] font-bold text-stone-900 dark:text-stone-100">
                  Diccionario y Glosario Bíblico
                </h3>
                <p className="text-[15.5px] text-stone-700 dark:text-stone-300 leading-relaxed">
                  ¿Qué significa «Exégesis», «Justificación», «Jesed», «Shalom» o «Pacto»? Descubre palabras difíciles en español cotidiano.
                </p>
                <p className="text-sm font-serif italic text-stone-600 dark:text-stone-400">
                  Pasa el ratón sobre términos teológicos para ver definiciones sencillas al instante.
                </p>
              </div>
            </div>
            <div className="px-6 py-4 bg-[#E2EFE7] dark:bg-[#1A2B21] border-t border-[#C3DEC9] dark:border-emerald-900/50 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => onOpenDiscoverTab('glosario')}
                className="inline-flex items-center gap-1 text-sm font-semibold text-[#14532D] dark:text-emerald-400 hover:underline whitespace-nowrap shrink-0"
              >
                Abrir Glosario Bíblico
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onOpenDiscoverTab('diccionario')}
                className="text-sm font-medium text-stone-700 dark:text-stone-300 hover:text-stone-900 dark:hover:text-white whitespace-nowrap shrink-0"
              >
                Diccionario
              </button>
            </div>
          </div>

          {/* Block 4: Costumbres Hebreas y Curiosidades */}
          <div className="rounded-xl border border-[#EED8A1] dark:border-yellow-900/60 bg-[#FEF9EC] dark:bg-[#261F13] overflow-hidden flex flex-col justify-between shadow-xs">
            <div>
              <div className="h-1.5 bg-[#B45309] dark:bg-yellow-500" />
              <div className="p-6 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-[#B45309] dark:text-yellow-400">
                    04 · Raíces y Costumbres Hebreas
                  </span>
                  <Landmark className="w-5 h-5 text-[#B45309] dark:text-yellow-400" />
                </div>
                <h3 className="font-serif text-2xl sm:text-[1.65rem] font-bold text-stone-900 dark:text-stone-100">
                  Costumbres y Curiosidades
                </h3>
                <p className="text-[15.5px] text-stone-700 dark:text-stone-300 leading-relaxed">
                  Relatos ilustrados sobre las costumbres hebreas antiguas: cómo vestían, comían y celebraban en Israel.
                </p>
                <p className="text-sm font-serif italic text-stone-600 dark:text-stone-400">
                  Ej: ¿Por qué el pastor llevaba dos palos distintos (vara y cayado) en el Salmo 23?
                </p>
              </div>
            </div>
            <div className="px-6 py-4 bg-[#FBEFD2] dark:bg-[#322817] border-t border-[#EED8A1] dark:border-yellow-900/50">
              <button
                type="button"
                onClick={() => onOpenDiscoverTab('costumbres')}
                className="w-full inline-flex items-center justify-between text-sm font-semibold text-[#B45309] dark:text-yellow-400 hover:underline"
              >
                Ver Costumbres Hebreas e Ilustraciones
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Block 5: ¿Qué dice la Biblia acerca de...? */}
          <div className="rounded-xl border border-[#CBCFF7] dark:border-indigo-900/60 bg-[#F5F6FE] dark:bg-[#1B1B2E] overflow-hidden flex flex-col justify-between shadow-xs">
            <div>
              <div className="h-1.5 bg-[#3730A3] dark:bg-indigo-400" />
              <div className="p-6 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-[#3730A3] dark:text-indigo-400">
                    05 · Respuestas para la Vida
                  </span>
                  <HelpCircle className="w-5 h-5 text-[#3730A3] dark:text-indigo-400" />
                </div>
                <h3 className="font-serif text-2xl sm:text-[1.65rem] font-bold text-stone-900 dark:text-stone-100">
                  ¿Qué dice la Biblia acerca de...?
                </h3>
                <p className="text-[15.5px] text-stone-700 dark:text-stone-300 leading-relaxed">
                  Respuestas claras, prácticas y llenas de esperanza sobre la ansiedad, el perdón, el trabajo y la familia.
                </p>
                <div className="pt-1 flex flex-wrap gap-2 text-sm">
                  {['Ansiedad', 'Perdonar', 'Decisiones'].map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => onOpenDiscoverTab('que_dice')}
                      className="px-3 py-1 rounded bg-[#E4E7FC] dark:bg-indigo-950/60 text-[#3730A3] dark:text-indigo-300 font-medium hover:opacity-80"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="px-6 py-4 bg-[#E6E8FC] dark:bg-[#23233B] border-t border-[#CBCFF7] dark:border-indigo-900/50">
              <button
                type="button"
                onClick={() => onOpenDiscoverTab('que_dice')}
                className="w-full inline-flex items-center justify-between text-sm font-semibold text-[#3730A3] dark:text-indigo-400 hover:underline"
              >
                Consultar Temas de la Vida
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Block 6: Manuscritos Históricos, Atlas y Sermones */}
          <div className="rounded-xl border border-[#BDE0DA] dark:border-teal-900/60 bg-[#F1F9F8] dark:bg-[#142322] overflow-hidden flex flex-col justify-between shadow-xs">
            <div>
              <div className="h-1.5 bg-[#115E59] dark:bg-teal-400" />
              <div className="p-6 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-[#115E59] dark:text-teal-400">
                    06 · Tesoros Antiguos y Sermones
                  </span>
                  <ScrollText className="w-5 h-5 text-[#115E59] dark:text-teal-400" />
                </div>
                <h3 className="font-serif text-2xl sm:text-[1.65rem] font-bold text-stone-900 dark:text-stone-100">
                  Manuscritos, Mapas y Sermones
                </h3>
                <p className="text-[15.5px] text-stone-700 dark:text-stone-300 leading-relaxed">
                  Contempla los Rollos del Mar Muerto, recorre el mapa antiguo y prepara bosquejos según duración y público.
                </p>
              </div>
            </div>
            <div className="px-6 py-4 bg-[#DFF1EE] dark:bg-[#192D2B] border-t border-[#BDE0DA] dark:border-teal-900/50 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => onOpenDiscoverTab('manuscritos')}
                className="inline-flex items-center gap-1 text-sm font-semibold text-[#115E59] dark:text-teal-400 hover:underline"
              >
                Ver Manuscritos y Atlas
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigateSection('sermones')}
                className="text-sm font-medium text-stone-700 dark:text-stone-300 hover:text-stone-900 dark:hover:text-white"
              >
                Sugerir Bosquejos
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Hidden Truths Spotlight Strip */}
      <section className="pt-5 border-t border-[#D2C2A6] dark:border-stone-800 space-y-5">
        <div>
          <p className="text-sm font-semibold tracking-wide uppercase text-[#115E59] dark:text-teal-400">
            Verdades poco difundidas
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-stone-900 dark:text-stone-100 mt-1">
            Detalles escondidos que cambian cómo lees la Biblia
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {HIDDEN_TRUTHS_SPOTLIGHT.map((item) => (
            <article
              key={item.id}
              className="rounded-xl border border-[#DFD2BA] dark:border-stone-700 bg-[#FFFDF8] dark:bg-[#1E1A16] p-6 flex flex-col justify-between space-y-4 shadow-xs"
            >
              <div className="space-y-3">
                <p className="text-xs font-mono font-medium text-[#115E59] dark:text-teal-400">
                  {item.kicker}
                </p>
                <h3 className="font-serif text-2xl font-bold text-stone-900 dark:text-stone-100 leading-snug">
                  {item.title}
                </h3>
                <p className="text-sm italic text-stone-600 dark:text-stone-400">
                  {item.commonReading}
                </p>
                <div className="p-3.5 rounded-lg bg-[#FBF1DC] dark:bg-amber-950/35 border border-[#E6CA93] dark:border-amber-800/50">
                  <p className="text-[15px] text-stone-800 dark:text-stone-200 leading-relaxed">
                    {item.deeperDiscovery}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onOpenPassage(item.bookId, item.chapter)}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#9A3412] dark:text-amber-400 hover:underline self-start"
              >
                Descubrir {item.reference} en el texto
                <ArrowRight className="w-4 h-4" />
              </button>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
};
