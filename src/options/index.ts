import {
  DEFAULT_CONTEXT_TOKEN_BUDGET,
  DEFAULT_GEMINI_MODEL,
  DEFAULT_SETTINGS,
  DEFAULT_SYSTEM_PROMPT,
  SETTINGS_SCHEMA_VERSION,
} from '../shared/defaults';
import { parseDomainList } from '../shared/domains';
import {
  clampNumber,
  formatAnswerForOverlay,
  resolveOverlayVisuals,
} from '../shared/overlayFormat';
import {
  bindingFromKeyboardEvent,
  bindingFromMouseEvent,
  formatShortcut,
} from '../shared/shortcuts';
import {
  getSettings,
  mergeWithDefaults,
  normalizeGeminiModel,
  saveSettings,
  SETTINGS_STORAGE_KEY,
} from '../shared/storage';
import type {
  AIProviderType,
  DomainFilterMode,
  ImageCaptureFormat,
  LoadingIndicatorStyle,
  OverlayConfig,
  OverlayFontFamily,
  OverlayPosition,
  OverlayTheme,
  RuntimeMessage,
  Settings,
  ShortcutConfig,
} from '../shared/types';
import { ContextManagerUI } from './contextManager';

type ShortcutKey = keyof ShortcutConfig;
type PreviewMode = 'short' | 'long' | 'explained';

let workingShortcuts: ShortcutConfig = structuredClone(DEFAULT_SETTINGS.shortcuts);
let activeRecording: { key: ShortcutKey; slot: 0 | 1 } | null = null;
let previewMode: PreviewMode = 'short';
let contextManager: ContextManagerUI | null = null;
const suppressedRecordMouseButtons = new Map<number, number>();

const PREVIEW_SAMPLES: Record<PreviewMode, { answer: string; explanation: string }> = {
  short: {
    answer: 'B, D',
    explanation: '[Wyklad_03.pptx, Slajd 14] Protokół TCP zapewnia niezawodne dostarczanie segmentów oraz kontrolę przepływu.',
  },
  long: {
    answer:
      '1: B (algorytm Dijkstry dla grafów bez ujemnych wag) | 2: A, C (warstwa transportowa i sieciowa modelu OSI) | 3: Złożoność czasowa O((V + E) log V) przy użyciu kopca binarnego oraz kolejki priorytetowej',
    explanation:
      '[Wyklad_05.pdf, Strona 11] W protokole OSPF router wyznacza drzewo najkrótszych ścieżek algorytmem Dijkstry na podstawie bazy LSDB i aktualizuje tablicę routingu po każdej zmianie topologii.',
  },
  explained: {
    answer: 'B, D',
    explanation:
      '[Wyklad_03.pptx, Slajd 14] Protokół TCP zapewnia niezawodne dostarczanie segmentów oraz kontrolę przepływu przy użyciu mechanizmu okna przesuwnego.',
  },
};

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

function updateContextEnabledPill(): void {
  const enabled = $<HTMLInputElement>('contextEnabled').checked;
  const label = $<HTMLElement>('contextEnabledLabel');
  label.textContent = enabled ? 'Kontekst aktywny' : 'Kontekst wyłączony';
  label.parentElement?.classList.toggle('off', !enabled);
}

function updateCustomColorsVisibility(): void {
  const theme = $<HTMLSelectElement>('overlayTheme').value as OverlayTheme;
  const row = $<HTMLElement>('customColorsRow');
  const bgColorField = $<HTMLElement>('bgColorField');
  const bgOpacityField = $<HTMLElement>('bgOpacityField');

  const showRow = theme === 'custom' || theme === 'ghost';
  row.classList.toggle('hidden', !showRow);
  bgColorField.classList.toggle('hidden', theme !== 'custom');
  bgOpacityField.classList.toggle('hidden', theme !== 'custom');
}

