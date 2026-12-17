import {
  DEFAULT_GEMINI_MODEL,
  DEFAULT_SETTINGS,
  SETTINGS_SCHEMA_VERSION,
} from './defaults';
import { normalizeShortcutPair } from './shortcuts';
import type { CapturedImage, LastAnswerRecord, Settings, ShortcutConfig } from './types';

export const SETTINGS_STORAGE_KEY = 'settings';
export const LAST_ANSWER_STORAGE_KEY = 'lastAnswer';
const QUEUE_KEY_PREFIX = 'captureQueue:';

const DEPRECATED_GEMINI_DEFAULTS = new Set(['gemini-2.5-flash', 'models/gemini-2.5-flash']);

// Legacy rule (schema < 4) that let the model echo option text instead of just its number
const LEGACY_UNLABELED_OPTION_RULE =
  '- Jeśli na ekranie widać oznaczenia literowe lub liczbowe opcji, użyj ich; jeśli nie ma oznaczeń (same radio/checkboxy), podaj numer opcji od góry (np. "2 (treść skrócona)") lub bardzo krótki jednoznaczny fragment poprawnej odpowiedzi.';
const UNLABELED_OPTION_RULE =
  '- Jeśli na ekranie widać oznaczenia literowe lub liczbowe opcji, użyj ich.\n' +
  '- Jeśli opcje NIE mają oznaczeń (same radio/checkboxy lub zwykła lista), podaj WYŁĄCZNIE numer poprawnej opcji liczony od góry, zaczynając od 1 (np. "4", a przy wielokrotnym wyborze "1, 3"). NIE przepisuj treści odpowiedzi, nie dodawaj nawiasów ani fragmentów tekstu.';

const memoryQueueFallback = new Map<number, CapturedImage[]>();

