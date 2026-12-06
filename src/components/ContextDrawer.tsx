import React, { useEffect, useState } from 'react';
import {
  X,
  Loader2,
  Check,
  Copy,
  FileText,
  FileDown,
  Printer,
  AlertCircle,
  Wand2,
} from 'lucide-react';
import type { ActiveDrawer, Note, PolishResult, PolishTone } from '../types';
import { PHONETIC_GUIDE_GROUPS } from '../lib/bengaliPhonetic';
import { countWords } from '../lib/notesStorage';

interface ContextDrawerProps {
  drawer: ActiveDrawer;
  note: Note;
  isOnline: boolean;
  onClose: () => void;
  onApplyPolished: (newContent: string) => void;
  onInsertSnippet: (snippet: string) => void;
  onCopyNote: () => void;
  onNotify: (message: string, kind?: 'info' | 'error') => void;
}

const TONE_OPTIONS: Array<{ id: PolishTone; label: string; bengali: string; desc: string }> = [
  {
    id: 'promito',
    label: 'Standard Promito',
    bengali: 'প্রমিত বাংলা',
    desc: 'Bangla Academy spelling and balanced clarity',
  },
  {
    id: 'cholito',
    label: 'Natural Casual',
    bengali: 'চলিত ভাষা',
    desc: 'Warm, everyday Bangladeshi conversational flow',
  },
  {
    id: 'official',
    label: 'Official & Email',
    bengali: 'দাপ্তরিক',
    desc: 'Polite, formal tone for letters and office emails',
  },
  {
    id: 'literary',
    label: 'Literary',
    bengali: 'সাহিত্যিক',
    desc: 'Expressive, rhythmic Bengali prose',
  },
];

