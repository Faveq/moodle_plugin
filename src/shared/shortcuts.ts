import type { ShortcutBinding } from './types';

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

export function bindingFromKeyboardEvent(event: KeyboardEvent): ShortcutBinding | null {
  if (MODIFIER_CODES.has(event.code) || MODIFIER_KEYS.has(event.key)) {
    return null;
  }
  if (typeof event.getModifierState === 'function' && event.getModifierState('AltGraph')) {
    return null;
  }

  return {
    code: event.code,
    key: codeToDisplayKey(event.code, event.key),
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
  const hasPrimaryModifier = binding.altKey || binding.ctrlKey || binding.metaKey;
  if (hasPrimaryModifier || FUNCTION_KEY_RE.test(binding.code)) {
    return false;
  }
  return isEditableTarget(target);
}

export function matchesShortcut(event: KeyboardEvent, binding: ShortcutBinding): boolean {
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

export function formatShortcut(binding: ShortcutBinding): string {
  const parts: string[] = [];
  if (binding.ctrlKey) parts.push('Ctrl');
  if (binding.altKey) parts.push('Alt');
  if (binding.shiftKey) parts.push('Shift');
  if (binding.metaKey) parts.push('Meta');
  parts.push(codeToDisplayKey(binding.code, binding.key));
  return parts.join(' + ');
}
