import { describe, expect, it, vi } from 'vitest';

vi.mock('pdfjs-dist', () => ({
  GlobalWorkerOptions: { workerSrc: '' },
  getDocument: vi.fn(({ data }: { data: Uint8Array }) => {
    // Simulate PDF.js Web Worker transferring and detaching `data.buffer`
    structuredClone(data.buffer, { transfer: [data.buffer] });
    return {
      promise: Promise.resolve({
        numPages: 1,
        getPage: async () => ({
          getTextContent: async () => ({
            items: [{ str: 'Wykład 1: Sieci komputerowe', hasEOL: true }],
          }),
        }),
      }),
      destroy: async () => {},
    };
  }),
}));

vi.mock('pdfjs-dist/build/pdf.worker.min.mjs?url', () => ({
  default: 'mock-worker.mjs',
}));

import { parseUploadedFile } from '../src/options/parsers';
import { parsePdfBuffer } from '../src/options/parsers/pdf';

describe('PDF parsing and binary blob preservation', () => {
  it('does not detach the caller ArrayBuffer when pdfjs transfers data to a worker', async () => {
    const rawBytes = new TextEncoder().encode('%PDF-1.4 sample content');
    const buffer = rawBytes.buffer.slice(0);

    const parsed = await parsePdfBuffer(buffer);
    expect(parsed.pageCount).toBe(1);
    expect(parsed.chunks[0].text).toContain('Sieci komputerowe');
    expect(buffer.byteLength).toBe(rawBytes.byteLength);
  });

  it('preserves full non-empty pdfBlob in parseUploadedFile', async () => {
    const rawContent = '%PDF-1.4 fake binary bytes for testing';
    const file = new File([rawContent], 'wyklad.pdf', { type: 'application/pdf' });

    const draft = await parseUploadedFile(file);
    expect(draft.kind).toBe('pdf');
    expect(draft.pdfBlob).toBeDefined();
    expect(draft.pdfBlob!.size).toBe(file.size);
    expect(await draft.pdfBlob!.text()).toBe(rawContent);
  });
});
