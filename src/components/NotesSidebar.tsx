import React, { useMemo, useState } from 'react';
import { Plus, Search, Pin, Trash2, Copy as CopyIcon, X } from 'lucide-react';
import type { Note, NoteCategory } from '../types';
import { countWords, formatRelativeDate } from '../lib/notesStorage';

interface NotesSidebarProps {
  notes: Note[];
  activeNoteId: string;
  onSelectNote: (id: string) => void;
  onCreateNote: (category: NoteCategory) => void;
  onDeleteNote: (id: string) => void;
  onDuplicateNote: (id: string) => void;
  onTogglePin: (id: string) => void;
  onCloseMobile: () => void;
}

type CategoryFilter = 'all' | NoteCategory;

const CATEGORY_LABELS: Record<NoteCategory, string> = {
  personal: 'Personal',
  work: 'Work',
  drafts: 'Drafts',
};

export const NotesSidebar: React.FC<NotesSidebarProps> = ({
  notes,
  activeNoteId,
  onSelectNote,
  onCreateNote,
  onDeleteNote,
  onDuplicateNote,
  onTogglePin,
  onCloseMobile,
}) => {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<CategoryFilter>('all');

  const filteredNotes = useMemo(() => {
    const q = query.trim().toLowerCase();
    return notes
      .filter((note) => {
        if (filter !== 'all' && note.category !== filter) return false;
        if (!q) return true;
        return (
          note.title.toLowerCase().includes(q) ||
          note.content.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
        return b.updatedAt - a.updatedAt;
      });
  }, [notes, query, filter]);

  const handleNew = () => {
    const targetCategory: NoteCategory = filter === 'all' ? 'personal' : filter;
    onCreateNote(targetCategory);
    onCloseMobile();
  };

  return (
    <aside
      aria-label="Local notes library"
      className="no-print flex flex-col h-full w-72 shrink-0 bg-[#EFECE5] dark:bg-[#181614] border-r border-[#1C1917]/10 dark:border-[#F2EFE9]/10"
    >
      {/* Sidebar header */}
      <div className="p-4 flex items-center justify-between gap-2 border-b border-[#1C1917]/8 dark:border-[#F2EFE9]/8">
        <div>
          <h2 className="font-display text-base font-semibold text-[#1C1917] dark:text-[#F2EFE9]">
            Library
          </h2>
          <p className="text-xs text-[#6B655E] dark:text-[#A19B92] font-mono-num">
            {notes.length} {notes.length === 1 ? 'note' : 'notes'} saved locally
          </p>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={handleNew}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-[#115E49] hover:bg-[#0D4A39] dark:bg-[#34A885] dark:hover:bg-[#2C9273] text-white dark:text-[#0B1A15] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>New</span>
          </button>
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close library sidebar"
            className="lg:hidden p-1.5 rounded-lg text-[#6B655E] hover:text-[#1C1917] dark:text-[#A19B92] dark:hover:text-[#F2EFE9] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Search + Interactive category filter tabs */}
      <div className="p-3 space-y-2.5 border-b border-[#1C1917]/8 dark:border-[#F2EFE9]/8">
        <div className="relative">
          <Search
            className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#6B655E] dark:text-[#A19B92] pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search notes..."
            aria-label="Search local notes"
            className="w-full pl-8 pr-7 py-1.5 text-sm rounded-lg bg-[#FFFFFF] dark:bg-[#1C1A17] text-[#1C1917] dark:text-[#F2EFE9] placeholder:text-[#6B655E]/70 dark:placeholder:text-[#A19B92]/60 border border-[#1C1917]/10 dark:border-[#F2EFE9]/10 focus:outline-none focus:border-[#115E49] dark:focus:border-[#34A885]"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 -translate-y-1/2 text-[#6B655E] hover:text-[#1C1917] dark:text-[#A19B92] dark:hover:text-[#F2EFE9] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div
          role="tablist"
          aria-label="Filter notes by category"
          className="grid grid-cols-4 gap-1 p-1 rounded-lg bg-[#E6E1D8] dark:bg-[#141311]"
        >
          {(['all', 'personal', 'work', 'drafts'] as CategoryFilter[]).map((tab) => {
            const active = filter === tab;
            return (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(tab)}
                className={`py-1 px-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap truncate cursor-pointer ${
                  active
                    ? 'bg-[#FFFFFF] dark:bg-[#24211D] text-[#1C1917] dark:text-[#F2EFE9] shadow-xs'
                    : 'text-[#6B655E] dark:text-[#A19B92] hover:text-[#1C1917] dark:hover:text-[#F2EFE9]'
                }`}
              >
                {tab === 'all' ? 'All' : CATEGORY_LABELS[tab]}
              </button>
            );
          })}
        </div>
      </div>

      {/* Notes list */}
      <div className="flex-1 overflow-y-auto divide-y divide-[#1C1917]/8 dark:divide-[#F2EFE9]/8">
        {filteredNotes.length === 0 ? (
          <div className="p-6 text-center space-y-2">
            <p className="text-sm text-[#6B655E] dark:text-[#A19B92]">
              No matching notes found.
            </p>
            <button
              type="button"
              onClick={handleNew}
              className="text-xs font-medium text-[#115E49] dark:text-[#34A885] hover:underline cursor-pointer"
            >
              Start a new note
            </button>
          </div>
        ) : (
          filteredNotes.map((note) => {
            const isActive = note.id === activeNoteId;
            const words = countWords(note.content);
            const preview = note.content.replace(/\s+/g, ' ').trim();
            return (
              <div
                key={note.id}
                className={`group relative transition-colors ${
                  isActive
                    ? 'bg-[#FFFFFF] dark:bg-[#1C1A17]'
                    : 'hover:bg-[#F7F4EE]/80 dark:hover:bg-[#1C1A17]/60'
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    onSelectNote(note.id);
                    onCloseMobile();
                  }}
                  className="w-full text-left px-4 py-3.5 pr-16 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#115E49]"
                >
                  <div className="flex items-center gap-1.5">
                    {note.pinned && (
                      <Pin
                        className="w-3 h-3 text-[#115E49] dark:text-[#34A885] shrink-0 fill-current"
                        aria-label="Pinned"
                      />
                    )}
                    <span
                      className={`font-bengali-ui text-sm font-semibold truncate ${
                        note.title.trim()
                          ? 'text-[#1C1917] dark:text-[#F2EFE9]'
                          : 'italic font-normal text-[#6B655E] dark:text-[#A19B92]'
                      }`}
                    >
                      {note.title.trim() || 'Untitled note'}
                    </span>
                  </div>
                  <p className="mt-1 font-bengali-ui text-xs leading-relaxed text-[#6B655E] dark:text-[#A19B92] line-clamp-2">
                    {preview || 'Empty manuscript sheet...'}
                  </p>
                  <div className="mt-2 flex items-center gap-1.5 text-[11px] text-[#6B655E]/90 dark:text-[#A19B92]/80">
                    <span>{CATEGORY_LABELS[note.category]}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-num">{formatRelativeDate(note.updatedAt)}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-num">{words}w</span>
                  </div>
                </button>

                {/* Quick hover/focus actions */}
                <div className="absolute right-2 top-3 flex items-center gap-0.5 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity">
                  <button
                    type="button"
                    onClick={() => onTogglePin(note.id)}
                    title={note.pinned ? 'Unpin note' : 'Pin note'}
                    aria-label={note.pinned ? 'Unpin note' : 'Pin note'}
                    className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                      note.pinned
                        ? 'text-[#115E49] dark:text-[#34A885]'
                        : 'text-[#6B655E] dark:text-[#A19B92] hover:text-[#1C1917] dark:hover:text-[#F2EFE9]'
                    }`}
                  >
                    <Pin className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDuplicateNote(note.id)}
                    title="Duplicate note"
                    aria-label="Duplicate note"
                    className="p-1.5 rounded-md text-[#6B655E] dark:text-[#A19B92] hover:text-[#1C1917] dark:hover:text-[#F2EFE9] cursor-pointer"
                  >
                    <CopyIcon className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteNote(note.id)}
                    title="Delete note"
                    aria-label="Delete note"
                    className="p-1.5 rounded-md text-[#6B655E] dark:text-[#A19B92] hover:text-red-600 dark:hover:text-red-400 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </aside>
  );
};
