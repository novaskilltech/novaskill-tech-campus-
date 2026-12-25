import { GoogleGenAI } from '@google/genai';

const PRIMARY_TTS_MODEL = 'gemini-3.8-flash-lite-tts';
const FALLBACK_TTS_MODEL = 'gemini-3.8-flash-tts';
const MAX_TEXT_CHARS = 2000;

const isRateLimit = (error: unknown): boolean => {
  const msg = String((error as any)?.message || error || '');
  return msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED') || msg.toLowerCase().includes('quota');
};

const ALLOWED_ORIGINS = new Set([
  'https://academy.novaskill.tech',
  'https://localhost',
  'http://localhost',
  'capacitor://localhost',
  'http://127.0.0.1:3000',
  'http://localhost:3000',
]);

function applyCors(req: any, res: any): boolean {
  const origin = String(req.headers?.origin || '');
  if (origin && ALLOWED_ORIGINS.has(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
  }
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return true;
  }
  return false;
}

export default async function handler(req: any, res: any) {
  if (applyCors(req, res)) return;
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey) {
    return res.status(500).json({ error: 'Server AI configuration missing' });
  }

  const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
  const text = String(body.text || '').trim().slice(0, MAX_TEXT_CHARS);
  const voiceName = String(body.voiceName || 'Kore').slice(0, 32);

  if (!text) {
    return res.status(400).json({ error: 'text is required' });
  }

  const ai = new GoogleGenAI({ apiKey });
  let lastError: unknown;

  for (const model of [PRIMARY_TTS_MODEL, FALLBACK_TTS_MODEL]) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: [{ parts: [{ text }] }],
        config: {
          responseModalities: ['AUDIO' as any],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName },
            },
          },
        },
      });

      const inlineData = response.candidates?.[0]?.content?.parts?.[0]?.inlineData;
      if (!inlineData?.data) {
        throw new Error('No audio data returned');
      }

      return res.status(200).json({
        data: inlineData.data,
        mimeType: inlineData.mimeType || 'audio/wav',
      });
    } catch (error) {
      lastError = error;
      console.error(`ai/tts error (${model}):`, (error as any)?.message || error);
      if (!isRateLimit(error)) {
        return res.status(500).json({ error: 'TTS generation failed' });
      }
    }
  }

  if (isRateLimit(lastError)) {
    return res.status(429).json({ error: 'RATE_LIMIT' });
  }
  return res.status(500).json({ error: 'TTS generation failed' });
}
