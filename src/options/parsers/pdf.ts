import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import type { ContextChunk } from '../../shared/types';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

interface PdfTextItemLike {
  str?: string;
  hasEOL?: boolean;
}

export interface ParsedPdfResult {
  chunks: ContextChunk[];
  pageCount: number;
  totalChars: number;
  isLikelyScan: boolean;
}

export async function parsePdfBuffer(buffer: ArrayBuffer): Promise<ParsedPdfResult> {
  // Clone the buffer because PDF.js transfers `data.buffer` to its Web Worker, detaching the original
  const data = new Uint8Array(buffer.slice(0));
  const loadingTask = pdfjsLib.getDocument({ data });
  const pdf = await loadingTask.promise;

  const chunks: ContextChunk[] = [];
  let totalChars = 0;

  try {
    for (let pageNum = 1; pageNum <= pdf.numPages; pageNum += 1) {
      const page = await pdf.getPage(pageNum);
      const textContent = await page.getTextContent();

      const lines: string[] = [];
      let currentLine = '';

      for (const rawItem of textContent.items) {
        const item = rawItem as PdfTextItemLike;
        const text = typeof item.str === 'string' ? item.str : '';
        if (text) {
          currentLine += currentLine && !currentLine.endsWith(' ') && !text.startsWith(' ')
            ? ` ${text}`
            : text;
        }
        if (item.hasEOL) {
          const trimmedLine = currentLine.trim();
          if (trimmedLine) {
            lines.push(trimmedLine);
          }
          currentLine = '';
        }
      }

      if (currentLine.trim()) {
        lines.push(currentLine.trim());
      }

      const pageText = lines.join('\n').replace(/\s+\n/g, '\n').trim();
      if (pageText) {
        totalChars += pageText.length;
        chunks.push({
          index: pageNum,
          label: `Strona ${pageNum}`,
          text: pageText,
        });
      }
    }
  } finally {
    await loadingTask.destroy();
  }

  const avgCharsPerPage = pdf.numPages > 0 ? totalChars / pdf.numPages : 0;
  const isLikelyScan = pdf.numPages > 0 && avgCharsPerPage < 45;

  return {
    chunks,
    pageCount: pdf.numPages,
    totalChars,
    isLikelyScan,
  };
}
