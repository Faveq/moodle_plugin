import type { OverlayConfig, OverlayPayload } from '../shared/types';

export class DiscreetOverlay {
  private config: OverlayConfig;
  private host: HTMLDivElement | null = null;
  private shadow: ShadowRoot | null = null;
  private currentPayload: OverlayPayload = { status: 'idle' };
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

    if (payload.status === 'answer') {
      this.explanationExpanded = false;
    }

    this.visible = true;
    this.render();
    this.scheduleAutoHideIfNeeded(payload);
  }

  public toggleVisibility(): void {
    if (this.currentPayload.status === 'idle') {
      return;
    }

    if (this.visible) {
      this.clearTimers();
      this.visible = false;
      this.unmount();
    } else {
      this.visible = true;
      this.render();
    }
  }

  public toggleExplanation(): void {
    if (this.currentPayload.status !== 'answer') {
      return;
    }
    if (!this.currentPayload.explanation) {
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
    this.unmount();
  }

  private scheduleAutoHideIfNeeded(payload: OverlayPayload): void {
    if (payload.status === 'queued') {
      this.autoHideTimer = window.setTimeout(() => {
        this.visible = false;
        this.unmount();
      }, 1600);
      return;
    }

    if (payload.status === 'cleared') {
      this.autoHideTimer = window.setTimeout(() => {
        this.currentPayload = { status: 'idle' };
        this.visible = false;
        this.unmount();
      }, 1100);
      return;
    }

    if (payload.status === 'error') {
      this.autoHideTimer = window.setTimeout(() => {
        this.visible = false;
        this.unmount();
      }, 5000);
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

  private getCornerCss(): string {
    switch (this.config.position) {
      case 'bottom-left':
        return 'bottom: 12px; left: 12px;';
      case 'top-right':
        return 'top: 12px; right: 12px;';
      case 'top-left':
        return 'top: 12px; left: 12px;';
      case 'bottom-right':
      default:
        return 'bottom: 12px; right: 12px;';
    }
  }

  private render(): void {
    const payload = this.currentPayload;
    if (!this.visible || payload.status === 'idle') {
      this.unmount();
      return;
    }

    const shadow = this.ensureMounted();
    const opacity = Math.min(1, Math.max(0.15, this.config.opacity));
    const fontSize = Math.min(20, Math.max(9, this.config.fontSize));
    const cornerCss = this.getCornerCss();

    const style = document.createElement('style');
    style.textContent = `
      :host {
        all: initial;
      }
      .wrap {
        position: fixed;
        ${cornerCss}
        z-index: 2147483647;
        pointer-events: none;
        user-select: none;
        opacity: ${opacity};
        font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
        font-size: ${fontSize}px;
        line-height: 1.35;
        color: #f1f5f9;
      }
      .pill {
        background: rgba(15, 23, 42, 0.86);
        backdrop-filter: blur(4px);
        border: 1px solid rgba(148, 163, 184, 0.22);
        border-radius: 6px;
        padding: 4px 8px;
        max-width: 320px;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.18);
        word-break: break-word;
      }
      .dot {
        width: 7px;
        height: 7px;
        border-radius: 50%;
        background: rgba(148, 163, 184, 0.85);
        animation: pulse 1.1s ease-in-out infinite;
      }
      .answer-row {
        display: flex;
        align-items: baseline;
        gap: 5px;
        font-weight: 600;
        letter-spacing: 0.01em;
      }
      .hint-dot {
        display: inline-block;
        width: 4px;
        height: 4px;
        border-radius: 50%;
        background: rgba(148, 163, 184, 0.65);
        vertical-align: middle;
      }
      .explanation {
        margin-top: 4px;
        padding-top: 4px;
        border-top: 1px solid rgba(148, 163, 184, 0.2);
        font-weight: 400;
        font-size: ${Math.max(9, fontSize - 1)}px;
        color: #cbd5e1;
      }
      .muted {
        color: #cbd5e1;
        font-weight: 500;
      }
      .error {
        border-color: rgba(248, 113, 113, 0.4);
        color: #fecaca;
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
    } else if (payload.status === 'error') {
      const pill = document.createElement('div');
      pill.className = 'pill error';
      pill.textContent = payload.message;
      wrap.appendChild(pill);
    } else if (payload.status === 'answer') {
      const pill = document.createElement('div');
      pill.className = 'pill';

      const row = document.createElement('div');
      row.className = 'answer-row';
      const ansText = document.createElement('span');
      ansText.textContent = payload.answer;
      row.appendChild(ansText);

      if (payload.explanation && !this.explanationExpanded) {
        const hintDot = document.createElement('span');
        hintDot.className = 'hint-dot';
        row.appendChild(hintDot);
      }
      pill.appendChild(row);

      if (payload.explanation && this.explanationExpanded) {
        const exp = document.createElement('div');
        exp.className = 'explanation';
        exp.textContent = payload.explanation;
        pill.appendChild(exp);
      }

      wrap.appendChild(pill);
    }

    shadow.replaceChildren(style, wrap);
  }
}
