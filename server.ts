import 'dotenv/config';
import express from 'express';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type, ThinkingLevel } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

// Shared server-side Gemini client for text, translation, transliteration, polish, and transcription
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

// Dedicated v1beta client for Gemini 3.8 TTS (speechMetadata / speechConfig require v1beta)
const ttsAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

function formatApiError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes('API_KEY_INVALID') || raw.includes('PERMISSION_DENIED') || raw.includes('403')) {
    return {
      status: 403,
      message: 'Gemini API key is missing or invalid. Please check your key in Settings > Secrets.',
    };
  }
  if (raw.includes('RESOURCE_EXHAUSTED') || raw.includes('429')) {
    return {
      status: 429,
      message: 'API rate limit reached. Please wait a moment and try again.',
    };
  }
  return {
    status: 500,
    message: raw || 'An unexpected AI service error occurred.',
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '15mb' }));

  // 1. Context-aware Bengali phonetic transliteration boost
  app.post('/api/transliterate', async (req, res) => {
    try {
      const token = typeof req.body?.token === 'string' ? req.body.token.trim() : '';
      const context = typeof req.body?.context === 'string' ? req.body.context.slice(-160) : '';

      if (!token || token.length > 48) {
        res.status(400).json({ error: 'Provide a phonetic word between 1 and 48 characters.' });
        return;
      }

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Phonetic Latin token: "${token}"\nPreceding Bengali context: "${context || '(start of sentence)'}"`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          systemInstruction:
            'You are a Bangladeshi Bengali phonetic IME engine (like Google Input Tools / Avro Phonetic). ' +
            'Given a Latin phonetic word (e.g. "amar", "bangladesh", "bhalobasha", "kemon", "shonar"), return up to 5 ranked, accurate Bengali Unicode word candidates most likely intended by a speaker from Bangladesh. ' +
            'Use standard Bangla Academy spelling, prioritize the most natural fit for the preceding context first, and include plausible phonetic variants after. Never include English explanations.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              candidates: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'Up to 5 ranked Bengali Unicode candidates.',
              },
            },
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{"candidates":[]}').trim()) as {
        candidates?: string[];
      };
      const cleaned = Array.isArray(parsed.candidates)
        ? parsed.candidates
            .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
            .slice(0, 5)
        : [];

      res.json({ candidates: cleaned });
    } catch (err) {
      const { status, message } = formatApiError(err);
      res.status(status).json({ error: message });
    }
  });

  // 2. English-to-Bengali (or Bengali-to-English) translation with numbered alternatives
  app.post('/api/translate', async (req, res) => {
    try {
      const text = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
      const direction = req.body?.direction === 'bn-en' ? 'bn-en' : 'en-bn';

      if (!text || text.length > 4000) {
        res.status(400).json({ error: 'Enter text between 1 and 4000 characters to translate.' });
        return;
      }

      const isSingleWord = !text.includes(' ') && text.length <= 28;
      const systemInstruction =
        direction === 'en-bn'
          ? 'You are an expert Bangladeshi Bengali translator and lexicographer. ' +
            'Translate the given English word, phrase, or paragraph into natural, idiomatic Bangladeshi Bengali (Standard Bangla / প্রমিত বাংলা). ' +
            'For a single word or short phrase, provide the best translation as `primary` and 3 to 4 distinct useful Bengali synonyms or phrasings in `alternatives` so the writer can pick with keys 1-5. ' +
            'For full sentences, provide the best natural translation as `primary` and 2 stylistic alternatives (e.g. slightly more formal or conversational) in `alternatives`. ' +
            'Also provide a clean phonetic Romanized pronunciation in `transliteration`.'
          : 'You are an expert Bengali-to-English translator. Translate the given Bengali text into clear, natural English as `primary`, provide 2-3 useful phrasing alternatives in `alternatives`, and leave `transliteration` concise.';

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Translate (${direction}, ${isSingleWord ? 'word' : 'text'}):\n${text}`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              primary: {
                type: Type.STRING,
                description: 'Best primary translation.',
              },
              alternatives: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'Additional distinct translation choices (2 to 4 items).',
              },
              transliteration: {
                type: Type.STRING,
                description: 'Easy phonetic Romanized pronunciation of the primary Bengali translation.',
              },
            },
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim()) as {
        primary?: string;
        alternatives?: string[];
        transliteration?: string;
      };

      const primary = typeof parsed.primary === 'string' ? parsed.primary.trim() : '';
      const alternatives = Array.isArray(parsed.alternatives)
        ? parsed.alternatives
            .filter((s): s is string => typeof s === 'string' && s.trim().length > 0 && s.trim() !== primary)
            .slice(0, 4)
        : [];

      res.json({
        primary,
        alternatives,
        transliteration: typeof parsed.transliteration === 'string' ? parsed.transliteration.trim() : '',
      });
    } catch (err) {
      const { status, message } = formatApiError(err);
      res.status(status).json({ error: message });
    }
  });

  // 3. Smart Bengali spelling (banan) polish & tone adjustment
  app.post('/api/polish', async (req, res) => {
    try {
      const text = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
      const tone = typeof req.body?.tone === 'string' ? req.body.tone : 'promito';

      if (!text || text.length > 8000) {
        res.status(400).json({ error: 'Provide Bengali text (up to 8000 characters) to polish.' });
        return;
      }

      const toneGuides: Record<string, string> = {
        promito: 'Standard Promito Bangla (প্রমিত বাংলা) following Bangla Academy spelling, clear and balanced.',
        cholito: 'Warm, natural everyday Bangladeshi conversational Bengali (চলিত ভাষা), friendly and fluent.',
        official: 'Polite, formal Bangladeshi professional / office correspondence style (দাপ্তরিক ও মার্জিত ভাষা).',
        literary: 'Expressive, graceful Bengali literary prose (সাহিত্যিক ও সমৃদ্ধ ভাষা) with rhythmic flow.',
      };

      const selectedGuide = toneGuides[tone] ?? toneGuides.promito;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Target style: ${selectedGuide}\n\nOriginal text:\n${text}`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          systemInstruction:
            'You are a senior Bangladeshi Bengali copy-editor. Correct Bengali spelling (বানান), conjuncts (যুক্তবর্ণ), punctuation (including proper দাঁড়ি ।), and grammar while adapting the text to the requested tone. ' +
            'Preserve the author’s exact facts and intent. If any English phrases are mixed in intentionally as unfinished transliteration, convert them smoothly to natural Bengali unless they are proper nouns/technical acronyms. ' +
            'Return `polishedText` and 2 to 4 concise bullet notes in `improvements` explaining what was refined.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              polishedText: {
                type: Type.STRING,
                description: 'The corrected and tone-adjusted Bengali text.',
              },
              improvements: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'Short plain-language list of spelling or tone refinements made.',
              },
            },
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim()) as {
        polishedText?: string;
        improvements?: string[];
      };

      res.json({
        polishedText: typeof parsed.polishedText === 'string' ? parsed.polishedText.trim() : text,
        improvements: Array.isArray(parsed.improvements)
          ? parsed.improvements.filter((s): s is string => typeof s === 'string').slice(0, 5)
          : [],
      });
    } catch (err) {
      const { status, message } = formatApiError(err);
      res.status(status).json({ error: message });
    }
  });

  // 4. Bengali audio pronunciation (Gemini 3.8 Flash Lite TTS via v1beta, unary WAV)
  app.post('/api/tts', async (req, res) => {
    try {
      const text = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
      const voice = typeof req.body?.voice === 'string' ? req.body.voice : 'Kore';

      if (!text || text.length > 2500) {
        res.status(400).json({ error: 'Select or write up to 2500 characters for audio playback.' });
        return;
      }

      const allowedVoices = new Set(['Kore', 'Puck', 'Charon', 'Fenrir', 'Zephyr']);
      const selectedVoice = allowedVoices.has(voice) ? voice : 'Kore';

      const response = await ttsAi.models.generateContent({
        model: 'gemini-3.8-flash-lite-tts',
        contents: [
          {
            role: 'user',
            parts: [
              {
                text,
                speechMetadata: {
                  style: 'Clear, warm, natural Bangladeshi Bengali reading voice with crisp pronunciation',
                },
              },
            ],
          },
        ],
        config: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: selectedVoice },
            },
          },
        },
      });

      const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (!base64Audio) {
        res.status(502).json({ error: 'Audio synthesis did not return audio data.' });
        return;
      }

      res.json({ audioBase64: base64Audio, mimeType: 'audio/wav' });
    } catch (err) {
      const { status, message } = formatApiError(err);
      res.status(status).json({ error: message });
    }
  });

  // 5. Bengali voice dictation transcription (Gemini 3.5 Transcribe)
  app.post('/api/transcribe', async (req, res) => {
    try {
      const audioBase64 = typeof req.body?.audioBase64 === 'string' ? req.body.audioBase64 : '';
      const mimeType = typeof req.body?.mimeType === 'string' ? req.body.mimeType : 'audio/webm';
      const translateEnglish = Boolean(req.body?.translateEnglish);

      if (!audioBase64) {
        res.status(400).json({ error: 'No audio recording was received.' });
        return;
      }

      const promptText = translateEnglish
        ? 'Listen to this speech. If spoken in Bengali, transcribe accurately in standard Bangladeshi Bengali Unicode script. If spoken in English, translate it directly into natural Bangladeshi Bengali Unicode script. Output ONLY the final Bengali text with proper punctuation (।), no commentary.'
        : 'Transcribe this audio accurately into standard Bangladeshi Bengali Unicode script with proper Bengali punctuation (।). Output ONLY the transcribed text without commentary or timestamps.';

      const response = await ai.models.generateContent({
        model: 'gemini-3.5-transcribe',
        contents: {
          parts: [
            {
              inlineData: {
                mimeType,
                data: audioBase64,
              },
            },
            { text: promptText },
          ],
        },
      });

      const transcribed = (response.text ?? '').trim();
      res.json({ text: transcribed });
    } catch (err) {
      const { status, message } = formatApiError(err);
      res.status(status).json({ error: message });
    }
  });

  const httpServer = http.createServer(app);

  // Mount Vite middleware in development, or serve built dist/ in production
  if (!isProduction) {
    if (process.env.DISABLE_HMR === 'true') {
      app.get('/@vite/client', (_req, res) => {
        res.type('application/javascript').send(`
const sheetsMap = new Map();
export function updateStyle(id, content) {
  let style = sheetsMap.get(id);
  if (!style) {
    style = document.createElement('style');
    style.setAttribute('type', 'text/css');
    style.setAttribute('data-vite-dev-id', id);
    style.textContent = content;
    document.head.appendChild(style);
    sheetsMap.set(id, style);
  } else {
    style.textContent = content;
  }
}
export function removeStyle(id) {
  const style = sheetsMap.get(id);
  if (style) {
    document.head.removeChild(style);
    sheetsMap.delete(id);
  }
}
export function createHotContext() {
  return {
    data: {},
    accept() {},
    acceptExports() {},
    dispose() {},
    prune() {},
    decline() {},
    invalidate() {},
    on() {},
    off() {},
    send() {},
  };
}
export function injectQuery(url, queryToInject) {
  if (!url.startsWith('.') && !url.startsWith('/')) return url;
  const pathname = url.replace(/[?#].*$/, '');
  const { search, hash } = new URL(url, 'http://vite.local');
  return pathname + '?' + queryToInject + (search ? '&' + search.slice(1) : '') + hash;
}
export class ErrorOverlay extends HTMLElement {}
`);
      });
    }

    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR === 'true' ? false : { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Lekhoni server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Lekhoni server:', err);
  process.exit(1);
});
