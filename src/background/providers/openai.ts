import { CONTEXT_PROMPT_ADDENDUM } from '../../shared/defaults';
import type {
  CapturedImage,
  OpenAICompatibleConfig,
  ParsedAIResponse,
  PreparedAIContext,
} from '../../shared/types';
import { parseAIResponseText } from '../parser';

interface OpenAIErrorPayload {
  error?: {
    message?: string;
  };
}

interface OpenAISuccessPayload {
  choices?: Array<{
    message?: {
      content?: string | Array<{ type?: string; text?: string }>;
    };
  }>;
}

export function resolveChatCompletionsUrl(baseUrl: string): string {
  const trimmed = (baseUrl.trim() || 'https://api.openai.com/v1').replace(/\/+$/, '');
  if (trimmed.endsWith('/chat/completions')) {
    return trimmed;
  }
  return `${trimmed}/chat/completions`;
}

function isLocalEndpoint(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1';
  } catch {
    return false;
  }
}

export function buildOpenAIRequestBody(
  images: CapturedImage[],
  model: string,
  systemPrompt: string,
  context?: PreparedAIContext | null,
) {
  const effectiveSystemContent = context?.textBlock
    ? `${systemPrompt}\n\n${CONTEXT_PROMPT_ADDENDUM}\n\n${context.textBlock}`
    : systemPrompt;

  const userText =
    images.length > 1
      ? `Przeanalizuj wszystkie ${images.length} zrzuty ekranu (kolejne części widoku) i zwróć wyłącznie JSON {"answer": "...", "explanation": "..."}.`
      : 'Przeanalizuj zrzut ekranu i zwróć wyłącznie JSON {"answer": "...", "explanation": "..."}.';

  return {
    model,
    temperature: 0.1,
    messages: [
      {
        role: 'system',
        content: effectiveSystemContent,
      },
      {
        role: 'user',
        content: [
          ...images.map((img) => ({
            type: 'image_url',
            image_url: {
              url: img.dataUrl,
            },
          })),
          {
            type: 'text',
            text: userText,
          },
        ],
      },
    ],
  };
}

async function extractOpenAIError(response: Response): Promise<string> {
  try {
    const data = (await response.json()) as OpenAIErrorPayload;
    if (data?.error?.message) {
      return `API (${response.status}): ${data.error.message}`;
    }
  } catch {
    // Ignore JSON parse error
  }
  return `Błąd API kompatybilnego z OpenAI (HTTP ${response.status}).`;
}

function extractMessageText(payload: OpenAISuccessPayload): string {
  const content = payload.choices?.[0]?.message?.content;
  if (typeof content === 'string') {
    return content.trim();
  }
  if (Array.isArray(content)) {
    return content
      .map((part) => part.text ?? '')
      .join('\n')
      .trim();
  }
  return '';
}

export async function analyzeWithOpenAICompatible(
  images: CapturedImage[],
  config: OpenAICompatibleConfig,
  systemPrompt: string,
  context?: PreparedAIContext | null,
): Promise<ParsedAIResponse> {
  const endpoint = resolveChatCompletionsUrl(config.baseUrl);
  const apiKey = config.apiKey.trim();
  const model = config.model.trim() || 'gpt-4o-mini';

  if (!apiKey && !isLocalEndpoint(endpoint)) {
    throw new Error('Brak klucza API. Uzupełnij go w ustawieniach wtyczki.');
  }

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (apiKey) {
    headers.Authorization = `Bearer ${apiKey}`;
  }

  const response = await fetch(endpoint, {
    method: 'POST',
    headers,
    body: JSON.stringify(buildOpenAIRequestBody(images, model, systemPrompt, context)),
  });

  if (!response.ok) {
    throw new Error(await extractOpenAIError(response));
  }

  const payload = (await response.json()) as OpenAISuccessPayload;
  const text = extractMessageText(payload);

  if (!text) {
    throw new Error('Model zwrócił pustą odpowiedź.');
  }

  return parseAIResponseText(text);
}

export async function testOpenAIConnection(config: OpenAICompatibleConfig): Promise<string> {
  const endpoint = resolveChatCompletionsUrl(config.baseUrl);
  const apiKey = config.apiKey.trim();
  const model = config.model.trim() || 'gpt-4o-mini';

  if (!apiKey && !isLocalEndpoint(endpoint)) {
    throw new Error('Podaj klucz API przed testem.');
  }

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (apiKey) {
    headers.Authorization = `Bearer ${apiKey}`;
  }

  const response = await fetch(endpoint, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      model,
      temperature: 0,
      max_tokens: 48,
      messages: [
        {
          role: 'user',
          content: 'Odpowiedz krótko JSON: {"answer":"OK","explanation":"Połączenie działa"}',
        },
      ],
    }),
  });

  if (!response.ok) {
    throw new Error(await extractOpenAIError(response));
  }

  return `Połączono z API (${model}).`;
}
