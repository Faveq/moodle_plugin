import { describe, expect, it } from 'vitest';
import { parseAIResponseText } from '../src/background/parser';

describe('AI response parser', () => {
  it('parses direct JSON response', () => {
    const res = parseAIResponseText('{"answer": "B", "explanation": "Wynika to z drugiej zasady dynamiki."}');
    expect(res).toEqual({
      answer: 'B',
      explanation: 'Wynika to z drugiej zasady dynamiki.',
    });
  });

  it('parses markdown-fenced JSON and array answers', () => {
    const raw = '```json\n{\n  "answer": ["A", "C"],\n  "explanation": "Obie odpowiedzi są poprawne."\n}\n```';
    expect(parseAIResponseText(raw)).toEqual({
      answer: 'A, C',
      explanation: 'Obie odpowiedzi są poprawne.',
    });
  });

  it('extracts JSON embedded in prose', () => {
    const raw = 'Oto wynik analizy:\n{"answer": "42", "explanation": "6 * 7 = 42"}\nPowodzenia!';
    expect(parseAIResponseText(raw)).toEqual({
      answer: '42',
      explanation: '6 * 7 = 42',
    });
  });

  it('falls back cleanly when model outputs plain text', () => {
    const raw = 'Odpowiedź: C\nUzasadnienie: Protokół HTTPS działa domyślnie na porcie 443.';
    expect(parseAIResponseText(raw)).toEqual({
      answer: 'C',
      explanation: 'Protokół HTTPS działa domyślnie na porcie 443.',
    });
  });
});
