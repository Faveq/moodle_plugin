import { describe, expect, it } from 'vitest';
import {
  bindingFromKeyboardEvent,
  bindingFromMouseEvent,
  formatShortcut,
  formatShortcutPair,
  matchesMouseShortcut,
  matchesShortcut,
  matchKeyboardInPair,
  matchMouseInPair,
  normalizeShortcutPair,
  shouldIgnoreShortcutForTarget,
} from '../src/shared/shortcuts';
import type { ShortcutBinding, ShortcutSlotPair } from '../src/shared/types';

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

function mockMouseEvent(overrides: Partial<MouseEvent>): MouseEvent {
  return {
    button: 3,
    altKey: false,
    ctrlKey: false,
    shiftKey: false,
    metaKey: false,
    ...overrides,
  } as unknown as MouseEvent;
}

describe('shortcuts utilities', () => {
  const altQ: ShortcutBinding = {
    kind: 'keyboard',
    code: 'KeyQ',
    key: 'Q',
    altKey: true,
    ctrlKey: false,
    shiftKey: false,
    metaKey: false,
  };

  const mouse4: ShortcutBinding = {
    kind: 'mouse',
    button: 3,
    altKey: false,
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

  it('blocks single unmodified keys inside editable inputs while allowing Alt combos, F-keys, and mouse shortcuts', () => {
    const fakeInput = { tagName: 'INPUT', isContentEditable: false } as unknown as EventTarget;
    const plainQ: ShortcutBinding = {
      kind: 'keyboard',
      code: 'KeyQ',
      key: 'Q',
      altKey: false,
      ctrlKey: false,
      shiftKey: false,
      metaKey: false,
    };
    const f8: ShortcutBinding = {
      kind: 'keyboard',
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
    expect(shouldIgnoreShortcutForTarget(fakeInput, mouse4)).toBe(false);
  });

  it('records and matches middle and side mouse buttons (with or without modifiers) while ignoring LPM/PPM', () => {
    expect(bindingFromMouseEvent(mockMouseEvent({ button: 0 }))).toBeNull();
    expect(bindingFromMouseEvent(mockMouseEvent({ button: 2 }))).toBeNull();

    const middle = bindingFromMouseEvent(mockMouseEvent({ button: 1, altKey: true }));
    expect(middle).toEqual({
      kind: 'mouse',
      button: 1,
      altKey: true,
      ctrlKey: false,
      shiftKey: false,
      metaKey: false,
    });
    expect(formatShortcut(middle)).toBe('Alt + ŚPM');
    expect(matchesMouseShortcut(mockMouseEvent({ button: 1, altKey: true }), middle)).toBe(true);
    expect(matchesMouseShortcut(mockMouseEvent({ button: 1, altKey: false }), middle)).toBe(false);

    const side5 = bindingFromMouseEvent(mockMouseEvent({ button: 4 }));
    expect(formatShortcut(side5)).toBe('Mouse5');
    expect(matchesMouseShortcut(mockMouseEvent({ button: 4 }), side5)).toBe(true);
  });

  it('matches both slots in a ShortcutSlotPair and formats pairs cleanly', () => {
    const pair: ShortcutSlotPair = [altQ, mouse4];
    expect(formatShortcutPair(pair)).toBe('Alt + Q / Mouse4');
    expect(formatShortcutPair([altQ, null])).toBe('Alt + Q');
    expect(formatShortcutPair([null, null])).toBe('Brak');

    expect(matchKeyboardInPair(mockKeyEvent({ code: 'KeyQ', altKey: true }), pair)).toEqual(altQ);
    expect(matchMouseInPair(mockMouseEvent({ button: 3 }), pair)).toEqual(mouse4);
    expect(matchMouseInPair(mockMouseEvent({ button: 4 }), pair)).toBeNull();
  });

  it('normalizes both legacy single bindings and explicit empty slot pairs', () => {
    const fallback: ShortcutSlotPair = [altQ, null];
    expect(normalizeShortcutPair([null, mouse4], fallback)).toEqual([null, mouse4]);
    expect(normalizeShortcutPair([null, null], fallback)).toEqual([null, null]);
    expect(
      normalizeShortcutPair(
        { code: 'KeyZ', key: 'Z', altKey: true, ctrlKey: false, shiftKey: false, metaKey: false },
        fallback,
      ),
    ).toEqual([
      {
        kind: 'keyboard',
        code: 'KeyZ',
        key: 'Z',
        altKey: true,
        ctrlKey: false,
        shiftKey: false,
        metaKey: false,
      },
      null,
    ]);
  });
});