function readOverlayConfigFromForm(): OverlayConfig {
  return {
    position: $<HTMLSelectElement>('overlayPosition').value as OverlayPosition,
    loadingIndicator: $<HTMLSelectElement>('loadingIndicator').value as LoadingIndicatorStyle,
    theme: $<HTMLSelectElement>('overlayTheme').value as OverlayTheme,
    fontFamily: $<HTMLSelectElement>('overlayFontFamily').value as OverlayFontFamily,
    textColor: $<HTMLInputElement>('overlayTextColor').value || '#f1f5f9',
    backgroundColor: $<HTMLInputElement>('overlayBgColor').value || '#0f172a',
    backgroundOpacity: clampNumber(Number($<HTMLInputElement>('overlayBgOpacity').value), 0, 1, 0.86),
    opacity: clampNumber(Number($<HTMLInputElement>('overlayOpacity').value), 0.15, 1, 0.8),
    fontSize: clampNumber(Number($<HTMLInputElement>('overlayFontSize').value), 9, 20, 12),
    autoHideSeconds: Math.max(0, Number($<HTMLInputElement>('autoHideSeconds').value) || 0),
    maxWidth: clampNumber(Number($<HTMLInputElement>('overlayMaxWidth').value), 120, 700, 320),
    maxHeight: clampNumber(Number($<HTMLInputElement>('overlayMaxHeight').value), 40, 400, 160),
    offsetX: clampNumber(Number($<HTMLInputElement>('overlayOffsetX').value), 0, 200, 12),
    offsetY: clampNumber(Number($<HTMLInputElement>('overlayOffsetY').value), 0, 200, 12),
    maxAnswerChars: Math.max(0, Number($<HTMLInputElement>('overlayMaxAnswerChars').value) || 0),
    maxExplanationChars: Math.max(
      0,
      Number($<HTMLInputElement>('overlayMaxExplanationChars').value) || 0,
    ),
    showBorder: $<HTMLInputElement>('overlayShowBorder').checked,
    compact: $<HTMLInputElement>('overlayCompact').checked,
    showExplanationByDefault: $<HTMLInputElement>('overlayShowExplanationByDefault').checked,
    showExplanationHint: $<HTMLInputElement>('overlayShowExplanationHint').checked,
  };
}

function updateOverlayPreview(): void {
  updateCustomColorsVisibility();
  const cfg = readOverlayConfigFromForm();

  $<HTMLElement>('opacityValue').textContent = `${Math.round(cfg.opacity * 100)}%`;
  $<HTMLElement>('fontSizeValue').textContent = `${cfg.fontSize} px`;
  $<HTMLElement>('bgOpacityValue').textContent = `${Math.round(cfg.backgroundOpacity * 100)}%`;
  $<HTMLElement>('overlayTextColorHex').textContent = cfg.textColor.toLowerCase();
  $<HTMLElement>('overlayBgColorHex').textContent = cfg.backgroundColor.toLowerCase();

  const visuals = resolveOverlayVisuals(cfg);
  const canvas = $<HTMLDivElement>('overlayPreviewCanvas');
  const pill = $<HTMLDivElement>('overlayPreviewPill');

  canvas.classList.toggle('light-backdrop', cfg.theme === 'light');

  // Mirror alignment from selected position
  canvas.style.alignItems = cfg.position.startsWith('top') ? 'flex-start' : 'flex-end';
  if (cfg.position.endsWith('left')) {
    canvas.style.justifyContent = 'flex-start';
  } else if (cfg.position.endsWith('center')) {
    canvas.style.justifyContent = 'center';
  } else {
    canvas.style.justifyContent = 'flex-end';
  }

  pill.style.opacity = String(cfg.opacity);
  pill.style.fontSize = `${cfg.fontSize}px`;
  pill.style.fontFamily = visuals.fontFamilyCss;
  pill.style.color = visuals.textColor;
  pill.style.background = visuals.backgroundCss;
  pill.style.border = visuals.borderCss;
  pill.style.borderRadius = visuals.borderRadiusCss;
  pill.style.padding = visuals.paddingCss;
  pill.style.boxShadow = visuals.boxShadowCss;
  pill.style.backdropFilter = visuals.backdropFilterCss;
  pill.style.maxWidth = `${cfg.maxWidth}px`;
  pill.style.maxHeight = `${cfg.maxHeight}px`;

  const sample = PREVIEW_SAMPLES[previewMode];
  const formatted = formatAnswerForOverlay(
    sample.answer,
    sample.explanation,
    cfg.maxAnswerChars,
    cfg.maxExplanationChars,
  );
  const showExplanation =
    previewMode === 'explained' || (cfg.showExplanationByDefault && Boolean(formatted.explanation));

  pill.replaceChildren();
  const row = document.createElement('div');
  row.className = 'preview-ans';

  const ansSpan = document.createElement('span');
  ansSpan.textContent = formatted.answer;
  row.appendChild(ansSpan);

  if (cfg.showExplanationHint && formatted.explanation && !showExplanation) {
    const dot = document.createElement('span');
    dot.className = 'preview-dot';
    dot.style.background = visuals.hintDotColor;
    row.appendChild(dot);
  }
  pill.appendChild(row);

  if (showExplanation && formatted.explanation) {
    const exp = document.createElement('div');
    exp.className = 'preview-explanation';
    exp.style.marginTop = cfg.compact ? '2px' : '4px';
    exp.style.paddingTop = cfg.compact ? '2px' : '4px';
    exp.style.borderTop = visuals.dividerCss;
    exp.style.fontSize = `${Math.max(9, cfg.fontSize - 1)}px`;
    exp.style.color = visuals.explanationColor;
    exp.textContent = formatted.explanation;
    pill.appendChild(exp);
  }
}