function sanitizeFilename(title: string): string {
  const cleaned = title.trim().replace(/[\\/:*?"<>|]+/g, '');
  return cleaned || 'lekhoni-note';
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export const ContextDrawer: React.FC<ContextDrawerProps> = ({
  drawer,
  note,
  isOnline,
  onClose,
  onApplyPolished,
  onInsertSnippet,
  onCopyNote,
  onNotify,
}) => {
  const [tone, setTone] = useState<PolishTone>('promito');
  const [isPolishing, setIsPolishing] = useState(false);
  const [polishResult, setPolishResult] = useState<PolishResult | null>(null);
  const [polishError, setPolishError] = useState<string | null>(null);
  const [copiedPolish, setCopiedPolish] = useState(false);

  // Clear previous polish result if user switches to a different note
  useEffect(() => {
    setPolishResult(null);
    setPolishError(null);
  }, [note.id]);

  if (drawer === 'none') return null;

  const handleRunPolish = async () => {
    if (!note.content.trim()) {
      setPolishError('Write some Bengali text in your note first.');
      return;
    }
    if (!isOnline) {
      setPolishError('Smart Bengali polish requires an internet connection.');
      return;
    }

    setIsPolishing(true);
    setPolishError(null);

    try {
      const res = await fetch('/api/polish', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: note.content, tone }),
      });
      const data = (await res.json()) as PolishResult & { error?: string };
      if (!res.ok) {
        setPolishError(data.error || 'Could not polish text right now.');
      } else {
        setPolishResult({
          polishedText: data.polishedText || note.content,
          improvements: Array.isArray(data.improvements) ? data.improvements : [],
        });
      }
    } catch {
      setPolishError('Network error while polishing text. Please try again.');
    } finally {
      setIsPolishing(false);
    }
  };

  const handleCopyPolished = async () => {
    if (!polishResult?.polishedText) return;
    try {
      await navigator.clipboard.writeText(polishResult.polishedText);
      setCopiedPolish(true);
      onNotify('Copied polished Bengali text');
      window.setTimeout(() => setCopiedPolish(false), 1800);
    } catch {
      onNotify('Could not access clipboard.', 'error');
    }
  };

  const handleDownloadTxt = () => {
    const fullText = note.title.trim()
      ? `${note.title.trim()}\n\n${note.content}`
      : note.content;
    // Include UTF-8 BOM so Windows Notepad renders Bengali Unicode reliably
    const blob = new Blob(['\uFEFF' + fullText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${sanitizeFilename(note.title)}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    onNotify('Downloaded UTF-8 .txt file');
  };

  const handleDownloadDoc = () => {
    const paragraphs = note.content
      .split(/\n/)
      .map((line) => `<p style="margin:0 0 10pt 0;line-height:1.75;">${escapeHtml(line) || '&nbsp;'}</p>`)
      .join('');
    const titleHtml = note.title.trim()
      ? `<h1 style="font-size:20pt;margin:0 0 16pt 0;">${escapeHtml(note.title.trim())}</h1>`
      : '';
    const html = `<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" lang="bn">
<head>
<meta charset="utf-8" />
<title>${escapeHtml(note.title.trim() || 'Lekhoni Note')}</title>
<style>
  body { font-family: 'Noto Serif Bengali', 'Kalpurush', 'Vrinda', 'Siyam Rupali', serif; font-size: 13pt; color: #1C1917; margin: 1in; }
</style>
</head>
<body>${titleHtml}${paragraphs}</body>
</html>`;

    const blob = new Blob(['\uFEFF' + html], { type: 'application/msword;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${sanitizeFilename(note.title)}.doc`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    onNotify('Downloaded Word-compatible .doc file');
  };

  const handlePrintPdf = () => {
    window.print();
  };

  const titleMap: Record<Exclude<ActiveDrawer, 'none'>, string> = {
    polish: 'Spelling & Tone Polish',
    guide: 'Phonetic Key Guide',
    export: 'Export & Share',
  };

  return (
    <aside
      aria-label={titleMap[drawer]}
      className="no-print flex flex-col h-full w-full sm:w-96 shrink-0 bg-[#EFECE5] dark:bg-[#181614] border-l border-[#1C1917]/10 dark:border-[#F2EFE9]/10"
    >
      {/* Drawer Header */}
      <div className="p-4 flex items-center justify-between gap-2 border-b border-[#1C1917]/8 dark:border-[#F2EFE9]/8">
        <h2 className="font-display text-base font-semibold text-[#1C1917] dark:text-[#F2EFE9]">
          {titleMap[drawer]}
        </h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close panel"
          className="p-1.5 rounded-lg text-[#6B655E] hover:text-[#1C1917] dark:text-[#A19B92] dark:hover:text-[#F2EFE9] hover:bg-[#E6E1D8] dark:hover:bg-[#24211D] cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Drawer Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-5">
        {/* 1. POLISH & TONE STUDIO */}
        {drawer === 'polish' && (
          <>
            <p className="text-xs leading-relaxed text-[#6B655E] dark:text-[#A19B92]">
              Proofread Bengali spelling (বানান), fix conjuncts and দাঁড়ি (।), and adjust the tone of your active note.
            </p>

            <div className="space-y-2" role="radiogroup" aria-label="Target Bengali tone">
              {TONE_OPTIONS.map((opt) => {
                const active = tone === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setTone(opt.id)}
                    className={`w-full text-left p-3 rounded-lg border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#FFFFFF] dark:bg-[#1C1A17] border-[#115E49] dark:border-[#34A885]'
                        : 'bg-[#F7F4EE]/80 dark:bg-[#141311]/70 border-[#1C1917]/10 dark:border-[#F2EFE9]/10 hover:border-[#1C1917]/25 dark:hover:border-[#F2EFE9]/25'
                    }`}
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-sm font-medium text-[#1C1917] dark:text-[#F2EFE9]">
                        {opt.label}
                      </span>
                      <span className="font-bengali-ui text-xs text-[#115E49] dark:text-[#34A885]">
                        {opt.bengali}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-[#6B655E] dark:text-[#A19B92]">
                      {opt.desc}
                    </p>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={handleRunPolish}
              disabled={isPolishing || !note.content.trim()}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg bg-[#115E49] hover:bg-[#0D4A39] dark:bg-[#34A885] dark:hover:bg-[#2C9273] text-white dark:text-[#0B1A15] transition-colors cursor-pointer disabled:opacity-50"
            >
              {isPolishing ? (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              ) : (
                <Wand2 className="w-4 h-4" aria-hidden="true" />
              )}
              <span>{isPolishing ? 'Polishing Bengali...' : 'Polish Active Note'}</span>
            </button>

            {polishError && (
              <div className="flex items-start gap-2 p-3 rounded-lg bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 text-xs text-red-800 dark:text-red-300">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{polishError}</span>
              </div>
            )}

            {polishResult && (
              <div className="space-y-3 pt-2 border-t border-[#1C1917]/10 dark:border-[#F2EFE9]/10">
                <h3 className="text-xs font-semibold text-[#1C1917] dark:text-[#F2EFE9]">
                  Polished Preview
                </h3>
                <div className="p-3.5 rounded-lg bg-[#FFFFFF] dark:bg-[#1C1A17] border border-[#1C1917]/10 dark:border-[#F2EFE9]/10 font-bengali text-sm leading-relaxed text-[#1C1917] dark:text-[#F2EFE9] whitespace-pre-wrap max-h-64 overflow-y-auto">
                  {polishResult.polishedText}
                </div>

                {polishResult.improvements.length > 0 && (
                  <div className="space-y-1.5">
                    <h4 className="text-xs font-medium text-[#6B655E] dark:text-[#A19B92]">
                      Refinements Made
                    </h4>
                    <ul className="space-y-1 text-xs text-[#6B655E] dark:text-[#A19B92] list-disc list-inside">
                      {polishResult.improvements.map((item, i) => (
                        <li key={i}>{item}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onApplyPolished(polishResult.polishedText);
                      onNotify('Applied polished Bengali to note');
                    }}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg bg-[#115E49] hover:bg-[#0D4A39] dark:bg-[#34A885] dark:hover:bg-[#2C9273] text-white dark:text-[#0B1A15] transition-colors cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Replace Note</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleCopyPolished}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg bg-[#FFFFFF] dark:bg-[#1C1A17] text-[#1C1917] dark:text-[#F2EFE9] border border-[#1C1917]/12 dark:border-[#F2EFE9]/12 hover:border-[#115E49] transition-colors cursor-pointer"
                  >
                    {copiedPolish ? (
                      <Check className="w-3.5 h-3.5 text-[#115E49] dark:text-[#34A885]" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span>{copiedPolish ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
              </div>
            )}
          </>
        )}

        {/* 2. PHONETIC KEY GUIDE */}
        {drawer === 'guide' && (
          <>
            <p className="text-xs leading-relaxed text-[#6B655E] dark:text-[#A19B92]">
              Type naturally in English letters—capital letters switch to retroflex sounds (like{' '}
              <span className="font-mono-num text-[#1C1917] dark:text-[#F2EFE9]">T → ট</span>,{' '}
              <span className="font-mono-num text-[#1C1917] dark:text-[#F2EFE9]">D → ড</span>). Click any example below to insert it.
            </p>

            {/* Quick keyboard shortcuts */}
            <div className="p-3.5 rounded-lg bg-[#FFFFFF] dark:bg-[#1C1A17] border border-[#1C1917]/10 dark:border-[#F2EFE9]/10 space-y-2 text-xs">
              <div className="font-medium text-[#1C1917] dark:text-[#F2EFE9]">Laptop Shortcuts</div>
              <div className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5 text-[#6B655E] dark:text-[#A19B92]">
                <kbd className="font-mono-num text-[#115E49] dark:text-[#34A885]">1–5</kbd>
                <span>Insert numbered Bengali candidate</span>
                <kbd className="font-mono-num text-[#115E49] dark:text-[#34A885]">Space</kbd>
                <span>Commit highlighted suggestion</span>
                <kbd className="font-mono-num text-[#115E49] dark:text-[#34A885]">.</kbd>
                <span>Commit word + Bengali দাঁড়ি (।)</span>
                <kbd className="font-mono-num text-[#115E49] dark:text-[#34A885]">Ctrl+M</kbd>
                <span>Switch Phonetic / Translate mode</span>
                <kbd className="font-mono-num text-[#115E49] dark:text-[#34A885]">Esc</kbd>
                <span>Keep typed English letters</span>
              </div>
            </div>

            {PHONETIC_GUIDE_GROUPS.map((group) => (
              <div key={group.title} className="space-y-2">
                <h3 className="text-xs font-semibold text-[#1C1917] dark:text-[#F2EFE9]">
                  {group.title}
                </h3>
                <div className="rounded-lg bg-[#FFFFFF] dark:bg-[#1C1A17] border border-[#1C1917]/10 dark:border-[#F2EFE9]/10 divide-y divide-[#1C1917]/8 dark:divide-[#F2EFE9]/8">
                  {group.entries.map((entry) => {
                    const exampleWord = entry.example?.split('→')[1]?.trim() || '';
                    return (
                      <div
                        key={entry.latin}
                        className="px-3 py-2 flex items-center justify-between gap-2 text-xs"
                      >
                        <div className="flex items-center gap-3">
                          <span className="font-mono-num w-20 text-[#115E49] dark:text-[#34A885] font-medium">
                            {entry.latin}
                          </span>
                          <span className="font-bengali text-sm text-[#1C1917] dark:text-[#F2EFE9]">
                            {entry.bengali}
                          </span>
                        </div>
                        {exampleWord && (
                          <button
                            type="button"
                            onClick={() => onInsertSnippet(exampleWord)}
                            title={`Insert "${exampleWord}"`}
                            className="font-bengali-ui text-xs text-[#6B655E] dark:text-[#A19B92] hover:text-[#115E49] dark:hover:text-[#34A885] cursor-pointer"
                          >
                            {entry.example}
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </>
        )}

        {/* 3. COPY & EXPORT */}
        {drawer === 'export' && (
          <>
            <div className="p-3.5 rounded-lg bg-[#FFFFFF] dark:bg-[#1C1A17] border border-[#1C1917]/10 dark:border-[#F2EFE9]/10 space-y-1">
              <div className="font-bengali-ui text-sm font-semibold text-[#1C1917] dark:text-[#F2EFE9] truncate">
                {note.title.trim() || 'Untitled note'}
              </div>
              <div className="flex items-center gap-1.5 text-xs text-[#6B655E] dark:text-[#A19B92] font-mono-num">
                <span>{countWords(note.content)} words</span>
                <span aria-hidden="true">·</span>
                <span>{note.content.length} characters</span>
                <span aria-hidden="true">·</span>
                <span>UTF-8 Bengali</span>
              </div>
            </div>

            <div className="space-y-2.5">
              <button
                type="button"
                onClick={onCopyNote}
                className="w-full flex items-center gap-3 p-3.5 rounded-lg bg-[#FFFFFF] dark:bg-[#1C1A17] border border-[#1C1917]/10 dark:border-[#F2EFE9]/10 hover:border-[#115E49] dark:hover:border-[#34A885] text-left transition-colors cursor-pointer"
              >
                <Copy className="w-4 h-4 text-[#115E49] dark:text-[#34A885] shrink-0" aria-hidden="true" />
                <div>
                  <div className="text-sm font-medium text-[#1C1917] dark:text-[#F2EFE9]">
                    Copy Unicode Bengali
                  </div>
                  <div className="text-xs text-[#6B655E] dark:text-[#A19B92]">
                    Ready to paste into WhatsApp, Facebook, Word, or Gmail
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={handleDownloadTxt}
                className="w-full flex items-center gap-3 p-3.5 rounded-lg bg-[#FFFFFF] dark:bg-[#1C1A17] border border-[#1C1917]/10 dark:border-[#F2EFE9]/10 hover:border-[#115E49] dark:hover:border-[#34A885] text-left transition-colors cursor-pointer"
              >
                <FileText className="w-4 h-4 text-[#115E49] dark:text-[#34A885] shrink-0" aria-hidden="true" />
                <div>
                  <div className="text-sm font-medium text-[#1C1917] dark:text-[#F2EFE9]">
                    Download Plain Text (.txt)
                  </div>
                  <div className="text-xs text-[#6B655E] dark:text-[#A19B92]">
                    UTF-8 with BOM for crisp Bengali on Windows & macOS
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={handleDownloadDoc}
                className="w-full flex items-center gap-3 p-3.5 rounded-lg bg-[#FFFFFF] dark:bg-[#1C1A17] border border-[#1C1917]/10 dark:border-[#F2EFE9]/10 hover:border-[#115E49] dark:hover:border-[#34A885] text-left transition-colors cursor-pointer"
              >
                <FileDown className="w-4 h-4 text-[#115E49] dark:text-[#34A885] shrink-0" aria-hidden="true" />
                <div>
                  <div className="text-sm font-medium text-[#1C1917] dark:text-[#F2EFE9]">
                    Download Word Document (.doc)
                  </div>
                  <div className="text-xs text-[#6B655E] dark:text-[#A19B92]">
                    Formatted for Microsoft Word, Google Docs, and LibreOffice
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={handlePrintPdf}
                className="w-full flex items-center gap-3 p-3.5 rounded-lg bg-[#FFFFFF] dark:bg-[#1C1A17] border border-[#1C1917]/10 dark:border-[#F2EFE9]/10 hover:border-[#115E49] dark:hover:border-[#34A885] text-left transition-colors cursor-pointer"
              >
                <Printer className="w-4 h-4 text-[#115E49] dark:text-[#34A885] shrink-0" aria-hidden="true" />
                <div>
                  <div className="text-sm font-medium text-[#1C1917] dark:text-[#F2EFE9]">
                    Print or Save as PDF
                  </div>
                  <div className="text-xs text-[#6B655E] dark:text-[#A19B92]">
                    Clean archival manuscript layout without toolbars
                  </div>
                </div>
              </button>
            </div>
          </>
        )}
      </div>
    </aside>
  );
};
