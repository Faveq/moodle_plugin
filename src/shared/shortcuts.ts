import type {
  KeyboardShortcutBinding,
  MouseShortcutBinding,
  MouseShortcutButton,
  ShortcutBinding,
  ShortcutSlotPair,
} from './types';

const MODIFIER_CODES = new Set([
  'ShiftLeft',
  'ShiftRight',
  'ControlLeft',
  'ControlRight',
  'AltLeft',
  'AltRight',
  'MetaLeft',
  'MetaRight',
  'OSLeft',
  'OSRight',
]);

const MODIFIER_KEYS = new Set(['Shift', 'Control', 'Alt', 'Meta', 'AltGraph', 'OS']);

const FUNCTION_KEY_RE = /^F([1-9]|1[0-9]|2[0-4])$/;

const SUPPORTED_MOUSE_BUTTONS = new Set<number>([1, 3, 4]);

export function isMouseBinding(binding: ShortcutBinding | null | undefined): binding is MouseShortcutBinding {
  return Boolean(binding && binding.kind === 'mouse');
}

export function isKeyboardBinding(
  binding: ShortcutBinding | null | undefined,
): binding is KeyboardShortcutBinding {
  return Boolean(binding && binding.kind !== 'mouse');
}

export function isSupportedMouseButton(button: number): button is MouseShortcutButton {
  return SUPPORTED_MOUSE_BUTTONS.has(button);
}

export function mouseButtonToLabel(button: MouseShortcutButton): string {
  switch (button) {
    case 1:
      return 'ŚPM';
    case 3:
      return 'Mouse4';
    case 4:
      return 'Mouse5';
  }
}

export function codeToDisplayKey(code: string, fallbackKey: string): string {
  if (code.startsWith('Key') && code.length === 4) {
    return code.slice(3).toUpperCase();
  }
  if (code.startsWith('Digit') && code.length === 6) {
    return code.slice(5);
  }
  if (code === 'Space') return 'Space';
  if (code === 'Backquote') return '`';
  if (code === 'Minus') return '-';
  if (code === 'Equal') return '=';
  if (code === 'BracketLeft') return '[';
  if (code === 'BracketRight') return ']';
  if (code === 'Backslash') return '\\';
  if (code === 'Semicolon') return ';';
  if (code === 'Quote') return "'";
  if (code === 'Comma') return ',';
  if (code === 'Period') return '.';
  if (code === 'Slash') return '/';
  if (FUNCTION_KEY_RE.test(code)) return code;
  return fallbackKey.length === 1 ? fallbackKey.toUpperCase() : fallbackKey || code;
}

export function bindingFromKeyboardEvent(event: KeyboardEvent): KeyboardShortcutBinding | null {
  if (MODIFIER_CODES.has(event.code) || MODIFIER_KEYS.has(event.key)) {
    return null;
  }
  if (typeof event.getModifierState === 'function' && event.getModifierState('AltGraph')) {
    return null;
  }

  return {
    kind: 'keyboard',
    code: event.code,
    key: codeToDisplayKey(event.code, event.key),
    altKey: event.altKey,
    ctrlKey: event.ctrlKey,
    shiftKey: event.shiftKey,
    metaKey: event.metaKey,
  };
}

export function bindingFromMouseEvent(event: MouseEvent): MouseShortcutBinding | null {
  if (!isSupportedMouseButton(event.button)) {
    return null;
  }

  return {
    kind: 'mouse',
    button: event.button,
    altKey: event.altKey,
    ctrlKey: event.ctrlKey,
    shiftKey: event.shiftKey,
    metaKey: event.metaKey,
  };
}

export function isEditableTarget(target: EventTarget | null): boolean {
  if (!target || typeof target !== 'object') {
    return false;
  }
  const el = target as HTMLElement;
  const tagName = typeof el.tagName === 'string' ? el.tagName.toUpperCase() : '';
  if (tagName === 'INPUT' || tagName === 'TEXTAREA' || tagName === 'SELECT') {
    return true;
  }
  return Boolean(el.isContentEditable);
}

export function shouldIgnoreShortcutForTarget(
  target: EventTarget | null,
  binding: ShortcutBinding,
): boolean {
  if (isMouseBinding(binding)) {
    return false;
  }
  const hasPrimaryModifier = binding.altKey || binding.ctrlKey || binding.metaKey;
  if (hasPrimaryModifier || FUNCTION_KEY_RE.test(binding.code)) {
    return false;
  }
  return isEditableTarget(target);
}

