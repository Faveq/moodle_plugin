import { normalizeGeminiModel } from '../../shared/storage';
import type {
  CapturedImage,
  ParsedAIResponse,
  PreparedAIContext,
  Settings,
} from '../../shared/types';
import { analyzeWithGemini, listGeminiModels, testGeminiConnection } from './gemini';
import { analyzeWithOpenAICompatible, testOpenAIConnection } from './openai';

export async function analyzeScreenshots(
  images: CapturedImage[],
  settings: Settings,
  context?: PreparedAIContext | null,
): Promise<{ result: ParsedAIResponse; modelUsed: string }> {
  if (settings.provider === 'gemini') {
    const modelUsed = normalizeGeminiModel(settings.gemini.model);
    const result = await analyzeWithGemini(
      images,
      settings.gemini,
      settings.systemPrompt,
      context,
    );
    return { result, modelUsed };
  }

  const modelUsed = settings.openai.model.trim() || 'gpt-4o-mini';
  const result = await analyzeWithOpenAICompatible(
    images,
    settings.openai,
    settings.systemPrompt,
    context,
  );
  return { result, modelUsed };
}

export async function testProviderConnection(settings: Settings): Promise<string> {
  if (settings.provider === 'gemini') {
    return testGeminiConnection(settings.gemini);
  }
  return testOpenAIConnection(settings.openai);
}

export { listGeminiModels };
