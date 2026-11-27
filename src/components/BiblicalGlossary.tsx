import React, { useMemo, useState } from 'react';
import {
  Search,
  BookOpen,
  ArrowUpRight,
  HelpCircle,
  Lightbulb,
  X,
} from 'lucide-react';
import {
  GlossaryCategory,
  GlossaryTerm,
  THEOLOGICAL_GLOSSARY,
} from '../data/theologicalGlossary';

interface BiblicalGlossaryProps {
  onOpenPassage: (bookId: string, chapter: number) => void;
}

const CATEGORIES: Array<'ALL' | GlossaryCategory> = [
  'ALL',
  'Salvación',
  'Lectura Bíblica',
  'Manuscritos',
  'Vida Cristiana',
];

const INLINE_PASSAGE_TERMS: Array<{ id: string; label: string }> = [
  { id: 'glos-exegesis', label: 'exégesis' },
  { id: 'glos-pacto', label: 'pacto' },
  { id: 'glos-gracia', label: 'gracia' },
  { id: 'glos-justificacion', label: 'justificación' },
  { id: 'glos-redencion', label: 'redención' },
  { id: 'glos-masoretico', label: 'Texto Masorético' },
];

export const BiblicalGlossary: React.FC<BiblicalGlossaryProps> = ({ onOpenPassage }) => {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'ALL' | GlossaryCategory>('ALL');
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [pinnedId, setPinnedId] = useState<string | null>(null);
  const [inlineActiveId, setInlineActiveId] = useState<string | null>(null);

  const filteredTerms = useMemo(() => {
    const q = search.trim().toLowerCase();
    return THEOLOGICAL_GLOSSARY.filter((item) => {
      const matchesCategory = category === 'ALL' || item.category === category;
      const matchesQuery =
        !q ||
        item.term.toLowerCase().includes(q) ||
        item.simpleDefinition.toLowerCase().includes(q) ||
        item.originalRoot.toLowerCase().includes(q);
      return matchesCategory && matchesQuery;
    });
  }, [search, category]);

  const inlineActiveTerm = useMemo(
    () => THEOLOGICAL_GLOSSARY.find((t) => t.id === inlineActiveId) ?? null,
    [inlineActiveId]
  );

  const getTermById = (id: string): GlossaryTerm | undefined =>
    THEOLOGICAL_GLOSSARY.find((t) => t.id === id);

  const renderInlineHoverWord = (id: string, displayText: string) => {
    const termData = getTermById(id);
    if (!termData) return displayText;
    const isOpen = inlineActiveId === id;

    return (
      <span
        className="relative inline-block"
        onMouseEnter={() => setInlineActiveId(id)}
        onMouseLeave={() => setInlineActiveId((cur) => (cur === id ? null : cur))}
      >
        <button
          type="button"
          onFocus={() => setInlineActiveId(id)}
          onBlur={() => setInlineActiveId((cur) => (cur === id ? null : cur))}
          onClick={() => setInlineActiveId((cur) => (cur === id ? null : id))}
          className={`font-semibold underline decoration-dotted decoration-2 underline-offset-4 transition-colors px-1 rounded ${
            isOpen
              ? 'bg-[#FCEFD5] dark:bg-amber-900/50 text-[#9A3412] dark:text-amber-300'
              : 'text-[#1E3A8A] dark:text-blue-300 decoration-[#B45309] hover:bg-[#FCEFD5]/70 dark:hover:bg-amber-950/40'
          }`}
        >
          {displayText}
        </button>

        {isOpen && (
          <div
            role="tooltip"
            className="z-30 absolute left-1/2 -translate-x-1/2 bottom-full mb-2.5 w-72 sm:w-80 p-4 rounded-xl border-2 border-[#D9A75A] dark:border-amber-600 bg-[#FFFDF8] dark:bg-[#241F1A] shadow-xl text-left pointer-events-auto"
          >
            <div className="flex items-start justify-between gap-2">
              <p className="text-xs font-bold uppercase tracking-wide text-[#9A3412] dark:text-amber-400">
                En palabras simples
              </p>
              <span className="font-mono text-[11px] text-stone-600 dark:text-stone-400">
                {termData.pronunciation}
              </span>
            </div>
            <p className="font-serif text-lg font-bold text-stone-900 dark:text-stone-100 mt-0.5">
              {termData.term}
            </p>
            <p className="text-sm text-stone-800 dark:text-stone-200 leading-relaxed mt-1.5">
              {termData.simpleDefinition}
            </p>
            <p className="text-xs italic text-[#14532D] dark:text-emerald-300 mt-2 bg-[#EAF4ED] dark:bg-emerald-950/40 p-2 rounded-md">
              {termData.everydayAnalogy}
            </p>
          </div>
        )}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Intro & Live Hover Reading Practice Box */}
      <section className="rounded-xl border border-[#C6D5EC] dark:border-blue-900/60 bg-gradient-to-br from-[#F2F6FD] via-[#FFFDF9] to-[#FCF3E1] dark:from-[#182030] dark:via-[#1D1A17] dark:to-[#241D14] p-6 sm:p-7 space-y-4 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <p className="text-sm font-semibold uppercase tracking-wider text-[#1E3A8A] dark:text-blue-400">
              Glosario Bíblico Interactivo · Cero Tecnicismos
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-stone-900 dark:text-stone-100">
              Pasa el ratón sobre cualquier palabra difícil para verla en español sencillo
            </h2>
          </div>
          <span className="text-sm font-medium text-stone-700 dark:text-stone-300 shrink-0">
            {THEOLOGICAL_GLOSSARY.length} términos explicados con ejemplos diarios
          </span>
        </div>

        {/* Interactive Demo Sentence with Hover Popovers */}
        <div className="p-5 rounded-xl border border-[#DFD2BA] dark:border-stone-700 bg-[#FFFDF9] dark:bg-stone-900/70 space-y-3">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[#9A3412] dark:text-amber-400">
            <HelpCircle className="w-4 h-4" />
            Prueba aquí mismo: pasa el cursor (o toca) sobre las palabras subrayadas
          </div>
          <p className="font-serif text-lg sm:text-xl leading-loose text-stone-900 dark:text-stone-100">
            Al hacer una buena {renderInlineHoverWord('glos-exegesis', 'exégesis')} del{' '}
            {renderInlineHoverWord('glos-masoretico', 'Texto Masorético')} y de las cartas de Pablo,
            descubrimos que la salvación no es un trámite frío, sino un{' '}
            {renderInlineHoverWord('glos-pacto', 'pacto')} de amor: por pura{' '}
            {renderInlineHoverWord('glos-gracia', 'gracia')} recibimos{' '}
            {renderInlineHoverWord('glos-justificacion', 'justificación')} completa y{' '}
            {renderInlineHoverWord('glos-redencion', 'redención')} eterna.
          </p>
          {inlineActiveTerm && (
            <div className="pt-2 border-t border-[#E8DEC9] dark:border-stone-800 flex flex-wrap items-center justify-between gap-2 text-sm">
              <span className="text-stone-700 dark:text-stone-300">
                Cita clave: <strong>{inlineActiveTerm.keyVerse.reference}</strong>
              </span>
              <button
                type="button"
                onClick={() =>
                  onOpenPassage(
                    inlineActiveTerm.keyVerse.bookId,
                    inlineActiveTerm.keyVerse.chapter
                  )
                }
                className="inline-flex items-center gap-1 font-semibold text-[#1E3A8A] dark:text-blue-400 hover:underline"
              >
                Abrir {inlineActiveTerm.keyVerse.reference} en Pasajes
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>
          )}
          <div className="flex flex-wrap items-center gap-2 pt-1 text-xs text-stone-600 dark:text-stone-400">
            <span>Acceso rápido:</span>
            {INLINE_PASSAGE_TERMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onMouseEnter={() => setInlineActiveId(item.id)}
                onClick={() => setInlineActiveId((cur) => (cur === item.id ? null : item.id))}
                className="px-2.5 py-1 rounded bg-[#FAF5EA] dark:bg-stone-800 border border-[#DFD2BA] dark:border-stone-700 text-stone-800 dark:text-stone-200 hover:border-[#B45309] transition-colors"
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Search & Category Filter */}
      <section className="rounded-xl border border-[#D8CBB3] dark:border-stone-700 bg-[#FFFDF9] dark:bg-[#1D1A17] p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xs">
        <div className="relative flex-1 max-w-lg">
          <Search className="w-4 h-4 text-stone-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Busca un término difícil (ej. Expiación, Pacto, Koiné, Metanoia)..."
            className="w-full pl-10 pr-4 py-2.5 text-base bg-[#FAF5EA] dark:bg-stone-900 border border-[#CBBBA0] dark:border-stone-700 rounded-lg text-stone-900 dark:text-stone-100 placeholder:text-stone-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-[#E9DEC8] dark:bg-stone-900 rounded-lg">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3.5 py-1.5 text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                category === cat
                  ? 'bg-[#FFFDF9] dark:bg-stone-800 text-stone-900 dark:text-stone-100 shadow-xs'
                  : 'text-stone-700 dark:text-stone-400 hover:text-stone-950 dark:hover:text-stone-100'
              }`}
            >
              {cat === 'ALL' ? 'Todos' : cat}
            </button>
          ))}
        </div>
      </section>

      {/* Glossary Terms Grid with Hover-Activated Popover Cards */}
      {filteredTerms.length === 0 ? (
        <div className="rounded-xl border border-[#D8CBB3] dark:border-stone-700 bg-[#FFFDF9] dark:bg-[#1D1A17] p-10 text-center text-base text-stone-600 dark:text-stone-400">
          No encontramos ningún término con “{search}”. Prueba buscando otra palabra o cambia de categoría.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredTerms.map((entry, idx) => {
            const isActive = hoveredId === entry.id || pinnedId === entry.id;
            const isPinned = pinnedId === entry.id;
            const openDownward = idx < 3;

            return (
              <article
                key={entry.id}
                onMouseEnter={() => setHoveredId(entry.id)}
                onMouseLeave={() => setHoveredId((cur) => (cur === entry.id ? null : cur))}
                className={`relative rounded-xl border transition-all duration-150 bg-[#FFFDF9] dark:bg-[#1E1A17] p-6 flex flex-col justify-between space-y-4 shadow-xs ${
                  isActive
                    ? 'border-[#B45309] dark:border-amber-500 ring-2 ring-[#B45309]/20 dark:ring-amber-500/20 z-20'
                    : 'border-[#D8CBB3] dark:border-stone-700'
                }`}
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2 text-xs text-stone-600 dark:text-stone-400">
                    <span className="font-semibold text-[#9A3412] dark:text-amber-400">
                      {entry.category}
                    </span>
                    <span className="font-mono">{entry.pronunciation}</span>
                  </div>

                  <button
                    type="button"
                    onFocus={() => setHoveredId(entry.id)}
                    onBlur={() => setHoveredId((cur) => (cur === entry.id ? null : cur))}
                    onClick={() => setPinnedId((cur) => (cur === entry.id ? null : entry.id))}
                    className="text-left w-full group focus:outline-none"
                    aria-expanded={isActive}
                  >
                    <h3 className="font-serif text-2xl font-bold text-stone-900 dark:text-stone-100 underline decoration-dotted decoration-[#B45309]/70 underline-offset-4 group-hover:text-[#9A3412] dark:group-hover:text-amber-400 transition-colors">
                      {entry.term}
                    </h3>
                  </button>

                  <p className="text-sm text-stone-600 dark:text-stone-400">
                    {entry.originalRoot}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#E8DEC9] dark:border-stone-800 flex items-center justify-between gap-2 text-sm">
                  <span className="text-stone-600 dark:text-stone-400 font-medium">
                    Pasa el ratón para ver
                  </span>
                  <button
                    type="button"
                    onClick={() => onOpenPassage(entry.keyVerse.bookId, entry.keyVerse.chapter)}
                    className="inline-flex items-center gap-1 font-semibold text-[#1E3A8A] dark:text-blue-400 hover:underline whitespace-nowrap shrink-0"
                  >
                    {entry.keyVerse.reference}
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                </div>

                {/* Emergent Hover / Focus / Pinned Simple-Definition Popover */}
                {isActive && (
                  <div
                    role="tooltip"
                    className={`absolute left-3 right-3 ${
                      openDownward ? 'top-full mt-2' : 'bottom-full mb-2'
                    } p-5 rounded-xl border-2 border-[#D4A75A] dark:border-amber-500 bg-[#FEF7E8] dark:bg-[#262018] shadow-xl space-y-3 z-30`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[#9A3412] dark:text-amber-400">
                        <Lightbulb className="w-4 h-4" />
                        Definición simple
                      </span>
                      {isPinned && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setPinnedId(null);
                            setHoveredId(null);
                          }}
                          aria-label="Cerrar definición fija"
                          className="p-1 text-stone-600 hover:text-stone-950 dark:text-stone-400 dark:hover:text-white"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      )}
                    </div>

                    <p className="text-[15.5px] font-medium text-stone-900 dark:text-stone-100 leading-relaxed">
                      {entry.simpleDefinition}
                    </p>

                    <div className="p-3 rounded-lg bg-[#EAF4ED] dark:bg-emerald-950/45 border border-[#C1DBC6] dark:border-emerald-800/50 text-sm text-stone-800 dark:text-stone-200 leading-relaxed">
                      <strong className="text-[#14532D] dark:text-emerald-300">
                        Ejemplo cotidiano:{' '}
                      </strong>
                      {entry.everydayAnalogy}
                    </div>

                    <div className="pt-2 border-t border-[#E5C68E] dark:border-amber-800/50 flex items-center justify-between gap-2">
                      <span className="font-serif italic text-xs text-stone-700 dark:text-stone-300 line-clamp-1">
                        “{entry.keyVerse.text}”
                      </span>
                      <button
                        type="button"
                        onClick={() => onOpenPassage(entry.keyVerse.bookId, entry.keyVerse.chapter)}
                        className="inline-flex items-center gap-1 text-xs font-bold text-[#9A3412] dark:text-amber-400 hover:underline whitespace-nowrap shrink-0"
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        Leer
                      </button>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
