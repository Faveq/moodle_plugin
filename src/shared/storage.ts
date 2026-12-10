import { DEFAULT_SETTINGS } from './defaults';
import type { CapturedImage, LastAnswerRecord, Settings } from './types';

export const SETTINGS_STORAGE_KEY = 'settings';
export const LAST_ANSWER_STORAGE_KEY = 'lastAnswer';
const QUEUE_KEY_PREFIX = 'captureQueue:';

const memoryQueueFallback = new Map<number, CapturedImage[]>();

export function mergeWithDefaults(partial?: Partial<Settings> | null): Settings {
  if (!partial) {
    return structuredClone(DEFAULT_SETTINGS);
  }

  return {
    ...DEFAULT_SETTINGS,
    ...partial,
    gemini: {
      ...DEFAULT_SETTINGS.gemini,
      ...(partial.gemini ?? {}),
    },
    openai: {
      ...DEFAULT_SETTINGS.openai,
      ...(partial.openai ?? {}),
    },
    shortcuts: {
      ...DEFAULT_SETTINGS.shortcuts,
      ...(partial.shortcuts ?? {}),
    },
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
  };
}

export async function getSettings(): Promise<Settings> {
  const stored = await chrome.storage.local.get(SETTINGS_STORAGE_KEY);
  return mergeWithDefaults(stored[SETTINGS_STORAGE_KEY] as Partial<Settings> | undefined);
}

export async function saveSettings(settings: Settings): Promise<void> {
  await chrome.storage.local.set({ [SETTINGS_STORAGE_KEY]: settings });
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
