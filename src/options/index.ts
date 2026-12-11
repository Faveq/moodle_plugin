import {
  DEFAULT_CONTEXT_TOKEN_BUDGET,
  DEFAULT_GEMINI_MODEL,
  DEFAULT_SETTINGS,
  DEFAULT_SYSTEM_PROMPT,
  SETTINGS_SCHEMA_VERSION,
} from '../shared/defaults';
import { parseDomainList } from '../shared/domains';
import { bindingFromKeyboardEvent, formatShortcut } from '../shared/shortcuts';
import { getSettings, normalizeGeminiModel, saveSettings } from '../shared/storage';
import type {
  AIProviderType,
  DomainFilterMode,
  ImageCaptureFormat,
  LoadingIndicatorStyle,
  OverlayPosition,
  RuntimeMessage,
  Settings,
  ShortcutConfig,
} from '../shared/types';
import { ContextManagerUI } from './contextManager';

type ShortcutKey = keyof ShortcutConfig;

let workingShortcuts: ShortcutConfig = structuredClone(DEFAULT_SETTINGS.shortcuts);
let activeRecordingKey: ShortcutKey | null = null;
let contextManager: ContextManagerUI | null = null;

function $<T extends HTMLElement>(id: string): T {
  const el = document.getElementById(id);
  if (!el) {
    throw new Error(`Missing element #${id}`);
  }
  return el as T;
}

function updateProviderVisibility(): void {
  const provider = $<HTMLSelectElement>('provider').value as AIProviderType;
  $<HTMLDivElement>('geminiSection').classList.toggle('hidden', provider !== 'gemini');
  $<HTMLDivElement>('openaiSection').classList.toggle('hidden', provider !== 'openai');
}

function updateOverlayPreview(): void {
  const opacity = Number($<HTMLInputElement>('overlayOpacity').value);
  const fontSize = Number($<HTMLInputElement>('overlayFontSize').value);

  $<HTMLElement>('opacityValue').textContent = `${Math.round(opacity * 100)}%`;
  $<HTMLElement>('fontSizeValue').textContent = `${fontSize} px`;

  const pill = $<HTMLDivElement>('overlayPreviewPill');
  pill.style.opacity = String(opacity);
  pill.style.fontSize = `${fontSize}px`;
}

function renderShortcutButtons(): void {
  const buttons = document.querySelectorAll<HTMLButtonElement>('.shortcut-btn[data-shortcut]');
  buttons.forEach((btn) => {
    const key = btn.dataset.shortcut as ShortcutKey;
    const isRecording = activeRecordingKey === key;
    btn.classList.toggle('recording', isRecording);
    btn.textContent = isRecording
      ? 'Naciśnij klawisze...'
      : formatShortcut(workingShortcuts[key]);
  });
}

function collectFormSettings(): Settings {
  return {
    schemaVersion: SETTINGS_SCHEMA_VERSION,
    enabled: $<HTMLInputElement>('enabled').checked,
    provider: $<HTMLSelectElement>('provider').value as AIProviderType,
    imageFormat: $<HTMLSelectElement>('imageFormat').value as ImageCaptureFormat,
    gemini: {
      apiKey: $<HTMLInputElement>('geminiApiKey').value.trim(),
      model: normalizeGeminiModel(
        $<HTMLInputElement>('geminiModel').value || DEFAULT_GEMINI_MODEL,
      ),
    },
    openai: {
      baseUrl: $<HTMLInputElement>('openaiBaseUrl').value.trim() || 'https://api.openai.com/v1',
      apiKey: $<HTMLInputElement>('openaiApiKey').value.trim(),
      model: $<HTMLInputElement>('openaiModel').value.trim() || 'gpt-4o-mini',
    },
    shortcuts: structuredClone(workingShortcuts),
    overlay: {
      position: $<HTMLSelectElement>('overlayPosition').value as OverlayPosition,
      loadingIndicator: $<HTMLSelectElement>('loadingIndicator').value as LoadingIndicatorStyle,
      opacity: Number($<HTMLInputElement>('overlayOpacity').value),
      fontSize: Number($<HTMLInputElement>('overlayFontSize').value),
      autoHideSeconds: Math.max(0, Number($<HTMLInputElement>('autoHideSeconds').value) || 0),
    },
    domainFilter: {
      mode: $<HTMLSelectElement>('domainMode').value as DomainFilterMode,
      domains: parseDomainList($<HTMLTextAreaElement>('domainList').value),
    },
    systemPrompt:
      $<HTMLTextAreaElement>('systemPrompt').value.trim() || DEFAULT_SYSTEM_PROMPT,
    context: {
      activeSetId: contextManager?.getActiveSetId() ?? null,
      tokenBudget: Math.max(
        4000,
        Number($<HTMLInputElement>('contextTokenBudget').value) || DEFAULT_CONTEXT_TOKEN_BUDGET,
      ),
    },
  };
}

