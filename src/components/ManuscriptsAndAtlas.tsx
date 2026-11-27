import React, { useState } from 'react';
import { ScrollText, MapPin, ArrowUpRight, ZoomIn } from 'lucide-react';
import { BIBLICAL_ATLAS_SITES, HISTORICAL_MANUSCRIPTS } from '../data/manuscriptsAndAtlas';
import { AtlasSite, ManuscriptDocument } from '../types/bible';

interface ManuscriptsAndAtlasProps {
  onOpenPassage: (bookId: string, chapter: number) => void;
}

export const ManuscriptsAndAtlas: React.FC<ManuscriptsAndAtlasProps> = ({ onOpenPassage }) => {
  const [selectedMs, setSelectedMs] = useState<ManuscriptDocument>(HISTORICAL_MANUSCRIPTS[0]);
  const [variantView, setVariantView] = useState<'both' | 'readingA' | 'readingB'>('both');
  const [selectedSite, setSelectedSite] = useState<AtlasSite>(BIBLICAL_ATLAS_SITES[0]);
  const [zoomPlate, setZoomPlate] = useState(false);

  return (
    <div className="space-y-10">
      {/* Section 1: Digitized Historical Manuscripts Archive */}
      <section className="space-y-6">
        <div className="border-b border-[#D8CBB3] dark:border-stone-800 pb-4">
          <div className="text-sm font-medium text-[#7C5A34] dark:text-amber-400 flex items-center gap-2">
            <span>Archivo de Crítica Textual</span>
            <span aria-hidden="true">·</span>
            <span>Testigos Hebreos y Griegos Digitalizados</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-stone-900 dark:text-stone-100 mt-1 text-balance">
            Manuscritos Bíblicos Históricos
          </h1>
          <p className="text-base text-stone-700 dark:text-stone-300 mt-1.5 max-w-3xl leading-relaxed">
            Explora los códices y rollos reales sobre los que se fundamentan las traducciones modernas: desde las cuevas de Qumrán hasta los grandes unciales griegos y el Texto Masorético.
          </p>
        </div>

        {/* Manuscript Selector Tabs */}
        <div className="flex flex-wrap gap-2">
          {HISTORICAL_MANUSCRIPTS.map((ms) => {
            const active = ms.id === selectedMs.id;
            return (
              <button
                key={ms.id}
                type="button"
                onClick={() => {
                  setSelectedMs(ms);
                  setZoomPlate(false);
                }}
                className={`px-4 py-2 text-sm font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#78350F] dark:bg-amber-600 text-white border-[#78350F] dark:border-amber-600 shadow-xs'
                    : 'bg-[#FFFDF9] dark:bg-[#1D1A17] text-stone-800 dark:text-stone-300 border-[#D8CBB3] dark:border-stone-700 hover:border-[#B69D77]'
                }`}
              >
                {ms.title}
              </button>
            );
          })}
        </div>

        {/* Museum Accession Detail View */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* High-res Archival Plate */}
          <div className="lg:col-span-7 border border-[#D8CBB3] dark:border-stone-700 bg-stone-100 dark:bg-stone-900 rounded-xl shadow-xs overflow-hidden flex flex-col">
            <div className="relative flex-1 min-h-[340px] overflow-hidden bg-stone-900">
              <img
                src={selectedMs.imageUrl}
                alt={selectedMs.title}
                referrerPolicy="no-referrer"
                className={`w-full h-full object-cover transition-transform duration-300 ${
                  zoomPlate ? 'scale-125 cursor-zoom-out' : 'scale-100 cursor-zoom-in'
                }`}
                onClick={() => setZoomPlate((z) => !z)}
              />
              <button
                type="button"
                onClick={() => setZoomPlate((z) => !z)}
                className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-semibold bg-stone-950/85 text-white rounded-md hover:bg-stone-950 transition-colors"
              >
                <ZoomIn className="w-4 h-4" />
                {zoomPlate ? 'Restaurar vista' : 'Ampliar lámina'}
              </button>
            </div>
            <div className="px-5 py-3.5 bg-[#FFFDF9] dark:bg-[#1D1A17] border-t border-[#D8CBB3] dark:border-stone-700 flex flex-wrap items-center justify-between gap-2">
              <span className="font-serif italic text-sm text-stone-700 dark:text-stone-300">
                Lámina de archivo · {selectedMs.title} ({selectedMs.date})
              </span>
              <span className="font-mono text-xs text-stone-600 dark:text-stone-400">
                {selectedMs.hebrewOrGreekName}
              </span>
            </div>
          </div>

          {/* Accession Metadata Grid & Famous Textual Variant */}
          <div className="lg:col-span-5 border border-[#D8CBB3] dark:border-stone-700 bg-[#FFFDF9] dark:bg-[#1D1A17] rounded-xl shadow-xs p-6 flex flex-col justify-between space-y-5">
            <div className="space-y-4">
              <div>
                <h2 className="font-serif text-2xl sm:text-[1.7rem] font-bold text-stone-900 dark:text-stone-100">
                  {selectedMs.title}
                </h2>
                <p className="text-base text-stone-700 dark:text-stone-300 mt-1.5 leading-relaxed">
                  {selectedMs.significance}
                </p>
              </div>

              {/* Definition List (Museum Accession Spec) */}
              <dl className="divide-y divide-[#E7DCC8] dark:divide-stone-800 text-sm border-y border-[#E7DCC8] dark:border-stone-800">
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-stone-600 dark:text-stone-400 shrink-0 font-medium">Datación</dt>
                  <dd className="font-mono text-stone-900 dark:text-stone-100 text-right">{selectedMs.date}</dd>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-stone-600 dark:text-stone-400 shrink-0 font-medium">Procedencia</dt>
                  <dd className="text-stone-900 dark:text-stone-100 text-right">{selectedMs.origin}</dd>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-stone-600 dark:text-stone-400 shrink-0 font-medium">Repositorio</dt>
                  <dd className="text-stone-900 dark:text-stone-100 text-right">{selectedMs.repository}</dd>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-stone-600 dark:text-stone-400 shrink-0 font-medium">Escritura</dt>
                  <dd className="text-stone-900 dark:text-stone-100 text-right">{selectedMs.language}</dd>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-stone-600 dark:text-stone-400 shrink-0 font-medium">Soporte físico</dt>
                  <dd className="text-stone-900 dark:text-stone-100 text-right">{selectedMs.material}</dd>
                </div>
              </dl>

              {/* Interactive Textual Collation Box */}
              <div className="p-4 bg-[#FBF2E1] dark:bg-[#251E15] border border-[#E2C89B] dark:border-amber-900/50 rounded-lg space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[#9A3412] dark:text-amber-400">
                    <ScrollText className="w-4 h-4" />
                    Colación Crítica · {selectedMs.famousVariant.reference}
                  </span>
                  <div className="flex items-center gap-1 text-xs">
                    {(['both', 'readingA', 'readingB'] as const).map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => setVariantView(mode)}
                        className={`px-2.5 py-1 rounded font-semibold transition-colors whitespace-nowrap shrink-0 ${
                          variantView === mode
                            ? 'bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900'
                            : 'text-stone-700 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
                        }`}
                      >
                        {mode === 'both' ? 'Ambas' : mode === 'readingA' ? 'Testigo A' : 'Testigo B'}
                      </button>
                    ))}
                  </div>
                </div>

                {(variantView === 'both' || variantView === 'readingA') && (
                  <p className="text-sm font-serif text-stone-900 dark:text-stone-100 leading-relaxed">
                    {selectedMs.famousVariant.readingA}
                  </p>
                )}
                {(variantView === 'both' || variantView === 'readingB') && (
                  <p className="text-sm font-serif text-stone-800 dark:text-stone-300 leading-relaxed">
                    {selectedMs.famousVariant.readingB}
                  </p>
                )}
                <p className="text-sm text-stone-700 dark:text-stone-300 leading-relaxed pt-2 border-t border-[#E2C89B]/70 dark:border-amber-900/40">
                  {selectedMs.famousVariant.commentary}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onOpenPassage(selectedMs.linkedBookId, selectedMs.linkedChapter)}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold bg-[#78350F] hover:bg-[#5c280b] dark:bg-amber-600 dark:hover:bg-amber-700 text-white rounded-lg transition-colors"
            >
              Estudiar {selectedMs.famousVariant.reference} en el Lector
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Section 2: Interactive Biblical Historical Atlas */}
      <section className="space-y-6 pt-6 border-t border-[#D8CBB3] dark:border-stone-800">
        <div>
          <div className="text-sm font-medium text-[#115E59] dark:text-teal-400 flex items-center gap-2">
            <span>Geografía Histórica y Arqueología</span>
            <span aria-hidden="true">·</span>
            <span>Cercano Oriente Antiguo y Mediterráneo</span>
          </div>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-stone-900 dark:text-stone-100 mt-1">
            Atlas Bíblico Interactivo
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Interactive Map Canvas */}
          <div className="lg:col-span-8 border border-[#D8CBB3] dark:border-stone-700 bg-stone-100 dark:bg-stone-900 rounded-xl shadow-xs overflow-hidden relative min-h-[360px]">
            <img
              src="/src/assets/images/biblical_levant_atlas_1795475057016.jpg"
              alt="Mapa histórico del Cercano Oriente Antiguo y el Mediterráneo Oriental"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            {BIBLICAL_ATLAS_SITES.map((site) => {
              const active = site.id === selectedSite.id;
              return (
                <button
                  key={site.id}
                  type="button"
                  onClick={() => setSelectedSite(site)}
                  style={{ left: `${site.xPercent}%`, top: `${site.yPercent}%` }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 inline-flex items-center gap-1 px-3 py-1 text-xs font-semibold rounded-md border shadow-sm transition-transform ${
                    active
                      ? 'bg-[#78350F] text-white border-white scale-105 z-20'
                      : 'bg-[#FFFDF9]/95 text-stone-900 border-[#CBBBA0] hover:scale-105 z-10'
                  }`}
                >
                  <MapPin className="w-3.5 h-3.5 shrink-0" />
                  <span className="whitespace-nowrap">{site.name}</span>
                </button>
              );
            })}
          </div>

          {/* Selected Archaeological Site Details */}
          <div className="lg:col-span-4 border border-[#D8CBB3] dark:border-stone-700 bg-[#FFFDF9] dark:bg-[#1D1A17] rounded-xl shadow-xs p-6 flex flex-col justify-between space-y-5">
            <div className="space-y-3.5">
              <div className="text-sm font-medium text-[#7C5A34] dark:text-amber-400">
                {selectedSite.region} · {selectedSite.era}
              </div>
              <h3 className="font-serif text-2xl sm:text-[1.7rem] font-bold text-stone-900 dark:text-stone-100">
                {selectedSite.name}
              </h3>
              <p className="text-sm font-mono text-stone-600 dark:text-stone-400">
                Nombre antiguo: {selectedSite.ancientName}
              </p>
              <p className="text-base text-stone-800 dark:text-stone-300 leading-relaxed">
                {selectedSite.description}
              </p>
              <div className="p-4 rounded-lg bg-[#EDF6F5] dark:bg-[#152423] border border-[#C2DFDC] dark:border-teal-900/50 space-y-1.5">
                <p className="text-sm font-bold text-[#115E59] dark:text-teal-300">
                  Evidencia Arqueológica Documentada
                </p>
                <p className="text-sm text-stone-800 dark:text-stone-200 leading-relaxed">
                  {selectedSite.archaeologicalEvidence}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onOpenPassage(selectedSite.keyPassage.bookId, selectedSite.keyPassage.chapter)}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold border border-[#CBBBA0] dark:border-stone-700 bg-[#FAF5EA] dark:bg-stone-800/70 text-stone-900 dark:text-stone-100 hover:bg-[#EFE4CF] dark:hover:bg-stone-800 rounded-lg transition-colors"
            >
              Abrir {selectedSite.keyPassage.label}
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
