import { strFromU8, unzipSync } from 'fflate';
import type { ContextChunk } from '../../shared/types';

function decodeXmlEntities(text: string): string {
  return text
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#x([0-9a-fA-F]+);/g, (_m, hex: string) =>
      String.fromCodePoint(Number.parseInt(hex, 16)),
    )
    .replace(/&#(\d+);/g, (_m, dec: string) => String.fromCodePoint(Number.parseInt(dec, 10)));
}

export function extractTextFromPptxXml(xml: string): string {
  const paragraphs: string[] = [];
  const paragraphMatches = xml.match(/<a:p\b[^>]*>[\s\S]*?<\/a:p>/g);

  if (paragraphMatches) {
    for (const pXml of paragraphMatches) {
      const runs: string[] = [];
      const textMatches = pXml.matchAll(/<a:t\b[^>]*>([\s\S]*?)<\/a:t>/g);
      for (const match of textMatches) {
        const piece = decodeXmlEntities(match[1]);
        if (piece) {
          runs.push(piece);
        }
      }
      const line = runs.join('').trim();
      if (line) {
        paragraphs.push(line);
      }
    }
  } else {
    const fallbackRuns: string[] = [];
    for (const match of xml.matchAll(/<a:t\b[^>]*>([\s\S]*?)<\/a:t>/g)) {
      const piece = decodeXmlEntities(match[1]).trim();
      if (piece) fallbackRuns.push(piece);
    }
    if (fallbackRuns.length > 0) {
      paragraphs.push(fallbackRuns.join(' '));
    }
  }

  return paragraphs.join('\n').trim();
}

export function parsePptxBuffer(buffer: ArrayBuffer | Uint8Array): ContextChunk[] {
  const bytes = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer);
  const files = unzipSync(bytes);

  const slideEntries: Array<{ num: number; key: string }> = [];
  const notesByNum = new Map<number, string>();

  for (const key of Object.keys(files)) {
    const slideMatch = key.match(/^ppt\/slides\/slide(\d+)\.xml$/i);
    if (slideMatch) {
      slideEntries.push({ num: Number.parseInt(slideMatch[1], 10), key });
      continue;
    }

    const noteMatch = key.match(/^ppt\/notesSlides\/notesSlide(\d+)\.xml$/i);
    if (noteMatch) {
      const noteNum = Number.parseInt(noteMatch[1], 10);
      const noteXml = strFromU8(files[key]);
      const noteText = extractTextFromPptxXml(noteXml);
      if (noteText) {
        notesByNum.set(noteNum, noteText);
      }
    }
  }

  slideEntries.sort((a, b) => a.num - b.num);

  const chunks: ContextChunk[] = [];
  for (const entry of slideEntries) {
    const xml = strFromU8(files[entry.key]);
    const slideText = extractTextFromPptxXml(xml);
    const noteText = notesByNum.get(entry.num);

    const combined = [slideText, noteText ? `[Notatki prelegenta]: ${noteText}` : '']
      .filter(Boolean)
      .join('\n');

    if (combined) {
      chunks.push({
        index: entry.num,
        label: `Slajd ${entry.num}`,
        text: combined,
      });
    }
  }

  return chunks;
}
