import { describe, expect, it } from 'vitest';
import { buildGeminiRequestBody } from '../src/background/providers/gemini';
import {
  buildOpenAIRequestBody,
  resolveChatCompletionsUrl,
} from '../src/background/providers/openai';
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

describe('AI provider request builders', () => {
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
