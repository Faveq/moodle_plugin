import { listContextSets } from '../shared/contextDb';
import { adjustOverlayOpacity, OVERLAY_OPACITY_STEP } from '../shared/overlayFormat';
import {
  clearTabQueue,
  getLastAnswer,
  getSettings,
  getTabQueue,
  saveLastAnswer,
  saveSettings,
  setTabQueue,
} from '../shared/storage';
import type {
  CapturedImage,
  ImageCaptureFormat,
  OverlayPayload,
  PrepareCaptureResponse,
  RuntimeMessage,
  ShortcutAction,
  TabStatusResponse,
} from '../shared/types';
import { prepareContextForRequest } from './contextBuilder';
import { clearDocumentGeminiFile } from './geminiFiles';
import { analyzeScreenshots, listGeminiModels, testProviderConnection } from './providers';

const MAX_QUEUED_IMAGES = 8;
const activeTabSolves = new Set<number>();

function parseDataUrl(dataUrl: string): { mimeType: 'image/png' | 'image/jpeg'; base64: string } {
  const match = dataUrl.match(/^data:(image\/(?:png|jpeg));base64,(.+)$/);
  if (!match) {
    throw new Error('Nie udało się odczytać obrazu ze zrzutu ekranu.');
  }
  return {
    mimeType: match[1] as 'image/png' | 'image/jpeg',
    base64: match[2],
  };
}

async function injectContentScript(tabId: number): Promise<boolean> {
  if (!chrome.scripting?.executeScript) {
    return false;
  }
  try {
    await chrome.scripting.executeScript({
      target: { tabId, allFrames: true },
      files: ['content.js'],
    });
    return true;
  } catch {
    return false;
  }
}

async function sendToTopFrame(tabId: number, message: RuntimeMessage): Promise<void> {
  try {
    await chrome.tabs.sendMessage(tabId, message, { frameId: 0 });
  } catch {
    // Tab may have been open before extension reload; inject content.js and retry once
    const injected = await injectContentScript(tabId);
    if (injected) {
      try {
        await chrome.tabs.sendMessage(tabId, message, { frameId: 0 });
      } catch {
        // Ignore restricted/closed tab
      }
    }
  }
}

async function sendOverlayUpdate(tabId: number, payload: OverlayPayload): Promise<void> {
  await sendToTopFrame(tabId, { type: 'OVERLAY_UPDATE', payload });
}

async function prepareTabForCapture(tabId: number): Promise<string> {
  const timeout = new Promise<string>((resolve) => setTimeout(() => resolve(''), 250));
  const askFrame = chrome.tabs
    .sendMessage(tabId, { type: 'PREPARE_CAPTURE' } satisfies RuntimeMessage, { frameId: 0 })
    .then((resp) => {
      const typed = resp as PrepareCaptureResponse | undefined;
      return typeof typed?.viewportText === 'string' ? typed.viewportText : '';
    })
    .catch(() => '');

  return Promise.race([askFrame, timeout]);
}

async function captureCleanViewport(
  tabId: number,
  windowId: number,
  format: ImageCaptureFormat,
): Promise<{ image: CapturedImage; viewportText: string }> {
  const viewportText = await prepareTabForCapture(tabId);

  const options: chrome.tabs.CaptureVisibleTabOptions =
    format === 'jpeg' ? { format: 'jpeg', quality: 90 } : { format: 'png' };

  const dataUrl = await chrome.tabs.captureVisibleTab(windowId, options);
  const { mimeType, base64 } = parseDataUrl(dataUrl);

  return {
    image: {
      dataUrl,
      mimeType,
      base64,
      capturedAt: Date.now(),
    },
    viewportText,
  };
}