export function matchesShortcut(
  event: KeyboardEvent,
  binding: ShortcutBinding | null | undefined,
): boolean {
  if (!isKeyboardBinding(binding)) {
    return false;
  }
  if (!binding.code && !binding.key) {
    return false;
  }
  if (event.repeat) {
    return false;
  }
  // Protect Polish / international AltGr diacritics (e.g., RightAlt+E -> ę)
  if (typeof event.getModifierState === 'function' && event.getModifierState('AltGraph')) {
    return false;
  }

  const codeMatches = binding.code
    ? event.code === binding.code
    : event.key.toLowerCase() === binding.key.toLowerCase();

  if (!codeMatches) {
    return false;
  }

  return (
    event.altKey === binding.altKey &&
    event.ctrlKey === binding.ctrlKey &&
    event.shiftKey === binding.shiftKey &&
    event.metaKey === binding.metaKey
  );
}

export function matchesMouseShortcut(
  event: MouseEvent,
  binding: ShortcutBinding | null | undefined,
): boolean {
  if (!isMouseBinding(binding)) {
    return false;
  }
  if (event.button !== binding.button) {
    return false;
  }

  return (
    event.altKey === binding.altKey &&
    event.ctrlKey === binding.ctrlKey &&
    event.shiftKey === binding.shiftKey &&
    event.metaKey === binding.metaKey
  );
}

export function matchKeyboardInPair(
  event: KeyboardEvent,
  pair: ShortcutSlotPair | undefined,
): KeyboardShortcutBinding | null {
  if (!pair) return null;
  for (const binding of pair) {
    if (binding && isKeyboardBinding(binding) && matchesShortcut(event, binding)) {
      return binding;
    }
  }
  return null;
}

export function matchMouseInPair(
  event: MouseEvent,
  pair: ShortcutSlotPair | undefined,
): MouseShortcutBinding | null {
  if (!pair) return null;
  for (const binding of pair) {
    if (binding && isMouseBinding(binding) && matchesMouseShortcut(event, binding)) {
      return binding;
    }
  }
  return null;
}

export function formatShortcut(binding: ShortcutBinding | null | undefined): string {
  if (!binding) {
    return '—';
  }
  const parts: string[] = [];
  if (binding.ctrlKey) parts.push('Ctrl');
  if (binding.altKey) parts.push('Alt');
  if (binding.shiftKey) parts.push('Shift');
  if (binding.metaKey) parts.push('Meta');

  if (isMouseBinding(binding)) {
    parts.push(mouseButtonToLabel(binding.button));
  } else {
    parts.push(codeToDisplayKey(binding.code, binding.key));
  }

  return parts.join(' + ');
}

export function formatShortcutPair(pair: ShortcutSlotPair | undefined): string {
  if (!pair) {
    return 'Brak';
  }
  const formatted = pair.filter((b): b is ShortcutBinding => Boolean(b)).map(formatShortcut);
  return formatted.length > 0 ? formatted.join(' / ') : 'Brak';
}

export function normalizeShortcutBinding(raw: unknown): ShortcutBinding | null {
  if (!raw || typeof raw !== 'object') {
    return null;
  }
  const obj = raw as Record<string, unknown>;
  const altKey = Boolean(obj.altKey);
  const ctrlKey = Boolean(obj.ctrlKey);
  const shiftKey = Boolean(obj.shiftKey);
  const metaKey = Boolean(obj.metaKey);

  if (obj.kind === 'mouse') {
    const button = Number(obj.button);
    if (!isSupportedMouseButton(button)) {
      return null;
    }
    return {
      kind: 'mouse',
      button,
      altKey,
      ctrlKey,
      shiftKey,
      metaKey,
    };
  }

  const code = typeof obj.code === 'string' ? obj.code : '';
  const key = typeof obj.key === 'string' ? obj.key : '';
  if (!code && !key) {
    return null;
  }

  return {
    kind: 'keyboard',
    code,
    key: codeToDisplayKey(code, key),
    altKey,
    ctrlKey,
    shiftKey,
    metaKey,
  };
}

export function normalizeShortcutPair(
  raw: unknown,
  fallback: ShortcutSlotPair,
): ShortcutSlotPair {
  if (raw === undefined) {
    return [fallback[0] ? { ...fallback[0] } : null, fallback[1] ? { ...fallback[1] } : null];
  }

  // New v3 array format: [slot1, slot2]
  if (Array.isArray(raw)) {
    const first = normalizeShortcutBinding(raw[0]);
    const second = normalizeShortcutBinding(raw[1]);
    return [first, second];
  }

  // Legacy v1/v2 single-binding object format -> migrate into [binding, null]
  const legacy = normalizeShortcutBinding(raw);
  if (legacy) {
    return [legacy, null];
  }

  return [fallback[0] ? { ...fallback[0] } : null, fallback[1] ? { ...fallback[1] } : null];
}