function populateForm(settings: Settings): void {
  $<HTMLInputElement>('enabled').checked = settings.enabled;
  $<HTMLSelectElement>('provider').value = settings.provider;
  $<HTMLSelectElement>('imageFormat').value = settings.imageFormat;

  $<HTMLInputElement>('geminiApiKey').value = settings.gemini.apiKey;
  $<HTMLInputElement>('geminiModel').value = settings.gemini.model;

  $<HTMLInputElement>('openaiBaseUrl').value = settings.openai.baseUrl;
  $<HTMLInputElement>('openaiApiKey').value = settings.openai.apiKey;
  $<HTMLInputElement>('openaiModel').value = settings.openai.model;

  workingShortcuts = structuredClone(settings.shortcuts);
  renderShortcutButtons();

  $<HTMLSelectElement>('overlayPosition').value = settings.overlay.position;
  $<HTMLSelectElement>('loadingIndicator').value = settings.overlay.loadingIndicator;
  $<HTMLInputElement>('overlayOpacity').value = String(settings.overlay.opacity);
  $<HTMLInputElement>('overlayFontSize').value = String(settings.overlay.fontSize);
  $<HTMLInputElement>('autoHideSeconds').value = String(settings.overlay.autoHideSeconds);

  $<HTMLSelectElement>('domainMode').value = settings.domainFilter.mode;
  $<HTMLTextAreaElement>('domainList').value = settings.domainFilter.domains.join('\n');

  $<HTMLInputElement>('contextTokenBudget').value = String(settings.context.tokenBudget);
  $<HTMLTextAreaElement>('systemPrompt').value = settings.systemPrompt;

  updateProviderVisibility();
  updateOverlayPreview();
}

function renderGeminiModelSuggestions(models: string[]): void {
  const datalist = $<HTMLDataListElement>('geminiModelsList');
  datalist.replaceChildren();
  for (const model of models) {
    const opt = document.createElement('option');
    opt.value = model;
    datalist.appendChild(opt);
  }

  const chipsContainer = $<HTMLDivElement>('geminiModelChips');
  chipsContainer.replaceChildren();
  for (const model of models.slice(0, 10)) {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'chip';
    chip.textContent = model;
    chip.addEventListener('click', () => {
      $<HTMLInputElement>('geminiModel').value = model;
    });
    chipsContainer.appendChild(chip);
  }
}

async function handleFetchGeminiModels(): Promise<void> {
  const btn = $<HTMLButtonElement>('fetchGeminiModelsBtn');
  const status = $<HTMLElement>('testConnectionStatus');
  const apiKey = $<HTMLInputElement>('geminiApiKey').value.trim();

  btn.disabled = true;
  status.className = 'status-inline';
  status.textContent = 'Pobieranie dostępnych modeli Gemini...';

  try {
    const msg: RuntimeMessage = { type: 'LIST_GEMINI_MODELS', apiKey };
    const response = (await chrome.runtime.sendMessage(msg)) as
      | { ok: true; models: string[] }
      | { ok: false; error: string };

    if (response?.ok) {
      renderGeminiModelSuggestions(response.models);
      status.className = 'status-inline status-ok';
      status.textContent = `Pobrano ${response.models.length} dostępnych modeli Gemini.`;
    } else {
      status.className = 'status-inline status-err';
      status.textContent = response?.error || 'Nie udało się pobrać listy modeli.';
    }
  } catch (err) {
    status.className = 'status-inline status-err';
    status.textContent = err instanceof Error ? err.message : 'Błąd komunikacji z wtyczką.';
  } finally {
    btn.disabled = false;
  }
}

function showSaveStatus(text: string): void {
  const statusEl = $<HTMLElement>('saveStatus');
  statusEl.textContent = text;
  window.setTimeout(() => {
    if (statusEl.textContent === text) {
      statusEl.textContent = '';
    }
  }, 2600);
}

async function handleSave(): Promise<void> {
  const settings = collectFormSettings();
  await saveSettings(settings);
  $<HTMLInputElement>('geminiModel').value = settings.gemini.model;
  $<HTMLTextAreaElement>('domainList').value = settings.domainFilter.domains.join('\n');
  showSaveStatus('Zapisano ustawienia');
}