function renderShortcutButtons(): void {
  const buttons = document.querySelectorAll<HTMLButtonElement>('.shortcut-btn[data-shortcut]');
  buttons.forEach((btn) => {
    const key = btn.dataset.shortcut as ShortcutKey;
    const slot = Number(btn.dataset.slot) as 0 | 1;
    const binding = workingShortcuts[key][slot];
    const isRecording = activeRecording?.key === key && activeRecording?.slot === slot;

    btn.classList.toggle('recording', isRecording);
    btn.classList.toggle('empty', !isRecording && !binding);
    btn.textContent = isRecording
      ? 'Klawisz / mysz...'
      : binding
        ? formatShortcut(binding)
        : slot === 0
          ? 'Brak (kliknij)'
          : '+ Drugi skrót';
  });

  const clearButtons = document.querySelectorAll<HTMLButtonElement>(
    '.shortcut-clear-btn[data-clear-shortcut]',
  );
  clearButtons.forEach((btn) => {
    const key = btn.dataset.clearShortcut as ShortcutKey;
    const slot = Number(btn.dataset.slot) as 0 | 1;
    btn.disabled = !workingShortcuts[key][slot];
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
    overlay: readOverlayConfigFromForm(),
    domainFilter: {
      mode: $<HTMLSelectElement>('domainMode').value as DomainFilterMode,
      domains: parseDomainList($<HTMLTextAreaElement>('domainList').value),
    },
    systemPrompt:
      $<HTMLTextAreaElement>('systemPrompt').value.trim() || DEFAULT_SYSTEM_PROMPT,
    context: {
      enabled: $<HTMLInputElement>('contextEnabled').checked,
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
  $<HTMLSelectElement>('overlayTheme').value = settings.overlay.theme;
  $<HTMLSelectElement>('overlayFontFamily').value = settings.overlay.fontFamily;
  $<HTMLInputElement>('overlayTextColor').value = settings.overlay.textColor;
  $<HTMLInputElement>('overlayBgColor').value = settings.overlay.backgroundColor;
  $<HTMLInputElement>('overlayBgOpacity').value = String(settings.overlay.backgroundOpacity);
  $<HTMLInputElement>('overlayOpacity').value = String(settings.overlay.opacity);
  $<HTMLInputElement>('overlayFontSize').value = String(settings.overlay.fontSize);
  $<HTMLInputElement>('autoHideSeconds').value = String(settings.overlay.autoHideSeconds);
  $<HTMLInputElement>('overlayMaxWidth').value = String(settings.overlay.maxWidth);
  $<HTMLInputElement>('overlayMaxHeight').value = String(settings.overlay.maxHeight);
  $<HTMLInputElement>('overlayOffsetX').value = String(settings.overlay.offsetX);
  $<HTMLInputElement>('overlayOffsetY').value = String(settings.overlay.offsetY);
  $<HTMLInputElement>('overlayMaxAnswerChars').value = String(settings.overlay.maxAnswerChars);
  $<HTMLInputElement>('overlayMaxExplanationChars').value = String(
    settings.overlay.maxExplanationChars,
  );
  $<HTMLInputElement>('overlayShowBorder').checked = settings.overlay.showBorder;
  $<HTMLInputElement>('overlayCompact').checked = settings.overlay.compact;
  $<HTMLInputElement>('overlayShowExplanationByDefault').checked =
    settings.overlay.showExplanationByDefault;
  $<HTMLInputElement>('overlayShowExplanationHint').checked = settings.overlay.showExplanationHint;

  $<HTMLSelectElement>('domainMode').value = settings.domainFilter.mode;
  $<HTMLTextAreaElement>('domainList').value = settings.domainFilter.domains.join('\n');

  $<HTMLInputElement>('contextEnabled').checked = settings.context.enabled;
  $<HTMLInputElement>('contextTokenBudget').value = String(settings.context.tokenBudget);
  $<HTMLTextAreaElement>('systemPrompt').value = settings.systemPrompt;

  updateProviderVisibility();
  updateContextEnabledPill();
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

  const overlayPreviewInputIds = [
    'overlayPosition',
    'overlayTheme',
    'overlayFontFamily',
    'overlayTextColor',
    'overlayBgColor',
    'overlayBgOpacity',
    'overlayOpacity',
    'overlayFontSize',
    'overlayMaxWidth',
    'overlayMaxHeight',
    'overlayOffsetX',
    'overlayOffsetY',
    'overlayMaxAnswerChars',
    'overlayMaxExplanationChars',
    'overlayShowBorder',
    'overlayCompact',
    'overlayShowExplanationByDefault',
    'overlayShowExplanationHint',
  ];
  for (const id of overlayPreviewInputIds) {
    const el = $<HTMLElement>(id);
    el.addEventListener('input', updateOverlayPreview);
    el.addEventListener('change', updateOverlayPreview);
  }

  document.querySelectorAll<HTMLButtonElement>('.preview-mode-btn[data-preview-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      previewMode = (btn.dataset.previewMode as PreviewMode) || 'short';
      document.querySelectorAll<HTMLButtonElement>('.preview-mode-btn').forEach((other) => {
        other.classList.toggle('active', other === btn);
      });
      updateOverlayPreview();
    });
  });

  $<HTMLInputElement>('contextEnabled').addEventListener('change', async () => {
    updateContextEnabledPill();
    const current = await getSettings();
    await saveSettings({
      ...current,
      context: {
        ...current.context,
        enabled: $<HTMLInputElement>('contextEnabled').checked,
      },
    });
  });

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
      const slot = Number(btn.dataset.slot) as 0 | 1;
      const isSame = activeRecording?.key === key && activeRecording?.slot === slot;
      activeRecording = isSame ? null : { key, slot };
      renderShortcutButtons();
    });
  });

  document
    .querySelectorAll<HTMLButtonElement>('.shortcut-clear-btn[data-clear-shortcut]')
    .forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.clearShortcut as ShortcutKey;
        const slot = Number(btn.dataset.slot) as 0 | 1;
        workingShortcuts[key][slot] = null;
        if (activeRecording?.key === key && activeRecording?.slot === slot) {
          activeRecording = null;
        }
        renderShortcutButtons();
      });
    });

  window.addEventListener(
    'keydown',
    (event) => {
      if (activeRecording) {
        event.preventDefault();
        event.stopPropagation();

        if (event.code === 'Escape') {
          activeRecording = null;
          renderShortcutButtons();
          return;
        }

        const binding = bindingFromKeyboardEvent(event);
        if (!binding) {
          return;
        }

        workingShortcuts[activeRecording.key][activeRecording.slot] = binding;
        activeRecording = null;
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

  window.addEventListener(
    'mousedown',
    (event) => {
      if (!activeRecording) {
        return;
      }

      const mouseBinding = bindingFromMouseEvent(event);
      if (mouseBinding) {
        event.preventDefault();
        event.stopPropagation();
        suppressedRecordMouseButtons.set(event.button, Date.now());
        workingShortcuts[activeRecording.key][activeRecording.slot] = mouseBinding;
        activeRecording = null;
        renderShortcutButtons();
        return;
      }

      // Clicking elsewhere with LPM cancels recording (unless clicking a shortcut button itself)
      const target = event.target as HTMLElement | null;
      if (event.button === 0 && !target?.closest('.shortcut-btn')) {
        activeRecording = null;
        renderShortcutButtons();
      }
    },
    { capture: true },
  );

  const suppressRecordedMouseFollowup = (event: MouseEvent) => {
    const ts = suppressedRecordMouseButtons.get(event.button);
    if (ts === undefined) return;
    if (Date.now() - ts <= 700) {
      event.preventDefault();
      event.stopPropagation();
    }
    if (event.type === 'auxclick' || Date.now() - ts > 700) {
      suppressedRecordMouseButtons.delete(event.button);
    }
  };
  window.addEventListener('mouseup', suppressRecordedMouseFollowup, { capture: true });
  window.addEventListener('auxclick', suppressRecordedMouseFollowup, { capture: true });

  $<HTMLButtonElement>('fetchGeminiModelsBtn').addEventListener('click', () => {
    void handleFetchGeminiModels();
  });

  $<HTMLButtonElement>('resetShortcutsBtn').addEventListener('click', () => {
    workingShortcuts = structuredClone(DEFAULT_SETTINGS.shortcuts);
    activeRecording = null;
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

  chrome.storage.onChanged.addListener((changes, areaName) => {
    if (areaName !== 'local' || !changes[SETTINGS_STORAGE_KEY]) return;
    const next = mergeWithDefaults(
      changes[SETTINGS_STORAGE_KEY].newValue as Partial<Settings> | undefined,
    );
    $<HTMLInputElement>('contextEnabled').checked = next.context.enabled;
    updateContextEnabledPill();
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
