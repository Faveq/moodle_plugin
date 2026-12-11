import { estimateTokens } from '../../shared/contextDb';
import type {
  ContextChunk,
  ContextDeliveryMode,
  ContextDocument,
  ContextDocumentKind,
  ContextSet,
  ExportedContextSet,
} from '../../shared/types';
import { parsePdfBuffer } from './pdf';
import { parsePptxBuffer } from './pptx';
import { parsePlainTextChunks } from './text';

export interface ParsedContextFileDraft {
  name: string;
  kind: ContextDocumentKind;
  deliveryMode: ContextDeliveryMode;
  chunks: ContextChunk[];
  totalChars: number;
  estimatedTokens: number;
  isLikelyScan: boolean;
  pdfBlob?: Blob;
}

function sumChunkChars(chunks: ContextChunk[]): number {
  return chunks.reduce((acc, chunk) => acc + chunk.text.length, 0);
}

export async function parseUploadedFile(file: File): Promise<ParsedContextFileDraft> {
  const lowerName = file.name.toLowerCase();

  if (lowerName.endsWith('.pdf') || file.type === 'application/pdf') {
    const buffer = await file.arrayBuffer();
    const pdfBlob = new Blob([buffer], { type: 'application/pdf' });
    const pdfResult = await parsePdfBuffer(buffer);

    return {
      name: file.name,
      kind: 'pdf',
      deliveryMode: pdfResult.isLikelyScan ? 'gemini-file' : 'text',
      chunks: pdfResult.chunks,
      totalChars: pdfResult.totalChars,
      estimatedTokens: estimateTokens(pdfResult.totalChars),
      isLikelyScan: pdfResult.isLikelyScan,
      pdfBlob,
    };
  }

  if (
    lowerName.endsWith('.pptx') ||
    file.type === 'application/vnd.openxmlformats-officedocument.presentationml.presentation'
  ) {
    const buffer = await file.arrayBuffer();
    const chunks = parsePptxBuffer(buffer);
    const totalChars = sumChunkChars(chunks);

    return {
      name: file.name,
      kind: 'pptx',
      deliveryMode: 'text',
      chunks,
      totalChars,
      estimatedTokens: estimateTokens(totalChars),
      isLikelyScan: false,
    };
  }

  if (
    lowerName.endsWith('.txt') ||
    lowerName.endsWith('.md') ||
    lowerName.endsWith('.markdown') ||
    lowerName.endsWith('.csv') ||
    file.type.startsWith('text/')
  ) {
    const text = await file.text();
    const chunks = parsePlainTextChunks(text);
    const totalChars = sumChunkChars(chunks);

    return {
      name: file.name,
      kind: 'text',
      deliveryMode: 'text',
      chunks,
      totalChars,
      estimatedTokens: estimateTokens(totalChars),
      isLikelyScan: false,
    };
  }

  throw new Error(
    `Nieobsługiwany format pliku "${file.name}". Obsługiwane formaty: PDF, PPTX, TXT, MD.`,
  );
}

export function buildTextNoteDraft(title: string, content: string): ParsedContextFileDraft {
  const chunks = parsePlainTextChunks(content);
  const totalChars = sumChunkChars(chunks);
  return {
    name: title.trim() || 'Notatka tekstowa',
    kind: 'text',
    deliveryMode: 'text',
    chunks,
    totalChars,
    estimatedTokens: estimateTokens(totalChars),
    isLikelyScan: false,
  };
}

async function blobToBase64(blob: Blob): Promise<string> {
  const bytes = new Uint8Array(await blob.arrayBuffer());
  let binary = '';
  const step = 0x8000;
  for (let i = 0; i < bytes.length; i += step) {
    binary += String.fromCharCode(...bytes.subarray(i, i + step));
  }
  return btoa(binary);
}

export function base64ToPdfBlob(base64: string): Blob {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: 'application/pdf' });
}

export async function serializeContextSetForExport(
  set: ContextSet,
  documents: ContextDocument[],
): Promise<string> {
  const exportedDocs: ExportedContextSet['documents'] = [];

  for (const doc of documents) {
    const includePdfBinary =
      doc.kind === 'pdf' &&
      doc.deliveryMode === 'gemini-file' &&
      Boolean(doc.pdfBlob && doc.pdfBlob.size > 0);
    exportedDocs.push({
      name: doc.name,
      kind: doc.kind,
      enabled: doc.enabled,
      deliveryMode: doc.deliveryMode,
      chunks: doc.chunks,
      isLikelyScan: doc.isLikelyScan,
      ...(includePdfBinary && doc.pdfBlob ? { pdfBase64: await blobToBase64(doc.pdfBlob) } : {}),
    });
  }

  const payload: ExportedContextSet = {
    version: 1,
    exportedAt: Date.now(),
    set: { name: set.name },
    documents: exportedDocs,
  };

  return JSON.stringify(payload, null, 2);
}

export function parseImportedContextSetJson(rawJson: string): ExportedContextSet {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    throw new Error('Wybrany plik nie jest poprawnym plikiem JSON.');
  }

  const candidate = parsed as Partial<ExportedContextSet>;
  if (
    !candidate ||
    candidate.version !== 1 ||
    !candidate.set?.name ||
    !Array.isArray(candidate.documents)
  ) {
    throw new Error('Nieprawidłowy format eksportu zestawu kontekstowego.');
  }

  return candidate as ExportedContextSet;
}