export function normalizeGeminiModel(rawModel?: string): string {
  const cleaned = (rawModel ?? '').trim().replace(/^models\//i, '');
  return cleaned || DEFAULT_GEMINI_MODEL;
}

export function mergeWithDefaults(partial?: Partial<Settings> | null): Settings {
  if (!partial) {
    return structuredClone(DEFAULT_SETTINGS);
  }

  const storedVersion = partial.schemaVersion ?? 1;
  let geminiModel = normalizeGeminiModel(partial.gemini?.model ?? DEFAULT_SETTINGS.gemini.model);

  if (storedVersion < 2 && DEPRECATED_GEMINI_DEFAULTS.has(geminiModel)) {
    geminiModel = DEFAULT_GEMINI_MODEL;
  }

  let systemPrompt = partial.systemPrompt ?? DEFAULT_SETTINGS.systemPrompt;
  if (storedVersion < 4 && systemPrompt.includes(LEGACY_UNLABELED_OPTION_RULE)) {
    systemPrompt = systemPrompt.replace(LEGACY_UNLABELED_OPTION_RULE, UNLABELED_OPTION_RULE);
  }

  const rawShortcuts = (partial.shortcuts ?? {}) as Record<string, unknown>;
  const normalizedShortcuts: ShortcutConfig = {
    captureAndSolve: normalizeShortcutPair(
      rawShortcuts.captureAndSolve,
      DEFAULT_SETTINGS.shortcuts.captureAndSolve,
    ),
    addToQueue: normalizeShortcutPair(
      rawShortcuts.addToQueue,
      DEFAULT_SETTINGS.shortcuts.addToQueue,
    ),
    toggleVisibility: normalizeShortcutPair(
      rawShortcuts.toggleVisibility,
      DEFAULT_SETTINGS.shortcuts.toggleVisibility,
    ),
    toggleExplanation: normalizeShortcutPair(
      rawShortcuts.toggleExplanation,
      DEFAULT_SETTINGS.shortcuts.toggleExplanation,
    ),
    clearQueue: normalizeShortcutPair(
      rawShortcuts.clearQueue,
      DEFAULT_SETTINGS.shortcuts.clearQueue,
    ),
    toggleContext: normalizeShortcutPair(
      rawShortcuts.toggleContext,
      DEFAULT_SETTINGS.shortcuts.toggleContext,
    ),
    decreaseOpacity: normalizeShortcutPair(
      rawShortcuts.decreaseOpacity,
      DEFAULT_SETTINGS.shortcuts.decreaseOpacity,
    ),
    increaseOpacity: normalizeShortcutPair(
      rawShortcuts.increaseOpacity,
      DEFAULT_SETTINGS.shortcuts.increaseOpacity,
    ),
    panicUninstall: normalizeShortcutPair(
      rawShortcuts.panicUninstall,
      DEFAULT_SETTINGS.shortcuts.panicUninstall,
    ),
  };

  return {
    ...DEFAULT_SETTINGS,
    ...partial,
    schemaVersion: SETTINGS_SCHEMA_VERSION,
    systemPrompt,
    gemini: {
      ...DEFAULT_SETTINGS.gemini,
      ...(partial.gemini ?? {}),
      model: geminiModel,
    },
    openai: {
      ...DEFAULT_SETTINGS.openai,
      ...(partial.openai ?? {}),
    },
    shortcuts: normalizedShortcuts,
    domainFilter: {
      ...DEFAULT_SETTINGS.domainFilter,
      ...(partial.domainFilter ?? {}),
      domains: Array.isArray(partial.domainFilter?.domains)
        ? partial.domainFilter.domains
        : [...DEFAULT_SETTINGS.domainFilter.domains],
    },
    overlay: {
      ...DEFAULT_SETTINGS.overlay,
      ...(partial.overlay ?? {}),
    },
    context: {
      ...DEFAULT_SETTINGS.context,
      ...(partial.context ?? {}),
      enabled:
        typeof partial.context?.enabled === 'boolean'
          ? partial.context.enabled
          : DEFAULT_SETTINGS.context.enabled,
    },
  };
}

export async function getSettings(): Promise<Settings> {
  const stored = await chrome.storage.local.get(SETTINGS_STORAGE_KEY);
  const raw = stored[SETTINGS_STORAGE_KEY] as Partial<Settings> | undefined;
  const merged = mergeWithDefaults(raw);

  // Persist one-time schema migration automatically if needed
  if (raw && (raw.schemaVersion ?? 1) < SETTINGS_SCHEMA_VERSION) {
    await chrome.storage.local.set({ [SETTINGS_STORAGE_KEY]: merged });
  }

  return merged;
}

export async function saveSettings(settings: Settings): Promise<void> {
  const normalized: Settings = {
    ...settings,
    schemaVersion: SETTINGS_SCHEMA_VERSION,
    gemini: {
      ...settings.gemini,
      model: normalizeGeminiModel(settings.gemini.model),
    },
  };
  await chrome.storage.local.set({ [SETTINGS_STORAGE_KEY]: normalized });
}

export async function getLastAnswer(): Promise<LastAnswerRecord | null> {
  const stored = await chrome.storage.local.get(LAST_ANSWER_STORAGE_KEY);
  return (stored[LAST_ANSWER_STORAGE_KEY] as LastAnswerRecord | undefined) ?? null;
}

export async function saveLastAnswer(record: LastAnswerRecord): Promise<void> {
  await chrome.storage.local.set({ [LAST_ANSWER_STORAGE_KEY]: record });
}

function getQueueStorageKey(tabId: number): string {
  return `${QUEUE_KEY_PREFIX}${tabId}`;
}

export async function getTabQueue(tabId: number): Promise<CapturedImage[]> {
  if (chrome.storage?.session) {
    try {
      const key = getQueueStorageKey(tabId);
      const data = await chrome.storage.session.get(key);
      return (data[key] as CapturedImage[] | undefined) ?? [];
    } catch {
      // Fallback to in-memory map if session quota is exceeded
    }
  }
  return memoryQueueFallback.get(tabId) ?? [];
}

export async function setTabQueue(tabId: number, images: CapturedImage[]): Promise<void> {
  memoryQueueFallback.set(tabId, images);
  if (chrome.storage?.session) {
    const key = getQueueStorageKey(tabId);
    try {
      if (images.length === 0) {
        await chrome.storage.session.remove(key);
      } else {
        await chrome.storage.session.set({ [key]: images });
      }
    } catch {
      // Keep in-memory fallback when screenshots exceed 10MB session storage limit
    }
  }
  if (images.length === 0) {
    memoryQueueFallback.delete(tabId);
  }
}

export async function clearTabQueue(tabId: number): Promise<void> {
  await setTabQueue(tabId, []);
}
