import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Images,
  Search,
  Plus,
  Check,
  Upload,
  Link2,
  Landmark,
  Loader2,
  Trash2,
  ZoomIn,
  ExternalLink,
  Sparkles,
} from 'lucide-react';
import { ActiveResearchSession, BiblicalEnvironmentImage } from '../types/bible';

export interface LightboxPlate {
  id: string;
  url: string;
  title: string;
  caption: string;
  era?: string;
  verseRef?: string;
  bookId?: string;
  chapter?: number;
}

interface BiblicalEnvironmentGalleryProps {
  activeResearch: ActiveResearchSession | null;
  savedImages: BiblicalEnvironmentImage[];
  onAddImage: (image: BiblicalEnvironmentImage) => void;
  onDeleteImage: (id: string) => void;
  onOpenLightbox: (plate: LightboxPlate) => void;
}

const ENVIRONMENT_CATEGORIES = [
  'Arquitectura y Lugares',
  'Objetos Cotidianos',
  'Costumbres y Vida Diaria',
  'Vestimentas y Oficios',
  'Paisajes Bíblicos',
  'Manuscritos y Rollos',
];

const CURATED_ARCHIVE_PLATES: Array<{
  id: string;
  title: string;
  caption: string;
  era: string;
  environmentCategory: string;
  imageUrl: string;
}> = [
  {
    id: 'curated-shepherd',
    title: 'Cayado y Vara del Pastor de Judea',
    caption:
      'Vara corta de roble para defender el rebaño y cayado curvo para guiar ovejas en las colinas de Judea.',
    era: 'Monarquía de Israel · Siglo X a.C.',
    environmentCategory: 'Vestimentas y Oficios',
    imageUrl: '/src/assets/images/custom_shepherd_staff_1795491697200.jpg',
  },
  {
    id: 'curated-hospitality',
    title: 'Mesa Baja de Hospitalidad Oriental',
    caption:
      'Pan sin levadura, jarra de barro con aceite y aceitunas servidos al huésped en un hogar bíblico.',
    era: 'Antiguo Israel · Época Patriarcal',
    environmentCategory: 'Costumbres y Vida Diaria',
    imageUrl: '/src/assets/images/custom_hospitality_table_1795491697542.jpg',
  },
  {
    id: 'curated-foot-washing',
    title: 'Jofaina de Barro y Toalla de Lino',
    caption:
      'Lavamiento de pies al llegar del camino polvoriento antes de compartir la mesa.',
    era: 'Judea y Galilea · Siglo I d.C.',
    environmentCategory: 'Costumbres y Vida Diaria',
    imageUrl: '/src/assets/images/custom_foot_washing_1795491696362.jpg',
  },
  {
    id: 'curated-garments',
    title: 'Túnica de Lino, Manto con Flecos (Tzitzit) y Sandalias',
    caption:
      'Vestimenta diaria con cordón azul teñido (tekhelet) en los flecos para recordar la Palabra.',
    era: 'Israel Antiguo · Siglo I d.C.',
    environmentCategory: 'Vestimentas y Oficios',
    imageUrl: '/src/assets/images/custom_garments_sandals_1795491699254.jpg',
  },
  {
    id: 'curated-cornerstone',
    title: 'Piedra Angular y Arco de Piedra Caliza',
    caption:
      'Bloque maestro tallado que sostiene y alinea dos muros en la arquitectura antigua de Jerusalén.',
    era: 'Jerusalén · Segundo Templo',
    environmentCategory: 'Arquitectura y Lugares',
    imageUrl: '/src/assets/images/custom_cornerstone_arch_1795491699201.jpg',
  },
  {
    id: 'curated-talent',
    title: 'Lingote de Plata (Talento) y Balanza Antiguas',
    caption:
      'Pesas de piedra calibradas y lingote metálico equivalente a casi 20 años de salario de un jornalero.',
    era: 'Mundo Bíblico Antiguo · Siglo I',
    environmentCategory: 'Objetos Cotidianos',
    imageUrl: '/src/assets/images/custom_silver_talent_1795491698377.jpg',
  },
  {
    id: 'curated-levant-atlas',
    title: 'Mapa Histórico del Levante Bíblico',
    caption:
      'Rutas antiguas entre Galilea, Samaria, Judea, Jerusalén y el valle del Jordán.',
    era: 'Tiempos Bíblicos · Geografía Antigua',
    environmentCategory: 'Paisajes Bíblicos',
    imageUrl: '/src/assets/images/biblical_levant_atlas_1795475057016.jpg',
  },
  {
    id: 'curated-dead-sea',
    title: 'Rollos Antiguos del Mar Muerto (Qumrán)',
    caption:
      'Pergaminos preservados en vasijas de barro que confirman la fidelidad del texto hebreo.',
    era: 'Siglos II a.C. – I d.C.',
    environmentCategory: 'Manuscritos y Rollos',
    imageUrl: '/src/assets/images/manuscript_dead_sea_scroll_1795475058557.jpg',
  },
  {
    id: 'curated-sinaiticus',
    title: 'Códice Griego en Pergamino Uncial',
    caption:
      'Páginas cosidas en forma de códice temprano que preservaron el Nuevo Testamento completo.',
    era: 'Siglo IV d.C.',
    environmentCategory: 'Manuscritos y Rollos',
    imageUrl: '/src/assets/images/manuscript_codex_sinaiticus_1795475058692.jpg',
  },
  {
    id: 'curated-desk',
    title: 'Mesa del Escriba con Cálamo y Tintero',
    caption:
      'Herramientas de escritura en papiro y pergamino empleadas en sinagogas y comunidades primitivas.',
    era: 'Siglo I d.C.',
    environmentCategory: 'Objetos Cotidianos',
    imageUrl: '/src/assets/images/archival_study_desk_1795475059566.jpg',
  },
];

