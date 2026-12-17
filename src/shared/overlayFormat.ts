import type { OverlayConfig, OverlayFontFamily } from './types';

export interface FormattedOverlayAnswer {
  answer: string;
  explanation: string;
  wasAnswerTruncated: boolean;
  wasExplanationTruncated: boolean;
}

export interface ResolvedOverlayVisuals {
  textColor: string;
  mutedColor: string;
  explanationColor: string;
  hintDotColor: string;
  backgroundCss: string;
  borderCss: string;
  dividerCss: string;
  boxShadowCss: string;
  backdropFilterCss: string;
  fontFamilyCss: string;
  paddingCss: string;
  borderRadiusCss: string;
  errorBorderColor: string;
  errorTextColor: string;
}

export const OVERLAY_OPACITY_MIN = 0.15;
export const OVERLAY_OPACITY_MAX = 1;
export const OVERLAY_OPACITY_STEP = 0.1;

export function clampNumber(value: number, min: number, max: number, fallback: number): number {
  if (!Number.isFinite(value)) {
    return fallback;
  }
  return Math.min(max, Math.max(min, value));
}

export function adjustOverlayOpacity(currentOpacity: number, delta: number): number {
  const safeCurrent = clampNumber(currentOpacity, OVERLAY_OPACITY_MIN, OVERLAY_OPACITY_MAX, 0.8);
  const next = Math.round((safeCurrent + delta) * 100) / 100;
  return clampNumber(next, OVERLAY_OPACITY_MIN, OVERLAY_OPACITY_MAX, 0.8);
}

export function truncateText(text: string, maxChars: number): { text: string; truncated: boolean } {
  const normalized = text.trim();
  if (maxChars <= 0 || normalized.length <= maxChars) {
    return { text: normalized, truncated: false };
  }

  const sliceLimit = Math.max(1, maxChars - 1);
  let cut = normalized.slice(0, sliceLimit);
  // Prefer breaking on a whitespace boundary if it keeps at least 60% of the budget
  const lastSpace = cut.lastIndexOf(' ');
  if (lastSpace >= Math.floor(sliceLimit * 0.6)) {
    cut = cut.slice(0, lastSpace);
  }

  cut = cut.replace(/[\s,;:\-–]+$/u, '');
  if (!cut) {
    cut = normalized.slice(0, sliceLimit).trimEnd();
  }

  return { text: `${cut}…`, truncated: true };
}

export function formatAnswerForOverlay(
  rawAnswer: string,
  rawExplanation: string,
  maxAnswerChars: number,
  maxExplanationChars: number,
): FormattedOverlayAnswer {
  const cleanAnswer = rawAnswer.trim();
  const cleanExplanation = rawExplanation.trim();

  const ansResult = truncateText(cleanAnswer, maxAnswerChars);
  let effectiveExplanation = cleanExplanation;

  // Move full answer overflow into explanation so Alt+E reveals what was truncated
  if (ansResult.truncated) {
    effectiveExplanation = cleanExplanation
      ? `${cleanAnswer}\n\n${cleanExplanation}`
      : cleanAnswer;
  }

  const expResult = truncateText(effectiveExplanation, maxExplanationChars);

  return {
    answer: ansResult.text,
    explanation: expResult.text,
    wasAnswerTruncated: ansResult.truncated,
    wasExplanationTruncated: expResult.truncated,
  };
}

export function truncateErrorForOverlay(message: string, maxChars = 220): string {
  return truncateText(message, maxChars).text;
}

export function hexToRgba(hex: string, alpha: number): string {
  const cleaned = hex.trim().replace(/^#/, '');
  const safeAlpha = clampNumber(alpha, 0, 1, 0.86);

  let r = 15;
  let g = 23;
  let b = 42;

  if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
    r = parseInt(cleaned.slice(0, 2), 16);
    g = parseInt(cleaned.slice(2, 4), 16);
    b = parseInt(cleaned.slice(4, 6), 16);
  } else if (/^[0-9a-fA-F]{3}$/.test(cleaned)) {
    r = parseInt(cleaned[0] + cleaned[0], 16);
    g = parseInt(cleaned[1] + cleaned[1], 16);
    b = parseInt(cleaned[2] + cleaned[2], 16);
  }

  return `rgba(${r}, ${g}, ${b}, ${safeAlpha})`;
}

