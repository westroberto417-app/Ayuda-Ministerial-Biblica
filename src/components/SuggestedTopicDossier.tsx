import React, { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  BookmarkPlus,
  Check,
  Compass,
  ExternalLink,
  HelpCircle,
  Images,
  Landmark,
  Lightbulb,
  MapPin,
  MessageCircleQuestion,
  Package,
  Plus,
  Scale,
  Sparkles,
  Users,
  ZoomIn,
} from 'lucide-react';
import {
  ActiveResearchSession,
  BiblicalEnvironmentImage,
  TopicalStudy,
} from '../types/bible';
import { LightboxPlate } from './BiblicalEnvironmentGallery';

interface SuggestedTopicDossierProps {
  activeResearch: ActiveResearchSession;
  savedImages: BiblicalEnvironmentImage[];
  onAddTopicImage: (image: BiblicalEnvironmentImage) => void;
  onOpenPassage: (bookId: string, chapter: number) => void;
  onSaveTopic: (topic: TopicalStudy) => void;
  onOpenImageStudio: () => void;
  onOpenLightbox: (plate: LightboxPlate) => void;
}

const INTERNAL_ILLUSTRATION_CATALOG: Array<{
  id: string;
  keywords: string[];
  title: string;
  caption: string;
  era: string;
  imageUrl: string;
}> = [
  {
    id: 'ill-shepherd',
    keywords: ['pastor', 'oveja', 'salmo', 'cuidado', 'guía', 'perdón', 'protección', 'salmos'],
    title: 'Cayado y Vara del Pastor de Judea',
    caption: 'Instrumentos cotidianos de pastoreo en las colinas de Judea: guía, consuelo y defensa.',
    era: 'Monarquía de Israel · Siglo X a.C.',
    imageUrl: '/src/assets/images/custom_shepherd_staff_1795491697200.jpg',
  },
  {
    id: 'ill-hospitality',
    keywords: ['pan', 'cena', 'mesa', 'familia', 'matrimonio', 'boda', 'amor', 'hospitalidad', 'perdón', 'paz'],
    title: 'Mesa de Hospitalidad y Pan sin Levadura',
    caption: 'Compartir la mesa y el aceite era señal sagrada de pacto, paz y reconciliación.',
    era: 'Antiguo Israel · Siglo I d.C.',
    imageUrl: '/src/assets/images/custom_hospitality_table_1795491697542.jpg',
  },
  {
    id: 'ill-footwashing',
    keywords: ['servicio', 'humildad', 'perdón', 'jesús', 'amor', 'discípulo', 'siervo', 'juan'],
    title: 'Jofaina de Barro y Toalla de Servicio',
    caption: 'Al entrar a una casa tras caminar por veredas polvorientas, lavar los pies sellaba el respeto mutuo.',
    era: 'Galilea y Jerusalén · Siglo I d.C.',
    imageUrl: '/src/assets/images/custom_foot_washing_1795491696362.jpg',
  },
  {
    id: 'ill-garments',
    keywords: ['manto', 'vestido', 'ley', 'mandamiento', 'fe', 'sanidad', 'oración', 'camino'],
    title: 'Túnica de Lino, Manto con Tzitzit y Sandalias',
    caption: 'Vestimenta diaria israelita con cordones azules en las esquinas para recordar la Palabra de Dios.',
    era: 'Israel Antiguo · Siglo I d.C.',
    imageUrl: '/src/assets/images/custom_garments_sandals_1795491699254.jpg',
  },
  {
    id: 'ill-cornerstone',
    keywords: ['templo', 'iglesia', 'piedra', 'fe', 'fundamento', 'reino', 'jerusalén', 'construir'],
    title: 'Piedra Angular y Arco de Piedra Caliza',
    caption: 'El bloque maestro que alineaba y sostenía toda la estructura en las construcciones de Jerusalén.',
    era: 'Segundo Templo · Jerusalén',
    imageUrl: '/src/assets/images/custom_cornerstone_arch_1795491699201.jpg',
  },
  {
    id: 'ill-talent',
    keywords: ['dinero', 'talento', 'riqueza', 'mayordomía', 'trabajo', 'generosidad', 'ofrenda', 'deuda'],
    title: 'Lingote de Plata (Talento) y Balanza Antiguas',
    caption: 'Unidad económica mayor del mundo antiguo usada en parábolas sobre fidelidad y perdón de deudas.',
    era: 'Mundo Bíblico · Siglo I d.C.',
    imageUrl: '/src/assets/images/custom_silver_talent_1795491698377.jpg',
  },
  {
    id: 'ill-atlas',
    keywords: ['viaje', 'jerusalén', 'galilea', 'pablo', 'éxodo', 'tierra', 'historia', 'mapa'],
    title: 'Mapa Histórico del Levante Bíblico',
    caption: 'Rutas comerciales y caminos de peregrinos entre Galilea, Samaria, Judea y el Jordán.',
    era: 'Geografía Bíblica Histórica',
    imageUrl: '/src/assets/images/biblical_levant_atlas_1795475057016.jpg',
  },
  {
    id: 'ill-qumran',
    keywords: ['escritura', 'biblia', 'profecía', 'ley', 'manuscrito', 'antiguo', 'palabra', 'salmos'],
    title: 'Rollos del Mar Muerto (Qumrán)',
    caption: 'Pergaminos antiguos conservados en tinajas que muestran cómo se transmitió fielmente el texto hebreo.',
    era: 'Siglos II a.C. – I d.C.',
    imageUrl: '/src/assets/images/manuscript_dead_sea_scroll_1795475058557.jpg',
  },
];

