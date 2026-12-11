import { DEFAULT_SETTINGS } from '../shared/defaults';
import { isDomainAllowed } from '../shared/domains';
import { matchesShortcut, shouldIgnoreShortcutForTarget } from '../shared/shortcuts';
import { getSettings, mergeWithDefaults, SETTINGS_STORAGE_KEY } from '../shared/storage';
import type { RuntimeMessage, Settings, ShortcutAction, ShortcutBinding } from '../shared/types';
import { DiscreetOverlay } from './overlay';

const isTopFrame = window === window.top;
let currentSettings: Settings = structuredClone(DEFAULT_SETTINGS);
const overlay = isTopFrame ? new DiscreetOverlay(currentSettings.overlay) : null;

function resolveEffectiveHostname(): string {
  if (window.location.hostname) {
    return window.location.hostname;
  }
  // Support same-origin about:blank iframes (e.g., Moodle TinyMCE / Atto editors)
  try {
    if (window.top?.location.hostname) {
      return window.top.location.hostname;
    }
  } catch {
    // Cross-origin frame access denied
  }
  if (document.referrer) {
    try {
      return new URL(document.referrer).hostname;
    } catch {
      return '';
    }
  }
  return '';
}

function isAllowedOnCurrentPage(): boolean {
  if (!currentSettings.enabled) {
    return false;
  }
  return isDomainAllowed(resolveEffectiveHostname(), currentSettings.domainFilter);
}

function matchConfiguredAction(
  event: KeyboardEvent,
): { action: ShortcutAction; binding: ShortcutBinding } | null {
  const { shortcuts } = currentSettings;
  const candidates: Array<{ action: ShortcutAction; binding: ShortcutBinding }> = [
    { action: 'CAPTURE_AND_SOLVE', binding: shortcuts.captureAndSolve },
    { action: 'CAPTURE_TO_QUEUE', binding: shortcuts.addToQueue },
    { action: 'TOGGLE_VISIBILITY', binding: shortcuts.toggleVisibility },
    { action: 'TOGGLE_EXPLANATION', binding: shortcuts.toggleExplanation },
    { action: 'CLEAR_QUEUE', binding: shortcuts.clearQueue },
  ];

  for (const candidate of candidates) {
    if (matchesShortcut(event, candidate.binding)) {
      return candidate;
    }
  }
  return null;
}

function onKeyDown(event: KeyboardEvent): void {
  if (!chrome.runtime?.id) {
    // Extension was reloaded: detach orphaned listener so newly injected script can take over
    window.removeEventListener('keydown', onKeyDown, { capture: true });
    overlay?.destroy();
    return;
  }

  if (!isAllowedOnCurrentPage()) {
    return;
  }

  const matched = matchConfiguredAction(event);
  if (!matched) {
    return;
  }

  if (shouldIgnoreShortcutForTarget(event.target, matched.binding)) {
    return;
  }

  event.preventDefault();
  event.stopImmediatePropagation();

  if (isTopFrame && overlay) {
    if (matched.action === 'TOGGLE_VISIBILITY') {
      overlay.toggleVisibility();
      return;
    }
    if (matched.action === 'TOGGLE_EXPLANATION') {
      overlay.toggleExplanation();
      return;
    }
  }

  const message: RuntimeMessage = {
    type: 'SHORTCUT_ACTION',
    action: matched.action,
  };
  void chrome.runtime.sendMessage(message).catch((err) => {
    const errMsg = err instanceof Error ? err.message : '';
    if (errMsg.includes('context invalidated') || !chrome.runtime?.id) {
      window.removeEventListener('keydown', onKeyDown, { capture: true });
      overlay?.update({
        status: 'error',
        message: 'Wtyczka została przeładowana — odśwież kartę (F5).',
      });
    }
  });
}

function extractViewportHintText(): string {
  try {
    const raw = document.body?.innerText ?? '';
    return raw.replace(/\s+/g, ' ').trim().slice(0, 4000);
  } catch {
    return '';
  }
}

function setupTopFrameMessageListener(): void {
  if (!isTopFrame || !overlay) {
    return;
  }

  chrome.runtime.onMessage.addListener((rawMessage: unknown, _sender, sendResponse) => {
    const message = rawMessage as RuntimeMessage | undefined;
    if (!message || typeof message.type !== 'string') {
      return false;
    }

    if (message.type === 'PREPARE_CAPTURE') {
      void overlay.prepareForCapture().then(() => {
        sendResponse({ ok: true, viewportText: extractViewportHintText() });
      });
      return true;
    }

    if (message.type === 'OVERLAY_UPDATE') {
      if (isAllowedOnCurrentPage()) {
        overlay.update(message.payload);
      }
      sendResponse({ ok: true });
      return false;
    }

    if (message.type === 'OVERLAY_COMMAND') {
      if (!isAllowedOnCurrentPage()) {
        sendResponse({ ok: false });
        return false;
      }
      if (message.command === 'TOGGLE_VISIBILITY') {
        overlay.toggleVisibility();
      } else if (message.command === 'TOGGLE_EXPLANATION') {
        overlay.toggleExplanation();
      }
      sendResponse({ ok: true });
      return false;
    }

    return false;
  });
}

async function init(): Promise<void> {
  try {
    currentSettings = await getSettings();
    overlay?.setConfig(currentSettings.overlay);
  } catch {
    // Fallback to defaults if extension context invalidated
  }

  window.addEventListener('keydown', onKeyDown, { capture: true });
  setupTopFrameMessageListener();

  chrome.storage.onChanged.addListener((changes, areaName) => {
    if (areaName !== 'local' || !changes[SETTINGS_STORAGE_KEY]) {
      return;
    }
    const nextValue = changes[SETTINGS_STORAGE_KEY].newValue as Partial<Settings> | undefined;
    currentSettings = mergeWithDefaults(nextValue);
    overlay?.setConfig(currentSettings.overlay);

    if (!isAllowedOnCurrentPage()) {
      overlay?.destroy();
    }
  });
}

const INIT_FLAG = '__pnh_runtime_id__';
const runtimeId = chrome.runtime?.id;
if (runtimeId && (globalThis as Record<string, unknown>)[INIT_FLAG] !== runtimeId) {
  (globalThis as Record<string, unknown>)[INIT_FLAG] = runtimeId;
  void init();
}