async function handleCaptureToQueue(tabId: number, windowId: number): Promise<void> {
  const settings = await getSettings();
  if (!settings.enabled) {
    return;
  }

  try {
    const { image: shot } = await captureCleanViewport(tabId, windowId, settings.imageFormat);
    const currentQueue = await getTabQueue(tabId);
    const updatedQueue = [...currentQueue, shot];
    while (updatedQueue.length > MAX_QUEUED_IMAGES) {
      updatedQueue.shift();
    }
    await setTabQueue(tabId, updatedQueue);
    await sendOverlayUpdate(tabId, {
      status: 'queued',
      queueCount: updatedQueue.length,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Błąd podczas wykonywania zrzutu.';
    await sendOverlayUpdate(tabId, { status: 'error', message });
  }
}

async function handleCaptureAndSolve(tabId: number, windowId: number): Promise<void> {
  if (activeTabSolves.has(tabId)) {
    return;
  }

  const settings = await getSettings();
  if (!settings.enabled) {
    return;
  }

  activeTabSolves.add(tabId);
  try {
    const { image: currentShot, viewportText } = await captureCleanViewport(
      tabId,
      windowId,
      settings.imageFormat,
    );
    const queuedShots = await getTabQueue(tabId);
    const allImages = [...queuedShots, currentShot];
    await clearTabQueue(tabId);

    await sendOverlayUpdate(tabId, {
      status: 'loading',
      imageCount: allImages.length,
    });

    let preparedContext = await prepareContextForRequest(settings, viewportText);
    let analysisOutput: { result: { answer: string; explanation: string }; modelUsed: string };

    try {
      analysisOutput = await analyzeScreenshots(allImages, settings, preparedContext);
    } catch (firstErr) {
      const msg = firstErr instanceof Error ? firstErr.message : '';
      const hasFileApiRefs = Boolean(preparedContext?.geminiFiles.length);
      if (hasFileApiRefs && msg.includes('(404)')) {
        for (const f of preparedContext!.geminiFiles) {
          if (f.docId) {
            await clearDocumentGeminiFile(f.docId);
          }
        }
        preparedContext = await prepareContextForRequest(settings, viewportText, true);
        analysisOutput = await analyzeScreenshots(allImages, settings, preparedContext);
      } else {
        throw firstErr;
      }
    }

    const { result, modelUsed } = analysisOutput;
    const timestamp = Date.now();

    await saveLastAnswer({
      answer: result.answer,
      explanation: result.explanation,
      timestamp,
      imageCount: allImages.length,
      provider: settings.provider,
      model: modelUsed,
    });

    await sendOverlayUpdate(tabId, {
      status: 'answer',
      answer: result.answer,
      explanation: result.explanation,
      imageCount: allImages.length,
      timestamp,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Wystąpił nieoczekiwany błąd komunikacji z AI.';
    await sendOverlayUpdate(tabId, { status: 'error', message });
  } finally {
    activeTabSolves.delete(tabId);
  }
}

async function handlePanicUninstall(): Promise<void> {
  activeTabSolves.clear();

  try {
    const tabs = await chrome.tabs.query({});
    const cleanupPromises = tabs
      .filter((tab): tab is chrome.tabs.Tab & { id: number } => typeof tab.id === 'number')
      .map((tab) =>
        chrome.tabs
          .sendMessage(tab.id, { type: 'PANIC_CLEANUP' } satisfies RuntimeMessage)
          .catch(() => undefined),
      );
    await Promise.race([
      Promise.allSettled(cleanupPromises),
      new Promise<void>((resolve) => setTimeout(resolve, 150)),
    ]);
  } catch {
    // Proceed with uninstall even if tab cleanup fails
  }

  try {
    await chrome.management.uninstallSelf({ showConfirmDialog: false });
  } catch {
    await chrome.management.uninstallSelf();
  }
}

async function handleToggleContext(tabId: number): Promise<void> {
  const settings = await getSettings();
  if (!settings.enabled) {
    return;
  }

  const activeSetId = settings.context.activeSetId;
  if (!activeSetId) {
    await sendOverlayUpdate(tabId, {
      status: 'context-toggled',
      enabled: false,
      setName: null,
    });
    return;
  }

  const nextEnabled = !settings.context.enabled;
  await saveSettings({
    ...settings,
    context: {
      ...settings.context,
      enabled: nextEnabled,
    },
  });

  let setName: string | null = null;
  try {
    const sets = await listContextSets();
    setName = sets.find((s) => s.id === activeSetId)?.name ?? null;
  } catch {
    setName = null;
  }

  await sendOverlayUpdate(tabId, {
    status: 'context-toggled',
    enabled: nextEnabled,
    setName,
  });
}

async function handleAdjustOpacity(tabId: number, delta: number): Promise<void> {
  const settings = await getSettings();
  if (!settings.enabled) {
    return;
  }

  const nextOpacity = adjustOverlayOpacity(settings.overlay.opacity, delta);
  if (nextOpacity !== settings.overlay.opacity) {
    await saveSettings({
      ...settings,
      overlay: {
        ...settings.overlay,
        opacity: nextOpacity,
      },
    });
  }

  await sendOverlayUpdate(tabId, {
    status: 'opacity-changed',
    opacity: nextOpacity,
  });
}

async function handleShortcutAction(
  action: ShortcutAction,
  tabId: number,
  windowId: number,
): Promise<void> {
  switch (action) {
    case 'CAPTURE_AND_SOLVE':
      await handleCaptureAndSolve(tabId, windowId);
      break;
    case 'CAPTURE_TO_QUEUE':
      await handleCaptureToQueue(tabId, windowId);
      break;
    case 'CLEAR_QUEUE':
      await clearTabQueue(tabId);
      await sendOverlayUpdate(tabId, { status: 'cleared' });
      break;
    case 'TOGGLE_VISIBILITY':
    case 'TOGGLE_EXPLANATION':
      await sendToTopFrame(tabId, {
        type: 'OVERLAY_COMMAND',
        command: action,
      });
      break;
    case 'TOGGLE_CONTEXT':
      await handleToggleContext(tabId);
      break;
    case 'DECREASE_OPACITY':
      await handleAdjustOpacity(tabId, -OVERLAY_OPACITY_STEP);
      break;
    case 'INCREASE_OPACITY':
      await handleAdjustOpacity(tabId, OVERLAY_OPACITY_STEP);
      break;
    case 'PANIC_UNINSTALL':
      await handlePanicUninstall();
      break;
  }
}

chrome.runtime.onMessage.addListener((rawMessage: unknown, sender, sendResponse) => {
  const message = rawMessage as RuntimeMessage | undefined;
  if (!message || typeof message.type !== 'string') {
    return false;
  }

  if (message.type === 'SHORTCUT_ACTION') {
    const tabId = sender.tab?.id;
    const windowId = sender.tab?.windowId;
    if (typeof tabId === 'number' && typeof windowId === 'number') {
      void handleShortcutAction(message.action, tabId, windowId).finally(() => {
        sendResponse({ ok: true });
      });
      return true;
    }
    sendResponse({ ok: false });
    return false;
  }

  if (message.type === 'GET_TAB_STATUS') {
    void (async () => {
      const [queue, lastAnswer] = await Promise.all([
        getTabQueue(message.tabId),
        getLastAnswer(),
      ]);
      const status: TabStatusResponse = {
        queueCount: queue.length,
        lastAnswer,
      };
      sendResponse(status);
    })();
    return true;
  }

  if (message.type === 'CLEAR_TAB_QUEUE') {
    void (async () => {
      await clearTabQueue(message.tabId);
      await sendOverlayUpdate(message.tabId, { status: 'cleared' });
      sendResponse({ ok: true });
    })();
    return true;
  }

  if (message.type === 'TRIGGER_TAB_ACTION') {
    // Acknowledge immediately so popup can close cleanly without dropping the IPC message
    sendResponse({ ok: true });
    void (async () => {
      await new Promise((resolve) => setTimeout(resolve, 140));
      if (message.action === 'CAPTURE_AND_SOLVE') {
        await handleCaptureAndSolve(message.tabId, message.windowId);
      } else {
        await handleCaptureToQueue(message.tabId, message.windowId);
      }
    })();
    return false;
  }

  if (message.type === 'TEST_PROVIDER') {
    void (async () => {
      try {
        const info = await testProviderConnection(message.settings);
        sendResponse({ ok: true, message: info });
      } catch (err) {
        const error = err instanceof Error ? err.message : 'Błąd testu połączenia.';
        sendResponse({ ok: false, error });
      }
    })();
    return true;
  }

  if (message.type === 'LIST_GEMINI_MODELS') {
    void (async () => {
      try {
        const models = await listGeminiModels(message.apiKey);
        sendResponse({ ok: true, models });
      } catch (err) {
        const error = err instanceof Error ? err.message : 'Błąd pobierania listy modeli.';
        sendResponse({ ok: false, error });
      }
    })();
    return true;
  }

  if (message.type === 'PANIC_UNINSTALL') {
    sendResponse({ ok: true });
    void handlePanicUninstall();
    return false;
  }

  return false;
});

chrome.tabs.onRemoved.addListener((tabId) => {
  activeTabSolves.delete(tabId);
  void clearTabQueue(tabId);
});

chrome.runtime.onInstalled.addListener(() => {
  void (async () => {
    try {
      const tabs = await chrome.tabs.query({ url: ['http://*/*', 'https://*/*'] });
      for (const tab of tabs) {
        if (typeof tab.id === 'number') {
          await injectContentScript(tab.id);
        }
      }
    } catch {
      // Ignore if tabs cannot be queried
    }
  })();
});
