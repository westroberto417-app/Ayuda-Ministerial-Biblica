import { useState, useEffect, useCallback, useRef } from 'react';
import {
  Sun,
  Moon,
  Compass,
  Sparkles,
  BookOpen,
  Columns3,
  ScrollText,
  NotebookPen,
  type LucideIcon,
} from 'lucide-react';
import {
  ActiveResearchSession,
  AppSection,
  BibleChapterData,
  BiblicalEnvironmentImage,
  SermonOutline,
  TopicalStudy,
  VerseNote,
} from './types/bible';
import { BIBLE_BOOKS } from './data/bibleBooks';
import { SCHOLARLY_CORPUS } from './data/scholarlyCorpus';
import {
  INITIAL_NOTES,
  INITIAL_SERMONS,
  INITIAL_TOPICS,
} from './data/manuscriptsAndAtlas';
import { HomeDiscoveryHub, DiscoverSubTab } from './components/HomeDiscoveryHub';
import { ExploreSection } from './components/ExploreSection';
import { StudyWorkspace } from './components/StudyWorkspace';
import { ComparativeAnalyzer } from './components/ComparativeAnalyzer';
import { ManuscriptsAndAtlas } from './components/ManuscriptsAndAtlas';
import { SermonsAndPlans } from './components/SermonsAndPlans';
import { PersonalNotebook } from './components/PersonalNotebook';

const NAV_ITEMS: Array<{ id: AppSection; label: string; icon: LucideIcon }> = [
  { id: 'inicio', label: 'Inicio', icon: Compass },
  { id: 'descubrir', label: 'Descubrir', icon: Sparkles },
  { id: 'estudio', label: 'Pasajes', icon: BookOpen },
  { id: 'comparador', label: 'Comparador', icon: Columns3 },
  { id: 'sermones', label: 'Sermones', icon: ScrollText },
  { id: 'cuaderno', label: 'Cuaderno', icon: NotebookPen },
];