async function compressUploadedImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('No se pudo leer el archivo seleccionado.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('El archivo no es una imagen válida.'));
      img.onload = () => {
        const maxWidth = 1080;
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export const BiblicalEnvironmentGallery: React.FC<BiblicalEnvironmentGalleryProps> = ({
  activeResearch,
  savedImages,
  onAddImage,
  onDeleteImage,
  onOpenLightbox,
}) => {
  const activeTopic = activeResearch?.query?.trim() || '';
  const [searchTopic, setSearchTopic] = useState(activeTopic || 'Vida cotidiana en tiempos de Jesús');
  const [aspectHint, setAspectHint] = useState('');
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [archiveResults, setArchiveResults] = useState<BiblicalEnvironmentImage[]>([]);
  const [failedUrls, setFailedUrls] = useState<Record<string, boolean>>({});
  const [addMode, setAddMode] = useState<'archivo' | 'curadas' | 'propia'>('archivo');
  const [galleryScope, setGalleryScope] = useState<'tema' | 'todas'>('tema');

  // Custom user upload / URL form state
  const [customTitle, setCustomTitle] = useState('');
  const [customEra, setCustomEra] = useState('Tiempos Bíblicos · Siglo I');
  const [customCategory, setCustomCategory] = useState(ENVIRONMENT_CATEGORIES[0]);
  const [customCaption, setCustomCaption] = useState('');
  const [customUrl, setCustomUrl] = useState('');
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadingFile, setUploadingFile] = useState(false);

  const lastAutoQueriedTopic = useRef<string>('');
  const searchAbortRef = useRef<AbortController | null>(null);

  const runHistoricalImageSearch = async (topicValue: string, aspectValue = '') => {
    const cleanTopic = topicValue.trim();
    if (!cleanTopic) return;

    searchAbortRef.current?.abort();
    const controller = new AbortController();
    searchAbortRef.current = controller;
    const timeoutId = window.setTimeout(() => controller.abort(), 22000);

    setSearching(true);
    setSearchError(null);

    try {
      const res = await fetch('/api/discover/images', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({ topic: cleanTopic, aspect: aspectValue }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'No se pudieron buscar imágenes del entorno bíblico.');
      }
      if (searchAbortRef.current !== controller) return;

      const normalized: BiblicalEnvironmentImage[] = Array.isArray(data.images)
        ? data.images.map((item: any, idx: number) => ({
            id: String(item.id || `env-${Date.now()}-${idx}`),
            topicQuery: cleanTopic,
            title: String(item.title || `Entorno bíblico de ${cleanTopic}`),
            caption: String(item.caption || ''),
            era: String(item.era || 'Antiguo Israel · Siglo I'),
            environmentCategory: String(item.environmentCategory || 'Entorno Bíblico'),
            imageUrl: String(item.imageUrl || ''),
            sourceLabel: item.sourceLabel ? String(item.sourceLabel) : undefined,
            sourceUrl: item.sourceUrl ? String(item.sourceUrl) : undefined,
            createdAt: new Date().toISOString(),
          }))
        : [];

      setArchiveResults(normalized.filter((i) => Boolean(i.imageUrl)));
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        if (searchAbortRef.current === controller) {
          setSearchError('La búsqueda tardó demasiado. Intenta nuevamente.');
        }
        return;
      }
      if (searchAbortRef.current === controller) {
        setSearchError(
          err instanceof Error ? err.message : 'Error buscando imágenes históricas.'
        );
      }
    } finally {
      window.clearTimeout(timeoutId);
      if (searchAbortRef.current === controller) {
        setSearching(false);
      }
    }
  };

  // Sync automatically whenever a new topic is researched from Inicio
  useEffect(() => {
    if (!activeTopic) return;
    setSearchTopic(activeTopic);
    setAspectHint('');
    if (lastAutoQueriedTopic.current !== activeTopic) {
      lastAutoQueriedTopic.current = activeTopic;
      if (activeResearch?.suggestedImages && activeResearch.suggestedImages.length > 0) {
        setArchiveResults(activeResearch.suggestedImages);
        setSearchError(null);
      } else {
        runHistoricalImageSearch(activeTopic);
      }
    }
  }, [activeTopic, activeResearch]);

  const savedUrlSet = useMemo(
    () => new Set(savedImages.map((img) => img.imageUrl)),
    [savedImages]
  );

  const displayedSavedImages = useMemo(() => {
    if (galleryScope === 'todas' || !activeTopic) {
      return savedImages;
    }
    const targetLower = activeTopic.toLowerCase();
    return savedImages.filter(
      (img) => img.topicQuery.toLowerCase() === targetLower
    );
  }, [savedImages, galleryScope, activeTopic]);

  const handleAddCandidate = (candidate: BiblicalEnvironmentImage) => {
    onAddImage({
      ...candidate,
      id: `saved-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      topicQuery: activeTopic || searchTopic || 'Estudio General',
      createdAt: new Date().toISOString(),
    });
  };

  const handleAddAllSuggestions = () => {
    archiveResults.forEach((candidate) => {
      if (!savedUrlSet.has(candidate.imageUrl) && !failedUrls[candidate.imageUrl]) {
        onAddImage({
          ...candidate,
          id: `saved-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          topicQuery: activeTopic || searchTopic || 'Estudio General',
          createdAt: new Date().toISOString(),
        });
      }
    });
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);
    setUploadingFile(true);
    try {
      const dataUrl = await compressUploadedImage(file);
      setCustomUrl(dataUrl);
      if (!customTitle.trim()) {
        setCustomTitle(file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' '));
      }
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'No se pudo procesar la imagen.');
    } finally {
      setUploadingFile(false);
    }
  };

  const handleSubmitCustomImage = (e: React.FormEvent) => {
    e.preventDefault();
    setUploadError(null);
    const cleanUrl = customUrl.trim();
    if (!cleanUrl) {
      setUploadError('Sube una fotografía desde tu dispositivo o pega un enlace válido de imagen.');
      return;
    }
    const targetTopic = activeTopic || searchTopic.trim() || 'Entorno Bíblico';
    onAddImage({
      id: `user-img-${Date.now()}`,
      topicQuery: targetTopic,
      title: customTitle.trim() || `Imagen histórica sobre ${targetTopic}`,
      caption:
        customCaption.trim() ||
        `Escena o elemento del entorno de los tiempos bíblicos vinculado a "${targetTopic}".`,
      era: customEra.trim() || 'Tiempos Bíblicos',
      environmentCategory: customCategory,
      imageUrl: cleanUrl,
      sourceLabel: 'Añadida por el estudiante',
      isUserAdded: true,
      createdAt: new Date().toISOString(),
    });
    setCustomTitle('');
    setCustomCaption('');
    setCustomUrl('');
  };

  return (
    <div className="space-y-6">
      {/* Main Studio Header + Mode Selector */}
      <section className="rounded-xl border border-[#DFB975] dark:border-amber-800/60 bg-gradient-to-br from-[#FDF4DE] via-[#FFFDF8] to-[#F7E8C3] dark:from-[#261E14] dark:via-[#1D1915] dark:to-[#221B12] p-5 sm:p-6 space-y-5 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-[#9A3412] dark:text-amber-400 inline-flex items-center gap-1.5">
              <Images className="w-4 h-4" />
              Entorno Visual de los Tiempos Bíblicos
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-stone-900 dark:text-stone-100 mt-1">
              {activeTopic
                ? `Añadir imágenes del mundo bíblico sobre “${activeTopic}”`
                : 'Añadir imágenes del entorno histórico, objetos y lugares bíblicos'}
            </h2>
            <p className="text-sm sm:text-[15px] text-stone-700 dark:text-stone-300 mt-1">
              Busca fotografías reales de museos y arqueología, elige láminas ilustradas o sube tus propias imágenes para visualizar cómo vivían en la época bíblica.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-[#EBDAB5] dark:bg-stone-900 rounded-lg shrink-0">
            {[
              { id: 'archivo', label: 'Buscar en Museos', icon: Search },
              { id: 'curadas', label: 'Láminas del Códice', icon: Landmark },
              { id: 'propia', label: 'Subir o Pegar URL', icon: Upload },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = addMode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setAddMode(tab.id as 'archivo' | 'curadas' | 'propia')}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-white dark:bg-stone-800 text-stone-950 dark:text-amber-300 font-semibold shadow-xs'
                      : 'text-stone-700 dark:text-stone-300 hover:text-stone-950'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Mode 1: Free Museum / Archaeological Image Search */}
        {addMode === 'archivo' && (
          <div className="space-y-4">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                runHistoricalImageSearch(searchTopic, aspectHint);
              }}
              className="grid grid-cols-1 md:grid-cols-12 gap-2.5"
            >
              <div className="md:col-span-5 relative">
                <Search className="w-4 h-4 text-stone-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchTopic}
                  onChange={(e) => setSearchTopic(e.target.value)}
                  placeholder="Tema bíblico (ej. El templo, El buen pastor, Bodas...)"
                  className="w-full pl-10 pr-4 py-2.5 text-sm sm:text-base bg-white dark:bg-stone-900 border border-[#CBB389] dark:border-stone-700 rounded-lg text-stone-900 dark:text-stone-100"
                />
              </div>
              <div className="md:col-span-4">
                <input
                  type="text"
                  value={aspectHint}
                  onChange={(e) => setAspectHint(e.target.value)}
                  placeholder="Elemento del entorno (ej. lámpara, sinagoga, sandalias)"
                  className="w-full px-3.5 py-2.5 text-sm sm:text-base bg-white dark:bg-stone-900 border border-[#CBB389] dark:border-stone-700 rounded-lg text-stone-900 dark:text-stone-100"
                />
              </div>
              <div className="md:col-span-3 flex gap-2">
                <button
                  type="submit"
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-sm font-semibold bg-[#9A3412] hover:bg-[#7c290d] text-white rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {searching ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Sparkles className="w-4 h-4" />
                  )}
                  Buscar Imágenes
                </button>
              </div>
            </form>

            {/* Quick biblical environment chips */}
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-semibold text-stone-700 dark:text-stone-300">
                Aspectos del entorno rápido:
              </span>
              {[
                'Jerusalén y el Templo',
                'Casas y aldeas de Galilea',
                'Lámparas de aceite y cerámica',
                'Pan, olivos y hospitalidad',
                'Sinagoga y rollos de la Torá',
                'Barcas y pesca en Galilea',
              ].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    setAspectHint(preset);
                    runHistoricalImageSearch(searchTopic || activeTopic || preset, preset);
                  }}
                  className="px-2.5 py-1 rounded-md border border-[#D8BE8F] dark:border-stone-700 bg-[#FFFDF8] dark:bg-stone-900 text-stone-800 dark:text-stone-200 hover:bg-[#F7E7C2] dark:hover:bg-stone-800 transition-colors cursor-pointer"
                >
                  {preset}
                </button>
              ))}
            </div>

            {searchError && (
              <p className="text-sm text-red-700 dark:text-red-300">{searchError}</p>
            )}

            {searching && archiveResults.length === 0 && (
              <div className="py-10 text-center text-stone-700 dark:text-stone-300 space-y-2">
                <Loader2 className="w-6 h-6 animate-spin mx-auto text-[#9A3412] dark:text-amber-400" />
                <p className="text-sm">
                  Explorando archivos históricos y fotografías arqueológicas de los tiempos bíblicos...
                </p>
              </div>
            )}

            {archiveResults.length > 0 && (
              <div className="space-y-3 pt-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-stone-800 dark:text-stone-200">
                    Imágenes históricas encontradas ({archiveResults.length})
                  </p>
                  <button
                    type="button"
                    onClick={handleAddAllSuggestions}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#14532D] hover:bg-[#0f3f22] text-white rounded-md transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Añadir todas al tema
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {archiveResults.map((item) => {
                    const alreadyAdded = savedUrlSet.has(item.imageUrl);
                    const broken = Boolean(failedUrls[item.imageUrl]);
                    if (broken) return null;

                    return (
                      <article
                        key={item.id}
                        className="rounded-lg border border-[#DEC497] dark:border-stone-700 bg-[#FFFDF9] dark:bg-stone-900 overflow-hidden flex flex-col justify-between"
                      >
                        <div>
                          <button
                            type="button"
                            onClick={() =>
                              onOpenLightbox({
                                id: item.id,
                                url: item.imageUrl,
                                title: item.title,
                                caption: item.caption,
                                era: `${item.environmentCategory} · ${item.era}`,
                              })
                            }
                            className="relative block w-full aspect-[4/3] bg-stone-200 dark:bg-stone-950 overflow-hidden group cursor-pointer"
                          >
                            <img
                              src={item.imageUrl}
                              alt={item.title}
                              referrerPolicy="no-referrer"
                              loading="lazy"
                              onError={() =>
                                setFailedUrls((prev) => ({ ...prev, [item.imageUrl]: true }))
                              }
                              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                            />
                            <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded bg-stone-950/75 text-white text-[11px] inline-flex items-center gap-1">
                              <ZoomIn className="w-3 h-3" />
                              Ampliar
                            </span>
                          </button>
                          <div className="p-3.5 space-y-1">
                            <p className="text-[11px] font-semibold uppercase tracking-wide text-[#9A3412] dark:text-amber-400">
                              {item.environmentCategory}
                            </p>
                            <h3 className="font-serif text-base font-bold text-stone-900 dark:text-stone-100 line-clamp-1">
                              {item.title}
                            </h3>
                            <p className="text-xs text-stone-700 dark:text-stone-300 line-clamp-2 leading-relaxed">
                              {item.caption}
                            </p>
                          </div>
                        </div>

                        <div className="px-3.5 py-2.5 bg-[#FAF3E2] dark:bg-stone-950/70 border-t border-[#E6D1AA] dark:border-stone-800 flex items-center justify-between gap-2">
                          {item.sourceUrl ? (
                            <a
                              href={item.sourceUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-[11px] text-[#1E3A8A] dark:text-blue-400 hover:underline truncate"
                            >
                              {item.sourceLabel || 'Archivo'}
                              <ExternalLink className="w-3 h-3 shrink-0" />
                            </a>
                          ) : (
                            <span className="text-[11px] text-stone-500">{item.era}</span>
                          )}

                          <button
                            type="button"
                            disabled={alreadyAdded}
                            onClick={() => handleAddCandidate(item)}
                            className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                              alreadyAdded
                                ? 'bg-[#DCFCE7] text-[#14532D] dark:bg-emerald-950 dark:text-emerald-300'
                                : 'bg-[#1E3A8A] hover:bg-[#172e6e] text-white cursor-pointer'
                            }`}
                          >
                            {alreadyAdded ? (
                              <>
                                <Check className="w-3.5 h-3.5" />
                                Añadida
                              </>
                            ) : (
                              <>
                                <Plus className="w-3.5 h-3.5" />
                                Añadir
                              </>
                            )}
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Mode 2: Curated Built-in Museum Illustrations */}
        {addMode === 'curadas' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
            {CURATED_ARCHIVE_PLATES.map((plate) => {
              const alreadyAdded = savedUrlSet.has(plate.imageUrl);
              return (
                <div
                  key={plate.id}
                  className="rounded-lg border border-[#DEC497] dark:border-stone-700 bg-[#FFFDF9] dark:bg-stone-900 overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <button
                      type="button"
                      onClick={() =>
                        onOpenLightbox({
                          id: plate.id,
                          url: plate.imageUrl,
                          title: plate.title,
                          caption: plate.caption,
                          era: plate.era,
                        })
                      }
                      className="block w-full aspect-[4/3] overflow-hidden bg-stone-100 dark:bg-stone-950 cursor-pointer"
                    >
                      <img
                        src={plate.imageUrl}
                        alt={plate.title}
                        loading="lazy"
                        className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                      />
                    </button>
                    <div className="p-3 space-y-1">
                      <p className="text-[11px] font-semibold text-[#9A3412] dark:text-amber-400">
                        {plate.environmentCategory}
                      </p>
                      <h3 className="font-serif text-sm font-bold text-stone-900 dark:text-stone-100 leading-snug">
                        {plate.title}
                      </h3>
                    </div>
                  </div>

                  <div className="p-3 pt-0">
                    <button
                      type="button"
                      disabled={alreadyAdded}
                      onClick={() =>
                        onAddImage({
                          id: `curated-${Date.now()}-${plate.id}`,
                          topicQuery: activeTopic || searchTopic || 'Entorno Bíblico',
                          title: plate.title,
                          caption: plate.caption,
                          era: plate.era,
                          environmentCategory: plate.environmentCategory,
                          imageUrl: plate.imageUrl,
                          sourceLabel: 'Ilustración de Códice',
                          createdAt: new Date().toISOString(),
                        })
                      }
                      className={`w-full inline-flex items-center justify-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                        alreadyAdded
                          ? 'bg-[#DCFCE7] text-[#14532D] dark:bg-emerald-950 dark:text-emerald-300'
                          : 'bg-[#1E3A8A] hover:bg-[#172e6e] text-white cursor-pointer'
                      }`}
                    >
                      {alreadyAdded ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          En tu galería
                        </>
                      ) : (
                        <>
                          <Plus className="w-3.5 h-3.5" />
                          Añadir lámina
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Mode 3: Upload Photo from Device or Paste Image URL */}
        {addMode === 'propia' && (
          <form
            onSubmit={handleSubmitCustomImage}
            className="p-4 sm:p-5 rounded-lg border border-[#DFC69B] dark:border-stone-700 bg-[#FFFDF9] dark:bg-stone-900 space-y-4"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-stone-800 dark:text-stone-200">
                  1. Subir imagen desde tu dispositivo
                </label>
                <label className="flex items-center justify-center gap-2 px-4 py-3 rounded-lg border-2 border-dashed border-[#CBB389] dark:border-stone-600 bg-[#FAF2E1] dark:bg-stone-950/60 hover:border-[#9A3412] transition-colors cursor-pointer text-sm font-medium text-stone-800 dark:text-stone-200">
                  {uploadingFile ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Upload className="w-4 h-4 text-[#9A3412] dark:text-amber-400" />
                  )}
                  <span>Elegir foto o ilustración (JPG / PNG / WebP)</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="sr-only"
                  />
                </label>
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-semibold text-stone-800 dark:text-stone-200">
                  O pegar enlace (URL) directo de una imagen
                </label>
                <div className="relative">
                  <Link2 className="w-4 h-4 text-stone-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={customUrl.startsWith('data:') ? 'Imagen subida lista para guardar' : customUrl}
                    onChange={(e) => setCustomUrl(e.target.value)}
                    placeholder="https://..."
                    className="w-full pl-9 pr-3 py-2.5 text-sm bg-white dark:bg-stone-950 border border-[#CBB389] dark:border-stone-700 rounded-lg text-stone-900 dark:text-stone-100"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1">
                  Título de la imagen
                </label>
                <input
                  type="text"
                  value={customTitle}
                  onChange={(e) => setCustomTitle(e.target.value)}
                  placeholder="Ej. Lámpara de aceite de barro del siglo I"
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-stone-950 border border-[#CBB389] dark:border-stone-700 rounded-lg text-stone-900 dark:text-stone-100"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1">
                  Categoría del entorno bíblico
                </label>
                <select
                  value={customCategory}
                  onChange={(e) => setCustomCategory(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-stone-950 border border-[#CBB389] dark:border-stone-700 rounded-lg text-stone-900 dark:text-stone-100"
                >
                  {ENVIRONMENT_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1">
                  Época o lugar histórico
                </label>
                <input
                  type="text"
                  value={customEra}
                  onChange={(e) => setCustomEra(e.target.value)}
                  placeholder="Ej. Galilea · Siglo I d.C."
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-stone-950 border border-[#CBB389] dark:border-stone-700 rounded-lg text-stone-900 dark:text-stone-100"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1">
                ¿Cómo ayuda esta imagen a entender el tema bíblico?
              </label>
              <textarea
                rows={2}
                value={customCaption}
                onChange={(e) => setCustomCaption(e.target.value)}
                placeholder="Describe brevemente qué objeto, lugar o costumbre muestra en los tiempos bíblicos..."
                className="w-full px-3 py-2 text-sm bg-white dark:bg-stone-950 border border-[#CBB389] dark:border-stone-700 rounded-lg text-stone-900 dark:text-stone-100"
              />
            </div>

            {customUrl && (
              <div className="flex items-center gap-3 p-2.5 rounded-lg bg-[#FAF2E1] dark:bg-stone-950 border border-[#DFC69B] dark:border-stone-800">
                <img
                  src={customUrl}
                  alt="Vista previa"
                  referrerPolicy="no-referrer"
                  className="w-20 h-16 object-cover rounded border border-stone-300"
                />
                <p className="text-xs text-stone-700 dark:text-stone-300">
                  Vista previa lista. Se guardará junto al tema{' '}
                  <strong>“{activeTopic || searchTopic || 'Entorno Bíblico'}”</strong>.
                </p>
              </div>
            )}

            {uploadError && (
              <p className="text-sm text-red-700 dark:text-red-300">{uploadError}</p>
            )}

            <div className="flex justify-end">
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold bg-[#14532D] hover:bg-[#0f3f22] text-white rounded-lg transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Guardar Imagen en la Galería del Tema
              </button>
            </div>
          </form>
        )}
      </section>

      {/* Saved User Gallery of Biblical Environment Images */}
      <section className="rounded-xl border border-[#D8C7A6] dark:border-stone-700 bg-[#FFFDF9] dark:bg-[#1D1A17] p-5 sm:p-6 space-y-4 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-serif text-xl sm:text-2xl font-bold text-stone-900 dark:text-stone-100">
              Galería Guardada del Entorno Bíblico
            </h3>
            <p className="text-sm text-stone-600 dark:text-stone-400">
              {displayedSavedImages.length === 0
                ? 'Aún no has guardado imágenes para este tema. Añade arriba desde los museos, las láminas de Códice o tu dispositivo.'
                : `${displayedSavedImages.length} imagen(es) guardada(s) para ilustrar el contexto bíblico.`}
            </p>
          </div>

          {activeTopic && savedImages.length > 0 && (
            <div className="flex items-center gap-1 p-1 bg-[#EFE3C8] dark:bg-stone-900 rounded-lg text-xs font-medium">
              <button
                type="button"
                onClick={() => setGalleryScope('tema')}
                className={`px-3 py-1.5 rounded-md transition-colors cursor-pointer ${
                  galleryScope === 'tema'
                    ? 'bg-white dark:bg-stone-800 text-stone-950 dark:text-stone-100 font-semibold'
                    : 'text-stone-700 dark:text-stone-300'
                }`}
              >
                Tema: “{activeTopic}”
              </button>
              <button
                type="button"
                onClick={() => setGalleryScope('todas')}
                className={`px-3 py-1.5 rounded-md transition-colors cursor-pointer ${
                  galleryScope === 'todas'
                    ? 'bg-white dark:bg-stone-800 text-stone-950 dark:text-stone-100 font-semibold'
                    : 'text-stone-700 dark:text-stone-300'
                }`}
              >
                Todas ({savedImages.length})
              </button>
            </div>
          )}
        </div>

        {displayedSavedImages.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {displayedSavedImages.map((img) => (
              <article
                key={img.id}
                className="rounded-lg border border-[#E2D0AF] dark:border-stone-800 bg-[#FCF7EC] dark:bg-stone-900 overflow-hidden flex flex-col justify-between"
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
                        era: `${img.environmentCategory} · ${img.era}`,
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
                    <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded bg-stone-950/75 text-white text-[11px] inline-flex items-center gap-1">
                      <ZoomIn className="w-3 h-3" />
                      Ver grande
                    </span>
                  </button>
                  <div className="p-4 space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-xs text-stone-600 dark:text-stone-400">
                      <span className="font-semibold text-[#9A3412] dark:text-amber-400">
                        {img.environmentCategory}
                      </span>
                      <span>Tema: {img.topicQuery}</span>
                    </div>
                    <h4 className="font-serif text-lg font-bold text-stone-900 dark:text-stone-100">
                      {img.title}
                    </h4>
                    <p className="text-xs sm:text-sm text-stone-700 dark:text-stone-300 leading-relaxed">
                      {img.caption}
                    </p>
                  </div>
                </div>

                <div className="px-4 py-2.5 bg-[#F5EAD2] dark:bg-stone-950/60 border-t border-[#E5D3B0] dark:border-stone-800 flex items-center justify-between gap-2">
                  <span className="text-[11px] text-stone-600 dark:text-stone-400 truncate">
                    {img.sourceLabel || img.era}
                  </span>
                  <button
                    type="button"
                    onClick={() => onDeleteImage(img.id)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-red-700 dark:text-red-400 hover:underline cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Quitar
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
