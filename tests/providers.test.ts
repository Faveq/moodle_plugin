import { describe, expect, it } from 'vitest';
import {
  buildGeminiRequestBody,
  extractGeminiCandidateText,
} from '../src/background/providers/gemini';
import {
  buildOpenAIRequestBody,
  resolveChatCompletionsUrl,
} from '../src/background/providers/openai';
import { DEFAULT_SYSTEM_PROMPT } from '../src/shared/defaults';
import { mergeWithDefaults, normalizeGeminiModel } from '../src/shared/storage';
import type { CapturedImage } from '../src/shared/types';

const sampleImages: CapturedImage[] = [
  {
    dataUrl: 'data:image/png;base64,AAA',
    mimeType: 'image/png',
    base64: 'AAA',
    capturedAt: 1,
  },
  {
    dataUrl: 'data:image/png;base64,BBB',
    mimeType: 'image/png',
    base64: 'BBB',
    capturedAt: 2,
  },
];

describe('AI provider request builders and Gemini 3.5 support', () => {
  it('normalizes OpenAI-compatible chat completions URLs', () => {
    expect(resolveChatCompletionsUrl('https://api.openai.com/v1')).toBe(
      'https://api.openai.com/v1/chat/completions',
    );
    expect(resolveChatCompletionsUrl('https://openrouter.ai/api/v1/')).toBe(
      'https://openrouter.ai/api/v1/chat/completions',
    );
    expect(resolveChatCompletionsUrl('http://localhost:11434/v1/chat/completions')).toBe(
      'http://localhost:11434/v1/chat/completions',
    );
  });

  it('normalizes Gemini model names and migrates deprecated gemini-2.5-flash default', () => {
    expect(normalizeGeminiModel('models/gemini-3.5-flash-lite')).toBe('gemini-3.5-flash-lite');
    expect(normalizeGeminiModel('')).toBe('gemini-3.5-flash-lite');

    const migrated = mergeWithDefaults({
      gemini: { apiKey: 'test-key', model: 'gemini-2.5-flash' },
    });
    expect(migrated.gemini.model).toBe('gemini-3.5-flash-lite');
    expect(migrated.schemaVersion).toBe(4);
    expect(migrated.context.enabled).toBe(true);
    expect(migrated.shortcuts.toggleContext[0]).toMatchObject({
      kind: 'keyboard',
      code: 'KeyC',
      altKey: true,
    });
  });

  it('migrates legacy unlabeled-option rule so the model returns only the option number', () => {
    const legacyRule =
      '- Jeśli na ekranie widać oznaczenia literowe lub liczbowe opcji, użyj ich; jeśli nie ma oznaczeń (same radio/checkboxy), podaj numer opcji od góry (np. "2 (treść skrócona)") lub bardzo krótki jednoznaczny fragment poprawnej odpowiedzi.';
    const migrated = mergeWithDefaults({
      schemaVersion: 3,
      systemPrompt: `Custom intro\n${legacyRule}\nCustom outro`,
    });
    expect(migrated.systemPrompt).not.toContain('treść skrócona');
    expect(migrated.systemPrompt).toContain('WYŁĄCZNIE numer poprawnej opcji');
    expect(migrated.systemPrompt.startsWith('Custom intro')).toBe(true);
    expect(migrated.systemPrompt.endsWith('Custom outro')).toBe(true);
    expect(DEFAULT_SYSTEM_PROMPT).toContain('WYŁĄCZNIE numer poprawnej opcji');
  });

  it('migrates legacy v2 single-object shortcuts into 2-slot pairs without losing custom bindings', () => {
    const legacy = {
      schemaVersion: 2,
      shortcuts: {
        captureAndSolve: {
          code: 'F8',
          key: 'F8',
          altKey: false,
          ctrlKey: false,
          shiftKey: false,
          metaKey: false,
        },
      },
    } as unknown as Parameters<typeof mergeWithDefaults>[0];

    const migrated = mergeWithDefaults(legacy);
    expect(migrated.shortcuts.captureAndSolve).toEqual([
      {
        kind: 'keyboard',
        code: 'F8',
        key: 'F8',
        altKey: false,
        ctrlKey: false,
        shiftKey: false,
        metaKey: false,
      },
      null,
    ]);
    expect(migrated.shortcuts.toggleVisibility[0]).toMatchObject({ code: 'KeyH', altKey: true });
    expect(migrated.shortcuts.toggleVisibility[1]).toBeNull();
  });

  it('filters out internal thinking parts from Gemini 3.5 responses', () => {
    const text = extractGeminiCandidateText({
      candidates: [
        {
          content: {
            parts: [
              { thought: true, text: 'Internal reasoning step...' },
              { text: '{"answer":"B","explanation":"Poprawna opcja"}' },
            ],
          },
        },
      ],
    });
    expect(text).toBe('{"answer":"B","explanation":"Poprawna opcja"}');
  });

  it('builds multi-image Gemini payload with inline_data parts', () => {
    const body = buildGeminiRequestBody(sampleImages, 'SYS');
    expect(body.systemInstruction.parts[0].text).toBe('SYS');
    expect(body.contents[0].parts).toHaveLength(3);
    expect(body.contents[0].parts[0]).toEqual({
      inline_data: { mime_type: 'image/png', data: 'AAA' },
    });
  });

  it('builds multi-image OpenAI-compatible payload with image_url parts', () => {
    const body = buildOpenAIRequestBody(sampleImages, 'gpt-4o-mini', 'SYS');
    expect(body.model).toBe('gpt-4o-mini');
    expect(body.messages[0]).toEqual({ role: 'system', content: 'SYS' });
    const userParts = body.messages[1].content;
    expect(Array.isArray(userParts) && userParts).toHaveLength(3);
  });
});
