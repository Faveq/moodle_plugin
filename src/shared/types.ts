export type AIProviderType = 'gemini' | 'openai';

export type OverlayPosition = 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left';

export type LoadingIndicatorStyle = 'dot' | 'text' | 'none';

export type DomainFilterMode = 'all' | 'allowlist' | 'blocklist';

export type ImageCaptureFormat = 'png' | 'jpeg';

export interface ShortcutBinding {
  code: string;
  key: string;
  altKey: boolean;
  ctrlKey: boolean;
  shiftKey: boolean;
  metaKey: boolean;
}

export interface ShortcutConfig {
  captureAndSolve: ShortcutBinding;
  addToQueue: ShortcutBinding;
  toggleVisibility: ShortcutBinding;
  toggleExplanation: ShortcutBinding;
  clearQueue: ShortcutBinding;
}

export interface GeminiConfig {
  apiKey: string;
  model: string;
}

export interface OpenAICompatibleConfig {
  apiKey: string;
  baseUrl: string;
  model: string;
}

export interface DomainFilterConfig {
  mode: DomainFilterMode;
  domains: string[];
}

export interface OverlayConfig {
  position: OverlayPosition;
  opacity: number;
  fontSize: number;
  autoHideSeconds: number;
  loadingIndicator: LoadingIndicatorStyle;
}

export interface Settings {
  schemaVersion?: number;
  enabled: boolean;
  provider: AIProviderType;
  gemini: GeminiConfig;
  openai: OpenAICompatibleConfig;
  systemPrompt: string;
  imageFormat: ImageCaptureFormat;
  shortcuts: ShortcutConfig;
  domainFilter: DomainFilterConfig;
  overlay: OverlayConfig;
}

export interface ParsedAIResponse {
  answer: string;
  explanation: string;
}

export interface LastAnswerRecord extends ParsedAIResponse {
  timestamp: number;
  imageCount: number;
  provider: AIProviderType;
  model: string;
}

export interface CapturedImage {
  dataUrl: string;
  mimeType: 'image/png' | 'image/jpeg';
  base64: string;
  capturedAt: number;
}

export type ShortcutAction =
  | 'CAPTURE_AND_SOLVE'
  | 'CAPTURE_TO_QUEUE'
  | 'CLEAR_QUEUE'
  | 'TOGGLE_VISIBILITY'
  | 'TOGGLE_EXPLANATION';

export type OverlayPayload =
  | { status: 'idle' }
  | { status: 'queued'; queueCount: number }
  | { status: 'cleared' }
  | { status: 'loading'; imageCount: number }
  | {
      status: 'answer';
      answer: string;
      explanation: string;
      imageCount: number;
      timestamp: number;
    }
  | { status: 'error'; message: string };

export type RuntimeMessage =
  | { type: 'SHORTCUT_ACTION'; action: ShortcutAction }
  | { type: 'PREPARE_CAPTURE' }
  | { type: 'OVERLAY_UPDATE'; payload: OverlayPayload }
  | { type: 'OVERLAY_COMMAND'; command: 'TOGGLE_VISIBILITY' | 'TOGGLE_EXPLANATION' }
  | { type: 'GET_TAB_STATUS'; tabId: number }
  | { type: 'CLEAR_TAB_QUEUE'; tabId: number }
  | {
      type: 'TRIGGER_TAB_ACTION';
      tabId: number;
      windowId: number;
      action: 'CAPTURE_AND_SOLVE' | 'CAPTURE_TO_QUEUE';
    }
  | { type: 'TEST_PROVIDER'; settings: Settings }
  | { type: 'LIST_GEMINI_MODELS'; apiKey: string };

export interface TabStatusResponse {
  queueCount: number;
  lastAnswer: LastAnswerRecord | null;
}
