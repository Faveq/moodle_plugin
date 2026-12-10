import type { CapturedImage, ParsedAIResponse, Settings } from '../../shared/types';
import { analyzeWithGemini, testGeminiConnection } from './gemini';
import { analyzeWithOpenAICompatible, testOpenAIConnection } from './openai';

export async function analyzeScreenshots(
  images: CapturedImage[],
  settings: Settings,
): Promise<{ result: ParsedAIResponse; modelUsed: string }> {
  if (settings.provider === 'gemini') {
    const modelUsed = settings.gemini.model.trim() || 'gemini-2.5-flash';
    const result = await analyzeWithGemini(images, settings.gemini, settings.systemPrompt);
    return { result, modelUsed };
  }

  const modelUsed = settings.openai.model.trim() || 'gpt-4o-mini';
  const result = await analyzeWithOpenAICompatible(images, settings.openai, settings.systemPrompt);
  return { result, modelUsed };
}

export async function testProviderConnection(settings: Settings): Promise<string> {
  if (settings.provider === 'gemini') {
    return testGeminiConnection(settings.gemini);
  }
  return testOpenAIConnection(settings.openai);
}
