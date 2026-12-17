import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DiscreetOverlay } from '../src/content/overlay';
import { DEFAULT_SETTINGS } from '../src/shared/defaults';
import {
  adjustOverlayOpacity,
  formatAnswerForOverlay,
  OVERLAY_OPACITY_MAX,
  OVERLAY_OPACITY_MIN,
  OVERLAY_OPACITY_STEP,
  resolveOverlayVisuals,
  truncateErrorForOverlay,
} from '../src/shared/overlayFormat';

class FakeElement {
  public tagName: string;
  public className = '';
  public textContent = '';
  public style: { cssText: string } = { cssText: '' };
  public children: FakeElement[] = [];
  public isConnected = false;
  public shadow: FakeShadowRoot | null = null;
  public parent: FakeElement | null = null;

  constructor(tagName: string) {
    this.tagName = tagName.toUpperCase();
  }

  public setAttribute(_name: string, _value: string): void {}

  public appendChild(child: FakeElement): FakeElement {
    child.parent = this;
    child.isConnected = true;
    this.children.push(child);
    return child;
  }

  public remove(): void {
    if (this.parent) {
      this.parent.children = this.parent.children.filter((c) => c !== this);
      this.parent = null;
    }
    this.isConnected = false;
  }

  public attachShadow(): FakeShadowRoot {
    this.shadow = new FakeShadowRoot();
    return this.shadow;
  }
}

class FakeShadowRoot {
  public children: FakeElement[] = [];
  public replaceChildren(...nodes: FakeElement[]): void {
    this.children = nodes;
  }
}

function collectText(nodes: FakeElement[]): string {
  return nodes
    .map((n) => `${n.textContent}${collectText(n.children)}`)
    .join(' ')
    .trim();
}

describe('overlay formatting & customization', () => {
  it('truncates long answers at word boundaries and moves full answer overflow into explanation', () => {
    const longAnswer =
      'Odpowiedź A ponieważ algorytm Dijkstry działa poprawnie wyłącznie dla grafów o nieujemnych wagach krawędzi';
    const res = formatAnswerForOverlay(longAnswer, 'Uzasadnienie ze slajdu 5.', 36, 500);

    expect(res.wasAnswerTruncated).toBe(true);
    expect(res.answer.length).toBeLessThanOrEqual(36);
    expect(res.answer.endsWith('…')).toBe(true);
    expect(res.explanation).toContain(longAnswer);
    expect(res.explanation).toContain('Uzasadnienie ze slajdu 5.');
  });

  it('respects 0 as unlimited for answer and explanation caps and safely truncates long errors', () => {
    const longAnswer = 'A'.repeat(250);
    const unlimited = formatAnswerForOverlay(longAnswer, 'Wyjaśnienie', 0, 0);
    expect(unlimited.wasAnswerTruncated).toBe(false);
    expect(unlimited.answer).toBe(longAnswer);

    const err = truncateErrorForOverlay('Błąd serwera: ' + 'x'.repeat(300), 80);
    expect(err.length).toBeLessThanOrEqual(80);
    expect(err.endsWith('…')).toBe(true);
  });

  it('resolves dark, light, ghost, and custom overlay themes cleanly', () => {
    const base = structuredClone(DEFAULT_SETTINGS.overlay);

    const light = resolveOverlayVisuals({ ...base, theme: 'light', compact: true });
    expect(light.textColor).toBe('#0f172a');
    expect(light.paddingCss).toBe('2px 6px');

    const ghost = resolveOverlayVisuals({ ...base, theme: 'ghost', textColor: '#94a3b8' });
    expect(ghost.backgroundCss).toBe('transparent');
    expect(ghost.borderCss).toBe('none');
    expect(ghost.textColor).toBe('#94a3b8');

    const custom = resolveOverlayVisuals({
      ...base,
      theme: 'custom',
      textColor: '#22c55e',
      backgroundColor: '#000000',
      backgroundOpacity: 0.5,
      showBorder: false,
      fontFamily: 'mono',
    });
    expect(custom.backgroundCss).toBe('rgba(0, 0, 0, 0.5)');
    expect(custom.borderCss).toBe('1px solid transparent');
    expect(custom.fontFamilyCss).toContain('monospace');
  });

  it('adjusts overlay opacity cleanly with clamping and no floating-point drift', () => {
    expect(adjustOverlayOpacity(0.8, -OVERLAY_OPACITY_STEP)).toBe(0.7);
    expect(adjustOverlayOpacity(0.3, -OVERLAY_OPACITY_STEP)).toBe(0.2);
    expect(adjustOverlayOpacity(0.2, -OVERLAY_OPACITY_STEP)).toBe(OVERLAY_OPACITY_MIN);
    expect(adjustOverlayOpacity(0.15, -OVERLAY_OPACITY_STEP)).toBe(OVERLAY_OPACITY_MIN);
    expect(adjustOverlayOpacity(0.95, OVERLAY_OPACITY_STEP)).toBe(OVERLAY_OPACITY_MAX);
    expect(adjustOverlayOpacity(1, OVERLAY_OPACITY_STEP)).toBe(OVERLAY_OPACITY_MAX);
  });
});

