export type AIProviderType = 'gemini' | 'openai';

export type OverlayPosition =
  | 'bottom-right'
  | 'bottom-left'
  | 'top-right'
  | 'top-left'
  | 'bottom-center'
  | 'top-center';

export type OverlayTheme = 'dark' | 'light' | 'ghost' | 'custom';

export type OverlayFontFamily = 'system' | 'mono' | 'serif';

export type LoadingIndicatorStyle = 'dot' | 'text' | 'none';

export type ErrorIndicatorStyle = 'dot' | 'none' | 'text';

export type DomainFilterMode = 'all' | 'allowlist' | 'blocklist';

export type ImageCaptureFormat = 'png' | 'jpeg';

export type ContextDocumentKind = 'pdf' | 'pptx' | 'text';

export type ContextDeliveryMode = 'text' | 'gemini-file';

export type MouseShortcutButton = 1 | 3 | 4;

export interface KeyboardShortcutBinding {
  kind?: 'keyboard';
  code: string;
  key: string;
  altKey: boolean;
  ctrlKey: boolean;
  shiftKey: boolean;
  metaKey: boolean;
}

export interface MouseShortcutBinding {
  kind: 'mouse';
  button: MouseShortcutButton;
  altKey: boolean;
  ctrlKey: boolean;
  shiftKey: boolean;
  metaKey: boolean;
}

export type ShortcutBinding = KeyboardShortcutBinding | MouseShortcutBinding;

export type ShortcutSlotPair = [ShortcutBinding | null, ShortcutBinding | null];

export interface ShortcutConfig {
  captureAndSolve: ShortcutSlotPair;
  addToQueue: ShortcutSlotPair;
  toggleVisibility: ShortcutSlotPair;
  toggleExplanation: ShortcutSlotPair;
  clearQueue: ShortcutSlotPair;
  toggleContext: ShortcutSlotPair;
  decreaseOpacity: ShortcutSlotPair;
  increaseOpacity: ShortcutSlotPair;
  panicUninstall: ShortcutSlotPair;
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
  offsetX: number;
  offsetY: number;
  opacity: number;
  fontSize: number;
  fontFamily: OverlayFontFamily;
  autoHideSeconds: number;
  loadingIndicator: LoadingIndicatorStyle;
  errorIndicator: ErrorIndicatorStyle;
  theme: OverlayTheme;
  textColor: string;
  backgroundColor: string;
  backgroundOpacity: number;
  showBorder: boolean;
  compact: boolean;
  maxWidth: number;
  maxHeight: number;
  maxAnswerChars: number;
  maxExplanationChars: number;
  showExplanationByDefault: boolean;
}

export interface ContextConfig {
  enabled: boolean;
  activeSetId: string | null;
  tokenBudget: number;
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
  context: ContextConfig;
}

export interface ContextChunk {
  index: number;
  label: string;
  text: string;
}

export interface GeminiUploadedFileRef {
  uri: string;
  name: string;
  mimeType: string;
  expiresAt: number;
  apiKeyFingerprint?: string;
}

export interface ContextSet {
  id: string;
  name: string;
  createdAt: number;
  updatedAt: number;
}

export interface ContextDocument {
  id: string;
  setId: string;
  name: string;
  kind: ContextDocumentKind;
  enabled: boolean;
  deliveryMode: ContextDeliveryMode;
  chunks: ContextChunk[];
  totalChars: number;
  estimatedTokens: number;
  isLikelyScan: boolean;
  createdAt: number;
  pdfBlob?: Blob;
  geminiFile?: GeminiUploadedFileRef;
}

export interface ExportedContextSet {
  version: 1;
  exportedAt: number;
  set: {
    name: string;
  };
  documents: Array<{
    name: string;
    kind: ContextDocumentKind;
    enabled: boolean;
    deliveryMode: ContextDeliveryMode;
    chunks: ContextChunk[];
    isLikelyScan: boolean;
    pdfBase64?: string;
  }>;
}

export interface PreparedAIContext {
  textBlock: string;
  geminiFiles: Array<{ uri: string; mimeType: string; name: string; docId?: string }>;
  geminiInlineFiles: Array<{ base64: string; mimeType: string; name: string }>;
  usedBm25: boolean;
  includedChunks: number;
  totalChunks: number;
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
  | 'TOGGLE_EXPLANATION'
  | 'TOGGLE_CONTEXT'
  | 'DECREASE_OPACITY'
  | 'INCREASE_OPACITY'
  | 'PANIC_UNINSTALL';

export type OverlayPayload =
  | { status: 'idle' }
  | { status: 'queued'; queueCount: number }
  | { status: 'cleared' }
  | { status: 'context-toggled'; enabled: boolean; setName?: string | null }
  | { status: 'opacity-changed'; opacity: number }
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
  | { type: 'LIST_GEMINI_MODELS'; apiKey: string }
  | { type: 'PANIC_UNINSTALL' }
  | { type: 'PANIC_CLEANUP' };

export interface PrepareCaptureResponse {
  ok: boolean;
  viewportText?: string;
}

export interface TabStatusResponse {
  queueCount: number;
  lastAnswer: LastAnswerRecord | null;
}
