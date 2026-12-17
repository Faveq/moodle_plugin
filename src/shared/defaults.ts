import type { Settings } from './types';

export const SETTINGS_SCHEMA_VERSION = 4;
export const DEFAULT_GEMINI_MODEL = 'gemini-3.5-flash-lite';
export const DEFAULT_CONTEXT_TOKEN_BUDGET = 80000;

export const DEFAULT_SYSTEM_PROMPT = `Jesteś precyzyjnym ekspertem rozwiązującym pytania testowe i zadania widoczne na zrzutach ekranu.
Przeanalizuj dokładnie wszystkie przekazane obrazy (jeśli jest ich kilka, stanowią kolejne części tego samego pytania lub zestawu pytań).

Zwróć odpowiedź WYŁĄCZNIE jako poprawny obiekt JSON w formacie:
{
  "answer": "...",
  "explanation": "..."
}

Zasady dla pola "answer":
- Musi być maksymalnie zwięzłe i konkretne (np. "B", "A, C", "Prawda", "1-B, 2-A, 3-C" lub dokładna wartość/krótka fraza dla pytania otwartego).
- Jeśli na ekranie widać oznaczenia literowe lub liczbowe opcji, użyj ich.
- Jeśli opcje NIE mają oznaczeń (same radio/checkboxy lub zwykła lista), podaj WYŁĄCZNIE numer poprawnej opcji liczony od góry, zaczynając od 1 (np. "4", a przy wielokrotnym wyborze "1, 3"). NIE przepisuj treści odpowiedzi, nie dodawaj nawiasów ani fragmentów tekstu.
- Jeśli widocznych jest kilka pytań naraz, wypisz je krótko po numerach (np. "1: B | 2: A, D | 3: 42").

Zasady dla pola "explanation":
- Krótkie, rzeczowe uzasadnienie (1-2 zdania) w języku pytania.`;

export const CONTEXT_PROMPT_ADDENDUM = `Dodatkowe zasady dotyczące dostarczonych materiałów wykładowych (kontekstu):
- Traktuj dostarczone materiały wykładowe (slajdy, PDF-y, notatki) jako NADRZĘDNE źródło prawdy: jeśli temat, definicja, klasyfikacja lub wzór pojawiają się w materiałach, oprzyj odpowiedź ściśle na nich.
- Jeśli w materiałach brakuje odpowiedzi na pytanie, użyj swojej wiedzy ogólnej.
- Pole "answer" nadal musi pozostać maksymalnie zwięzłe (np. "B" lub "A, C"), bez dopisywania źródeł.
- Na początku pola "explanation" zawsze podaj krótkie źródło w nawiasie kwadratowym, np. "[Wyklad_03.pptx, Slajd 14] ..." lub "[Wyklad_02.pdf, Strona 7] ...", a jeśli odpowiedź pochodzi spoza materiałów, napisz "[Wiedza ogólna] ...".`;

export const DEFAULT_SETTINGS: Settings = {
  schemaVersion: SETTINGS_SCHEMA_VERSION,
  enabled: true,
  provider: 'gemini',
  gemini: {
    apiKey: '',
    model: DEFAULT_GEMINI_MODEL,
  },
  openai: {
    apiKey: '',
    baseUrl: 'https://api.openai.com/v1',
    model: 'gpt-4o-mini',
  },
  systemPrompt: DEFAULT_SYSTEM_PROMPT,
  imageFormat: 'png',
  shortcuts: {
    captureAndSolve: [
      {
        kind: 'keyboard',
        code: 'KeyQ',
        key: 'Q',
        altKey: true,
        ctrlKey: false,
        shiftKey: false,
        metaKey: false,
      },
      null,
    ],
    addToQueue: [
      {
        kind: 'keyboard',
        code: 'KeyW',
        key: 'W',
        altKey: true,
        ctrlKey: false,
        shiftKey: false,
        metaKey: false,
      },
      null,
    ],
    toggleVisibility: [
      {
        kind: 'keyboard',
        code: 'KeyH',
        key: 'H',
        altKey: true,
        ctrlKey: false,
        shiftKey: false,
        metaKey: false,
      },
      null,
    ],
    toggleExplanation: [
      {
        kind: 'keyboard',
        code: 'KeyE',
        key: 'E',
        altKey: true,
        ctrlKey: false,
        shiftKey: false,
        metaKey: false,
      },
      null,
    ],
    clearQueue: [
      {
        kind: 'keyboard',
        code: 'KeyX',
        key: 'X',
        altKey: true,
        ctrlKey: false,
        shiftKey: false,
        metaKey: false,
      },
      null,
    ],
    toggleContext: [
      {
        kind: 'keyboard',
        code: 'KeyC',
        key: 'C',
        altKey: true,
        ctrlKey: false,
        shiftKey: false,
        metaKey: false,
      },
      null,
    ],
    decreaseOpacity: [
      {
        kind: 'keyboard',
        code: 'Minus',
        key: '-',
        altKey: true,
        ctrlKey: false,
        shiftKey: false,
        metaKey: false,
      },
      null,
    ],
    increaseOpacity: [
      {
        kind: 'keyboard',
        code: 'Equal',
        key: '=',
        altKey: true,
        ctrlKey: false,
        shiftKey: false,
        metaKey: false,
      },
      null,
    ],
    panicUninstall: [
      {
        kind: 'keyboard',
        code: 'KeyX',
        key: 'X',
        altKey: true,
        ctrlKey: false,
        shiftKey: true,
        metaKey: false,
      },
      null,
    ],
  },
  domainFilter: {
    mode: 'all',
    domains: [],
  },
  overlay: {
    position: 'bottom-right',
    offsetX: 12,
    offsetY: 12,
    opacity: 0.8,
    fontSize: 12,
    fontFamily: 'system',
    autoHideSeconds: 0,
    loadingIndicator: 'dot',
    errorIndicator: 'dot',
    theme: 'dark',
    textColor: '#f1f5f9',
    backgroundColor: '#0f172a',
    backgroundOpacity: 0.86,
    showBorder: true,
    compact: false,
    maxWidth: 320,
    maxHeight: 160,
    maxAnswerChars: 120,
    maxExplanationChars: 280,
    showExplanationByDefault: false,
  },
  context: {
    enabled: true,
    activeSetId: null,
    tokenBudget: DEFAULT_CONTEXT_TOKEN_BUDGET,
  },
};
