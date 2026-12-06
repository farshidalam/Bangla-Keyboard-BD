import type { Note, NoteCategory } from '../types';

const STORAGE_KEY = 'lekhoni_notes_v1';

export function createStarterNotes(): Note[] {
  const now = Date.now();
  return [
    {
      id: 'note-welcome',
      title: 'আমার প্রথম লেখনী',
      content:
        'আমার সোনার বাংলা, আমি তোমায় ভালোবাসি।\n\nএখানে ইংরেজি অক্ষরে বাংলা উচ্চারণ লিখে দেখুন—যেমন "amar", "bangladesh", বা "bhalobasha" লিখলেই সাথে সাথে ১ থেকে ৫ নম্বর সাজেশন দেখাবে। যেকোনো নম্বর চাপলে অথবা ক্লিক করলে বাংলা শব্দটি বসে যাবে।\n\nইংরেজি থেকে সরাসরি বাংলা অনুবাদ করতে উপরের Translate মোড ব্যবহার করুন।',
      category: 'personal',
      pinned: true,
      createdAt: now - 3600_000 * 2,
      updatedAt: now - 300_000,
    },
    {
      id: 'note-letter',
      title: 'অফিসের ছুটির আবেদনপত্র',
      content:
        'বরাবর,\nব্যবস্থাপক,\nমানবসম্পদ বিভাগ।\n\nবিষয়: পারিবারিক কারণে দুই দিনের ছুটির আবেদন।\n\nমহোদয়,\nবিনীত নিবেদন এই যে, ব্যক্তিগত ও পারিবারিক জরুরি কাজের জন্য আগামীকাল থেকে দুই দিন অফিসে উপস্থিত থাকতে পারব না। অতএব, আমাকে উক্ত দুই দিনের ছুটি মঞ্জুর করে বাধিত করবেন।\n\nধন্যবাদান্তে,\nআপনার বিশ্বস্ত',
      category: 'work',
      pinned: false,
      createdAt: now - 86400_000,
      updatedAt: now - 7200_000,
    },
    {
      id: 'note-draft',
      title: 'বর্ষার বিকেল — খসড়া',
      content:
        'আকাশে কালো মেঘ জমেছে, জানালার পাশে বসে এক কাপ গরম চা আর পুরোনো কবিতার বই। ঢাকার ব্যস্ত রাস্তায় বৃষ্টির ফোঁটা পড়তেই শহরের কোলাহল যেন একটু শান্ত হয়ে এলো।',
      category: 'drafts',
      pinned: false,
      createdAt: now - 86400_000 * 3,
      updatedAt: now - 86400_000 * 2,
    },
  ];
}

export function loadNotes(): Note[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const starters = createStarterNotes();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(starters));
      return starters;
    }
    const parsed = JSON.parse(raw) as Note[];
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return createStarterNotes();
    }
    return parsed;
  } catch {
    return createStarterNotes();
  }
}

export function saveNotes(notes: Note[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function createNewNote(category: NoteCategory = 'personal'): Note {
  const now = Date.now();
  return {
    id: `note-${now}-${Math.random().toString(36).slice(2, 7)}`,
    title: '',
    content: '',
    category,
    pinned: false,
    createdAt: now,
    updatedAt: now,
  };
}

export function formatRelativeDate(timestamp: number): string {
  const diffMs = Date.now() - timestamp;
  const diffMin = Math.floor(diffMs / 60_000);
  if (diffMin < 1) return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const date = new Date(timestamp);
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).filter(Boolean).length;
}