describe('DiscreetOverlay auto-hide on Alt+H / Alt+E and transient context toast', () => {
  let rootEl: FakeElement;

  beforeEach(() => {
    vi.useFakeTimers();
    rootEl = new FakeElement('html');
    vi.stubGlobal('document', {
      documentElement: rootEl,
      body: rootEl,
      createElement: (tag: string) => new FakeElement(tag),
    });
    vi.stubGlobal('window', {
      setTimeout: globalThis.setTimeout.bind(globalThis),
      clearTimeout: globalThis.clearTimeout.bind(globalThis),
    });
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('auto-hides after initial answer, after Alt+H re-show, and after Alt+E explanation toggle', () => {
    const overlay = new DiscreetOverlay({
      ...structuredClone(DEFAULT_SETTINGS.overlay),
      autoHideSeconds: 3,
    });

    overlay.update({
      status: 'answer',
      answer: 'B',
      explanation: 'Krótkie wyjaśnienie.',
      imageCount: 1,
      timestamp: Date.now(),
    });
    expect(rootEl.children).toHaveLength(1);

    // Initial auto-hide after 3s
    vi.advanceTimersByTime(3000);
    expect(rootEl.children).toHaveLength(0);

    // Alt+H brings answer back and MUST auto-hide again after 3s
    overlay.toggleVisibility();
    expect(rootEl.children).toHaveLength(1);
    vi.advanceTimersByTime(2999);
    expect(rootEl.children).toHaveLength(1);
    vi.advanceTimersByTime(1);
    expect(rootEl.children).toHaveLength(0);

    // Alt+E reveals explanation and MUST auto-hide after 3s
    overlay.toggleExplanation();
    expect(rootEl.children).toHaveLength(1);
    const renderedWithExp = collectText(rootEl.children[0].shadow?.children.slice(1) ?? []);
    expect(renderedWithExp).toContain('Krótkie wyjaśnienie.');

    // Toggling explanation again at 2s restarts the 3s timer
    vi.advanceTimersByTime(2000);
    overlay.toggleExplanation();
    vi.advanceTimersByTime(2000);
    expect(rootEl.children).toHaveLength(1);
    vi.advanceTimersByTime(1000);
    expect(rootEl.children).toHaveLength(0);
  });

  it('shows transient CTX ON/OFF toast without losing last answer for Alt+H', () => {
    const overlay = new DiscreetOverlay({
      ...structuredClone(DEFAULT_SETTINGS.overlay),
      autoHideSeconds: 5,
    });

    overlay.update({
      status: 'answer',
      answer: 'C',
      explanation: '',
      imageCount: 1,
      timestamp: Date.now(),
    });
    vi.advanceTimersByTime(5000);
    expect(rootEl.children).toHaveLength(0);

    overlay.update({ status: 'context-toggled', enabled: false, setName: 'Sieci' });
    expect(rootEl.children).toHaveLength(1);
    expect(collectText(rootEl.children[0].shadow?.children.slice(1) ?? [])).toBe('CTX: OFF');

    vi.advanceTimersByTime(1400);
    expect(rootEl.children).toHaveLength(0);

    // Alt+H restores the previous answer 'C', not the transient CTX toast
    overlay.toggleVisibility();
    expect(rootEl.children).toHaveLength(1);
    expect(collectText(rootEl.children[0].shadow?.children.slice(1) ?? [])).toBe('C');
  });

  it('hides API error text by default, showing only a subtle red dot for 1s, and supports none/text modes', () => {
    const dotOverlay = new DiscreetOverlay({
      ...structuredClone(DEFAULT_SETTINGS.overlay),
      errorIndicator: 'dot',
    });

    dotOverlay.update({
      status: 'answer',
      answer: 'A',
      explanation: '',
      imageCount: 1,
      timestamp: Date.now(),
    });
    dotOverlay.toggleVisibility();
    expect(rootEl.children).toHaveLength(0);

    dotOverlay.update({ status: 'error', message: 'HTTP 429 Quota exceeded details...' });
    expect(rootEl.children).toHaveLength(1);
    const wrap = rootEl.children[0].shadow?.children[1];
    expect(wrap?.children[0]?.className).toBe('error-dot');
    expect(collectText(wrap?.children ?? [])).toBe('');

    vi.advanceTimersByTime(999);
    expect(rootEl.children).toHaveLength(1);
    vi.advanceTimersByTime(1);
    expect(rootEl.children).toHaveLength(0);

    // Alt+H still restores the previous answer, never the error
    dotOverlay.toggleVisibility();
    expect(collectText(rootEl.children[0].shadow?.children.slice(1) ?? [])).toBe('A');
    dotOverlay.destroy();

    const noneOverlay = new DiscreetOverlay({
      ...structuredClone(DEFAULT_SETTINGS.overlay),
      errorIndicator: 'none',
    });
    noneOverlay.update({ status: 'error', message: 'Secret API error' });
    expect(rootEl.children).toHaveLength(0);

    const textOverlay = new DiscreetOverlay({
      ...structuredClone(DEFAULT_SETTINGS.overlay),
      errorIndicator: 'text',
    });
    textOverlay.update({ status: 'error', message: 'Diagnostyczny błąd API' });
    expect(rootEl.children).toHaveLength(1);
    expect(collectText(rootEl.children[0].shadow?.children.slice(1) ?? [])).toContain(
      'Diagnostyczny błąd API',
    );
  });

  it('updates visible answer opacity in place and shows transient % pill when hidden without losing last answer', () => {
    const overlay = new DiscreetOverlay({
      ...structuredClone(DEFAULT_SETTINGS.overlay),
      opacity: 0.8,
      autoHideSeconds: 4,
    });

    overlay.update({
      status: 'answer',
      answer: 'D',
      explanation: '',
      imageCount: 1,
      timestamp: Date.now(),
    });
    expect(rootEl.children).toHaveLength(1);

    // Adjusting opacity while answer is visible keeps answer text and updates CSS opacity
    vi.advanceTimersByTime(3000);
    overlay.update({ status: 'opacity-changed', opacity: 0.5 });
    expect(rootEl.children).toHaveLength(1);
    const styleEl = rootEl.children[0].shadow?.children[0];
    expect(styleEl?.textContent).toContain('opacity: 0.5;');
    expect(collectText(rootEl.children[0].shadow?.children.slice(1) ?? [])).toBe('D');

    // Auto-hide timer was refreshed to 4s
    vi.advanceTimersByTime(3999);
    expect(rootEl.children).toHaveLength(1);
    vi.advanceTimersByTime(1);
    expect(rootEl.children).toHaveLength(0);

    // Adjusting opacity while hidden shows transient % pill for 900ms
    overlay.update({ status: 'opacity-changed', opacity: 0.4 });
    expect(rootEl.children).toHaveLength(1);
    expect(rootEl.children[0].shadow?.children[0]?.textContent).toContain('opacity: 0.4;');
    expect(collectText(rootEl.children[0].shadow?.children.slice(1) ?? [])).toBe('40%');

    vi.advanceTimersByTime(899);
    expect(rootEl.children).toHaveLength(1);
    vi.advanceTimersByTime(1);
    expect(rootEl.children).toHaveLength(0);

    // Alt+H restores the previous answer 'D' at the new 40% opacity
    overlay.toggleVisibility();
    expect(rootEl.children).toHaveLength(1);
    expect(rootEl.children[0].shadow?.children[0]?.textContent).toContain('opacity: 0.4;');
    expect(collectText(rootEl.children[0].shadow?.children.slice(1) ?? [])).toBe('D');
  });
});
