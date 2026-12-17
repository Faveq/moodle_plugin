import {
  clampNumber,
  formatAnswerForOverlay,
  OVERLAY_OPACITY_MAX,
  OVERLAY_OPACITY_MIN,
  resolveOverlayVisuals,
  truncateErrorForOverlay,
} from '../shared/overlayFormat';
import type { OverlayConfig, OverlayPayload } from '../shared/types';

type AnswerPayload = Extract<OverlayPayload, { status: 'answer' }>;

export class DiscreetOverlay {
  private config: OverlayConfig;
  private host: HTMLDivElement | null = null;
  private shadow: ShadowRoot | null = null;
  private currentPayload: OverlayPayload = { status: 'idle' };
  private lastAnswerPayload: AnswerPayload | null = null;
  private visible = false;
  private explanationExpanded = false;
  private autoHideTimer: number | null = null;
  private restoreAfterCaptureTimer: number | null = null;

  constructor(initialConfig: OverlayConfig) {
    this.config = { ...initialConfig };
  }

  public setConfig(nextConfig: OverlayConfig): void {
    this.config = { ...nextConfig };
    if (this.visible && this.currentPayload.status !== 'idle') {
      this.render();
    }
  }

  public update(payload: OverlayPayload): void {
    this.clearTimers();

    if (payload.status === 'opacity-changed') {
      this.config = {
        ...this.config,
        opacity: clampNumber(payload.opacity, OVERLAY_OPACITY_MIN, OVERLAY_OPACITY_MAX, 0.8),
      };
      if (this.visible && this.currentPayload.status === 'answer') {
        this.render();
        this.scheduleAutoHideIfNeeded(this.currentPayload);
        return;
      }
      this.currentPayload = payload;
      this.visible = true;
      this.render();
      this.scheduleAutoHideIfNeeded(payload);
      return;
    }

    this.currentPayload = payload;

    if (payload.status === 'idle') {
      this.visible = false;
      this.unmount();
      return;
    }

    if (payload.status === 'loading' && this.config.loadingIndicator === 'none') {
      this.visible = false;
      this.unmount();
      return;
    }

    if (payload.status === 'error' && this.config.errorIndicator === 'none') {
      this.hideTransientToast();
      return;
    }

    if (payload.status === 'answer') {
      this.lastAnswerPayload = payload;
      this.explanationExpanded = Boolean(this.config.showExplanationByDefault);
    }

    this.visible = true;
    this.render();
    this.scheduleAutoHideIfNeeded(payload);
  }

  public toggleVisibility(): void {
    if (
      (this.currentPayload.status === 'idle' ||
        this.currentPayload.status === 'cleared' ||
        this.currentPayload.status === 'context-toggled' ||
        this.currentPayload.status === 'opacity-changed') &&
      this.lastAnswerPayload
    ) {
      this.currentPayload = this.lastAnswerPayload;
    }

    if (this.currentPayload.status === 'idle') {
      return;
    }

    if (this.visible) {
      this.clearTimers();
      this.visible = false;
      this.unmount();
    } else {
      this.clearTimers();
      this.visible = true;
      this.render();
      this.scheduleAutoHideIfNeeded(this.currentPayload);
    }
  }

  public toggleExplanation(): void {
    if (this.currentPayload.status !== 'answer' && this.lastAnswerPayload) {
      this.currentPayload = this.lastAnswerPayload;
    }

    if (this.currentPayload.status !== 'answer') {
      return;
    }

    const formatted = formatAnswerForOverlay(
      this.currentPayload.answer,
      this.currentPayload.explanation,
      this.config.maxAnswerChars,
      this.config.maxExplanationChars,
    );
    if (!formatted.explanation) {
      return;
    }

    if (!this.visible) {
      this.visible = true;
      this.explanationExpanded = true;
    } else {
      this.explanationExpanded = !this.explanationExpanded;
    }

    this.clearTimers();
    this.render();
    this.scheduleAutoHideIfNeeded(this.currentPayload);
  }

