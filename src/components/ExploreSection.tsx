import React, { useEffect, useState } from 'react';
import {
  Search,
  BookMarked,
  Landmark,
  HelpCircle,
  ScrollText,
  ArrowUpRight,
  Loader2,
  Sparkles,
  BookmarkPlus,
  ExternalLink,
  ZoomIn,
  X,
  BookOpen,
  Library,
  Images,
} from 'lucide-react';
import {
  BIBLE_LIFE_QUESTIONS,
  CUSTOMS_AND_CURIOSITIES,
  DICTIONARY_ENTRIES,
} from '../data/discoveryLibrary';
import { ActiveResearchSession, BiblicalEnvironmentImage, TopicalStudy } from '../types/bible';
import { ManuscriptsAndAtlas } from './ManuscriptsAndAtlas';
import { BiblicalGlossary } from './BiblicalGlossary';
import { BiblicalEnvironmentGallery, LightboxPlate } from './BiblicalEnvironmentGallery';
import { SuggestedTopicDossier } from './SuggestedTopicDossier';
import { DiscoverSubTab } from './HomeDiscoveryHub';

interface ExploreSectionProps {
  activeResearch: ActiveResearchSession | null;
  activeTab: DiscoverSubTab;
  onChangeTab: (tab: DiscoverSubTab) => void;
  onOpenPassage: (bookId: string, chapter: number) => void;
  onSaveTopic: (topic: TopicalStudy) => void;
  topicImages: BiblicalEnvironmentImage[];
  onAddTopicImage: (image: BiblicalEnvironmentImage) => void;
  onDeleteTopicImage: (id: string) => void;
}

interface AiCardResult {
  title: string;
  subtitle: string;
  summary: string;
  hiddenTruth: string;
  environmentNote?: string;
  curiosities?: string[];
  reflectionQuestions?: string[];
  suggestedImages?: BiblicalEnvironmentImage[];
  sources?: Array<{ title: string; uri: string }>;
  keyVerses: Array<{
    reference: string;
    text: string;
    bookId?: string;
    chapter?: number;
  }>;
  practicalTakeaway: string;
}