export default function App() {
  const [section, setSection] = useState<AppSection>('inicio');
  const [discoverTab, setDiscoverTab] = useState<DiscoverSubTab>('costumbres');
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem('codice-theme') === 'dark';
    } catch {
      return false;
    }
  });

  // Cross-module orchestrated research session triggered from Inicio -> Descubrir Ahora
  const [activeResearch, setActiveResearch] = useState<ActiveResearchSession | null>(null);
  const [researchLoading, setResearchLoading] = useState<boolean>(false);
  const [researchError, setResearchError] = useState<string | null>(null);

  // Active Scripture Position
  const [selectedBookId, setSelectedBookId] = useState<string>('psa');
  const [selectedChapter, setSelectedChapter] = useState<number>(23);
  const [selectedVerseNum, setSelectedVerseNum] = useState<number>(1);

  const [chapterCache, setChapterCache] = useState<Record<string, BibleChapterData>>(
    SCHOLARLY_CORPUS
  );
  const [loadingChapter, setLoadingChapter] = useState<boolean>(false);
  const [chapterError, setChapterError] = useState<string | null>(null);

  // User Persistent Workspace State
  const [notes, setNotes] = useState<VerseNote[]>(INITIAL_NOTES);
  const [topics, setTopics] = useState<TopicalStudy[]>(INITIAL_TOPICS);
  const [sermons, setSermons] = useState<SermonOutline[]>(INITIAL_SERMONS);
  const [completedReadings, setCompletedReadings] = useState<string[]>([]);
  const [topicImages, setTopicImages] = useState<BiblicalEnvironmentImage[]>([]);
  const [hydrated, setHydrated] = useState<boolean>(false);

  const researchAbortRef = useRef<AbortController | null>(null);
  const chapterAbortRef = useRef<AbortController | null>(null);

  // Sync Dark Mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('codice-theme', darkMode ? 'dark' : 'light');
    } catch {
      // ignore storage quota errors
    }
  }, [darkMode]);

  // Hydrate Workspace from Server API (fallback to localStorage)
  useEffect(() => {
    let active = true;
    async function loadWorkspace() {
      try {
        const res = await fetch('/api/workspace');
        if (res.ok) {
          const data = await res.json();
          if (!active) return;
          if (Array.isArray(data.notes) && data.notes.length > 0) setNotes(data.notes);
          if (Array.isArray(data.topics) && data.topics.length > 0) setTopics(data.topics);
          if (Array.isArray(data.sermons) && data.sermons.length > 0) setSermons(data.sermons);
          if (Array.isArray(data.completedReadings)) {
            setCompletedReadings(data.completedReadings);
          }
          if (Array.isArray(data.topicImages)) {
            setTopicImages(data.topicImages);
          }
        }
      } catch {
        try {
          const raw = localStorage.getItem('codice-workspace');
          if (raw && active) {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed.notes)) setNotes(parsed.notes);
            if (Array.isArray(parsed.topics)) setTopics(parsed.topics);
            if (Array.isArray(parsed.sermons)) setSermons(parsed.sermons);
            if (Array.isArray(parsed.completedReadings)) {
              setCompletedReadings(parsed.completedReadings);
            }
            if (Array.isArray(parsed.topicImages)) {
              setTopicImages(parsed.topicImages);
            }
          }
        } catch {
          // ignore
        }
      } finally {
        if (active) setHydrated(true);
      }
    }
    loadWorkspace();
    return () => {
      active = false;
    };
  }, []);

  // Persist Workspace updates
  const persistWorkspace = useCallback(
    async (next: {
      notes?: VerseNote[];
      topics?: TopicalStudy[];
      sermons?: SermonOutline[];
      completedReadings?: string[];
      topicImages?: BiblicalEnvironmentImage[];
    }) => {
      const payload = {
        notes: next.notes ?? notes,
        topics: next.topics ?? topics,
        sermons: next.sermons ?? sermons,
        completedReadings: next.completedReadings ?? completedReadings,
        topicImages: next.topicImages ?? topicImages,
      };
      try {
        localStorage.setItem('codice-workspace', JSON.stringify(payload));
      } catch {
        // ignore
      }
      if (!hydrated) return;
      try {
        await fetch('/api/workspace', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      } catch {
        // local copy already saved
      }
    },
    [notes, topics, sermons, completedReadings, topicImages, hydrated]
  );

  // Select & Load any book/chapter from the 66-book Canon (non-blocking with stale request cancellation)
  const handleSelectPassage = useCallback(
    async (bookId: string, chapter: number, verse?: number) => {
      const normalizedId = String(bookId || 'psa').trim().toLowerCase();
      const book = BIBLE_BOOKS.find((b) => b.id === normalizedId) ?? BIBLE_BOOKS[18];
      const safeChapter = Math.max(1, Math.min(Number(chapter) || 1, book.chapters));
      const key = `${book.id}-${safeChapter}`;

      setSelectedBookId(book.id);
      setSelectedChapter(safeChapter);
      setChapterError(null);

      if (chapterCache[key]) {
        chapterAbortRef.current?.abort();
        setLoadingChapter(false);
        const firstVerse = chapterCache[key].verses[0]?.verse ?? 1;
        setSelectedVerseNum(verse ?? firstVerse);
        return;
      }

      chapterAbortRef.current?.abort();
      const controller = new AbortController();
      chapterAbortRef.current = controller;
      const timeoutId = window.setTimeout(() => controller.abort(), 20000);

      setLoadingChapter(true);
      try {
        const res = await fetch('/api/bible/passage', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            bookId: book.id,
            bookName: book.name,
            chapter: safeChapter,
            testament: book.testament,
            originalLanguage: book.originalLanguage,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || 'No se pudo obtener el pasaje.');
        }
        if (chapterAbortRef.current !== controller) return;
        setChapterCache((prev) => ({ ...prev, [key]: data }));
        const firstVerse = data.verses?.[0]?.verse ?? 1;
        setSelectedVerseNum(verse ?? firstVerse);
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          if (chapterAbortRef.current === controller) {
            setChapterError('La carga del capítulo tardó demasiado. Intenta nuevamente.');
          }
          return;
        }
        if (chapterAbortRef.current === controller) {
          setChapterError(err instanceof Error ? err.message : 'Error cargando capítulo.');
        }
      } finally {
        window.clearTimeout(timeoutId);
        if (chapterAbortRef.current === controller) {
          setLoadingChapter(false);
        }
      }
    },
    [chapterCache]
  );

  const handleCancelOrchestratedResearch = useCallback(() => {
    researchAbortRef.current?.abort();
    researchAbortRef.current = null;
    setResearchLoading(false);
  }, []);

  // Unified Orchestration Trigger from Inicio -> Descubrir Ahora (non-blocking, cancellable, timeout-protected)
  const handleRunOrchestratedResearch = useCallback(
    async (
      query: string,
      mode: 'tema' | 'que_dice' | 'diccionario' | 'costumbre'
    ) => {
      researchAbortRef.current?.abort();
      const controller = new AbortController();
      researchAbortRef.current = controller;
      const timeoutId = window.setTimeout(() => controller.abort(), 35000);

      setResearchLoading(true);
      setResearchError(null);
      try {
        const res = await fetch('/api/ai/orchestrate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({ query, mode }),
        });
        const data: ActiveResearchSession = await res.json();
        if (!res.ok) {
          throw new Error(
            (data as unknown as { error?: string }).error ||
              'No se pudo completar la investigación.'
          );
        }
        if (researchAbortRef.current !== controller) return;
        setActiveResearch(data);

        // Automatically preload the primary biblical passage into Pasajes & Comparador
        if (data.primaryPassage?.bookId && data.primaryPassage?.chapter) {
          handleSelectPassage(
            data.primaryPassage.bookId,
            data.primaryPassage.chapter,
            data.primaryPassage.verse || 1
          );
        }
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          if (researchAbortRef.current === controller) {
            setResearchError('La investigación se detuvo o tardó demasiado. Puedes intentar de nuevo al instante.');
          }
          return;
        }
        if (researchAbortRef.current === controller) {
          setResearchError(
            err instanceof Error ? err.message : 'Error al investigar en fuentes bíblicas.'
          );
        }
      } finally {
        window.clearTimeout(timeoutId);
        if (researchAbortRef.current === controller) {
          setResearchLoading(false);
        }
      }
    },
    [handleSelectPassage]
  );

  // Workspace CRUD handlers
  const handleSaveNote = (draft: Omit<VerseNote, 'id' | 'createdAt' | 'updatedAt'>) => {
    const now = new Date().toISOString();
    const newNote: VerseNote = {
      ...draft,
      id: `note-${Date.now()}`,
      createdAt: now,
      updatedAt: now,
    };
    const nextNotes = [newNote, ...notes];
    setNotes(nextNotes);
    persistWorkspace({ notes: nextNotes });
  };

  const handleDeleteNote = (id: string) => {
    const nextNotes = notes.filter((n) => n.id !== id);
    setNotes(nextNotes);
    persistWorkspace({ notes: nextNotes });
  };

  const handleSaveTopic = (topic: TopicalStudy) => {
    const exists = topics.some((t) => t.id === topic.id);
    const nextTopics = exists
      ? topics.map((t) => (t.id === topic.id ? topic : t))
      : [topic, ...topics];
    setTopics(nextTopics);
    persistWorkspace({ topics: nextTopics });
  };

  const handleDeleteTopic = (id: string) => {
    const nextTopics = topics.filter((t) => t.id !== id);
    setTopics(nextTopics);
    persistWorkspace({ topics: nextTopics });
  };

  const handleAttachVerseToTopic = (
    topicId: string,
    ref: { reference: string; bookId: string; chapter: number; verse: number; excerpt: string }
  ) => {
    const target = topics.find((t) => t.id === topicId);
    if (!target) return;
    if (target.linkedReferences.some((r) => r.reference === ref.reference)) return;
    const updated: TopicalStudy = {
      ...target,
      linkedReferences: [...target.linkedReferences, ref],
      updatedAt: new Date().toISOString(),
    };
    handleSaveTopic(updated);
  };

  const handleSaveSermon = (sermon: SermonOutline) => {
    const exists = sermons.some((s) => s.id === sermon.id);
    const nextSermons = exists
      ? sermons.map((s) => (s.id === sermon.id ? sermon : s))
      : [sermon, ...sermons];
    setSermons(nextSermons);
    persistWorkspace({ sermons: nextSermons });
  };

  const handleDeleteSermon = (id: string) => {
    const nextSermons = sermons.filter((s) => s.id !== id);
    setSermons(nextSermons);
    persistWorkspace({ sermons: nextSermons });
  };

  const handleToggleReading = (key: string) => {
    const next = completedReadings.includes(key)
      ? completedReadings.filter((k) => k !== key)
      : [...completedReadings, key];
    setCompletedReadings(next);
    persistWorkspace({ completedReadings: next });
  };

  const handleAddTopicImage = (image: BiblicalEnvironmentImage) => {
    setTopicImages((prev) => {
      if (prev.some((p) => p.imageUrl === image.imageUrl && p.topicQuery === image.topicQuery)) {
        return prev;
      }
      const next = [image, ...prev];
      persistWorkspace({ topicImages: next });
      return next;
    });
  };

  const handleDeleteTopicImage = (id: string) => {
    setTopicImages((prev) => {
      const next = prev.filter((img) => img.id !== id);
      persistWorkspace({ topicImages: next });
      return next;
    });
  };

  const selectedBook = BIBLE_BOOKS.find((b) => b.id === selectedBookId) ?? BIBLE_BOOKS[18];
  const currentKey = `${selectedBook.id}-${selectedChapter}`;
  const currentChapterData: BibleChapterData = chapterCache[currentKey] ?? {
    bookId: selectedBook.id,
    bookName: selectedBook.name,
    chapter: selectedChapter,
    testament: selectedBook.testament,
    historicalContext: `Estudio de ${selectedBook.name} ${selectedChapter}.`,
    primaryManuscript: selectedBook.originalLanguage,
    verses: [],
    source: 'dynamic',
  };

  return (
    <div className="min-h-screen flex flex-col app-canvas text-[#1C1917] dark:text-[#F2EDE4]">
      {/* Soft Celeste Header + Archival Tab Strip (Solapas) */}
      <header className="border-b border-[#8EC0E4] dark:border-stone-800 bg-[#B6DCF6]/95 dark:bg-[#191512]/95 backdrop-blur-xs">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-8 pt-3.5 pb-2.5 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => setSection('inicio')}
            className="font-serif text-2xl sm:text-[1.75rem] font-bold tracking-tight text-stone-900 dark:text-stone-100 whitespace-nowrap shrink-0 text-left"
          >
            Códice del Predicador
          </button>

          <button
            type="button"
            onClick={() => setSection('cuaderno')}
            className="px-4 py-2 text-sm font-semibold text-white bg-[#1E3A8A] hover:bg-[#172e6e] dark:bg-blue-600 dark:hover:bg-blue-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            Mis Notas y Temas
          </button>
        </div>

        {/* Top Navigation Options rendered as Folder Tabs (Solapas) */}
        <nav
          role="tablist"
          aria-label="Opciones principales de estudio"
          className="max-w-[1380px] mx-auto px-4 sm:px-8 pt-1 flex items-end gap-1.5 sm:gap-2 overflow-x-auto"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              section === item.id ||
              (item.id === 'descubrir' && section === 'manuscritos');
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSection(item.id)}
                className={`inline-flex items-center gap-2 rounded-t-xl border transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A] ${
                  active
                    ? 'relative z-10 -mb-px px-4 sm:px-5 pt-2.5 pb-[11px] bg-[#EAF6FE] dark:bg-[#1E1915] text-slate-950 dark:text-amber-300 font-bold text-[15px] border-[#82B6DE] dark:border-stone-700 border-t-[3px] border-t-[#1E3A8A] dark:border-t-amber-400 border-b-[#EAF6FE] dark:border-b-[#1E1915] shadow-[0_-3px_10px_rgba(15,40,74,0.08)]'
                    : 'mt-1 px-3.5 sm:px-4 py-2 bg-[#A7D2F0]/90 dark:bg-[#241E1A] text-slate-900 dark:text-stone-300 hover:bg-[#D5ECFC] dark:hover:bg-[#2C2520] hover:text-slate-950 font-medium text-[14.5px] border-[#8EC0E4]/90 dark:border-stone-700/80 border-b-0'
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    active
                      ? 'text-[#1E3A8A] dark:text-amber-400'
                      : 'text-slate-700 dark:text-stone-400'
                  }`}
                />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </header>

      {/* Connected Workspace Context Ribbon seamlessly continuing the active Solapa */}
      <div className="border-b border-[#8EC0E4] dark:border-stone-800/90 bg-[#EAF6FE] dark:bg-[#1E1915] no-print">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-8 py-2.5 flex flex-wrap items-center justify-between gap-3 text-sm">
          <div className="text-stone-700 dark:text-stone-300 flex flex-wrap items-center gap-2.5">
            {activeResearch ? (
              <>
                <span className="font-semibold text-[#14532D] dark:text-emerald-400">
                  Tema en curso: “{activeResearch.query}”
                </span>
                <span aria-hidden="true">·</span>
              </>
            ) : null}
            <button
              type="button"
              onClick={() => setSection('estudio')}
              className="font-semibold text-stone-900 dark:text-stone-100 hover:underline"
            >
              Pasaje: {selectedBook.name} {selectedChapter}:{selectedVerseNum}
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => setSection('comparador')}
              className="font-medium text-[#1E3A8A] dark:text-blue-400 hover:underline"
            >
              Comparar 4 Versiones
            </button>
          </div>

          <button
            type="button"
            onClick={() => setDarkMode((d) => !d)}
            className="inline-flex items-center gap-1.5 text-stone-800 dark:text-stone-200 font-medium hover:text-stone-950 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            <span>{darkMode ? 'Modo Claro' : 'Modo Lectura Nocturna'}</span>
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <main className="flex-1 max-w-[1380px] w-full mx-auto px-4 sm:px-8 py-6 sm:py-8">
        {section === 'inicio' && (
          <HomeDiscoveryHub
            activeResearch={activeResearch}
            researchLoading={researchLoading}
            researchError={researchError}
            onRunOrchestratedResearch={handleRunOrchestratedResearch}
            onCancelResearch={handleCancelOrchestratedResearch}
            onNavigateSection={setSection}
            onOpenDiscoverTab={(tab) => {
              setDiscoverTab(tab);
              setSection('descubrir');
            }}
            onOpenPassage={(bookId, chapter, verse) => {
              handleSelectPassage(bookId, chapter, verse);
              setSection('estudio');
            }}
            onSaveTopicFromDiscovery={handleSaveTopic}
          />
        )}

        {section === 'descubrir' && (
          <ExploreSection
            activeResearch={activeResearch}
            activeTab={discoverTab}
            onChangeTab={setDiscoverTab}
            onOpenPassage={(bookId, chapter) => {
              handleSelectPassage(bookId, chapter);
              setSection('estudio');
            }}
            onSaveTopic={handleSaveTopic}
            topicImages={topicImages}
            onAddTopicImage={handleAddTopicImage}
            onDeleteTopicImage={handleDeleteTopicImage}
          />
        )}

        {section === 'estudio' && (
          <StudyWorkspace
            activeResearch={activeResearch}
            chapterData={currentChapterData}
            loadingChapter={loadingChapter}
            chapterError={chapterError}
            selectedBook={selectedBook}
            selectedChapter={selectedChapter}
            selectedVerseNum={selectedVerseNum}
            onSelectPassage={handleSelectPassage}
            onSelectVerseNum={setSelectedVerseNum}
            notes={notes}
            topics={topics}
            onSaveNote={handleSaveNote}
            onDeleteNote={handleDeleteNote}
            onAttachVerseToTopic={handleAttachVerseToTopic}
            onOpenComparator={() => setSection('comparador')}
          />
        )}

        {section === 'comparador' && (
          <ComparativeAnalyzer
            chapterData={currentChapterData}
            selectedBook={selectedBook}
            selectedChapter={selectedChapter}
            loadingChapter={loadingChapter}
            onSelectPassage={handleSelectPassage}
            onBackToStudy={() => setSection('estudio')}
          />
        )}

        {section === 'manuscritos' && (
          <ManuscriptsAndAtlas
            onOpenPassage={(bookId, chapter) => {
              handleSelectPassage(bookId, chapter);
              setSection('estudio');
            }}
          />
        )}

        {section === 'sermones' && (
          <SermonsAndPlans
            activeResearch={activeResearch}
            sermons={sermons}
            onSaveSermon={handleSaveSermon}
            onDeleteSermon={handleDeleteSermon}
            completedReadings={completedReadings}
            onToggleReading={handleToggleReading}
            onOpenPassage={(bookId, chapter) => {
              handleSelectPassage(bookId, chapter);
              setSection('estudio');
            }}
          />
        )}

        {section === 'cuaderno' && (
          <PersonalNotebook
            notes={notes}
            topics={topics}
            currentChapter={currentChapterData}
            onDeleteNote={handleDeleteNote}
            onSaveTopic={handleSaveTopic}
            onDeleteTopic={handleDeleteTopic}
            onOpenPassage={(bookId, chapter, verse) => {
              handleSelectPassage(bookId, chapter, verse);
              setSection('estudio');
            }}
          />
        )}
      </main>

      {/* Editorial Footer */}
      <footer className="border-t border-[#8EC0E4] dark:border-stone-800 bg-[#B6DCF6]/95 dark:bg-[#181411] mt-12 no-print">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-8 py-7 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-sm text-stone-700 dark:text-stone-300">
          <div className="space-y-1">
            <p className="font-serif text-lg font-bold text-stone-900 dark:text-stone-100">
              Códice · Biblioteca del Predicador
            </p>
            <p className="text-sm text-stone-700 dark:text-stone-400">
              Investigación bíblica conectada con fuentes oficiales, costumbres hebreas antiguas y preparación homilética.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-5 font-medium">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setSection(item.id)}
                className="hover:text-stone-950 dark:hover:text-stone-100 transition-colors"
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}