  public async prepareForCapture(): Promise<void> {
    if (!this.host) {
      return;
    }

    const wasVisible = this.visible;
    this.unmount();

    // Ensure browser composites at least one clean frame without the overlay
    await new Promise<void>((resolve) => {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          window.setTimeout(resolve, 18);
        });
      });
    });

    // Safety fallback: if no new OVERLAY_UPDATE arrives shortly, restore previous view
    if (wasVisible && this.currentPayload.status === 'answer') {
      this.restoreAfterCaptureTimer = window.setTimeout(() => {
        if (this.visible && !this.host && this.currentPayload.status !== 'idle') {
          this.render();
        }
      }, 900);
    }
  }

  public destroy(): void {
    this.clearTimers();
    this.visible = false;
    this.currentPayload = { status: 'idle' };
    this.lastAnswerPayload = null;
    this.unmount();
  }

  private hideTransientToast(): void {
    this.visible = false;
    this.unmount();
    if (this.lastAnswerPayload) {
      this.currentPayload = this.lastAnswerPayload;
    } else {
      this.currentPayload = { status: 'idle' };
    }
  }

  private scheduleAutoHideIfNeeded(payload: OverlayPayload): void {
    if (payload.status === 'queued') {
      this.autoHideTimer = window.setTimeout(() => {
        this.hideTransientToast();
      }, 1600);
      return;
    }

    if (payload.status === 'cleared') {
      this.autoHideTimer = window.setTimeout(() => {
        this.hideTransientToast();
      }, 1100);
      return;
    }

    if (payload.status === 'context-toggled') {
      this.autoHideTimer = window.setTimeout(() => {
        this.hideTransientToast();
      }, 1400);
      return;
    }

    if (payload.status === 'opacity-changed') {
      this.autoHideTimer = window.setTimeout(() => {
        this.hideTransientToast();
      }, 900);
      return;
    }

    if (payload.status === 'error') {
      const durationMs = this.config.errorIndicator === 'text' ? 5000 : 1000;
      this.autoHideTimer = window.setTimeout(() => {
        this.hideTransientToast();
      }, durationMs);
      return;
    }

    if (payload.status === 'answer' && this.config.autoHideSeconds > 0) {
      this.autoHideTimer = window.setTimeout(() => {
        this.visible = false;
        this.unmount();
      }, this.config.autoHideSeconds * 1000);
    }
  }

  private clearTimers(): void {
    if (this.autoHideTimer !== null) {
      window.clearTimeout(this.autoHideTimer);
      this.autoHideTimer = null;
    }
    if (this.restoreAfterCaptureTimer !== null) {
      window.clearTimeout(this.restoreAfterCaptureTimer);
      this.restoreAfterCaptureTimer = null;
    }
  }

  private ensureMounted(): ShadowRoot {
    if (this.host && this.shadow && this.host.isConnected) {
      return this.shadow;
    }

    this.unmount();
    const host = document.createElement('div');
    host.setAttribute('aria-hidden', 'true');
    host.style.cssText = 'all: initial !important; pointer-events: none !important;';
    const shadow = host.attachShadow({ mode: 'closed' });

    const rootTarget = document.documentElement || document.body;
    rootTarget.appendChild(host);

    this.host = host;
    this.shadow = shadow;
    return shadow;
  }

  private unmount(): void {
    if (this.host) {
      this.host.remove();
      this.host = null;
      this.shadow = null;
    }
  }

  private getPositionCss(): string {
    const offsetX = clampNumber(this.config.offsetX, 0, 200, 12);
    const offsetY = clampNumber(this.config.offsetY, 0, 200, 12);

    switch (this.config.position) {
      case 'bottom-left':
        return `bottom: ${offsetY}px; left: ${offsetX}px;`;
      case 'top-right':
        return `top: ${offsetY}px; right: ${offsetX}px;`;
      case 'top-left':
        return `top: ${offsetY}px; left: ${offsetX}px;`;
      case 'top-center':
        return `top: ${offsetY}px; left: 50%; transform: translateX(-50%);`;
      case 'bottom-center':
        return `bottom: ${offsetY}px; left: 50%; transform: translateX(-50%);`;
      case 'bottom-right':
      default:
        return `bottom: ${offsetY}px; right: ${offsetX}px;`;
    }
  }

  private render(): void {
    const payload = this.currentPayload;
    if (!this.visible || payload.status === 'idle') {
      this.unmount();
      return;
    }

    const shadow = this.ensureMounted();
    const opacity = clampNumber(this.config.opacity, OVERLAY_OPACITY_MIN, OVERLAY_OPACITY_MAX, 0.8);
    const fontSize = clampNumber(this.config.fontSize, 9, 20, 12);
    const maxWidth = clampNumber(this.config.maxWidth, 120, 700, 320);
    const maxHeight = clampNumber(this.config.maxHeight, 40, 400, 160);
    const positionCss = this.getPositionCss();
    const visuals = resolveOverlayVisuals(this.config);

    const style = document.createElement('style');
    style.textContent = `
      :host {
        all: initial;
      }
      .wrap {
        position: fixed;
        ${positionCss}
        z-index: 2147483647;
        pointer-events: none;
        user-select: none;
        opacity: ${opacity};
        font-family: ${visuals.fontFamilyCss};
        font-size: ${fontSize}px;
        line-height: 1.35;
        color: ${visuals.textColor};
      }
      .pill {
        background: ${visuals.backgroundCss};
        backdrop-filter: ${visuals.backdropFilterCss};
        border: ${visuals.borderCss};
        border-radius: ${visuals.borderRadiusCss};
        padding: ${visuals.paddingCss};
        max-width: ${maxWidth}px;
        max-height: ${maxHeight}px;
        overflow: hidden;
        box-shadow: ${visuals.boxShadowCss};
        word-break: break-word;
      }
      .dot {
        width: 7px;
        height: 7px;
        border-radius: 50%;
        background: ${visuals.hintDotColor};
        animation: pulse 1.1s ease-in-out infinite;
      }
      .error-dot {
        width: 7px;
        height: 7px;
        border-radius: 50%;
        background: rgba(248, 113, 113, 0.72);
      }
      .answer-row {
        display: flex;
        align-items: baseline;
        gap: 5px;
        font-weight: 600;
        letter-spacing: 0.01em;
        white-space: pre-wrap;
      }
      .explanation {
        margin-top: ${this.config.compact ? '2px' : '4px'};
        padding-top: ${this.config.compact ? '2px' : '4px'};
        border-top: ${visuals.dividerCss};
        font-weight: 400;
        font-size: ${Math.max(9, fontSize - 1)}px;
        color: ${visuals.explanationColor};
        white-space: pre-wrap;
      }
      .muted {
        color: ${visuals.mutedColor};
        font-weight: 500;
      }
      .error {
        border-color: ${visuals.errorBorderColor};
        color: ${visuals.errorTextColor};
      }
      @keyframes pulse {
        0%, 100% { transform: scale(0.82); opacity: 0.45; }
        50% { transform: scale(1.08); opacity: 1; }
      }
    `;

    const wrap = document.createElement('div');
    wrap.className = 'wrap';

    if (payload.status === 'loading') {
      if (this.config.loadingIndicator === 'dot') {
        const dot = document.createElement('div');
        dot.className = 'dot';
        wrap.appendChild(dot);
      } else {
        const pill = document.createElement('div');
        pill.className = 'pill muted';
        pill.textContent = payload.imageCount > 1 ? `··· (${payload.imageCount})` : '···';
        wrap.appendChild(pill);
      }
    } else if (payload.status === 'queued') {
      const pill = document.createElement('div');
      pill.className = 'pill muted';
      pill.textContent = `+${payload.queueCount}`;
      wrap.appendChild(pill);
    } else if (payload.status === 'cleared') {
      const pill = document.createElement('div');
      pill.className = 'pill muted';
      pill.textContent = '0';
      wrap.appendChild(pill);
    } else if (payload.status === 'context-toggled') {
      const pill = document.createElement('div');
      pill.className = 'pill muted';
      if (payload.setName === null) {
        pill.textContent = 'CTX: brak zestawu';
      } else {
        pill.textContent = payload.enabled ? 'CTX: ON' : 'CTX: OFF';
      }
      wrap.appendChild(pill);
    } else if (payload.status === 'opacity-changed') {
      const pill = document.createElement('div');
      pill.className = 'pill muted';
      pill.textContent = `${Math.round(opacity * 100)}%`;
      wrap.appendChild(pill);
    } else if (payload.status === 'error') {
      if (this.config.errorIndicator === 'text') {
        const pill = document.createElement('div');
        pill.className = 'pill error';
        pill.textContent = truncateErrorForOverlay(payload.message);
        wrap.appendChild(pill);
      } else {
        const dot = document.createElement('div');
        dot.className = 'error-dot';
        wrap.appendChild(dot);
      }
    } else if (payload.status === 'answer') {
      const formatted = formatAnswerForOverlay(
        payload.answer,
        payload.explanation,
        this.config.maxAnswerChars,
        this.config.maxExplanationChars,
      );

      const pill = document.createElement('div');
      pill.className = 'pill';

      const row = document.createElement('div');
      row.className = 'answer-row';
      const ansText = document.createElement('span');
      ansText.textContent = formatted.answer;
      row.appendChild(ansText);
      pill.appendChild(row);

      if (formatted.explanation && this.explanationExpanded) {
        const exp = document.createElement('div');
        exp.className = 'explanation';
        exp.textContent = formatted.explanation;
        pill.appendChild(exp);
      }

      wrap.appendChild(pill);
    }

    shadow.replaceChildren(style, wrap);
  }
}