export const ExploreSection: React.FC<ExploreSectionProps> = ({
  activeResearch,
  activeTab,
  onChangeTab,
  onOpenPassage,
  onSaveTopic,
  topicImages,
  onAddTopicImage,
  onDeleteTopicImage,
}) => {
  const [query, setQuery] = useState('');
  const [loadingAi, setLoadingAi] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiResult, setAiResult] = useState<AiCardResult | null>(null);
  const [savedFlag, setSavedFlag] = useState(false);
  const [lightboxPlate, setLightboxPlate] = useState<LightboxPlate | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [showGeneralLibrary, setShowGeneralLibrary] = useState(false);

  const hasFocusedTopic = Boolean(
    activeResearch && activeTab !== 'manuscritos' && activeTab !== 'glosario' && activeTab !== 'entorno'
  );
  const hideGeneralCatalogByDefault =
    Boolean(aiResult) || hasFocusedTopic;
  const shouldShowStaticCatalog = !hideGeneralCatalogByDefault || showGeneralLibrary;

  useEffect(() => {
    setShowGeneralLibrary(false);
  }, [activeResearch?.id, aiResult, activeTab]);

  useEffect(() => {
    if (!lightboxPlate) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxPlate(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxPlate]);

  const markImageFailed = (id: string) => {
    setFailedImages((prev) => (prev[id] ? prev : { ...prev, [id]: true }));
  };

  const renderHistoricalPlate = (plate: LightboxPlate) => {
    const hasFailed = Boolean(failedImages[plate.id]);

    return (
      <figure className="border-b border-stone-200 dark:border-stone-800 bg-[#FBF9F5] dark:bg-stone-950/60">
        <button
          type="button"
          onClick={() => setLightboxPlate(plate)}
          className="relative block w-full aspect-[4/3] overflow-hidden bg-stone-100 dark:bg-stone-900 text-left group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B45309]"
          aria-label={`Ampliar ilustración: ${plate.title}`}
        >
          {hasFailed ? (
            <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#F7F2E8] to-[#EAE2D2] dark:from-stone-900 dark:to-stone-950">
              <Landmark className="w-9 h-9 text-[#9A3412] dark:text-amber-400 mb-2.5 opacity-80" />
              <p className="font-serif text-sm font-semibold text-stone-800 dark:text-stone-200">
                {plate.title}
              </p>
              <p className="text-xs text-stone-600 dark:text-stone-400 mt-1 max-w-xs">
                {plate.caption}
              </p>
            </div>
          ) : (
            <img
              src={plate.url}
              alt={`${plate.title} — ${plate.caption}`}
              referrerPolicy="no-referrer"
              loading="lazy"
              onError={() => markImageFailed(plate.id)}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            />
          )}

          <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-stone-950/75 text-stone-100 text-[11px] font-medium tracking-wide backdrop-blur-xs transition-opacity group-hover:bg-stone-950">
            <ZoomIn className="w-3.5 h-3.5" />
            Ampliar lámina
          </span>
        </button>

        <figcaption className="px-5 py-2.5 font-serif italic text-xs text-stone-600 dark:text-stone-400 leading-snug">
          {plate.caption}
        </figcaption>
      </figure>
    );
  };

  const runDiscoverySearch = async (
    mode: 'diccionario' | 'costumbre' | 'que_dice',
    customQuery?: string
  ) => {
    const q = (customQuery ?? query).trim();
    if (!q || loadingAi) return;
    setLoadingAi(true);
    setAiError(null);
    setSavedFlag(false);

    try {
      const res = await fetch('/api/ai/discover', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(25000),
        body: JSON.stringify({ mode, query: q }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'No se pudo consultar este tema.');
      setAiResult(data);
    } catch (err) {
      setAiError(
        err instanceof DOMException && err.name === 'TimeoutError'
          ? 'La consulta tardó demasiado. Intenta nuevamente.'
          : err instanceof Error
          ? err.message
          : 'Error de red.'
      );
    } finally {
      setLoadingAi(false);
    }
  };

  const saveAiResult = () => {
    if (!aiResult) return;
    onSaveTopic({
      id: `topic-${Date.now()}`,
      title: aiResult.title,
      subtitle: aiResult.subtitle,
      category:
        activeTab === 'diccionario'
          ? 'Diccionario Bíblico'
          : activeTab === 'costumbres'
          ? 'Costumbres Hebreas y Curiosidades'
          : '¿Qué dice la Biblia?',
      thesis: aiResult.hiddenTruth,
      content: `${aiResult.summary}\n\nConsejo práctico:\n${aiResult.practicalTakeaway}`,
      linkedReferences: (aiResult.keyVerses || []).map((v) => ({
        reference: v.reference,
        bookId: v.bookId || 'psa',
        chapter: v.chapter || 23,
        verse: 1,
        excerpt: v.text,
      })),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
    setSavedFlag(true);
    setTimeout(() => setSavedFlag(false), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Sub-navigation bar */}
      <section className="rounded-xl border border-[#C9DEC9] dark:border-stone-700 bg-gradient-to-r from-[#EAF4EC] via-[#FFFDF8] to-[#FBF1DC] dark:from-[#15221B] dark:via-[#1E1A17] dark:to-[#241E14] p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-xs">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-[#14532D] dark:text-emerald-400">
            Centro de Descubrimiento Bíblico y Costumbres Hebreas
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-stone-900 dark:text-stone-100 mt-1">
            Diccionario, Costumbres Hebreas y Verdades Ocultas
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 p-1.5 bg-[#E6DAC2]/80 dark:bg-stone-900 rounded-lg">
          {[
            { id: 'diccionario', label: 'Diccionario Bíblico', icon: BookMarked },
            { id: 'glosario', label: 'Glosario Bíblico', icon: Library },
            { id: 'costumbres', label: 'Costumbres Hebreas', icon: Landmark },
            { id: 'entorno', label: 'Entorno Bíblico (Imágenes)', icon: Images },
            { id: 'que_dice', label: '¿Qué dice la Biblia de...?', icon: HelpCircle },
            { id: 'manuscritos', label: 'Manuscritos y Atlas', icon: ScrollText },
          ].map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onChangeTab(item.id as DiscoverSubTab);
                  setAiResult(null);
                  setAiError(null);
                }}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100 shadow-xs font-semibold'
                    : 'text-stone-700 dark:text-stone-300 hover:text-stone-950 dark:hover:text-stone-100'
                }`}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Complete Illustrated Dossier populated from Inicio ("Descubrir Ahora") */}
      {activeResearch && activeTab !== 'manuscritos' && activeTab !== 'glosario' && activeTab !== 'entorno' && (
        <SuggestedTopicDossier
          activeResearch={activeResearch}
          savedImages={topicImages}
          onAddTopicImage={onAddTopicImage}
          onOpenPassage={onOpenPassage}
          onSaveTopic={onSaveTopic}
          onOpenImageStudio={() => onChangeTab('entorno')}
          onOpenLightbox={setLightboxPlate}
        />
      )}

      {/* AI Interactive Search Box for Additional Lookups */}
      {activeTab !== 'manuscritos' && activeTab !== 'glosario' && activeTab !== 'entorno' && (
        <section className="rounded-xl border border-[#D8CBB3] dark:border-stone-700 bg-[#FFFDF9] dark:bg-[#1D1A17] p-5 sm:p-6 space-y-4 shadow-xs">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              runDiscoverySearch(
                activeTab === 'diccionario'
                  ? 'diccionario'
                  : activeTab === 'costumbres'
                  ? 'costumbre'
                  : 'que_dice'
              );
            }}
            className="flex flex-col sm:flex-row gap-2.5"
          >
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-stone-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={
                  activeTab === 'diccionario'
                    ? 'Consulta otra palabra, personaje o lugar bíblico (ej. Hosanna, Bernabé, Betania)...'
                    : activeTab === 'costumbres'
                    ? 'Pregunta sobre otra costumbre hebrea (ej. cómo eran las bodas, qué comían, el shabat)...'
                    : 'Pregunta lo que necesites: ¿Qué dice la Biblia acerca de la soledad, la envidia, la oración...?'
                }
                className="w-full pl-10 pr-4 py-3 text-base bg-[#FBF7EE] dark:bg-stone-900 border border-[#CBBBA0] dark:border-stone-700 rounded-lg text-stone-900 dark:text-stone-100 placeholder:text-stone-500"
              />
            </div>
            <button
              type="submit"
              disabled={loadingAi || !query.trim()}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold bg-[#1E3A8A] hover:bg-[#172e6e] dark:bg-blue-600 text-white rounded-lg transition-colors whitespace-nowrap shrink-0 disabled:opacity-50"
            >
              {loadingAi ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              Buscar Respuesta Clara
            </button>
          </form>

          {aiError && <p className="text-sm text-red-700 dark:text-red-300">{aiError}</p>}

          {aiResult && (
            <div className="p-5 sm:p-6 rounded-lg border border-[#C3D1EB] dark:border-blue-800/60 bg-[#F1F5FC] dark:bg-[#181E2B] space-y-3.5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-[#1E3A8A] dark:text-blue-400">
                    {aiResult.subtitle}
                  </p>
                  <h2 className="font-serif text-2xl sm:text-3xl font-bold text-stone-900 dark:text-stone-100">
                    {aiResult.title}
                  </h2>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setAiResult(null)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium bg-white dark:bg-stone-800 border border-[#C3D1EB] dark:border-stone-700 text-stone-800 dark:text-stone-200 rounded-md hover:bg-stone-100 dark:hover:bg-stone-700 cursor-pointer"
                  >
                    Cerrar consulta
                  </button>
                  <button
                    type="button"
                    onClick={saveAiResult}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium bg-[#14532D] text-white rounded-md hover:opacity-90 cursor-pointer"
                  >
                    <BookmarkPlus className="w-4 h-4" />
                    {savedFlag ? 'Guardado en Cuaderno' : 'Guardar en Cuaderno'}
                  </button>
                </div>
              </div>
              <p className="text-base text-stone-800 dark:text-stone-200 leading-relaxed">
                {aiResult.summary}
              </p>
              <div className="p-4 rounded-lg bg-[#FCEFD5] dark:bg-amber-950/40 border border-[#E5C185] dark:border-amber-700/60">
                <p className="text-sm font-semibold text-[#9A3412] dark:text-amber-400">
                  Detalle revelador
                </p>
                <p className="text-[15.5px] text-stone-900 dark:text-stone-100 mt-1">
                  {aiResult.hiddenTruth}
                </p>
              </div>
              {aiResult.environmentNote && (
                <div className="p-4 rounded-lg bg-[#EDF7F4] dark:bg-teal-950/35 border border-[#BCE0D8] dark:border-teal-800/50">
                  <p className="text-sm font-semibold text-[#115E59] dark:text-teal-400">
                    Entorno de los tiempos bíblicos
                  </p>
                  <p className="text-sm text-stone-800 dark:text-stone-200 mt-1 leading-relaxed">
                    {aiResult.environmentNote}
                  </p>
                </div>
              )}
              {aiResult.suggestedImages && aiResult.suggestedImages.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {aiResult.suggestedImages.map((img) =>
                    failedImages[img.id] ? null : (
                      <button
                        key={img.id}
                        type="button"
                        onClick={() =>
                          setLightboxPlate({
                            id: img.id,
                            url: img.imageUrl,
                            title: img.title,
                            caption: img.caption,
                            era: img.era,
                          })
                        }
                        className="group text-left rounded-lg border border-[#C9D7EE] dark:border-stone-700 bg-white dark:bg-stone-900 overflow-hidden cursor-pointer"
                      >
                        <div className="aspect-[4/3] overflow-hidden bg-stone-200 dark:bg-stone-950">
                          <img
                            src={img.imageUrl}
                            alt={img.title}
                            referrerPolicy="no-referrer"
                            loading="lazy"
                            onError={() => markImageFailed(img.id)}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        </div>
                        <p className="p-2 text-xs font-semibold text-stone-800 dark:text-stone-200 line-clamp-1">
                          {img.title}
                        </p>
                      </button>
                    )
                  )}
                </div>
              )}
              {aiResult.keyVerses?.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                  {aiResult.keyVerses.map((v, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 rounded-lg border border-[#D4DFEE] dark:border-stone-800 bg-white dark:bg-stone-950/50"
                    >
                      <p className="font-mono text-xs font-semibold text-[#1E3A8A] dark:text-blue-400">
                        {v.reference}
                      </p>
                      <p className="font-serif text-base text-stone-900 dark:text-stone-100 mt-1">
                        “{v.text}”
                      </p>
                      {v.bookId && v.chapter ? (
                        <button
                          type="button"
                          onClick={() => onOpenPassage(v.bookId!, v.chapter!)}
                          className="text-sm font-medium text-[#9A3412] dark:text-amber-400 hover:underline mt-2 inline-block"
                        >
                          Leer capítulo →
                        </button>
                      ) : null}
                    </div>
                  ))}
                </div>
              )}
              {(aiResult.curiosities?.length || aiResult.reflectionQuestions?.length) ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  {aiResult.curiosities && aiResult.curiosities.length > 0 && (
                    <div className="p-3.5 rounded-lg bg-white dark:bg-stone-900 border border-[#DFD2BA] dark:border-stone-800">
                      <p className="text-xs font-semibold uppercase tracking-wide text-[#B45309] dark:text-yellow-400 mb-1.5">
                        Curiosidades históricas
                      </p>
                      <ul className="list-disc pl-4 space-y-1 text-sm text-stone-800 dark:text-stone-200">
                        {aiResult.curiosities.map((c, idx) => (
                          <li key={idx}>{c}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {aiResult.reflectionQuestions && aiResult.reflectionQuestions.length > 0 && (
                    <div className="p-3.5 rounded-lg bg-white dark:bg-stone-900 border border-[#C6D5EC] dark:border-stone-800">
                      <p className="text-xs font-semibold uppercase tracking-wide text-[#1E3A8A] dark:text-blue-400 mb-1.5">
                        Preguntas para reflexionar
                      </p>
                      <ol className="list-decimal pl-4 space-y-1 text-sm text-stone-800 dark:text-stone-200">
                        {aiResult.reflectionQuestions.map((rq, idx) => (
                          <li key={idx}>{rq}</li>
                        ))}
                      </ol>
                    </div>
                  )}
                </div>
              ) : null}
              <p className="text-sm text-stone-700 dark:text-stone-300">
                <strong>Aplicación diaria:</strong> {aiResult.practicalTakeaway}
              </p>
              {aiResult.sources && aiResult.sources.length > 0 && (
                <div className="pt-2 border-t border-[#C3D1EB] dark:border-stone-800 flex flex-wrap gap-3 text-xs">
                  {aiResult.sources.slice(0, 4).map((s, idx) => (
                    <a
                      key={idx}
                      href={s.uri}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[#1E3A8A] dark:text-blue-400 hover:underline"
                    >
                      {s.title}
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  ))}
                </div>
              )}
            </div>
          )}
        </section>
      )}

      {/* Explicit toggle when focused on a topic or search result so unrelated library cards do not mix in */}
      {hideGeneralCatalogByDefault &&
        activeTab !== 'manuscritos' &&
        activeTab !== 'glosario' &&
        activeTab !== 'entorno' && (
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-xl border border-[#DFC79F] dark:border-stone-700 bg-[#FFFDF8]/90 dark:bg-[#1E1A17]">
            <p className="text-sm text-stone-700 dark:text-stone-300">
              Mostrando únicamente información e imágenes del tema en estudio para mantener el contexto exacto.
            </p>
            <button
              type="button"
              onClick={() => setShowGeneralLibrary((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs sm:text-sm font-semibold rounded-lg border border-[#CBB389] dark:border-stone-600 bg-[#FAF2E1] dark:bg-stone-800 text-stone-900 dark:text-stone-100 hover:bg-[#F3E5C5] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {showGeneralLibrary
                ? 'Ocultar biblioteca general de ejemplos'
                : 'Explorar también biblioteca general de ejemplos'}
            </button>
          </div>
        )}

      {/* Tab 1: Diccionario Bíblico */}
      {activeTab === 'diccionario' && shouldShowStaticCatalog && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {DICTIONARY_ENTRIES.map((entry) => (
            <article
              key={entry.id}
              className="rounded-xl border border-[#C3DEC9] dark:border-emerald-900/50 bg-[#FFFDF9] dark:bg-[#1E1A17] overflow-hidden flex flex-col justify-between shadow-xs"
            >
              <div>
                <div className="h-1.5 bg-[#14532D] dark:bg-emerald-500" />
                {entry.imageUrl &&
                  renderHistoricalPlate({
                    id: `dict-${entry.id}`,
                    url: entry.imageUrl,
                    title: entry.term,
                    caption: entry.imageCaption || entry.shortMeaning,
                    era: entry.category,
                    verseRef: entry.exampleVerse.reference,
                    bookId: entry.exampleVerse.bookId,
                    chapter: entry.exampleVerse.chapter,
                  })}
                <div className="p-6 space-y-3.5">
                  <div className="flex items-center justify-between gap-2 text-sm text-stone-600 dark:text-stone-400">
                    <span>{entry.category}</span>
                    <span className="font-mono text-xs">{entry.pronunciation}</span>
                  </div>
                  <h3 className="font-serif text-2xl sm:text-[1.7rem] font-bold text-stone-900 dark:text-stone-100 leading-snug">
                    {entry.term}
                  </h3>
                  <p className="text-[15.5px] font-semibold text-[#14532D] dark:text-emerald-400">
                    {entry.shortMeaning}
                  </p>
                  <p className="text-[15.5px] text-stone-800 dark:text-stone-200 leading-relaxed">
                    {entry.fullExplanation}
                  </p>
                  <div className="p-3.5 rounded-lg bg-[#EAF4ED] dark:bg-emerald-950/35 border border-[#C2DEC9] dark:border-emerald-800/50 text-sm text-stone-800 dark:text-stone-200 leading-relaxed">
                    <strong className="text-[#14532D] dark:text-emerald-300">¿Sabías esto? </strong>
                    {entry.hiddenInsight}
                  </div>
                </div>
              </div>
              <div className="px-6 py-4 bg-[#E6F1EA] dark:bg-[#16221B] border-t border-[#C3DEC9] dark:border-emerald-900/50 flex items-center justify-between">
                <span className="font-mono text-xs sm:text-sm text-stone-700 dark:text-stone-300">
                  {entry.exampleVerse.reference}
                </span>
                <button
                  type="button"
                  onClick={() => onOpenPassage(entry.exampleVerse.bookId, entry.exampleVerse.chapter)}
                  className="inline-flex items-center gap-1 text-sm font-semibold text-[#14532D] dark:text-emerald-400 hover:underline"
                >
                  Ver en la Biblia
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Tab: Glosario Bíblico */}
      {activeTab === 'glosario' && <BiblicalGlossary onOpenPassage={onOpenPassage} />}

      {/* Tab: Imágenes del Entorno de los Tiempos Bíblicos */}
      {activeTab === 'entorno' && (
        <BiblicalEnvironmentGallery
          activeResearch={activeResearch}
          savedImages={topicImages}
          onAddImage={onAddTopicImage}
          onDeleteImage={onDeleteTopicImage}
          onOpenLightbox={setLightboxPlate}
        />
      )}

      {/* Tab 2: Costumbres y Curiosidades */}
      {activeTab === 'costumbres' && shouldShowStaticCatalog && (
        <div className="space-y-6">
          {/* Quick visual museum strip for non-technical learners */}
          <section className="rounded-xl border border-[#E5CE9E] dark:border-amber-900/50 bg-[#FCF5E7] dark:bg-[#231D15] p-5 space-y-3.5 shadow-xs">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <p className="text-sm font-semibold uppercase tracking-wider text-[#B45309] dark:text-yellow-400">
                  Galería Visual del Mundo Bíblico
                </p>
                <p className="text-sm text-stone-700 dark:text-stone-300 mt-0.5">
                  Toca cualquier lámina para ver de cerca los objetos, vestimentas y escenas antiguas.
                </p>
              </div>
              <span className="font-mono text-xs text-stone-600 dark:text-stone-400">
                {CUSTOMS_AND_CURIOSITIES.length} láminas ilustradas
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {CUSTOMS_AND_CURIOSITIES.map((c, idx) => (
                <button
                  key={`thumb-${c.id}`}
                  type="button"
                  onClick={() =>
                    setLightboxPlate({
                      id: `cust-${c.id}`,
                      url: c.imageUrl,
                      title: c.title,
                      caption: c.imageCaption,
                      era: c.era,
                      verseRef: c.verseRef,
                      bookId: c.bookId,
                      chapter: c.chapter,
                    })
                  }
                  className="group text-left rounded-lg border border-[#E2C896] dark:border-stone-800 bg-[#FFFDF9] dark:bg-stone-900 overflow-hidden hover:border-[#B45309] dark:hover:border-yellow-500 transition-colors"
                >
                  <div className="aspect-[4/3] w-full overflow-hidden bg-stone-100 dark:bg-stone-950">
                    {failedImages[`cust-${c.id}`] ? (
                      <div className="w-full h-full flex items-center justify-center text-[#B45309] dark:text-yellow-400">
                        <Landmark className="w-5 h-5" />
                      </div>
                    ) : (
                      <img
                        src={c.imageUrl}
                        alt={c.imageCaption}
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        onError={() => markImageFailed(`cust-${c.id}`)}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    )}
                  </div>
                  <div className="p-2.5">
                    <p className="font-mono text-[11px] font-medium text-[#B45309] dark:text-yellow-400">
                      Lámina {idx + 1} · {c.verseRef.split('·')[0].trim()}
                    </p>
                    <p className="text-xs font-semibold text-stone-900 dark:text-stone-200 line-clamp-1 mt-0.5">
                      {c.category}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </section>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {CUSTOMS_AND_CURIOSITIES.map((c) => (
              <article
                key={c.id}
                className="rounded-xl border border-[#E8D0A0] dark:border-yellow-900/50 bg-[#FFFDF9] dark:bg-[#1E1A17] overflow-hidden flex flex-col justify-between shadow-xs"
              >
                <div>
                  <div className="h-1.5 bg-[#B45309] dark:bg-yellow-500" />
                  {renderHistoricalPlate({
                    id: `cust-${c.id}`,
                    url: c.imageUrl,
                    title: c.title,
                    caption: c.imageCaption,
                    era: c.era,
                    verseRef: c.verseRef,
                    bookId: c.bookId,
                    chapter: c.chapter,
                  })}
                  <div className="p-6 space-y-3.5">
                    <div className="text-sm text-stone-600 dark:text-stone-400 flex items-center gap-2">
                      <span>{c.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{c.era}</span>
                    </div>
                    <h3 className="font-serif text-2xl sm:text-[1.7rem] font-bold text-stone-900 dark:text-stone-100 leading-snug">
                      {c.title}
                    </h3>
                    <p className="text-[15.5px] text-stone-800 dark:text-stone-200 leading-relaxed">
                      {c.summary}
                    </p>
                    <div className="p-4 rounded-lg bg-[#FCEFD5] dark:bg-amber-950/45 border border-[#E6C180] dark:border-amber-700/60 space-y-1.5">
                      <p className="text-sm font-semibold text-[#B45309] dark:text-yellow-400">
                        El detalle que casi nadie nota
                      </p>
                      <p className="text-sm text-stone-900 dark:text-stone-100 leading-relaxed">
                        {c.hiddenDetail}
                      </p>
                    </div>
                    <p className="text-sm text-stone-700 dark:text-stone-300 leading-relaxed">
                      <strong className="text-stone-900 dark:text-stone-100">Qué nos enseña hoy: </strong>
                      {c.whyItMatters}
                    </p>
                  </div>
                </div>
                <div className="px-6 py-4 bg-[#FBF2E0] dark:bg-[#261E13] border-t border-[#E8D0A0] dark:border-yellow-900/50 flex items-center justify-between">
                  <span className="font-mono text-xs sm:text-sm text-stone-700 dark:text-stone-300">
                    Pasaje relacionado: {c.verseRef}
                  </span>
                  <button
                    type="button"
                    onClick={() => onOpenPassage(c.bookId, c.chapter)}
                    className="inline-flex items-center gap-1 text-sm font-semibold text-[#B45309] dark:text-yellow-400 hover:underline"
                  >
                    Leer pasaje
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* Tab 3: ¿Qué dice la Biblia acerca de...? */}
      {activeTab === 'que_dice' && shouldShowStaticCatalog && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {BIBLE_LIFE_QUESTIONS.map((item) => (
            <article
              key={item.id}
              className="rounded-xl border border-[#C9CEF6] dark:border-indigo-900/50 bg-[#FFFDF9] dark:bg-[#1E1A17] overflow-hidden flex flex-col justify-between shadow-xs"
            >
              <div>
                <div className="h-1.5 bg-[#3730A3] dark:bg-indigo-400" />
                <div className="p-6 space-y-3.5">
                  <span className="text-sm font-semibold text-[#3730A3] dark:text-indigo-400">
                    {item.category}
                  </span>
                  <h3 className="font-serif text-2xl sm:text-[1.7rem] font-bold text-stone-900 dark:text-stone-100 leading-snug">
                    {item.question}
                  </h3>
                  <p className="text-[15.5px] text-stone-800 dark:text-stone-200 leading-relaxed">
                    {item.shortAnswer}
                  </p>
                  <div className="p-4 rounded-lg bg-[#E8ECFC] dark:bg-indigo-950/50 border border-[#C1C8FA] dark:border-indigo-800/60">
                    <p className="text-sm font-semibold text-[#3730A3] dark:text-indigo-300">
                      Verdad profunda del texto original
                    </p>
                    <p className="text-sm text-stone-900 dark:text-stone-100 mt-1.5 leading-relaxed">
                      {item.hiddenTruth}
                    </p>
                  </div>
                  <div className="space-y-2.5 pt-1">
                    {item.verses.map((v, idx) => (
                      <div
                        key={idx}
                        className="p-3.5 rounded-lg border border-[#D6DCF9] dark:border-stone-800 bg-[#F4F6FE] dark:bg-stone-900/60 flex items-start justify-between gap-3"
                      >
                        <div>
                          <p className="font-mono text-xs sm:text-sm font-semibold text-[#3730A3] dark:text-indigo-300">
                            {v.reference}
                          </p>
                          <p className="font-serif text-base text-stone-900 dark:text-stone-100 mt-0.5">
                            “{v.text}”
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onOpenPassage(v.bookId, v.chapter)}
                          className="text-sm font-semibold text-[#3730A3] dark:text-indigo-400 hover:underline whitespace-nowrap shrink-0"
                        >
                          Abrir →
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <div className="px-6 py-4 bg-[#EEF1FD] dark:bg-[#1B1D2E] border-t border-[#C9CEF6] dark:border-indigo-900/50 text-sm text-stone-800 dark:text-stone-200">
                <strong className="text-[#3730A3] dark:text-indigo-300">Paso para hoy: </strong>
                {item.dailyStep}
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Tab 4: Manuscritos Históricos y Atlas */}
      {activeTab === 'manuscritos' && (
        <ManuscriptsAndAtlas onOpenPassage={onOpenPassage} />
      )}

      {/* Lightbox Modal for inspecting historical plates */}
      {lightboxPlate && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={lightboxPlate.title}
          onClick={() => setLightboxPlate(null)}
          className="fixed inset-0 z-50 bg-stone-950/85 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-3xl rounded-xl border border-stone-300 dark:border-stone-700 bg-[#FBF9F5] dark:bg-[#1D1A17] overflow-hidden shadow-2xl"
          >
            <div className="px-5 py-4 border-b border-stone-200 dark:border-stone-800 flex items-start justify-between gap-4">
              <div>
                {lightboxPlate.era && (
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#B45309] dark:text-yellow-400">
                    {lightboxPlate.era}
                  </p>
                )}
                <h2 className="font-serif text-xl sm:text-2xl font-bold text-stone-900 dark:text-stone-100 mt-0.5">
                  {lightboxPlate.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setLightboxPlate(null)}
                aria-label="Cerrar lámina ampliada"
                className="p-2 rounded-lg text-stone-600 dark:text-stone-400 hover:bg-stone-200/70 dark:hover:bg-stone-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-stone-950 flex items-center justify-center">
              {failedImages[lightboxPlate.id] ? (
                <div className="py-16 px-6 text-center text-stone-300 space-y-2">
                  <Landmark className="w-10 h-10 mx-auto text-amber-400 opacity-80" />
                  <p className="font-serif text-base">{lightboxPlate.caption}</p>
                </div>
              ) : (
                <img
                  src={lightboxPlate.url}
                  alt={`${lightboxPlate.title} — ${lightboxPlate.caption}`}
                  referrerPolicy="no-referrer"
                  onError={() => markImageFailed(lightboxPlate.id)}
                  className="max-h-[62vh] w-full object-contain"
                />
              )}
            </div>

            <div className="px-5 py-4 border-t border-stone-200 dark:border-stone-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="font-serif italic text-sm text-stone-700 dark:text-stone-300">
                  {lightboxPlate.caption}
                </p>
                {lightboxPlate.verseRef && (
                  <p className="font-mono text-xs text-stone-500 dark:text-stone-400 mt-1">
                    Referencia bíblica: {lightboxPlate.verseRef}
                  </p>
                )}
              </div>

              {lightboxPlate.bookId && lightboxPlate.chapter && (
                <button
                  type="button"
                  onClick={() => {
                    const bId = lightboxPlate.bookId!;
                    const chap = lightboxPlate.chapter!;
                    setLightboxPlate(null);
                    onOpenPassage(bId, chap);
                  }}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#9A3412] text-white rounded-lg hover:opacity-90 whitespace-nowrap shrink-0"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  Leer {lightboxPlate.verseRef || 'pasaje'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
