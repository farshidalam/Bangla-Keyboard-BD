export type EditorMode = 'phonetic' | 'translate' | 'english';

export type NoteCategory = 'personal' | 'work' | 'drafts';

export interface Note {
  id: string;
  title: string;
  content: string;
  category: NoteCategory;
  pinned: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface PhoneticCandidate {
  text: string;
  source: 'lexicon' | 'phonetic' | 'ai' | 'raw';
}

export interface TranslateResult {
  primary: string;
  alternatives: string[];
  transliteration: string;
}

export type PolishTone = 'promito' | 'cholito' | 'official' | 'literary';

export interface PolishResult {
  polishedText: string;
  improvements: string[];
}

export type ActiveDrawer = 'none' | 'polish' | 'guide' | 'export';

export interface CaretCoordinates {
  top: number;
  left: number;
  lineHeight: number;
}
