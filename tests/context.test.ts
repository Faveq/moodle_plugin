import { strToU8, zipSync } from 'fflate';
import { describe, expect, it } from 'vitest';
import {
  buildTextContextFromDocuments,
  prepareContextForRequest,
  tokenizeForSearch,
} from '../src/background/contextBuilder';
import { DEFAULT_SETTINGS } from '../src/shared/defaults';
import { buildGeminiRequestBody } from '../src/background/providers/gemini';
import { buildOpenAIRequestBody } from '../src/background/providers/openai';
import { parsePptxBuffer } from '../src/options/parsers/pptx';
import { parsePlainTextChunks } from '../src/options/parsers/text';
import type { CapturedImage, ContextDocument, PreparedAIContext } from '../src/shared/types';

function makeDoc(
  id: string,
  name: string,
  chunks: Array<{ index: number; label: string; text: string }>,
): ContextDocument {
  const totalChars = chunks.reduce((s, c) => s + c.text.length, 0);
  return {
    id,
    setId: 'set_1',
    name,
    kind: 'pptx',
    enabled: true,
    deliveryMode: 'text',
    chunks,
    totalChars,
    estimatedTokens: Math.ceil(totalChars / 4),
    isLikelyScan: false,
    createdAt: 1,
  };
}

describe('context parsers (PPTX & text)', () => {
  it('parses PPTX slides in numerical order including speaker notes and XML entities', () => {
    const slide1 = `<p:sld><a:p><a:r><a:t>Wstęp &amp; cele</a:t></a:r></a:p></p:sld>`;
    const slide2 = `<p:sld><a:p><a:r><a:t>Protokół TCP</a:t></a:r></a:p></p:sld>`;
    const slide10 = `<p:sld><a:p><a:r><a:t>Podsumowanie</a:t></a:r></a:p></p:sld>`;
    const notes2 = `<p:notes><a:p><a:r><a:t>Pamiętaj o SYN-ACK na kolokwium!</a:t></a:r></a:p></p:notes>`;

    const zipBytes = zipSync({
      'ppt/slides/slide10.xml': strToU8(slide10),
      'ppt/slides/slide2.xml': strToU8(slide2),
      'ppt/slides/slide1.xml': strToU8(slide1),
      'ppt/notesSlides/notesSlide2.xml': strToU8(notes2),
    });

    const chunks = parsePptxBuffer(zipBytes);
    expect(chunks.map((c) => c.label)).toEqual(['Slajd 1', 'Slajd 2', 'Slajd 10']);
    expect(chunks[0].text).toBe('Wstęp & cele');
    expect(chunks[1].text).toContain('Protokół TCP');
    expect(chunks[1].text).toContain('Pamiętaj o SYN-ACK na kolokwium!');
  });

  it('splits plain text into clean sections', () => {
    const raw = '# Rozdział 1\nPierwszy akapit.\n\n# Rozdział 2\nDrugi akapit.';
    const chunks = parsePlainTextChunks(raw, 40);
    expect(chunks.length).toBeGreaterThanOrEqual(2);
    expect(chunks[0].label).toBe('Sekcja 1');
  });
});

