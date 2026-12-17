import { listContextSets, listDocumentsInSet } from '../shared/contextDb';
import { isDomainAllowed } from '../shared/domains';
import { formatShortcutPair } from '../shared/shortcuts';
import { getSettings, saveSettings } from '../shared/storage';
import type { RuntimeMessage, Settings, TabStatusResponse } from '../shared/types';

function $<T extends HTMLElement>(id: string): T {
  const el = document.getElementById(id);
  if (!el) {
    throw new Error(`Missing element #${id}`);
  }
  return el as T;
}

function hasConfiguredApiKey(settings: Settings): boolean {
  if (settings.provider === 'gemini') {
    return Boolean(settings.gemini.apiKey.trim());
  }
  const baseUrl = settings.openai.baseUrl.trim();
  const isLocal = baseUrl.includes('localhost') || baseUrl.includes('127.0.0.1');
  return isLocal || Boolean(settings.openai.apiKey.trim());
}

function extractTabHostname(url?: string): { hostname: string; restricted: boolean } {
  if (!url) {
    return { hostname: '', restricted: true };
  }
  try {
    const parsed = new URL(url);
    const restricted =
      parsed.protocol === 'chrome:' ||
      parsed.protocol === 'edge:' ||
      parsed.protocol === 'about:' ||
      parsed.protocol === 'chrome-extension:';
    return { hostname: parsed.hostname, restricted };
  } catch {
    return { hostname: '', restricted: true };
  }
}