export function getFontFamilyCss(fontFamily: OverlayFontFamily): string {
  switch (fontFamily) {
    case 'mono':
      return 'ui-monospace, "Cascadia Code", "JetBrains Mono", Menlo, Consolas, monospace';
    case 'serif':
      return 'Georgia, "Times New Roman", serif';
    case 'system':
    default:
      return 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
  }
}

export function resolveOverlayVisuals(config: OverlayConfig): ResolvedOverlayVisuals {
  const fontFamilyCss = getFontFamilyCss(config.fontFamily);
  const paddingCss = config.compact ? '2px 6px' : '4px 8px';
  const borderRadiusCss = config.compact ? '4px' : '6px';

  if (config.theme === 'light') {
    return {
      textColor: '#0f172a',
      mutedColor: '#475569',
      explanationColor: '#334155',
      hintDotColor: 'rgba(71, 85, 105, 0.65)',
      backgroundCss: 'rgba(248, 250, 252, 0.92)',
      borderCss: config.showBorder ? '1px solid rgba(15, 23, 42, 0.16)' : '1px solid transparent',
      dividerCss: '1px solid rgba(15, 23, 42, 0.14)',
      boxShadowCss: '0 2px 8px rgba(15, 23, 42, 0.12)',
      backdropFilterCss: 'blur(4px)',
      fontFamilyCss,
      paddingCss,
      borderRadiusCss,
      errorBorderColor: 'rgba(220, 38, 38, 0.45)',
      errorTextColor: '#b91c1c',
    };
  }

  if (config.theme === 'ghost') {
    const textColor = /^#[0-9a-fA-F]{3,6}$/.test(config.textColor) ? config.textColor : '#64748b';
    return {
      textColor,
      mutedColor: textColor,
      explanationColor: textColor,
      hintDotColor: hexToRgba(textColor, 0.55),
      backgroundCss: 'transparent',
      borderCss: 'none',
      dividerCss: `1px solid ${hexToRgba(textColor, 0.25)}`,
      boxShadowCss: 'none',
      backdropFilterCss: 'none',
      fontFamilyCss,
      paddingCss: config.compact ? '0 2px' : '2px 4px',
      borderRadiusCss: '0px',
      errorBorderColor: 'transparent',
      errorTextColor: '#ef4444',
    };
  }

  if (config.theme === 'custom') {
    const textColor = /^#[0-9a-fA-F]{3,6}$/.test(config.textColor) ? config.textColor : '#f1f5f9';
    const bgAlpha = clampNumber(config.backgroundOpacity, 0, 1, 0.86);
    const hasBg = bgAlpha > 0.01;
    return {
      textColor,
      mutedColor: hexToRgba(textColor, 0.78),
      explanationColor: hexToRgba(textColor, 0.84),
      hintDotColor: hexToRgba(textColor, 0.55),
      backgroundCss: hasBg ? hexToRgba(config.backgroundColor || '#0f172a', bgAlpha) : 'transparent',
      borderCss: config.showBorder
        ? `1px solid ${hexToRgba(textColor, 0.22)}`
        : '1px solid transparent',
      dividerCss: `1px solid ${hexToRgba(textColor, 0.2)}`,
      boxShadowCss: hasBg ? '0 2px 8px rgba(0, 0, 0, 0.18)' : 'none',
      backdropFilterCss: hasBg ? 'blur(4px)' : 'none',
      fontFamilyCss,
      paddingCss,
      borderRadiusCss,
      errorBorderColor: 'rgba(248, 113, 113, 0.45)',
      errorTextColor: '#f87171',
    };
  }

  // Default: 'dark'
  return {
    textColor: '#f1f5f9',
    mutedColor: '#cbd5e1',
    explanationColor: '#cbd5e1',
    hintDotColor: 'rgba(148, 163, 184, 0.65)',
    backgroundCss: 'rgba(15, 23, 42, 0.86)',
    borderCss: config.showBorder ? '1px solid rgba(148, 163, 184, 0.22)' : '1px solid transparent',
    dividerCss: '1px solid rgba(148, 163, 184, 0.2)',
    boxShadowCss: '0 2px 8px rgba(0, 0, 0, 0.18)',
    backdropFilterCss: 'blur(4px)',
    fontFamilyCss,
    paddingCss,
    borderRadiusCss,
    errorBorderColor: 'rgba(248, 113, 113, 0.4)',
    errorTextColor: '#fecaca',
  };
}
