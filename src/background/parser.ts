import type { ParsedAIResponse } from '../shared/types';

function normalizeField(value: unknown): string {
  if (typeof value === 'string') {
    return value.trim();
  }
  if (typeof value === 'number' || typeof value === 'boolean') {
    return String(value);
  }
  if (Array.isArray(value)) {
    return value.map(normalizeField).filter(Boolean).join(', ');
  }
  return '';
}

function tryParseJsonCandidate(candidate: string): ParsedAIResponse | null {
  try {
    const parsed = JSON.parse(candidate) as Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return null;
    }

    const answer = normalizeField(
      parsed.answer ?? parsed.odpowiedz ?? parsed.odpowiedź ?? parsed.result,
    );
    const explanation = normalizeField(
      parsed.explanation ?? parsed.uzasadnienie ?? parsed.wyjasnienie ?? parsed.wyjaśnienie ?? '',
    );

    if (!answer) {
      return null;
    }

    return { answer, explanation };
  } catch {
    return null;
  }
}

export function parseAIResponseText(rawText: string): ParsedAIResponse {
  const trimmed = rawText.trim();
  if (!trimmed) {
    throw new Error('Model zwrócił pustą odpowiedź.');
  }

  // 1. Direct JSON object
  const direct = tryParseJsonCandidate(trimmed);
  if (direct) {
    return direct;
  }

  // 2. Markdown code block ```json ... ```
  const fencedMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fencedMatch?.[1]) {
    const fenced = tryParseJsonCandidate(fencedMatch[1].trim());
    if (fenced) {
      return fenced;
    }
  }

  // 3. First {...} JSON block inside surrounding prose
  const firstBrace = trimmed.indexOf('{');
  const lastBrace = trimmed.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    const extracted = tryParseJsonCandidate(trimmed.slice(firstBrace, lastBrace + 1));
    if (extracted) {
      return extracted;
    }
  }

  // 4. Plain-text fallback: first non-empty line is answer, remainder is explanation
  const lines = trimmed
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  const firstLine = (lines[0] ?? trimmed).replace(
    /^(?:odpowied[zź]|answer|poprawna odpowied[zź])\s*[:\-–]\s*/i,
    '',
  );
  const rest = lines
    .slice(1)
    .join(' ')
    .replace(/^(?:uzasadnienie|wyja[sś]nienie|explanation)\s*[:\-–]\s*/i, '');

  return {
    answer: firstLine || trimmed,
    explanation: rest,
  };
}