describe('context builder (prefix mode & BM25 fallback)', () => {
  it('tokenizes Polish diacritics cleanly for search', () => {
    expect(tokenizeForSearch('Łącze żółte — protokół TCP/IP')).toEqual([
      'lacze',
      'zolte',
      'protokol',
      'tcp',
      'ip',
    ]);
  });

  it('includes full context as deterministic prefix when within token budget', () => {
    const docs = [
      makeDoc('d1', 'Wyklad_1.pptx', [
        { index: 1, label: 'Slajd 1', text: 'Warstwa fizyczna OSI.' },
        { index: 2, label: 'Slajd 2', text: 'Warstwa łącza danych.' },
      ]),
    ];

    const res = buildTextContextFromDocuments(docs, 10000, 'jakiekolwiek pytanie');
    expect(res.usedBm25).toBe(false);
    expect(res.includedChunks).toBe(2);
    expect(res.textBlock).toContain('[Plik: Wyklad_1.pptx | Slajd 1]');
    expect(res.textBlock).toContain('[Plik: Wyklad_1.pptx | Slajd 2]');
  });

  it('uses BM25 to prioritize relevant slides when exceeding token budget', () => {
    const filler = 'Lorem ipsum dolor sit amet '.repeat(90);
    const docs = [
      makeDoc('d1', 'Sieci.pptx', [
        { index: 1, label: 'Slajd 1', text: `Temat niezwiązany 1. ${filler}` },
        { index: 2, label: 'Slajd 2', text: `Temat niezwiązany 2. ${filler}` },
        {
          index: 3,
          label: 'Slajd 3',
          text: 'Algorytm Dijkstry wyznacza najkrótszą ścieżkę w grafie o nieujemnych wagach krawędzi (OSPF).',
        },
        { index: 4, label: 'Slajd 4', text: `Temat niezwiązany 4. ${filler}` },
      ]),
    ];

    // Token budget = 1000 tokens -> 4000 chars (smaller than 3 filler slides)
    const res = buildTextContextFromDocuments(
      docs,
      1000,
      'Jaki algorytm wyznacza najkrótszą ścieżkę w protokole OSPF?',
    );
    expect(res.usedBm25).toBe(true);
    expect(res.includedChunks).toBeLessThan(4);
    expect(res.textBlock).toContain('Slajd 3');
    expect(res.textBlock).toContain('Algorytm Dijkstry');
  });

  it('places static context before screenshots in Gemini and OpenAI payloads for prefix caching', () => {
    const shot: CapturedImage = {
      dataUrl: 'data:image/png;base64,IMGDATA',
      mimeType: 'image/png',
      base64: 'IMGDATA',
      capturedAt: 1,
    };
    const context: PreparedAIContext = {
      textBlock: '=== MATERIAŁY ===\n[Plik: W1.pptx | Slajd 1]\nTreść',
      geminiInlineFiles: [{ base64: 'UERGREFUQQ==', mimeType: 'application/pdf', name: 'wyklad.pdf' }],
      geminiFiles: [{ uri: 'https://files/abc', mimeType: 'application/pdf', name: 'skan.pdf' }],
      usedBm25: false,
      includedChunks: 1,
      totalChunks: 1,
    };

    const geminiBody = buildGeminiRequestBody([shot], 'SYS', context);
    expect(geminiBody.systemInstruction.parts[0].text).toContain('NADRZĘDNE źródło prawdy');
    const parts = geminiBody.contents[0].parts;
    // inline PDF, file_data & textBlock must precede inline_data screenshot
    const inlinePdfIdx = parts.findIndex(
      (p) => 'inline_data' in p && p.inline_data.mime_type === 'application/pdf',
    );
    const fileIdx = parts.findIndex((p) => 'file_data' in p);
    const ctxIdx = parts.findIndex((p) => 'text' in p && p.text.includes('MATERIAŁY'));
    const imgIdx = parts.findIndex(
      (p) => 'inline_data' in p && p.inline_data.mime_type === 'image/png',
    );
    expect(inlinePdfIdx).toBeGreaterThanOrEqual(0);
    expect(fileIdx).toBeGreaterThan(inlinePdfIdx);
    expect(ctxIdx).toBeGreaterThan(fileIdx);
    expect(imgIdx).toBeGreaterThan(ctxIdx);

    const openAIBody = buildOpenAIRequestBody([shot], 'gpt-4o-mini', 'SYS', context);
    expect(openAIBody.messages[0].content).toContain('=== MATERIAŁY ===');
    expect(openAIBody.messages[0].content).toContain('NADRZĘDNE źródło prawdy');
  });

  it('omits empty inline PDF data and empty file URIs from Gemini payload', () => {
    const shot: CapturedImage = {
      dataUrl: 'data:image/png;base64,IMGDATA',
      mimeType: 'image/png',
      base64: 'IMGDATA',
      capturedAt: 1,
    };
    const context: PreparedAIContext = {
      textBlock: '',
      geminiInlineFiles: [{ base64: '', mimeType: 'application/pdf', name: 'empty.pdf' }],
      geminiFiles: [{ uri: '', mimeType: 'application/pdf', name: 'missing-uri.pdf' }],
      usedBm25: false,
      includedChunks: 0,
      totalChunks: 0,
    };

    const geminiBody = buildGeminiRequestBody([shot], 'SYS', context);
    expect(geminiBody.systemInstruction.parts[0].text).toBe('SYS');
    const parts = geminiBody.contents[0].parts;
    expect(parts.some((p) => 'inline_data' in p && p.inline_data.mime_type === 'application/pdf')).toBe(
      false,
    );
    expect(parts.some((p) => 'file_data' in p)).toBe(false);
    expect(parts).toHaveLength(2);
  });

  it('skips context loading when context.enabled is false even if activeSetId is selected', async () => {
    const disabledSettings = {
      ...structuredClone(DEFAULT_SETTINGS),
      context: {
        enabled: false,
        activeSetId: 'set_123',
        tokenBudget: 80000,
      },
    };
    const result = await prepareContextForRequest(disabledSettings, 'dowolne pytanie');
    expect(result).toBeNull();
  });
});