async function handleTestConnection(): Promise<void> {
  const btn = $<HTMLButtonElement>('testConnectionBtn');
  const status = $<HTMLElement>('testConnectionStatus');
  btn.disabled = true;
  status.className = 'status-inline';
  status.textContent = 'Testowanie połączenia...';

  try {
    const settings = collectFormSettings();
    $<HTMLInputElement>('geminiModel').value = settings.gemini.model;
    const message: RuntimeMessage = { type: 'TEST_PROVIDER', settings };
    const response = (await chrome.runtime.sendMessage(message)) as
      | { ok: true; message: string }
      | { ok: false; error: string };

    if (response?.ok) {
      status.className = 'status-inline status-ok';
      status.textContent = response.message;
    } else {
      status.className = 'status-inline status-err';
      status.textContent = response?.error || 'Nie udało się połączyć z API.';
    }
  } catch (err) {
    status.className = 'status-inline status-err';
    status.textContent = err instanceof Error ? err.message : 'Błąd komunikacji z wtyczką.';
  } finally {
    btn.disabled = false;
  }
}

function setupEvents(): void {
  $<HTMLSelectElement>('provider').addEventListener('change', updateProviderVisibility);
  $<HTMLInputElement>('overlayOpacity').addEventListener('input', updateOverlayPreview);
  $<HTMLInputElement>('overlayFontSize').addEventListener('input', updateOverlayPreview);

  document.querySelectorAll<HTMLButtonElement>('.toggle-secret').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.dataset.target;
      if (!targetId) return;
      const input = $<HTMLInputElement>(targetId);
      const nextType = input.type === 'password' ? 'text' : 'password';
      input.type = nextType;
      btn.textContent = nextType === 'password' ? 'Pokaż' : 'Ukryj';
    });
  });

  document.querySelectorAll<HTMLButtonElement>('.chip[data-baseurl]').forEach((chip) => {
    chip.addEventListener('click', () => {
      const url = chip.dataset.baseurl;
      if (url) {
        $<HTMLInputElement>('openaiBaseUrl').value = url;
      }
    });
  });

  document.querySelectorAll<HTMLButtonElement>('.chip[data-geminimodel]').forEach((chip) => {
    chip.addEventListener('click', () => {
      const model = chip.dataset.geminimodel;
      if (model) {
        $<HTMLInputElement>('geminiModel').value = model;
      }
    });
  });

  document.querySelectorAll<HTMLButtonElement>('.shortcut-btn[data-shortcut]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.shortcut as ShortcutKey;
      activeRecordingKey = activeRecordingKey === key ? null : key;
      renderShortcutButtons();
    });
  });

  window.addEventListener(
    'keydown',
    (event) => {
      if (activeRecordingKey) {
        event.preventDefault();
        event.stopPropagation();

        if (event.code === 'Escape') {
          activeRecordingKey = null;
          renderShortcutButtons();
          return;
        }

        const binding = bindingFromKeyboardEvent(event);
        if (!binding) {
          return;
        }

        workingShortcuts[activeRecordingKey] = binding;
        activeRecordingKey = null;
        renderShortcutButtons();
        return;
      }

      if ((event.ctrlKey || event.metaKey) && event.code === 'KeyS') {
        event.preventDefault();
        void handleSave();
      }
    },
    { capture: true },
  );

  $<HTMLButtonElement>('fetchGeminiModelsBtn').addEventListener('click', () => {
    void handleFetchGeminiModels();
  });

  $<HTMLButtonElement>('resetShortcutsBtn').addEventListener('click', () => {
    workingShortcuts = structuredClone(DEFAULT_SETTINGS.shortcuts);
    activeRecordingKey = null;
    renderShortcutButtons();
  });

  $<HTMLButtonElement>('resetPromptBtn').addEventListener('click', () => {
    $<HTMLTextAreaElement>('systemPrompt').value = DEFAULT_SYSTEM_PROMPT;
  });

  $<HTMLButtonElement>('testConnectionBtn').addEventListener('click', () => {
    void handleTestConnection();
  });

  $<HTMLButtonElement>('saveBtn').addEventListener('click', () => {
    void handleSave();
  });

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

  $<HTMLInputElement>('contextTokenBudget').addEventListener('input', () => {
    contextManager?.refreshSummary();
  });
}

async function init(): Promise<void> {
  setupEvents();
  const settings = await getSettings();
  populateForm(settings);

  contextManager = new ContextManagerUI({
    onActiveSetChange: async (setId) => {
      const current = await getSettings();
      await saveSettings({
        ...current,
        context: {
          ...current.context,
          activeSetId: setId,
        },
      });
    },
    getTokenBudget: () =>
      Math.max(
        4000,
        Number($<HTMLInputElement>('contextTokenBudget').value) || DEFAULT_CONTEXT_TOKEN_BUDGET,
      ),
  });
  await contextManager.init(settings.context.activeSetId);
}

void init();
