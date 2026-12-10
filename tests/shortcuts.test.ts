import { describe, expect, it } from 'vitest';
import {
  bindingFromKeyboardEvent,
  formatShortcut,
  matchesShortcut,
  shouldIgnoreShortcutForTarget,
} from '../src/shared/shortcuts';
import type { ShortcutBinding } from '../src/shared/types';

function mockKeyEvent(overrides: Partial<KeyboardEvent> & { altGraph?: boolean }): KeyboardEvent {
  const { altGraph = false, ...rest } = overrides;
  return {
    code: 'KeyQ',
    key: 'q',
    altKey: false,
    ctrlKey: false,
    shiftKey: false,
    metaKey: false,
    repeat: false,
    getModifierState: (mod: string) => (mod === 'AltGraph' ? altGraph : false),
    ...rest,
  } as unknown as KeyboardEvent;
}

describe('shortcuts utilities', () => {
  const altQ: ShortcutBinding = {
    code: 'KeyQ',
    key: 'Q',
    altKey: true,
    ctrlKey: false,
    shiftKey: false,
    metaKey: false,
  };

  it('ignores bare modifier presses when recording', () => {
    expect(bindingFromKeyboardEvent(mockKeyEvent({ code: 'AltLeft', key: 'Alt', altKey: true }))).toBeNull();
    expect(bindingFromKeyboardEvent(mockKeyEvent({ code: 'KeyE', key: 'ę', altGraph: true }))).toBeNull();
  });

  it('records valid combinations and function keys', () => {
    const recorded = bindingFromKeyboardEvent(
      mockKeyEvent({ code: 'KeyQ', key: 'q', altKey: true }),
    );
    expect(recorded).toEqual(altQ);
    expect(formatShortcut(recorded!)).toBe('Alt + Q');
  });

  it('matches exact shortcut and protects Polish AltGr diacritics', () => {
    expect(matchesShortcut(mockKeyEvent({ code: 'KeyQ', altKey: true }), altQ)).toBe(true);
    expect(matchesShortcut(mockKeyEvent({ code: 'KeyQ', altKey: true, repeat: true }), altQ)).toBe(
      false,
    );
    expect(
      matchesShortcut(mockKeyEvent({ code: 'KeyQ', altKey: true, ctrlKey: true }), altQ),
    ).toBe(false);
    expect(
      matchesShortcut(mockKeyEvent({ code: 'KeyQ', altKey: true, altGraph: true }), altQ),
    ).toBe(false);
  });

  it('blocks single unmodified keys inside editable inputs while allowing Alt combos and F-keys', () => {
    const fakeInput = { tagName: 'INPUT', isContentEditable: false } as unknown as EventTarget;
    const plainQ: ShortcutBinding = {
      code: 'KeyQ',
      key: 'Q',
      altKey: false,
      ctrlKey: false,
      shiftKey: false,
      metaKey: false,
    };
    const f8: ShortcutBinding = {
      code: 'F8',
      key: 'F8',
      altKey: false,
      ctrlKey: false,
      shiftKey: false,
      metaKey: false,
    };

    expect(shouldIgnoreShortcutForTarget(fakeInput, plainQ)).toBe(true);
    expect(shouldIgnoreShortcutForTarget(fakeInput, altQ)).toBe(false);
    expect(shouldIgnoreShortcutForTarget(fakeInput, f8)).toBe(false);
  });
});
