import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Mic,
  Square,
  Volume2,
  Copy,
  Check,
  Sun,
  Moon,
  Languages,
  ArrowRightLeft,
  Loader2,
  CornerDownLeft,
  Type as TypeIcon,
  AlertCircle,
} from 'lucide-react';
import type {
  CaretCoordinates,
  EditorMode,
  Note,
  NoteCategory,
  PhoneticCandidate,
  TranslateResult,
} from '../types';
import {
  getLocalPhoneticCandidates,
  mergeCloudCandidates,
} from '../lib/bengaliPhonetic';
import { getTextareaCaretCoordinates } from '../lib/caretCoords';
import { countWords, formatRelativeDate } from '../lib/notesStorage';

interface ManuscriptEditorProps {
  note: Note;
  mode: EditorMode;
  onModeChange: (mode: EditorMode) => void;
  onUpdateNote: (patch: Partial<Pick<Note, 'title' | 'content' | 'category'>>) => void;
  onCopyNote: () => void;
  copied: boolean;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  isOnline: boolean;
  onNotify: (message: string, kind?: 'info' | 'error') => void;
}

const TOKEN_REGEX = /[a-zA-Z'^:]+$/;

export const ManuscriptEditor: React.FC<ManuscriptEditorProps> = ({
  note,
  mode,
  onModeChange,
  onUpdateNote,
  onCopyNote,
  copied,
  theme,
  onToggleTheme,
  isOnline,
  onNotify,
}) => {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const translateInputRef = useRef<HTMLInputElement | null>(null);

  // Phonetic candidate popover state
  const [activeToken, setActiveToken] = useState('');
  const [tokenStart, setTokenStart] = useState(0);
  const [tokenEnd, setTokenEnd] = useState(0);
  const [candidates, setCandidates] = useState<PhoneticCandidate[]>([]);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [caretPos, setCaretPos] = useState<CaretCoordinates | null>(null);
  const [isCloudBoosting, setIsCloudBoosting] = useState(false);
  const [dismissedTokenKey, setDismissedTokenKey] = useState<string | null>(null);
  const boostCounterRef = useRef(0);

  // Translate composer state
  const [translateInput, setTranslateInput] = useState('');
  const [translateDir, setTranslateDir] = useState<'en-bn' | 'bn-en'>('en-bn');
  const [translateResult, setTranslateResult] = useState<TranslateResult | null>(null);
  const [isTranslating, setIsTranslating] = useState(false);
  const [translateError, setTranslateError] = useState<string | null>(null);
  const translateReqRef = useRef(0);

  // Voice dictation state
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [dictateTranslateEn, setDictateTranslateEn] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);

  // Audio pronunciation (TTS) state
  const [isLoadingAudio, setIsLoadingAudio] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const audioElementRef = useRef<HTMLAudioElement | null>(null);

  // Reading font size preference
  const [largeType, setLargeType] = useState(false);

  // Clear candidate menu when note changes or mode leaves phonetic
  useEffect(() => {
    setActiveToken('');
    setCandidates([]);
    setSelectedIdx(0);
    setDismissedTokenKey(null);
  }, [note.id, mode]);

  // Focus translate bar automatically when user switches to Translate mode
  useEffect(() => {
    if (mode === 'translate') {
      requestAnimationFrame(() => translateInputRef.current?.focus());
    }
  }, [mode]);

  // Keyboard shortcut: Ctrl+M or Cmd+M cycles Phonetic <-> Translate
  useEffect(() => {
    const handleGlobalKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'm') {
        e.preventDefault();
        onModeChange(mode === 'phonetic' ? 'translate' : 'phonetic');
      }
    };
    window.addEventListener('keydown', handleGlobalKey);
    return () => window.removeEventListener('keydown', handleGlobalKey);
  }, [mode, onModeChange]);

  // Cleanup audio / timers on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      if (audioElementRef.current) {
        audioElementRef.current.pause();
        audioElementRef.current = null;
      }
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Inspect active Latin word right before cursor in Phonetic mode
  const syncPhoneticToken = useCallback(
    (value: string, cursorPos: number) => {
      if (mode !== 'phonetic') {
        setActiveToken('');
        setCandidates([]);
        return;
      }

      const beforeCursor = value.slice(0, cursorPos);
      const match = beforeCursor.match(TOKEN_REGEX);

      if (!match) {
        setActiveToken('');
        setCandidates([]);
        setDismissedTokenKey(null);
        return;
      }

      const token = match[0];
      const start = cursorPos - token.length;
      const key = `${start}:${token}`;

      if (dismissedTokenKey === key) {
        setCandidates([]);
        return;
      }

      const localCandidates = getLocalPhoneticCandidates(token);
      setActiveToken(token);
      setTokenStart(start);
      setTokenEnd(cursorPos);
      setCandidates(localCandidates);
      setSelectedIdx(0);

      if (textareaRef.current) {
        const coords = getTextareaCaretCoordinates(textareaRef.current, start);
        setCaretPos(coords);
      }
    },
    [mode, dismissedTokenKey]
  );

  // Debounced cloud context boost for richer Bengali phonetic candidates
  useEffect(() => {
    if (mode !== 'phonetic' || !isOnline || activeToken.length < 2) {
      setIsCloudBoosting(false);
      return;
    }

    const reqId = ++boostCounterRef.current;
    const tokenSnapshot = activeToken;
    const contextSnapshot = note.content.slice(Math.max(0, tokenStart - 120), tokenStart).trim();

    const timer = window.setTimeout(async () => {
      setIsCloudBoosting(true);
      try {
        const res = await fetch('/api/transliterate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            token: tokenSnapshot,
            context: contextSnapshot,
          }),
        });
        if (!res.ok) return;
        const data = (await res.json()) as { candidates?: string[] };
        if (boostCounterRef.current !== reqId) return;
        if (Array.isArray(data.candidates) && data.candidates.length > 0) {
          setCandidates((prev) =>
            mergeCloudCandidates(tokenSnapshot, prev, data.candidates ?? [])
          );
        }
      } catch {
        // Silently keep local offline candidates
      } finally {
        if (boostCounterRef.current === reqId) {
          setIsCloudBoosting(false);
        }
      }
    }, 320);

    return () => {
      window.clearTimeout(timer);
    };
  }, [activeToken, tokenStart, mode, isOnline, note.content]);

  // Commit chosen candidate (1-5) into the manuscript at [tokenStart, tokenEnd]
  const commitCandidate = useCallback(
    (index: number, trailing = ' ') => {
      const chosen = candidates[index];
      if (!chosen) return;

      const before = note.content.slice(0, tokenStart);
      const after = note.content.slice(tokenEnd);
      const inserted = chosen.text + trailing;
      const nextContent = before + inserted + after;
      const nextCursor = before.length + inserted.length;

      onUpdateNote({ content: nextContent });
      setActiveToken('');
      setCandidates([]);
      setSelectedIdx(0);
      setDismissedTokenKey(null);

      requestAnimationFrame(() => {
        if (textareaRef.current) {
          textareaRef.current.focus();
          textareaRef.current.setSelectionRange(nextCursor, nextCursor);
        }
      });
    },
    [candidates, note.content, tokenStart, tokenEnd, onUpdateNote]
  );

  // Insert arbitrary text (from Translate or Voice Dictation) at current cursor
  const insertAtCursor = useCallback(
    (textToInsert: string) => {
      const el = textareaRef.current;
      const start = el ? el.selectionStart : note.content.length;
      const end = el ? el.selectionEnd : note.content.length;
      const before = note.content.slice(0, start);
      const after = note.content.slice(end);
      const needsLeadingSpace =
        before.length > 0 && !/[\s\n(]$/.test(before) && !/^[,.;!?।]/.test(textToInsert);
      const piece = (needsLeadingSpace ? ' ' : '') + textToInsert;
      const nextContent = before + piece + after;
      const nextPos = before.length + piece.length;

      onUpdateNote({ content: nextContent });
      requestAnimationFrame(() => {
        if (textareaRef.current) {
          textareaRef.current.focus();
          textareaRef.current.setSelectionRange(nextPos, nextPos);
        }
      });
    },
    [note.content, onUpdateNote]
  );

  // Handle keyboard shortcuts while typing in the manuscript textarea
  const handleTextareaKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (mode !== 'phonetic' || candidates.length === 0) {
      // Allow standalone '.' -> '।' shortcut when directly after Bengali script
      if (mode === 'phonetic' && e.key === '.' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const el = e.currentTarget;
        const pos = el.selectionStart;
        const prevChar = note.content.slice(Math.max(0, pos - 1), pos);
        if (/[\u0980-\u09FF]/.test(prevChar)) {
          e.preventDefault();
          const next = note.content.slice(0, pos) + '।' + note.content.slice(el.selectionEnd);
          onUpdateNote({ content: next });
          requestAnimationFrame(() => {
            el.setSelectionRange(pos + 1, pos + 1);
          });
        }
      }
      return;
    }

    // Number keys 1-5 select candidates directly (like Google Input Tools)
    if (!e.ctrlKey && !e.metaKey && !e.altKey && /^[1-5]$/.test(e.key)) {
      const idx = Number(e.key) - 1;
      if (idx < candidates.length) {
        e.preventDefault();
        commitCandidate(idx, ' ');
      }
      return;
    }

    if (e.key === ' ') {
      e.preventDefault();
      commitCandidate(selectedIdx, ' ');
      return;
    }

    if (e.key === 'Enter') {
      e.preventDefault();
      commitCandidate(selectedIdx, '');
      return;
    }

    if (e.key === '.') {
      e.preventDefault();
      commitCandidate(selectedIdx, '। ');
      return;
    }

    if (e.key === ',' || e.key === '?' || e.key === '!') {
      e.preventDefault();
      commitCandidate(selectedIdx, `${e.key} `);
      return;
    }

    if (e.key === 'ArrowRight' || e.key === 'ArrowDown' || e.key === 'Tab') {
      e.preventDefault();
      setSelectedIdx((prev) => (prev + 1) % candidates.length);
      return;
    }

    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIdx((prev) => (prev - 1 + candidates.length) % candidates.length);
      return;
    }

    if (e.key === 'Escape') {
      e.preventDefault();
      setDismissedTokenKey(`${tokenStart}:${activeToken}`);
      setCandidates([]);
    }
  };

  // Run English <-> Bengali translation
  const runTranslation = useCallback(
    async (text: string, dir: 'en-bn' | 'bn-en') => {
      const trimmed = text.trim();
      if (!trimmed) {
        setTranslateResult(null);
        setTranslateError(null);
        setIsTranslating(false);
        return;
      }

      if (!isOnline) {
        setTranslateError('Translation requires an internet connection. Phonetic typing still works offline.');
        setIsTranslating(false);
        return;
      }

      const reqId = ++translateReqRef.current;
      setIsTranslating(true);
      setTranslateError(null);

      try {
        const res = await fetch('/api/translate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: trimmed, direction: dir }),
        });
        const data = (await res.json()) as TranslateResult & { error?: string };
        if (translateReqRef.current !== reqId) return;

        if (!res.ok) {
          setTranslateError(data.error || 'Could not translate right now.');
          setTranslateResult(null);
        } else {
          setTranslateResult({
            primary: data.primary || '',
            alternatives: Array.isArray(data.alternatives) ? data.alternatives : [],
            transliteration: data.transliteration || '',
          });
        }
      } catch {
        if (translateReqRef.current === reqId) {
          setTranslateError('Network error while translating. Please try again.');
        }
      } finally {
        if (translateReqRef.current === reqId) {
          setIsTranslating(false);
        }
      }
    },
    [isOnline]
  );

  // Debounced live translation as user types in Translate bar
  useEffect(() => {
    if (mode !== 'translate') return;
    if (!translateInput.trim()) {
      setTranslateResult(null);
      setTranslateError(null);
      return;
    }

    const timer = window.setTimeout(() => {
      runTranslation(translateInput, translateDir);
    }, 420);

    return () => window.clearTimeout(timer);
  }, [translateInput, translateDir, mode, runTranslation]);

  const translateChoices = translateResult
    ? [translateResult.primary, ...translateResult.alternatives].filter(Boolean).slice(0, 5)
    : [];

  const handleInsertTranslation = (chosenText: string) => {
    if (!chosenText) return;
    insertAtCursor(chosenText);
    setTranslateInput('');
    setTranslateResult(null);
    onNotify('Inserted Bengali translation');
  };

  // Voice Dictation (MediaRecorder -> /api/transcribe)
  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setIsRecording(false);
  }, []);

  const startRecording = async () => {
    if (!isOnline) {
      onNotify('Voice dictation requires an internet connection.', 'error');
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      onNotify('Microphone capture is not supported in this browser.', 'error');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : MediaRecorder.isTypeSupported('audio/webm')
          ? 'audio/webm'
          : 'audio/mp4';

      const recorder = new MediaRecorder(stream, { mimeType });
      audioChunksRef.current = [];
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) audioChunksRef.current.push(ev.data);
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((track) => track.stop());
        const blob = new Blob(audioChunksRef.current, { type: mimeType.split(';')[0] });
        if (blob.size < 200) return;

        setIsTranscribing(true);
        try {
          const base64 = await new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => {
              const str = typeof reader.result === 'string' ? reader.result : '';
              resolve(str.split(',')[1] || '');
            };
            reader.onerror = () => reject(new Error('Failed to read audio'));
            reader.readAsDataURL(blob);
          });

          const res = await fetch('/api/transcribe', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              audioBase64: base64,
              mimeType: mimeType.split(';')[0],
              translateEnglish: dictateTranslateEn,
            }),
          });

          const data = (await res.json()) as { text?: string; error?: string };
          if (!res.ok) {
            onNotify(data.error || 'Voice transcription failed.', 'error');
          } else if (data.text) {
            insertAtCursor(data.text);
            onNotify('Inserted voice dictation');
          } else {
            onNotify('No speech was detected in that recording.', 'error');
          }
        } catch {
          onNotify('Could not transcribe audio. Please try again.', 'error');
        } finally {
          setIsTranscribing(false);
        }
      };

      recorder.start();
      setRecordSeconds(0);
      setIsRecording(true);
      timerRef.current = window.setInterval(() => {
        setRecordSeconds((s) => s + 1);
      }, 1000);
    } catch {
      onNotify('Microphone permission was denied. Allow mic access to use voice typing.', 'error');
    }
  };

  // Audio Pronunciation Playback (/api/tts with offline speechSynthesis fallback)
  const stopAudio = useCallback(() => {
    if (audioElementRef.current) {
      audioElementRef.current.pause();
      audioElementRef.current.currentTime = 0;
      audioElementRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
    setIsLoadingAudio(false);
  }, []);

  const handleListen = async () => {
    if (isSpeaking || isLoadingAudio) {
      stopAudio();
      return;
    }

    const el = textareaRef.current;
    const selectedText =
      el && el.selectionEnd > el.selectionStart
        ? note.content.slice(el.selectionStart, el.selectionEnd).trim()
        : '';
    const textToRead = (selectedText || note.content).trim();

    if (!textToRead) {
      onNotify('Write or select some Bengali text to listen to pronunciation.', 'error');
      return;
    }

    // Offline browser speech fallback
    if (!isOnline) {
      if ('speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(textToRead.slice(0, 800));
        utterance.lang = 'bn-BD';
        utterance.onend = () => setIsSpeaking(false);
        utterance.onerror = () => setIsSpeaking(false);
        setIsSpeaking(true);
        window.speechSynthesis.speak(utterance);
      } else {
        onNotify('Audio pronunciation requires an internet connection.', 'error');
      }
      return;
    }

    setIsLoadingAudio(true);
    try {
      const res = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: textToRead.slice(0, 2000), voice: 'Kore' }),
      });

      const data = (await res.json()) as { audioBase64?: string; mimeType?: string; error?: string };
      if (!res.ok || !data.audioBase64) {
        onNotify(data.error || 'Could not generate Bengali pronunciation audio.', 'error');
        setIsLoadingAudio(false);
        return;
      }

      const audio = new Audio(`data:${data.mimeType || 'audio/wav'};base64,${data.audioBase64}`);
      audioElementRef.current = audio;
      audio.onended = () => {
        setIsSpeaking(false);
        audioElementRef.current = null;
      };
      audio.onerror = () => {
        setIsSpeaking(false);
        audioElementRef.current = null;
        onNotify('Audio playback failed.', 'error');
      };

      setIsLoadingAudio(false);
      setIsSpeaking(true);
      await audio.play();
    } catch {
      setIsLoadingAudio(false);
      onNotify('Network error while generating pronunciation audio.', 'error');
    }
  };

  // Clamp candidate popover coordinates inside the paper sheet
  const popoverStyle = (() => {
    if (!caretPos || !textareaRef.current) return undefined;
    const maxLeft = Math.max(0, textareaRef.current.clientWidth - 340);
    return {
      top: `${Math.max(0, caretPos.top + caretPos.lineHeight + 6)}px`,
      left: `${Math.min(Math.max(0, caretPos.left), maxLeft)}px`,
    };
  })();

  const wordCount = countWords(note.content);
  const charCount = note.content.length;

  return (
    <main className="flex-1 flex flex-col min-w-0 overflow-y-auto bg-[#F7F4EE] dark:bg-[#141311]">
      {/* Workspace Utility Toolbar */}
      <div className="no-print sticky top-0 z-20 px-4 sm:px-8 py-3 bg-[#F7F4EE]/95 dark:bg-[#141311]/95 backdrop-blur-sm border-b border-[#1C1917]/8 dark:border-[#F2EFE9]/8">
        <div className="max-w-4xl mx-auto flex flex-wrap items-center justify-between gap-3">
          {/* Input Mode Segmented Switch */}
          <div className="flex items-center gap-3">
            <div
              role="radiogroup"
              aria-label="Writing input mode"
              className="inline-flex items-center p-1 rounded-lg bg-[#EAE5DC] dark:bg-[#1E1C19] border border-[#1C1917]/6 dark:border-[#F2EFE9]/8"
            >
              {(
                [
                  { id: 'phonetic', label: 'Phonetic (বাংলা)' },
                  { id: 'translate', label: 'Translate (EN→বাং)' },
                  { id: 'english', label: 'English' },
                ] as Array<{ id: EditorMode; label: string }>
              ).map((item) => {
                const active = mode === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => onModeChange(item.id)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-[#115E49] dark:bg-[#34A885] text-white dark:text-[#0B1A15] shadow-xs'
                        : 'text-[#6B655E] dark:text-[#A19B92] hover:text-[#1C1917] dark:hover:text-[#F2EFE9]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
            <span className="hidden xl:inline text-xs text-[#6B655E] dark:text-[#A19B92]">
              <kbd className="font-mono-num px-1.5 py-0.5 rounded bg-[#EAE5DC] dark:bg-[#24211D] text-[11px]">
                Ctrl+M
              </kbd>{' '}
              switch
            </span>
          </div>

          {/* Voice, Audio, Copy, Type Scale & Theme Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Voice Dictation */}
            <button
              type="button"
              onClick={isRecording ? stopRecording : startRecording}
              disabled={isTranscribing}
              title={isRecording ? 'Stop dictation' : 'Voice typing (Bengali microphone dictation)'}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60 ${
                isRecording
                  ? 'bg-red-600 text-white border-red-600 hover:bg-red-700'
                  : 'bg-[#FFFFFF] dark:bg-[#1C1A17] text-[#1C1917] dark:text-[#F2EFE9] border-[#1C1917]/12 dark:border-[#F2EFE9]/12 hover:border-[#115E49] dark:hover:border-[#34A885]'
              }`}
            >
              {isTranscribing ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
              ) : isRecording ? (
                <Square className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
              ) : (
                <Mic className="w-3.5 h-3.5 text-[#115E49] dark:text-[#34A885]" aria-hidden="true" />
              )}
              <span className="font-mono-num">
                {isTranscribing
                  ? 'Transcribing...'
                  : isRecording
                    ? `Stop · ${recordSeconds}s`
                    : 'Dictate'}
              </span>
            </button>

            {/* Listen / Bengali Audio Pronunciation */}
            <button
              type="button"
              onClick={handleListen}
              title={isSpeaking ? 'Stop audio pronunciation' : 'Listen to Bengali pronunciation'}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isSpeaking
                  ? 'bg-[#115E49] dark:bg-[#34A885] text-white dark:text-[#0B1A15] border-transparent'
                  : 'bg-[#FFFFFF] dark:bg-[#1C1A17] text-[#1C1917] dark:text-[#F2EFE9] border-[#1C1917]/12 dark:border-[#F2EFE9]/12 hover:border-[#115E49] dark:hover:border-[#34A885]'
              }`}
            >
              {isLoadingAudio ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
              ) : isSpeaking ? (
                <Square className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
              ) : (
                <Volume2 className="w-3.5 h-3.5 text-[#115E49] dark:text-[#34A885]" aria-hidden="true" />
              )}
              <span>{isLoadingAudio ? 'Loading...' : isSpeaking ? 'Stop' : 'Listen'}</span>
            </button>

            {/* One-click Copy */}
            <button
              type="button"
              onClick={onCopyNote}
              title="Copy note to clipboard"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-[#FFFFFF] dark:bg-[#1C1A17] text-[#1C1917] dark:text-[#F2EFE9] border border-[#1C1917]/12 dark:border-[#F2EFE9]/12 hover:border-[#115E49] dark:hover:border-[#34A885] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copied ? (
                <Check className="w-3.5 h-3.5 text-[#115E49] dark:text-[#34A885]" aria-hidden="true" />
              ) : (
                <Copy className="w-3.5 h-3.5 text-[#6B655E] dark:text-[#A19B92]" aria-hidden="true" />
              )}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>

            {/* Type size toggle */}
            <button
              type="button"
              onClick={() => setLargeType((v) => !v)}
              title={largeType ? 'Standard reading size' : 'Larger Bengali reading size'}
              aria-label="Toggle text size"
              className={`p-2 rounded-lg border transition-colors cursor-pointer ${
                largeType
                  ? 'bg-[#E6F2EE] dark:bg-[#15352B] text-[#115E49] dark:text-[#34A885] border-[#115E49]/30'
                  : 'bg-[#FFFFFF] dark:bg-[#1C1A17] text-[#6B655E] dark:text-[#A19B92] border-[#1C1917]/12 dark:border-[#F2EFE9]/12 hover:text-[#1C1917] dark:hover:text-[#F2EFE9]'
              }`}
            >
              <TypeIcon className="w-3.5 h-3.5" />
            </button>

            {/* Warm Light / Dark Mode Switch */}
            <button
              type="button"
              onClick={onToggleTheme}
              title={theme === 'light' ? 'Switch to dark studio' : 'Switch to warm paper light mode'}
              aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
              className="p-2 rounded-lg bg-[#FFFFFF] dark:bg-[#1C1A17] text-[#6B655E] dark:text-[#A19B92] border border-[#1C1917]/12 dark:border-[#F2EFE9]/12 hover:text-[#1C1917] dark:hover:text-[#F2EFE9] transition-colors cursor-pointer"
            >
              {theme === 'light' ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        {/* Voice dictation language toggle strip while recording */}
        {isRecording && (
          <div className="max-w-4xl mx-auto mt-2.5 flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 rounded-lg bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 text-xs">
            <span className="text-red-800 dark:text-red-200 font-medium">
              Listening to your microphone — click Stop when finished speaking.
            </span>
            <label className="inline-flex items-center gap-2 text-red-900 dark:text-red-100 cursor-pointer">
              <input
                type="checkbox"
                checked={dictateTranslateEn}
                onChange={(e) => setDictateTranslateEn(e.target.checked)}
                className="accent-[#115E49]"
              />
              <span>Translate spoken English directly into Bengali</span>
            </label>
          </div>
        )}
      </div>

      {/* Main Manuscript Sheet Container */}
      <div className="flex-1 px-4 sm:px-8 py-6 sm:py-8">
        <div className="max-w-4xl mx-auto space-y-5">
          {/* Inline English-to-Bengali Translate Composer (shown in Translate mode) */}
          {mode === 'translate' && (
            <section
              aria-label="English to Bengali translator"
              className="no-print rounded-xl bg-[#FFFFFF] dark:bg-[#1C1A17] border border-[#115E49]/25 dark:border-[#34A885]/30 p-4 sm:p-5 shadow-xs space-y-3.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-medium text-[#115E49] dark:text-[#34A885]">
                  <Languages className="w-4 h-4" aria-hidden="true" />
                  <span>
                    {translateDir === 'en-bn'
                      ? 'Write any English word or sentence to insert as Bengali'
                      : 'Write Bengali to translate into English'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setTranslateDir((d) => (d === 'en-bn' ? 'bn-en' : 'en-bn'))
                  }
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6B655E] dark:text-[#A19B92] hover:text-[#1C1917] dark:hover:text-[#F2EFE9] cursor-pointer"
                >
                  <ArrowRightLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{translateDir === 'en-bn' ? 'EN → বাংলা' : 'বাংলা → EN'}</span>
                </button>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (translateChoices[0]) {
                    handleInsertTranslation(translateChoices[0]);
                  } else {
                    runTranslation(translateInput, translateDir);
                  }
                }}
                className="flex items-center gap-2"
              >
                <input
                  ref={translateInputRef}
                  type="text"
                  value={translateInput}
                  onChange={(e) => setTranslateInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.altKey && /^[1-5]$/.test(e.key)) {
                      const idx = Number(e.key) - 1;
                      if (translateChoices[idx]) {
                        e.preventDefault();
                        handleInsertTranslation(translateChoices[idx]);
                      }
                    }
                  }}
                  placeholder={
                    translateDir === 'en-bn'
                      ? 'Type e.g. "beautiful", "friendship", or "I love writing in Bengali..."'
                      : 'বাংলা শব্দ বা বাক্য লিখুন...'
                  }
                  className="flex-1 px-3.5 py-2.5 text-sm sm:text-base rounded-lg bg-[#F7F4EE] dark:bg-[#141311] text-[#1C1917] dark:text-[#F2EFE9] placeholder:text-[#6B655E]/70 dark:placeholder:text-[#A19B92]/60 border border-[#1C1917]/10 dark:border-[#F2EFE9]/10 focus:outline-none focus:border-[#115E49] dark:focus:border-[#34A885]"
                />
                <button
                  type="submit"
                  disabled={!translateInput.trim() || isTranslating}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs sm:text-sm font-medium rounded-lg bg-[#115E49] hover:bg-[#0D4A39] dark:bg-[#34A885] dark:hover:bg-[#2C9273] text-white dark:text-[#0B1A15] transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
                >
                  {isTranslating ? (
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <CornerDownLeft className="w-4 h-4" aria-hidden="true" />
                  )}
                  <span>{translateChoices[0] ? 'Insert #1' : 'Translate'}</span>
                </button>
              </form>

              {translateError && (
                <div className="flex items-center gap-2 text-xs text-red-700 dark:text-red-400">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{translateError}</span>
                </div>
              )}

              {translateChoices.length > 0 && (
                <div className="space-y-2 pt-1">
                  <div className="flex flex-wrap items-center gap-2">
                    {translateChoices.map((choice, idx) => (
                      <button
                        key={`${choice}-${idx}`}
                        type="button"
                        onClick={() => handleInsertTranslation(choice)}
                        className={`inline-flex items-center gap-2 px-3 py-2 rounded-lg border text-left transition-colors cursor-pointer ${
                          idx === 0
                            ? 'bg-[#E6F2EE] dark:bg-[#15352B] border-[#115E49]/40 dark:border-[#34A885]/40 text-[#1C1917] dark:text-[#F2EFE9]'
                            : 'bg-[#F7F4EE] dark:bg-[#141311] border-[#1C1917]/10 dark:border-[#F2EFE9]/10 text-[#1C1917] dark:text-[#F2EFE9] hover:border-[#115E49] dark:hover:border-[#34A885]'
                        }`}
                      >
                        <span className="font-mono-num text-[11px] font-medium px-1.5 py-0.5 rounded bg-[#FFFFFF] dark:bg-[#1C1A17] text-[#115E49] dark:text-[#34A885] border border-[#1C1917]/10 dark:border-[#F2EFE9]/10">
                          {idx + 1}
                        </span>
                        <span className="font-bengali text-base leading-snug">{choice}</span>
                      </button>
                    ))}
                  </div>
                  {translateResult?.transliteration && translateDir === 'en-bn' && (
                    <p className="text-xs text-[#6B655E] dark:text-[#A19B92]">
                      Pronunciation: <span className="italic">{translateResult.transliteration}</span>
                      <span className="mx-1.5" aria-hidden="true">·</span>
                      <span>Click any numbered option or press Enter to insert into your note</span>
                    </p>
                  )}
                </div>
              )}
            </section>
          )}

          {/* Archival Paper Manuscript Sheet */}
          <article className="print-sheet relative rounded-xl bg-[#FFFFFF] dark:bg-[#1C1A17] border border-[#1C1917]/10 dark:border-[#F2EFE9]/10 px-6 sm:px-12 py-8 sm:py-10 min-h-[68vh] flex flex-col">
            {/* Quiet Editorial Metadata Strip (Zero Pills) */}
            <div className="no-print flex flex-wrap items-center justify-between gap-2 pb-5 border-b border-[#1C1917]/8 dark:border-[#F2EFE9]/8 text-xs text-[#6B655E] dark:text-[#A19B92]">
              <div className="flex items-center gap-2">
                <label htmlFor="note-category-select" className="sr-only">
                  Note category
                </label>
                <select
                  id="note-category-select"
                  value={note.category}
                  onChange={(e) => onUpdateNote({ category: e.target.value as NoteCategory })}
                  className="bg-transparent font-medium text-[#1C1917] dark:text-[#F2EFE9] focus:outline-none cursor-pointer"
                >
                  <option value="personal" className="bg-white dark:bg-[#1C1A17]">Personal</option>
                  <option value="work" className="bg-white dark:bg-[#1C1A17]">Work</option>
                  <option value="drafts" className="bg-white dark:bg-[#1C1A17]">Drafts</option>
                </select>
                <span aria-hidden="true">·</span>
                <span className="font-mono-num">Saved {formatRelativeDate(note.updatedAt)}</span>
              </div>

              <div className="flex items-center gap-2 font-mono-num">
                <span>{wordCount} words</span>
                <span aria-hidden="true">·</span>
                <span>{charCount} chars</span>
              </div>
            </div>

            {/* Document Title */}
            <input
              type="text"
              value={note.title}
              onChange={(e) => onUpdateNote({ title: e.target.value })}
              placeholder="শিরোনাম লিখুন (Document title)..."
              aria-label="Document title"
              className="mt-6 w-full bg-transparent font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#1C1917] dark:text-[#F2EFE9] placeholder:text-[#6B655E]/45 dark:placeholder:text-[#A19B92]/40 focus:outline-none"
            />

            {/* Main Writing Textarea + Caret-Anchored 1-5 Candidate Bar */}
            <div className="relative flex-1 mt-4">
              <textarea
                ref={textareaRef}
                value={note.content}
                onChange={(e) => {
                  const val = e.target.value;
                  const pos = e.target.selectionStart;
                  onUpdateNote({ content: val });
                  syncPhoneticToken(val, pos);
                }}
                onKeyDown={handleTextareaKeyDown}
                onClick={(e) => {
                  syncPhoneticToken(e.currentTarget.value, e.currentTarget.selectionStart);
                }}
                onBlur={() => {
                  // Delay slightly so clicking a candidate button completes cleanly
                  window.setTimeout(() => {
                    if (document.activeElement !== textareaRef.current) {
                      setCandidates([]);
                    }
                  }, 180);
                }}
                placeholder={
                  mode === 'phonetic'
                    ? 'ইংরেজি অক্ষরে বাংলা লিখুন — যেমন "amar bangladesh" লিখে 1–5 অথবা Space চাপুন...'
                    : mode === 'translate'
                      ? 'Use the Translate bar above to insert Bengali words or full sentences here...'
                      : 'Write freely in English or Bengali...'
                }
                spellCheck={mode === 'english'}
                aria-label="Manuscript writing area"
                className={`w-full h-full min-h-[46vh] resize-none bg-transparent font-bengali text-[#1C1917] dark:text-[#F2EFE9] placeholder:text-[#6B655E]/45 dark:placeholder:text-[#A19B92]/40 focus:outline-none ${
                  largeType ? 'text-xl sm:text-2xl leading-[2]' : 'text-lg sm:text-[19px] leading-[1.9]'
                }`}
              />

              {/* Caret-Anchored Google Input Tools-Style 1–5 Phonetic Candidate Bar */}
              {mode === 'phonetic' && candidates.length > 0 && popoverStyle && (
                <div
                  role="listbox"
                  aria-label="Bengali phonetic suggestions"
                  style={popoverStyle}
                  className="no-print absolute z-30 min-w-[260px] max-w-[92%] rounded-xl bg-[#FFFFFF] dark:bg-[#23201C] border border-[#115E49]/30 dark:border-[#34A885]/35 shadow-lg p-1.5 transition-opacity duration-150"
                >
                  <div className="flex items-center justify-between gap-3 px-2 py-1 border-b border-[#1C1917]/8 dark:border-[#F2EFE9]/8 text-[11px] text-[#6B655E] dark:text-[#A19B92]">
                    <span className="font-mono-num text-[#115E49] dark:text-[#34A885] font-medium">
                      {activeToken}
                    </span>
                    <span className="flex items-center gap-1.5">
                      {isCloudBoosting && (
                        <Loader2 className="w-3 h-3 animate-spin text-[#115E49] dark:text-[#34A885]" />
                      )}
                      <span>Press 1–{candidates.length} or Space</span>
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-1 pt-1.5">
                    {candidates.map((cand, idx) => {
                      const isSelected = idx === selectedIdx;
                      return (
                        <button
                          key={`${cand.text}-${idx}`}
                          type="button"
                          role="option"
                          aria-selected={isSelected}
                          onMouseDown={(e) => {
                            e.preventDefault();
                            commitCandidate(idx, ' ');
                          }}
                          onMouseEnter={() => setSelectedIdx(idx)}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-sm transition-colors cursor-pointer ${
                            isSelected
                              ? 'bg-[#115E49] dark:bg-[#34A885] text-white dark:text-[#0B1A15]'
                              : 'text-[#1C1917] dark:text-[#F2EFE9] hover:bg-[#F7F4EE] dark:hover:bg-[#2E2A25]'
                          }`}
                        >
                          <span
                            className={`font-mono-num text-[11px] px-1 rounded ${
                              isSelected
                                ? 'bg-white/20 dark:bg-black/15 text-white dark:text-[#0B1A15]'
                                : 'bg-[#EFECE5] dark:bg-[#181614] text-[#6B655E] dark:text-[#A19B92]'
                            }`}
                          >
                            {idx + 1}
                          </span>
                          <span className="font-bengali text-base leading-none">{cand.text}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Subtle Footer Hint Strip */}
            <div className="no-print mt-6 pt-4 border-t border-[#1C1917]/8 dark:border-[#F2EFE9]/8 flex flex-wrap items-center justify-between gap-2 text-xs text-[#6B655E] dark:text-[#A19B92]">
              {mode === 'phonetic' ? (
                <span>
                  Try typing <strong className="font-mono-num font-medium text-[#1C1917] dark:text-[#F2EFE9]">amar</strong>,{' '}
                  <strong className="font-mono-num font-medium text-[#1C1917] dark:text-[#F2EFE9]">bangladesh</strong>, or{' '}
                  <strong className="font-mono-num font-medium text-[#1C1917] dark:text-[#F2EFE9]">bhalobasha</strong> · Press{' '}
                  <kbd className="font-mono-num">1–5</kbd> or <kbd className="font-mono-num">Space</kbd> to commit ·{' '}
                  <kbd className="font-mono-num">.</kbd> for দাঁড়ি (।)
                </span>
              ) : mode === 'translate' ? (
                <span>
                  Translate English words or full sentences into Bangladeshi Bengali · Press <kbd className="font-mono-num">Enter</kbd> to insert
                </span>
              ) : (
                <span>Direct English typing active · Switch back to Phonetic anytime with Ctrl+M</span>
              )}
            </div>
          </article>
        </div>
      </div>
    </main>
  );
};
