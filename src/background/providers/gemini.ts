import type { CapturedImage, GeminiConfig, ParsedAIResponse } from '../../shared/types';
import { parseAIResponseText } from '../parser';

const GEMINI_API_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';

interface GeminiErrorPayload {
  error?: {
    message?: string;
    status?: string;
  };
}

interface GeminiSuccessPayload {
  candidates?: Array<{
    content?: {
      parts?: Array<{
        text?: string;
      }>;
    };
    finishReason?: string;
  }>;
}

export function buildGeminiRequestBody(images: CapturedImage[], systemPrompt: string) {
  const userText =
    images.length > 1
      ? `Przeanalizuj wszystkie ${images.length} zrzuty ekranu (kolejne części widoku) i zwróć JSON {"answer": "...", "explanation": "..."}.`
      : 'Przeanalizuj zrzut ekranu i zwróć JSON {"answer": "...", "explanation": "..."}.';

  return {
    systemInstruction: {
      parts: [{ text: systemPrompt }],
    },
    contents: [
      {
        role: 'user',
        parts: [
          ...images.map((img) => ({
            inline_data: {
              mime_type: img.mimeType,
              data: img.base64,
            },
          })),
          { text: userText },
        ],
      },
    ],
    generationConfig: {
      temperature: 0.1,
      responseMimeType: 'application/json',
    },
  };
}

async function extractGeminiError(response: Response): Promise<string> {
  try {
    const data = (await response.json()) as GeminiErrorPayload;
    if (data?.error?.message) {
      return `Gemini (${response.status}): ${data.error.message}`;
    }
  } catch {
    // Ignore JSON parse error
  }
  return `Błąd Gemini API (HTTP ${response.status}).`;
}

export async function analyzeWithGemini(
  images: CapturedImage[],
  config: GeminiConfig,
  systemPrompt: string,
): Promise<ParsedAIResponse> {
  const apiKey = config.apiKey.trim();
  const model = config.model.trim() || 'gemini-2.5-flash';

  if (!apiKey) {
    throw new Error('Brak klucza API Gemini. Uzupełnij go w ustawieniach wtyczki.');
  }

  const url = `${GEMINI_API_BASE}/${encodeURIComponent(model)}:generateContent`;
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': apiKey,
    },
    body: JSON.stringify(buildGeminiRequestBody(images, systemPrompt)),
  });

  if (!response.ok) {
    throw new Error(await extractGeminiError(response));
  }

  const payload = (await response.json()) as GeminiSuccessPayload;
  const text =
    payload.candidates?.[0]?.content?.parts
      ?.map((part) => part.text ?? '')
      .join('\n')
      .trim() ?? '';

  if (!text) {
    const reason = payload.candidates?.[0]?.finishReason;
    throw new Error(
      reason ? `Brak treści od Gemini (powód: ${reason}).` : 'Gemini zwróciło pustą odpowiedź.',
    );
  }

  return parseAIResponseText(text);
}

export async function testGeminiConnection(config: GeminiConfig): Promise<string> {
  const apiKey = config.apiKey.trim();
  const model = config.model.trim() || 'gemini-2.5-flash';

  if (!apiKey) {
    throw new Error('Podaj klucz API Gemini przed testem.');
  }

  const url = `${GEMINI_API_BASE}/${encodeURIComponent(model)}:generateContent`;
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': apiKey,
    },
    body: JSON.stringify({
      contents: [
        {
          role: 'user',
          parts: [{ text: 'Odpowiedz krótko JSON: {"answer":"OK","explanation":"Połączenie działa"}' }],
        },
      ],
      generationConfig: {
        temperature: 0,
        maxOutputTokens: 64,
        responseMimeType: 'application/json',
      },
    }),
  });

  if (!response.ok) {
    throw new Error(await extractGeminiError(response));
  }

  return `Połączono z Gemini (${model}).`;
}