export const SuggestedTopicDossier: React.FC<SuggestedTopicDossierProps> = ({
  activeResearch,
  savedImages,
  onAddTopicImage,
  onOpenPassage,
  onSaveTopic,
  onOpenImageStudio,
  onOpenLightbox,
}) => {
  const [savedDossierToast, setSavedDossierToast] = useState(false);
  const [failedUrls, setFailedUrls] = useState<Record<string, boolean>>({});

  // Auto-select ONLY strictly matching internal historical illustrations (score > 0)
  const matchedIllustrations = useMemo(() => {
    const normalize = (s: string) =>
      s
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');

    const haystack = normalize(
      `${activeResearch.query} ${activeResearch.title} ${activeResearch.summary} ${
        activeResearch.hebrewCustoms?.everydayPractice || ''
      }`
    );
    const haystackWords = new Set(haystack.split(/[^a-z0-9]+/).filter(Boolean));

    const scored = INTERNAL_ILLUSTRATION_CATALOG.map((item) => {
      const score = item.keywords.reduce((acc, kw) => {
        const normKw = normalize(kw);
        return haystackWords.has(normKw) ? acc + 1 : acc;
      }, 0);
      return { item, score };
    })
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score);

    return scored.slice(0, 3).map((s) => s.item);
  }, [activeResearch]);

  const savedUrlSet = useMemo(
    () => new Set(savedImages.map((img) => img.imageUrl)),
    [savedImages]
  );

  const userTopicImages = useMemo(
    () =>
      savedImages.filter(
        (img) => img.topicQuery.toLowerCase() === activeResearch.query.toLowerCase()
      ),
    [savedImages, activeResearch.query]
  );

  const webSuggestedImages = useMemo(
    () =>
      (activeResearch.suggestedImages || []).filter(
        (img) => img.imageUrl && !failedUrls[img.imageUrl]
      ),
    [activeResearch.suggestedImages, failedUrls]
  );

  const handleSaveFullDossier = () => {
    const curiositiesText =
      activeResearch.extras?.historicalCuriosities &&
      activeResearch.extras.historicalCuriosities.length > 0
        ? `\n\nCuriosidades históricas:\n${activeResearch.extras.historicalCuriosities
            .map((c) => `• ${c}`)
            .join('\n')}`
        : '';

    const reflectionText =
      activeResearch.extras?.reflectionQuestions &&
      activeResearch.extras.reflectionQuestions.length > 0
        ? `\n\nPreguntas para reflexionar:\n${activeResearch.extras.reflectionQuestions
            .map((q, i) => `${i + 1}. ${q}`)
            .join('\n')}`
        : '';

    onSaveTopic({
      id: `topic-dossier-${Date.now()}`,
      title: activeResearch.title,
      subtitle: activeResearch.subtitle,
      category: `Dossier Completo · ${activeResearch.query}`,
      thesis: activeResearch.hiddenTruth,
      content: `${activeResearch.summary}\n\nEntorno Geográfico:\n${
        activeResearch.extras?.geographyAndSetting || ''
      }\n\nCostumbres Hebreas (${activeResearch.hebrewCustoms?.historicalEra || ''}):\n${
        activeResearch.hebrewCustoms?.everydayPractice || ''
      }\n\nAplicación diaria:\n${activeResearch.lifeAnswer?.dailyStep || ''}${curiositiesText}${reflectionText}`,
      linkedReferences: (activeResearch.keyVerses || []).map((v) => ({
        reference: v.reference,
        bookId: v.bookId || activeResearch.primaryPassage?.bookId || 'psa',
        chapter: v.chapter || activeResearch.primaryPassage?.chapter || 23,
        verse: 1,
        excerpt: v.text,
      })),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    setSavedDossierToast(true);
    setTimeout(() => setSavedDossierToast(false), 3000);
  };

  return (
    <section className="rounded-xl border border-[#DFB975] dark:border-amber-800/60 bg-gradient-to-br from-[#FFFDF8] via-[#FCF4E1] to-[#F3F8FD] dark:from-[#231C15] dark:via-[#1D1916] dark:to-[#181E27] p-5 sm:p-7 space-y-6 shadow-sm">
      {/* 1. Dossier Header & Primary Actions */}
      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4 pb-5 border-b border-[#E7CFA2] dark:border-stone-800">
        <div className="space-y-1.5 max-w-3xl">
          <p className="text-xs sm:text-sm font-semibold uppercase tracking-wider text-[#9A3412] dark:text-amber-400 inline-flex items-center gap-1.5">
            <Sparkles className="w-4 h-4" />
            Dossier Completo del Tema Sugerido · “{activeResearch.query}”
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-stone-900 dark:text-stone-100 leading-tight">
            {activeResearch.title}
          </h2>
          <p className="text-sm sm:text-base text-stone-600 dark:text-stone-400">
            {activeResearch.subtitle}
          </p>
          {activeResearch.summary && (
            <p className="text-base text-stone-800 dark:text-stone-200 leading-relaxed pt-1">
              {activeResearch.summary}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleSaveFullDossier}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-semibold bg-[#14532D] hover:bg-[#0f3f22] text-white rounded-lg transition-colors cursor-pointer"
          >
            <BookmarkPlus className="w-4 h-4" />
            {savedDossierToast ? 'Guardado en Cuaderno' : 'Guardar Dossier'}
          </button>
          <button
            type="button"
            onClick={onOpenImageStudio}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-semibold bg-[#1E3A8A] hover:bg-[#172e6e] text-white rounded-lg transition-colors cursor-pointer"
          >
            <Images className="w-4 h-4" />
            Añadir o Subir Imágenes
          </button>
          <button
            type="button"
            onClick={() =>
              onOpenPassage(
                activeResearch.primaryPassage?.bookId || 'psa',
                activeResearch.primaryPassage?.chapter || 23
              )
            }
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-semibold bg-[#9A3412] hover:bg-[#7c290d] text-white rounded-lg transition-colors cursor-pointer"
          >
            Leer {activeResearch.primaryPassage?.reference || 'Pasaje'}
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 2. Integrated Visual Strip: Historical Illustrations + Archaeological Photos + User Saved Images */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-serif text-xl sm:text-2xl font-bold text-stone-900 dark:text-stone-100 inline-flex items-center gap-2">
              <Images className="w-5 h-5 text-[#9A3412] dark:text-amber-400" />
              Imágenes e Ilustraciones del Entorno Bíblico
            </h3>
            <p className="text-sm text-stone-600 dark:text-stone-400">
              Láminas históricas y fotografías reales relacionadas con “{activeResearch.query}”. Toca cualquiera para ampliarla.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenImageStudio}
            className="text-sm font-semibold text-[#1E3A8A] dark:text-blue-400 hover:underline cursor-pointer"
          >
            Explorar archivos y subir propias →
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Matched Curated Historical Illustrations */}
          {matchedIllustrations.map((ill) => {
            const alreadySaved = savedUrlSet.has(ill.imageUrl);
            return (
              <article
                key={ill.id}
                className="rounded-lg border border-[#E5C996] dark:border-stone-700 bg-[#FFFDF9] dark:bg-stone-900 overflow-hidden flex flex-col justify-between shadow-xs"
              >
                <div>
                  <button
                    type="button"
                    onClick={() =>
                      onOpenLightbox({
                        id: ill.id,
                        url: ill.imageUrl,
                        title: ill.title,
                        caption: ill.caption,
                        era: ill.era,
                      })
                    }
                    className="relative block w-full aspect-[4/3] bg-stone-100 dark:bg-stone-950 overflow-hidden group cursor-pointer"
                  >
                    <img
                      src={ill.imageUrl}
                      alt={ill.title}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded bg-stone-950/75 text-white text-[11px] inline-flex items-center gap-1">
                      <ZoomIn className="w-3 h-3" />
                      Ampliar
                    </span>
                  </button>
                  <div className="p-3 space-y-1">
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-[#B45309] dark:text-yellow-400">
                      Ilustración Histórica
                    </p>
                    <h4 className="font-serif text-base font-bold text-stone-900 dark:text-stone-100 leading-snug">
                      {ill.title}
                    </h4>
                    <p className="text-xs text-stone-700 dark:text-stone-300 line-clamp-2">
                      {ill.caption}
                    </p>
                  </div>
                </div>
                <div className="px-3 py-2 bg-[#FAF2E1] dark:bg-stone-950/70 border-t border-[#EAD3AB] dark:border-stone-800 flex items-center justify-between">
                  <span className="text-[11px] text-stone-600 dark:text-stone-400 truncate">
                    {ill.era}
                  </span>
                  <button
                    type="button"
                    disabled={alreadySaved}
                    onClick={() =>
                      onAddTopicImage({
                        id: `ill-saved-${Date.now()}-${ill.id}`,
                        topicQuery: activeResearch.query,
                        title: ill.title,
                        caption: ill.caption,
                        era: ill.era,
                        environmentCategory: 'Ilustración Histórica',
                        imageUrl: ill.imageUrl,
                        sourceLabel: 'Ilustración de Códice',
                        createdAt: new Date().toISOString(),
                      })
                    }
                    className={`inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold rounded ${
                      alreadySaved
                        ? 'bg-[#DCFCE7] text-[#14532D] dark:bg-emerald-950 dark:text-emerald-300'
                        : 'bg-[#1E3A8A] text-white hover:opacity-90 cursor-pointer'
                    }`}
                  >
                    {alreadySaved ? <Check className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
                    {alreadySaved ? 'Guardada' : 'Guardar'}
                  </button>
                </div>
              </article>
            );
          })}

          {/* Auto-fetched Museum & Archaeological Photos for the Topic */}
          {webSuggestedImages.slice(0, 5).map((img) => {
            const alreadySaved = savedUrlSet.has(img.imageUrl);
            return (
              <article
                key={img.id}
                className="rounded-lg border border-[#C6D6EE] dark:border-stone-700 bg-[#FFFDF9] dark:bg-stone-900 overflow-hidden flex flex-col justify-between shadow-xs"
              >
                <div>
                  <button
                    type="button"
                    onClick={() =>
                      onOpenLightbox({
                        id: img.id,
                        url: img.imageUrl,
                        title: img.title,
                        caption: img.caption,
                        era: img.era,
                      })
                    }
                    className="relative block w-full aspect-[4/3] bg-stone-200 dark:bg-stone-950 overflow-hidden group cursor-pointer"
                  >
                    <img
                      src={img.imageUrl}
                      alt={img.title}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      onError={() =>
                        setFailedUrls((prev) => ({ ...prev, [img.imageUrl]: true }))
                      }
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded bg-stone-950/75 text-white text-[11px] inline-flex items-center gap-1">
                      <ZoomIn className="w-3 h-3" />
                      Ampliar
                    </span>
                  </button>
                  <div className="p-3 space-y-1">
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-[#1E3A8A] dark:text-blue-400">
                      Foto Arqueológica · Entorno
                    </p>
                    <h4 className="font-serif text-base font-bold text-stone-900 dark:text-stone-100 line-clamp-1">
                      {img.title}
                    </h4>
                    <p className="text-xs text-stone-700 dark:text-stone-300 line-clamp-2">
                      {img.caption}
                    </p>
                  </div>
                </div>
                <div className="px-3 py-2 bg-[#F1F5FC] dark:bg-stone-950/70 border-t border-[#D3E0F4] dark:border-stone-800 flex items-center justify-between gap-2">
                  <span className="text-[11px] text-stone-600 dark:text-stone-400 truncate">
                    {img.sourceLabel || 'Archivo histórico'}
                  </span>
                  <button
                    type="button"
                    disabled={alreadySaved}
                    onClick={() =>
                      onAddTopicImage({
                        ...img,
                        id: `saved-${Date.now()}-${img.id}`,
                        topicQuery: activeResearch.query,
                        createdAt: new Date().toISOString(),
                      })
                    }
                    className={`inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold rounded shrink-0 ${
                      alreadySaved
                        ? 'bg-[#DCFCE7] text-[#14532D] dark:bg-emerald-950 dark:text-emerald-300'
                        : 'bg-[#1E3A8A] text-white hover:opacity-90 cursor-pointer'
                    }`}
                  >
                    {alreadySaved ? <Check className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
                    {alreadySaved ? 'Guardada' : 'Guardar'}
                  </button>
                </div>
              </article>
            );
          })}

          {/* User-added custom images for this topic */}
          {userTopicImages
            .filter(
              (u) =>
                !matchedIllustrations.some((m) => m.imageUrl === u.imageUrl) &&
                !webSuggestedImages.some((w) => w.imageUrl === u.imageUrl)
            )
            .slice(0, 4)
            .map((img) => (
              <article
                key={img.id}
                className="rounded-lg border border-[#BFE0CA] dark:border-emerald-800 bg-[#FFFDF9] dark:bg-stone-900 overflow-hidden flex flex-col justify-between shadow-xs"
              >
                <div>
                  <button
                    type="button"
                    onClick={() =>
                      onOpenLightbox({
                        id: img.id,
                        url: img.imageUrl,
                        title: img.title,
                        caption: img.caption,
                        era: img.era,
                      })
                    }
                    className="relative block w-full aspect-[4/3] bg-stone-200 dark:bg-stone-950 overflow-hidden group cursor-pointer"
                  >
                    <img
                      src={img.imageUrl}
                      alt={img.title}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </button>
                  <div className="p-3 space-y-1">
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-[#14532D] dark:text-emerald-400">
                      Añadida por ti · {img.environmentCategory}
                    </p>
                    <h4 className="font-serif text-base font-bold text-stone-900 dark:text-stone-100 line-clamp-1">
                      {img.title}
                    </h4>
                    <p className="text-xs text-stone-700 dark:text-stone-300 line-clamp-2">
                      {img.caption}
                    </p>
                  </div>
                </div>
              </article>
            ))}

          {matchedIllustrations.length === 0 &&
            webSuggestedImages.length === 0 &&
            userTopicImages.length === 0 && (
              <div className="sm:col-span-2 lg:col-span-4 p-5 rounded-lg border border-dashed border-[#D6BA8A] dark:border-stone-700 bg-[#FFFDF8] dark:bg-stone-900/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <p className="text-sm text-stone-700 dark:text-stone-300">
                  Aún no hay fotografías guardadas específicas de “{activeResearch.query}”. Puedes buscar láminas exactas o subir tus propias imágenes en la pestaña Entorno Bíblico.
                </p>
                <button
                  type="button"
                  onClick={onOpenImageStudio}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#1E3A8A] text-white rounded-lg hover:opacity-90 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Images className="w-3.5 h-3.5" />
                  Buscar o subir imágenes del tema
                </button>
              </div>
            )}
        </div>
      </div>

      {/* 3. Hidden Truth + Myth vs Reality */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {activeResearch.hiddenTruth && (
          <div className="p-5 rounded-xl border border-[#E5C185] dark:border-amber-700/60 bg-[#FCEFD5] dark:bg-amber-950/40 space-y-2">
            <p className="text-sm font-semibold text-[#9A3412] dark:text-amber-400 inline-flex items-center gap-1.5">
              <Lightbulb className="w-4 h-4" />
              Verdad profunda poco difundida
            </p>
            <p className="text-[15.5px] text-stone-900 dark:text-stone-100 leading-relaxed">
              {activeResearch.hiddenTruth}
            </p>
          </div>
        )}

        {activeResearch.extras?.mythVsReality?.commonMyth && (
          <div className="p-5 rounded-xl border border-[#C7D2FE] dark:border-indigo-800/60 bg-[#EEF2FF] dark:bg-indigo-950/40 space-y-2.5">
            <p className="text-sm font-semibold text-[#3730A3] dark:text-indigo-300 inline-flex items-center gap-1.5">
              <Scale className="w-4 h-4" />
              Mito común vs. Realidad bíblica e histórica
            </p>
            <p className="text-sm text-stone-700 dark:text-stone-300">
              <strong className="text-stone-900 dark:text-stone-100">Lo que suele creerse: </strong>
              {activeResearch.extras.mythVsReality.commonMyth}
            </p>
            <p className="text-sm text-stone-900 dark:text-stone-100 leading-relaxed">
              <strong className="text-[#14532D] dark:text-emerald-400">Lo que revela el contexto: </strong>
              {activeResearch.extras.mythVsReality.biblicalReality}
            </p>
          </div>
        )}
      </div>

      {/* 4. Hebrew Customs + Geography + Daily Life Objects */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 p-5 rounded-xl border border-[#E4C68D] dark:border-amber-800/50 bg-[#FFFDF9] dark:bg-stone-900 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-semibold text-[#B45309] dark:text-yellow-400 inline-flex items-center gap-1.5">
              <Landmark className="w-4 h-4" />
              Costumbres Hebreas Antiguas
            </p>
            <span className="font-mono text-xs text-stone-600 dark:text-stone-400">
              {activeResearch.hebrewCustoms?.historicalEra}
            </span>
          </div>
          <h3 className="font-serif text-2xl font-bold text-stone-900 dark:text-stone-100">
            {activeResearch.hebrewCustoms?.title}
          </h3>
          <p className="text-[15.5px] text-stone-800 dark:text-stone-200 leading-relaxed">
            {activeResearch.hebrewCustoms?.everydayPractice}
          </p>
          <p className="text-sm text-stone-700 dark:text-stone-300 leading-relaxed">
            <strong className="text-stone-900 dark:text-stone-100">Base bíblica: </strong>
            {activeResearch.hebrewCustoms?.biblicalSignificance}
          </p>

          {activeResearch.hebrewCustoms?.hebrewTerms &&
            activeResearch.hebrewCustoms.hebrewTerms.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                {activeResearch.hebrewCustoms.hebrewTerms.map((ht, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-lg border border-[#E9D1A5] dark:border-stone-800 bg-[#FCF6E8] dark:bg-stone-950"
                  >
                    <p className="font-serif text-lg font-bold text-stone-900 dark:text-stone-100">
                      {ht.term}
                    </p>
                    <p className="font-mono text-xs text-[#9A3412] dark:text-amber-400">
                      {ht.pronunciation}
                    </p>
                    <p className="text-xs text-stone-700 dark:text-stone-300 mt-1">
                      {ht.meaning}
                    </p>
                  </div>
                ))}
              </div>
            )}
        </div>

        <div className="lg:col-span-5 space-y-4">
          {activeResearch.extras?.geographyAndSetting && (
            <div className="p-4 rounded-xl border border-[#BDE0DA] dark:border-teal-800/60 bg-[#F0F9F7] dark:bg-[#142322] space-y-1.5">
              <p className="text-sm font-semibold text-[#115E59] dark:text-teal-400 inline-flex items-center gap-1.5">
                <MapPin className="w-4 h-4" />
                Escenario Geográfico y Arquitectura
              </p>
              <p className="text-sm text-stone-800 dark:text-stone-200 leading-relaxed">
                {activeResearch.extras.geographyAndSetting}
              </p>
            </div>
          )}

          {activeResearch.extras?.dailyLifeObjects &&
            activeResearch.extras.dailyLifeObjects.length > 0 && (
              <div className="p-4 rounded-xl border border-[#DFC79F] dark:border-amber-800/50 bg-[#FBF3E2] dark:bg-[#231D15] space-y-2.5">
                <p className="text-sm font-semibold text-[#B45309] dark:text-yellow-400 inline-flex items-center gap-1.5">
                  <Package className="w-4 h-4" />
                  Objetos y Elementos de la Vida Diaria
                </p>
                <div className="space-y-2">
                  {activeResearch.extras.dailyLifeObjects.map((obj, idx) => (
                    <div
                      key={idx}
                      className="p-2.5 rounded-lg bg-[#FFFDF9] dark:bg-stone-900 border border-[#E8D2A9] dark:border-stone-800"
                    >
                      <p className="text-sm font-bold text-stone-900 dark:text-stone-100">
                        {obj.name}
                      </p>
                      <p className="text-xs text-stone-700 dark:text-stone-300 mt-0.5">
                        {obj.role}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
        </div>
      </div>

      {/* 5. Key Characters + Dictionary Terms */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {activeResearch.extras?.keyCharacters &&
          activeResearch.extras.keyCharacters.length > 0 && (
            <div className="p-5 rounded-xl border border-[#C6D5EC] dark:border-blue-900/50 bg-[#F3F7FE] dark:bg-[#171E2B] space-y-3">
              <p className="text-sm font-semibold text-[#1E3A8A] dark:text-blue-400 inline-flex items-center gap-1.5">
                <Users className="w-4 h-4" />
                Personajes Bíblicos Relacionados
              </p>
              <div className="space-y-2.5">
                {activeResearch.extras.keyCharacters.map((ch, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-lg bg-white dark:bg-stone-900 border border-[#D4E0F2] dark:border-stone-800"
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h4 className="font-serif text-lg font-bold text-stone-900 dark:text-stone-100">
                        {ch.name}
                      </h4>
                      <span className="text-xs font-medium text-[#1E3A8A] dark:text-blue-400">
                        {ch.role}
                      </span>
                    </div>
                    <p className="text-sm text-stone-700 dark:text-stone-300 mt-1">
                      {ch.lesson}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

        {activeResearch.dictionaryItems && activeResearch.dictionaryItems.length > 0 && (
          <div className="p-5 rounded-xl border border-[#C2DEC9] dark:border-emerald-900/50 bg-[#F1F8F3] dark:bg-[#15211A] space-y-3">
            <p className="text-sm font-semibold text-[#14532D] dark:text-emerald-400 inline-flex items-center gap-1.5">
              <Compass className="w-4 h-4" />
              Diccionario Sencillo de Términos Clave
            </p>
            <div className="space-y-2.5">
              {activeResearch.dictionaryItems.map((d, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-lg bg-white dark:bg-stone-900 border border-[#CBE2D1] dark:border-stone-800"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <h4 className="font-serif text-lg font-bold text-stone-900 dark:text-stone-100">
                      {d.term}
                    </h4>
                    <span className="font-mono text-xs text-stone-600 dark:text-stone-400">
                      {d.pronunciation}
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-[#14532D] dark:text-emerald-400 mt-0.5">
                    {d.shortMeaning}
                  </p>
                  <p className="text-sm text-stone-700 dark:text-stone-300 mt-1">
                    {d.explanation}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 6. Key Verses + Life Application + Curiosities & Reflection Questions */}
      {activeResearch.keyVerses && activeResearch.keyVerses.length > 0 && (
        <div className="space-y-2.5">
          <p className="text-sm font-semibold text-stone-800 dark:text-stone-200">
            Pasajes bíblicos fundamentales sobre “{activeResearch.query}”:
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
            {activeResearch.keyVerses.map((v, idx) => (
              <div
                key={idx}
                className="p-4 rounded-lg border border-[#C6D5EC] dark:border-blue-900/50 bg-white dark:bg-stone-900 flex flex-col justify-between gap-2"
              >
                <div>
                  <p className="font-mono text-xs font-semibold text-[#1E3A8A] dark:text-blue-400">
                    {v.reference}
                  </p>
                  <p className="font-serif text-base sm:text-lg text-stone-900 dark:text-stone-100 mt-1">
                    “{v.text}”
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onOpenPassage(
                      v.bookId || activeResearch.primaryPassage?.bookId || 'psa',
                      v.chapter || activeResearch.primaryPassage?.chapter || 23
                    )
                  }
                  className="text-left text-sm font-semibold text-[#9A3412] dark:text-amber-400 hover:underline cursor-pointer"
                >
                  Leer capítulo completo →
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* ¿Qué dice la Biblia? */}
        <div className="p-4 rounded-xl border border-[#C9CEF6] dark:border-indigo-900/50 bg-[#F4F5FD] dark:bg-[#191B2D] space-y-2">
          <p className="text-sm font-semibold text-[#3730A3] dark:text-indigo-300 inline-flex items-center gap-1.5">
            <HelpCircle className="w-4 h-4" />
            {activeResearch.lifeAnswer?.question || '¿Qué dice la Biblia hoy?'}
          </p>
          <p className="text-sm text-stone-800 dark:text-stone-200 leading-relaxed">
            {activeResearch.lifeAnswer?.clearAnswer}
          </p>
          {activeResearch.lifeAnswer?.dailyStep && (
            <p className="text-xs sm:text-sm text-[#14532D] dark:text-emerald-300 font-medium pt-1">
              <strong>Paso práctico: </strong>
              {activeResearch.lifeAnswer.dailyStep}
            </p>
          )}
        </div>

        {/* Historical Curiosities */}
        <div className="p-4 rounded-xl border border-[#E5C996] dark:border-amber-900/50 bg-[#FDF6E7] dark:bg-[#231D14] space-y-2">
          <p className="text-sm font-semibold text-[#B45309] dark:text-yellow-400">
            Aportes Extras · Curiosidades Históricas
          </p>
          {activeResearch.extras?.historicalCuriosities &&
          activeResearch.extras.historicalCuriosities.length > 0 ? (
            <ul className="space-y-1.5 text-sm text-stone-800 dark:text-stone-200 list-disc pl-4">
              {activeResearch.extras.historicalCuriosities.map((c, idx) => (
                <li key={idx} className="leading-snug">
                  {c}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-stone-700 dark:text-stone-300">
              {activeResearch.hiddenTruth}
            </p>
          )}
        </div>

        {/* Reflection Questions */}
        <div className="p-4 rounded-xl border border-[#BDE0DA] dark:border-teal-900/50 bg-[#F0F9F7] dark:bg-[#142322] space-y-2">
          <p className="text-sm font-semibold text-[#115E59] dark:text-teal-400 inline-flex items-center gap-1.5">
            <MessageCircleQuestion className="w-4 h-4" />
            Preguntas para Meditar o Compartir
          </p>
          {activeResearch.extras?.reflectionQuestions &&
          activeResearch.extras.reflectionQuestions.length > 0 ? (
            <ol className="space-y-1.5 text-sm text-stone-800 dark:text-stone-200 list-decimal pl-4">
              {activeResearch.extras.reflectionQuestions.map((q, idx) => (
                <li key={idx} className="leading-snug">
                  {q}
                </li>
              ))}
            </ol>
          ) : (
            <p className="text-sm text-stone-700 dark:text-stone-300">
              ¿Qué enseña este pasaje sobre el carácter de Dios y cómo puedes aplicarlo esta semana?
            </p>
          )}
        </div>
      </div>

      {/* 7. Authoritative Sources Footer */}
      {activeResearch.sources && activeResearch.sources.length > 0 && (
        <div className="pt-3 border-t border-[#E4BF82]/70 dark:border-stone-800 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm">
          <span className="text-stone-700 dark:text-stone-300 font-semibold">
            Fuentes históricas y bíblicas consultadas:
          </span>
          {activeResearch.sources.map((s, i) => (
            <a
              key={i}
              href={s.uri}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[#1E3A8A] dark:text-blue-400 hover:underline"
            >
              {s.title}
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          ))}
        </div>
      )}
    </section>
  );
};