async function init(): Promise<void> {
  let settings = await getSettings();
  const [activeTab] = await chrome.tabs.query({ active: true, currentWindow: true });

  const enabledToggle = $<HTMLInputElement>('enabledToggle');
  enabledToggle.checked = settings.enabled;

  const modelName =
    settings.provider === 'gemini' ? settings.gemini.model : settings.openai.model;
  $<HTMLElement>('providerBadge').textContent = `${
    settings.provider === 'gemini' ? 'Gemini' : 'OpenAI API'
  } · ${modelName}`;

  const keyOk = hasConfiguredApiKey(settings);
  $<HTMLElement>('apiWarning').classList.toggle('hidden', keyOk);

  $<HTMLElement>('scSolve').textContent = formatShortcutPair(settings.shortcuts.captureAndSolve);
  $<HTMLElement>('scQueue').textContent = formatShortcutPair(settings.shortcuts.addToQueue);
  $<HTMLElement>('scHide').textContent = formatShortcutPair(settings.shortcuts.toggleVisibility);
  $<HTMLElement>('scExplain').textContent = formatShortcutPair(settings.shortcuts.toggleExplanation);
  $<HTMLElement>('scContext').textContent = formatShortcutPair(settings.shortcuts.toggleContext);
  $<HTMLElement>('scOpacity').textContent = `${formatShortcutPair(
    settings.shortcuts.decreaseOpacity,
  )} · ${formatShortcutPair(settings.shortcuts.increaseOpacity)}`;
  $<HTMLElement>('scPanic').textContent = formatShortcutPair(settings.shortcuts.panicUninstall);

  // Populate quick context-set switcher + active toggle button
  const contextSelect = $<HTMLSelectElement>('popupContextSetSelect');
  const contextToggleBtn = $<HTMLButtonElement>('popupContextToggleBtn');

  const syncContextToggleUi = () => {
    const hasSet = Boolean(settings.context.activeSetId);
    const isActive = hasSet && settings.context.enabled;
    contextToggleBtn.disabled = !hasSet;
    contextToggleBtn.classList.toggle('active', isActive);
    contextToggleBtn.textContent = isActive ? 'WŁ.' : 'WYŁ.';
    contextSelect.classList.toggle('dimmed', hasSet && !settings.context.enabled);
  };

  try {
    const sets = await listContextSets();
    contextSelect.replaceChildren();

    const noneOpt = document.createElement('option');
    noneOpt.value = '';
    noneOpt.textContent = 'Brak kontekstu';
    contextSelect.appendChild(noneOpt);

    for (const set of sets) {
      const docs = await listDocumentsInSet(set.id);
      const enabledCount = docs.filter((d) => d.enabled).length;
      const opt = document.createElement('option');
      opt.value = set.id;
      opt.textContent = `${set.name} (${enabledCount})`;
      contextSelect.appendChild(opt);
    }

    const activeExists = sets.some((s) => s.id === settings.context.activeSetId);
    if (!activeExists && settings.context.activeSetId) {
      settings = {
        ...settings,
        context: {
          ...settings.context,
          activeSetId: null,
        },
      };
    }
    contextSelect.value = activeExists && settings.context.activeSetId ? settings.context.activeSetId : '';
    syncContextToggleUi();

    contextSelect.addEventListener('change', async () => {
      const nextSetId = contextSelect.value || null;
      settings = {
        ...settings,
        context: {
          ...settings.context,
          activeSetId: nextSetId,
          enabled: nextSetId ? true : settings.context.enabled,
        },
      };
      syncContextToggleUi();
      await saveSettings(settings);
    });

    contextToggleBtn.addEventListener('click', async () => {
      if (!settings.context.activeSetId) return;
      settings = {
        ...settings,
        context: {
          ...settings.context,
          enabled: !settings.context.enabled,
        },
      };
      syncContextToggleUi();
      await saveSettings(settings);
    });
  } catch {
    contextSelect.disabled = true;
    contextToggleBtn.disabled = true;
  }

  const { hostname, restricted } = extractTabHostname(activeTab?.url);
  const domainAllowed = !restricted && isDomainAllowed(hostname, settings.domainFilter);
  const domainStatusEl = $<HTMLElement>('domainStatus');

  if (restricted) {
    domainStatusEl.textContent = 'Strona systemowa';
    domainStatusEl.className = 'value off';
  } else if (!domainAllowed) {
    domainStatusEl.textContent = 'Wykluczona w filtrze';
    domainStatusEl.className = 'value off';
  } else {
    domainStatusEl.textContent = hostname || 'Aktywna';
    domainStatusEl.className = 'value ok';
  }

  const solveBtn = $<HTMLButtonElement>('solveNowBtn');
  const queueBtn = $<HTMLButtonElement>('queueNowBtn');
  const canCapture =
    !restricted &&
    domainAllowed &&
    settings.enabled &&
    typeof activeTab?.id === 'number' &&
    typeof activeTab?.windowId === 'number';
  solveBtn.disabled = !canCapture;
  queueBtn.disabled = !canCapture;

  if (typeof activeTab?.id === 'number') {
    const statusMsg: RuntimeMessage = { type: 'GET_TAB_STATUS', tabId: activeTab.id };
    const status = (await chrome.runtime.sendMessage(statusMsg)) as TabStatusResponse | undefined;

    if (status) {
      $<HTMLElement>('queueCount').textContent = String(status.queueCount);
      $<HTMLButtonElement>('clearQueueBtn').classList.toggle('hidden', status.queueCount === 0);

      if (status.lastAnswer) {
        $<HTMLElement>('lastAnswerSection').classList.remove('hidden');
        $<HTMLElement>('lastAnswerText').textContent = status.lastAnswer.answer;
        const timeStr = new Date(status.lastAnswer.timestamp).toLocaleTimeString('pl-PL', {
          hour: '2-digit',
          minute: '2-digit',
        });
        $<HTMLElement>('lastAnswerMeta').textContent = `${timeStr} · ${status.lastAnswer.imageCount} img`;

        if (status.lastAnswer.explanation) {
          const expEl = $<HTMLElement>('lastExplanationText');
          expEl.textContent = status.lastAnswer.explanation;
          expEl.classList.remove('hidden');
        }
      }
    }
  }

  enabledToggle.addEventListener('change', async () => {
    settings = { ...settings, enabled: enabledToggle.checked };
    await saveSettings(settings);
    const updatedCanCapture =
      !restricted &&
      domainAllowed &&
      settings.enabled &&
      typeof activeTab?.id === 'number' &&
      typeof activeTab?.windowId === 'number';
    solveBtn.disabled = !updatedCanCapture;
    queueBtn.disabled = !updatedCanCapture;
  });

  $<HTMLButtonElement>('clearQueueBtn').addEventListener('click', async () => {
    if (typeof activeTab?.id !== 'number') return;
    const clearMsg: RuntimeMessage = { type: 'CLEAR_TAB_QUEUE', tabId: activeTab.id };
    await chrome.runtime.sendMessage(clearMsg);
    $<HTMLElement>('queueCount').textContent = '0';
    $<HTMLButtonElement>('clearQueueBtn').classList.add('hidden');
  });

  solveBtn.addEventListener('click', async () => {
    if (typeof activeTab?.id !== 'number' || typeof activeTab?.windowId !== 'number') return;
    const msg: RuntimeMessage = {
      type: 'TRIGGER_TAB_ACTION',
      tabId: activeTab.id,
      windowId: activeTab.windowId,
      action: 'CAPTURE_AND_SOLVE',
    };
    try {
      await chrome.runtime.sendMessage(msg);
    } catch {
      // Ignore if worker is restarting
    }
    window.close();
  });

  queueBtn.addEventListener('click', async () => {
    if (typeof activeTab?.id !== 'number' || typeof activeTab?.windowId !== 'number') return;
    const msg: RuntimeMessage = {
      type: 'TRIGGER_TAB_ACTION',
      tabId: activeTab.id,
      windowId: activeTab.windowId,
      action: 'CAPTURE_TO_QUEUE',
    };
    try {
      await chrome.runtime.sendMessage(msg);
    } catch {
      // Ignore if worker is restarting
    }
    window.close();
  });

  const openOptions = () => {
    void chrome.runtime.openOptionsPage();
  };
  $<HTMLButtonElement>('openOptionsBtn').addEventListener('click', openOptions);
  $<HTMLButtonElement>('warningOptionsBtn').addEventListener('click', openOptions);

  $<HTMLButtonElement>('panicUninstallBtn').addEventListener('click', async () => {
    const panicMsg: RuntimeMessage = { type: 'PANIC_UNINSTALL' };
    try {
      await chrome.runtime.sendMessage(panicMsg);
    } catch {
      try {
        await chrome.management.uninstallSelf({ showConfirmDialog: false });
      } catch {
        // Ignore if already uninstalling
      }
    }
  });
}

void init();
