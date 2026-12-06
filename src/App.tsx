import { useCallback, useEffect, useRef, useState } from 'react';
import type { ActiveDrawer, EditorMode, Note, NoteCategory } from './types';
import { createNewNote, loadNotes, saveNotes } from './lib/notesStorage';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import { TopBar } from './components/TopBar';
import { NotesSidebar } from './components/NotesSidebar';
import { ManuscriptEditor } from './components/ManuscriptEditor';
import { ContextDrawer } from './components/ContextDrawer';
import { OfflineIndicator } from './components/OfflineIndicator';

const THEME_STORAGE_KEY = 'lekhoni_theme_v1';

function getInitialTheme(): 'light' | 'dark' {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // Ignore storage access issues
  }
  return 'light';
}

export default function App() {
  const isOnline = useOnlineStatus();
  const [theme, setTheme] = useState<'light' | 'dark'>(getInitialTheme);
  const [notes, setNotes] = useState<Note[]>(() => loadNotes());
  const [activeNoteId, setActiveNoteId] = useState<string>(() => loadNotes()[0]?.id ?? '');
  const [mode, setMode] = useState<EditorMode>('phonetic');
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );
  const [activeDrawer, setActiveDrawer] = useState<ActiveDrawer>('none');
  const [copied, setCopied] = useState(false);
  const [toast, setToast] = useState<{ message: string; kind: 'info' | 'error' } | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  // Sync dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore
    }
  }, [theme]);

  // Persist notes automatically to localStorage
  useEffect(() => {
    saveNotes(notes);
  }, [notes]);

  const activeNote = notes.find((n) => n.id === activeNoteId) ?? notes[0];

  useEffect(() => {
    if (activeNote && activeNote.id !== activeNoteId) {
      setActiveNoteId(activeNote.id);
    }
  }, [activeNote, activeNoteId]);

  const notify = useCallback((message: string, kind: 'info' | 'error' = 'info') => {
    setToast({ message, kind });
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 2800);
  }, []);

  const handleUpdateNote = useCallback(
    (patch: Partial<Pick<Note, 'title' | 'content' | 'category'>>) => {
      if (!activeNote) return;
      const targetId = activeNote.id;
      setNotes((prev) =>
        prev.map((n) =>
          n.id === targetId ? { ...n, ...patch, updatedAt: Date.now() } : n
        )
      );
    },
    [activeNote]
  );

  const handleCreateNote = useCallback(
    (category: NoteCategory) => {
      const fresh = createNewNote(category);
      setNotes((prev) => [fresh, ...prev]);
      setActiveNoteId(fresh.id);
      notify('Created a new note');
    },
    [notify]
  );

  const handleDeleteNote = useCallback(
    (id: string) => {
      setNotes((prev) => {
        const remaining = prev.filter((n) => n.id !== id);
        if (remaining.length === 0) {
          const fresh = createNewNote('personal');
          setActiveNoteId(fresh.id);
          return [fresh];
        }
        if (id === activeNoteId) {
          setActiveNoteId(remaining[0].id);
        }
        return remaining;
      });
      notify('Deleted note');
    },
    [activeNoteId, notify]
  );

  const handleDuplicateNote = useCallback(
    (id: string) => {
      const source = notes.find((n) => n.id === id);
      if (!source) return;
      const now = Date.now();
      const copy: Note = {
        ...source,
        id: `note-${now}-${Math.random().toString(36).slice(2, 6)}`,
        title: source.title ? `${source.title} (Copy)` : 'Untitled (Copy)',
        pinned: false,
        createdAt: now,
        updatedAt: now,
      };
      setNotes((prev) => [copy, ...prev]);
      setActiveNoteId(copy.id);
      notify('Duplicated note');
    },
    [notes, notify]
  );

  const handleTogglePin = useCallback((id: string) => {
    setNotes((prev) =>
      prev.map((n) => (n.id === id ? { ...n, pinned: !n.pinned } : n))
    );
  }, []);

  const handleCopyNote = useCallback(async () => {
    if (!activeNote) return;
    const text = activeNote.title.trim()
      ? `${activeNote.title.trim()}\n\n${activeNote.content}`
      : activeNote.content;
    if (!text.trim()) {
      notify('This note is empty.', 'error');
      return;
    }
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      notify('Copied Bengali text to clipboard');
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      notify('Could not access clipboard.', 'error');
    }
  }, [activeNote, notify]);

  const handleInsertSnippet = useCallback(
    (snippet: string) => {
      if (!activeNote) return;
      const sep = activeNote.content.trim().length > 0 && !activeNote.content.endsWith(' ') && !activeNote.content.endsWith('\n') ? ' ' : '';
      handleUpdateNote({ content: activeNote.content + sep + snippet + ' ' });
      notify(`Inserted "${snippet}"`);
    },
    [activeNote, handleUpdateNote, notify]
  );

  if (!activeNote) return null;

  return (
    <div className="min-h-screen h-screen flex flex-col bg-[#F7F4EE] dark:bg-[#141311] text-[#1C1917] dark:text-[#F2EFE9] overflow-hidden">
      <TopBar
        sidebarOpen={sidebarOpen}
        onToggleSidebar={() => setSidebarOpen((open) => !open)}
        activeDrawer={activeDrawer}
        onSelectDrawer={setActiveDrawer}
        onCopyNote={handleCopyNote}
        copied={copied}
      />

      <div className="flex-1 flex min-h-0 relative overflow-hidden">
        {/* Desktop Docked / Mobile Slide-over Notes Sidebar */}
        {sidebarOpen && (
          <>
            <div
              className="lg:hidden fixed inset-0 top-14 z-30 bg-black/40"
              onClick={() => setSidebarOpen(false)}
              aria-hidden="true"
            />
            <div className="fixed lg:static inset-y-0 top-14 lg:top-0 left-0 z-40 h-[calc(100vh-3.5rem)] lg:h-full">
              <NotesSidebar
                notes={notes}
                activeNoteId={activeNote.id}
                onSelectNote={setActiveNoteId}
                onCreateNote={handleCreateNote}
                onDeleteNote={handleDeleteNote}
                onDuplicateNote={handleDuplicateNote}
                onTogglePin={handleTogglePin}
                onCloseMobile={() => {
                  if (window.innerWidth < 1024) setSidebarOpen(false);
                }}
              />
            </div>
          </>
        )}

        {/* Unified Phonetic & Translate Manuscript Workspace */}
        <ManuscriptEditor
          note={activeNote}
          mode={mode}
          onModeChange={setMode}
          onUpdateNote={handleUpdateNote}
          onCopyNote={handleCopyNote}
          copied={copied}
          theme={theme}
          onToggleTheme={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
          isOnline={isOnline}
          onNotify={notify}
        />

        {/* Context Drawer (Polish / Guide / Export) */}
        {activeDrawer !== 'none' && (
          <>
            <div
              className="xl:hidden fixed inset-0 top-14 z-30 bg-black/40"
              onClick={() => setActiveDrawer('none')}
              aria-hidden="true"
            />
            <div className="fixed xl:static inset-y-0 top-14 xl:top-0 right-0 z-40 h-[calc(100vh-3.5rem)] xl:h-full">
              <ContextDrawer
                drawer={activeDrawer}
                note={activeNote}
                isOnline={isOnline}
                onClose={() => setActiveDrawer('none')}
                onApplyPolished={(newContent) => handleUpdateNote({ content: newContent })}
                onInsertSnippet={handleInsertSnippet}
                onCopyNote={handleCopyNote}
                onNotify={notify}
              />
            </div>
          </>
        )}
      </div>

      {/* Offline PWA Status Indicator */}
      <OfflineIndicator />

      {/* Transient Notification Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`no-print fixed bottom-4 right-4 z-50 px-4 py-2.5 rounded-lg text-xs font-medium shadow-lg transition-opacity duration-150 ${
            toast.kind === 'error'
              ? 'bg-red-700 text-white'
              : 'bg-[#1C1917] dark:bg-[#F2EFE9] text-[#F7F4EE] dark:text-[#141311]'
          }`}
        >
          {toast.message}
        </div>
      )}
    </div>
  );
}
