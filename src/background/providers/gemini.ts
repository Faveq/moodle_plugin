import { CONTEXT_PROMPT_ADDENDUM } from '../../shared/defaults';
import { normalizeGeminiModel } from '../../shared/storage';
import type {
  CapturedImage,
  GeminiConfig,
  ParsedAIResponse,
  PreparedAIContext,
} from '../../shared/types';
import { parseAIResponseText } from '../parser';

const GEMINI_API_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';

interface GeminiErrorPayload {
  error?: {
    message?: string;
    status?: string;
  };
}

interface GeminiContentPart {
  text?: string;
  thought?: boolean;
}

export interface GeminiSuccessPayload {
  candidates?: Array<{
    content?: {
      parts?: GeminiContentPart[];
    };
    finishReason?: string;
  }>;
}

interface GeminiModelListResponse {
  models?: Array<{
    name?: string;
    supportedGenerationMethods?: string[];
  }>;
}

export function buildGeminiRequestBody(
  images: CapturedImage[],
  systemPrompt: string,
  context?: PreparedAIContext | null,
) {
  const validInlineFiles = (context?.geminiInlineFiles ?? []).filter((f) => Boolean(f.base64));
  const validGeminiFiles = (context?.geminiFiles ?? []).filter((f) => Boolean(f.uri));

  const hasContext = Boolean(
    context && (context.textBlock || validGeminiFiles.length > 0 || validInlineFiles.length > 0),
  );
  const effectiveSystemPrompt = hasContext
    ? `${systemPrompt}\n\n${CONTEXT_PROMPT_ADDENDUM}`
    : systemPrompt;

  const userText =
    images.length > 1
      ? `Przeanalizuj wszystkie ${images.length} zrzuty ekranu (kolejne części widoku) i zwróć JSON {"answer": "...", "explanation": "..."}.`
      : 'Przeanalizuj zrzut ekranu i zwróć JSON {"answer": "...", "explanation": "..."}.';

  const parts: Array<
    | { text: string }
    | { inline_data: { mime_type: string; data: string } }
    | { file_data: { mime_type: string; file_uri: string } }
  > = [];

  // Place static lecture context BEFORE screenshots to maximize implicit prefix caching
  if (validInlineFiles.length) {
    for (const file of validInlineFiles) {
      parts.push({ text: `[Załączony materiał PDF: ${file.name}]` });
      parts.push({
        inline_data: {
          mime_type: file.mimeType,
          data: file.base64,
        },
      });
    }
  }

  if (validGeminiFiles.length) {
    for (const file of validGeminiFiles) {
      parts.push({ text: `[Załączony materiał PDF: ${file.name}]` });
      parts.push({
        file_data: {
          mime_type: file.mimeType,
          file_uri: file.uri,
        },
      });
    }
  }

  if (context?.textBlock) {
    parts.push({ text: context.textBlock });
  }

  for (const img of images) {
    parts.push({
      inline_data: {
        mime_type: img.mimeType,
        data: img.base64,
      },
    });
  }

  parts.push({ text: userText });

  return {
    systemInstruction: {
      parts: [{ text: effectiveSystemPrompt }],
    },
    contents: [
      {
        role: 'user',
        parts,
      },
    ],
    generationConfig: {
      responseMimeType: 'application/json',
    },
  };
}

export function extractGeminiCandidateText(payload: GeminiSuccessPayload): string {
  const parts = payload.candidates?.[0]?.content?.parts ?? [];
  const visibleParts = parts.filter((part) => !part.thought && typeof part.text === 'string');
  const source = visibleParts.length > 0 ? visibleParts : parts;

  return source
    .map((part) => part.text ?? '')
    .join('\n')
    .trim();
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
  context?: PreparedAIContext | null,
): Promise<ParsedAIResponse> {
  const apiKey = config.apiKey.trim();
  const model = normalizeGeminiModel(config.model);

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
    body: JSON.stringify(buildGeminiRequestBody(images, systemPrompt, context)),
  });

  if (!response.ok) {
    throw new Error(await extractGeminiError(response));
  }

  const payload = (await response.json()) as GeminiSuccessPayload;
  const text = extractGeminiCandidateText(payload);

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
  const model = normalizeGeminiModel(config.model);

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
        responseMimeType: 'application/json',
      },
    }),
  });

  if (!response.ok) {
    throw new Error(await extractGeminiError(response));
  }

  return `Połączono z Gemini (${model}).`;
}

export async function listGeminiModels(rawApiKey: string): Promise<string[]> {
  const apiKey = rawApiKey.trim();
  if (!apiKey) {
    throw new Error('Podaj klucz API Gemini, aby pobrać listę modeli.');
  }

  const response = await fetch(`${GEMINI_API_BASE}?pageSize=100`, {
    method: 'GET',
    headers: {
      'x-goog-api-key': apiKey,
    },
  });

  if (!response.ok) {
    throw new Error(await extractGeminiError(response));
  }

  const data = (await response.json()) as GeminiModelListResponse;
  const models = (data.models ?? [])
    .filter((m) => m.supportedGenerationMethods?.includes('generateContent'))
    .map((m) => (m.name ?? '').replace(/^models\//i, '').trim())
    .filter((id) => id.startsWith('gemini-'));

  return Array.from(new Set(models));
}
