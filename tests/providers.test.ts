import { describe, expect, it } from 'vitest';
import {
  buildGeminiRequestBody,
  extractGeminiCandidateText,
} from '../src/background/providers/gemini';
import {
  buildOpenAIRequestBody,
  resolveChatCompletionsUrl,
} from '../src/background/providers/openai';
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
    expect(migrated.schemaVersion).toBe(2);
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
