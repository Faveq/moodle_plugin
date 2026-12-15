import { listDocumentsInSet } from '../shared/contextDb';
import { DEFAULT_CONTEXT_TOKEN_BUDGET } from '../shared/defaults';
import type { ContextDocument, PreparedAIContext, Settings } from '../shared/types';
import { blobToBase64, ensureGeminiFileRef } from './geminiFiles';

const MAX_INLINE_PDF_TOTAL_BYTES = 12 * 1024 * 1024;

const STOPWORDS = new Set([
  'the', 'and', 'for', 'that', 'with', 'this', 'from', 'are', 'was', 'were', 'not', 'but',
  'nie', 'tak', 'oraz', 'jest', 'jako', 'przez', 'przy', 'dla', 'ktory', 'ktora', 'ktore',
  'ktorych', 'tego', 'tej', 'tym', 'jak', 'czy', 'lub', 'albo', 'sie', 'pod', 'nad', 'bez',
  'tylko', 'moze', 'moga', 'bedzie', 'byc', 'aby', 'wiec', 'zostal', 'zostala', 'pytanie',
  'odpowiedz', 'wybierz', 'zaznacz', 'poprawna', 'poprawne', 'nastepujacych',
]);

interface FlattenedChunk {
  docOrder: number;
  chunkIndex: number;
  docName: string;
  label: string;
  text: string;
  formatted: string;
}

export function tokenizeForSearch(text: string): string[] {
  const normalized = text
    .toLowerCase()
    .replace(/ł/g, 'l')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  const rawTokens = normalized.match(/[a-z0-9]{2,}/g) ?? [];
  return rawTokens.filter((token) => !STOPWORDS.has(token));
}

function formatChunkBlock(docName: string, label: string, text: string): string {
  return `[Plik: ${docName} | ${label}]\n${text.trim()}`;
}

export function selectChunksByBm25(
  chunks: FlattenedChunk[],
  queryText: string,
  charBudget: number,
): FlattenedChunk[] {
  if (chunks.length === 0 || charBudget <= 0) {
    return [];
  }

  const queryTokens = Array.from(new Set(tokenizeForSearch(queryText)));
  if (queryTokens.length === 0) {
    const prefixSelection: FlattenedChunk[] = [];
    let usedChars = 0;
    for (const chunk of chunks) {
      if (usedChars + chunk.formatted.length + 2 > charBudget && prefixSelection.length > 0) {
        break;
      }
      prefixSelection.push(chunk);
      usedChars += chunk.formatted.length + 2;
    }
    return prefixSelection;
  }

  const docCount = chunks.length;
  const tokenizedDocs = chunks.map((chunk) =>
    tokenizeForSearch(`${chunk.docName} ${chunk.label} ${chunk.text}`),
  );
  const avgDocLen =
    tokenizedDocs.reduce((sum, tokens) => sum + tokens.length, 0) / Math.max(1, docCount);

  const termFreqs = tokenizedDocs.map((tokens) => {
    const map = new Map<string, number>();
    for (const token of tokens) {
      map.set(token, (map.get(token) ?? 0) + 1);
    }
    return map;
  });

  const docFreq = new Map<string, number>();
  for (const qToken of queryTokens) {
    let df = 0;
    for (const tfMap of termFreqs) {
      if (tfMap.has(qToken)) df += 1;
    }
    docFreq.set(qToken, df);
  }

  const k1 = 1.5;
  const b = 0.75;

  const scored = chunks.map((chunk, idx) => {
    const tfMap = termFreqs[idx];
    const docLen = tokenizedDocs[idx].length;
    let score = 0;

    for (const qToken of queryTokens) {
      const tf = tfMap.get(qToken) ?? 0;
      if (tf === 0) continue;
      const df = docFreq.get(qToken) ?? 0;
      const idf = Math.log(1 + (docCount - df + 0.5) / (df + 0.5));
      const denom = tf + k1 * (1 - b + (b * docLen) / Math.max(1, avgDocLen));
      score += idf * ((tf * (k1 + 1)) / denom);
    }

    return { chunk, score };
  });

  scored.sort((a, bItem) => {
    if (bItem.score !== a.score) return bItem.score - a.score;
    if (a.chunk.docOrder !== bItem.chunk.docOrder) return a.chunk.docOrder - bItem.chunk.docOrder;
    return a.chunk.chunkIndex - bItem.chunk.chunkIndex;
  });

  const selected: FlattenedChunk[] = [];
  let usedChars = 0;

  for (const item of scored) {
    const cost = item.chunk.formatted.length + 2;
    if (usedChars + cost > charBudget && selected.length > 0) {
      continue;
    }
    selected.push(item.chunk);
    usedChars += cost;
    if (usedChars >= charBudget) {
      break;
    }
  }

  selected.sort((a, bItem) => {
    if (a.docOrder !== bItem.docOrder) return a.docOrder - bItem.docOrder;
    return a.chunkIndex - bItem.chunkIndex;
  });

  return selected;
}

export function buildTextContextFromDocuments(
  docs: ContextDocument[],
  tokenBudget: number,
  viewportHintText?: string,
): Omit<PreparedAIContext, 'geminiFiles' | 'geminiInlineFiles'> {
  const flattened: FlattenedChunk[] = [];

  docs.forEach((doc, docOrder) => {
    for (const chunk of doc.chunks) {
      const trimmed = chunk.text.trim();
      if (!trimmed) continue;
      flattened.push({
        docOrder,
        chunkIndex: chunk.index,
        docName: doc.name,
        label: chunk.label,
        text: trimmed,
        formatted: formatChunkBlock(doc.name, chunk.label, trimmed),
      });
    }
  });

  if (flattened.length === 0) {
    return {
      textBlock: '',
      usedBm25: false,
      includedChunks: 0,
      totalChunks: 0,
    };
  }

  const charBudget = Math.max(4000, (tokenBudget || DEFAULT_CONTEXT_TOKEN_BUDGET) * 4);
  const fullText = flattened.map((c) => c.formatted).join('\n\n');

  if (fullText.length <= charBudget) {
    return {
      textBlock: `=== MATERIAŁY WYKŁADOWE (KONTEKST) ===\n${fullText}\n=== KONIEC MATERIAŁÓW WYKŁADOWYCH ===`,
      usedBm25: false,
      includedChunks: flattened.length,
      totalChunks: flattened.length,
    };
  }

  const selected = selectChunksByBm25(flattened, viewportHintText ?? '', charBudget);
  const selectedText = selected.map((c) => c.formatted).join('\n\n');

  return {
    textBlock: `=== WYBRANE FRAGMENTY MATERIAŁÓW WYKŁADOWYCH (${selected.length}/${flattened.length}) ===\n${selectedText}\n=== KONIEC MATERIAŁÓW WYKŁADOWYCH ===`,
    usedBm25: true,
    includedChunks: selected.length,
    totalChunks: flattened.length,
  };
}

export async function prepareContextForRequest(
  settings: Settings,
  viewportHintText?: string,
  forceReuploadFiles = false,
): Promise<PreparedAIContext | null> {
  if (settings.context?.enabled === false) {
    return null;
  }

  const activeSetId = settings.context?.activeSetId;
  if (!activeSetId) {
    return null;
  }

  const docs = (await listDocumentsInSet(activeSetId)).filter((doc) => doc.enabled);
  if (docs.length === 0) {
    return null;
  }

  const geminiFiles: PreparedAIContext['geminiFiles'] = [];
  const geminiInlineFiles: PreparedAIContext['geminiInlineFiles'] = [];
  const textDocs: ContextDocument[] = [];
  const canUseGeminiPdf =
    settings.provider === 'gemini' && Boolean(settings.gemini.apiKey.trim());

  let inlinePdfBytesUsed = 0;
  const emptyPdfNames: string[] = [];

  for (const doc of docs) {
    if (canUseGeminiPdf && doc.kind === 'pdf' && doc.deliveryMode === 'gemini-file') {
      const hasValidPdfBlob = Boolean(doc.pdfBlob && doc.pdfBlob.size > 0);
      if (!hasValidPdfBlob) {
        emptyPdfNames.push(doc.name);
        textDocs.push(doc);
        continue;
      }

      // Prefer inline_data for PDFs <= 12 MB raw (~16 MB base64): avoids Files API 404/propagation/48h issues
      if (inlinePdfBytesUsed + doc.pdfBlob!.size <= MAX_INLINE_PDF_TOTAL_BYTES) {
        try {
          const base64 = await blobToBase64(doc.pdfBlob!);
          if (base64.length > 0) {
            geminiInlineFiles.push({
              base64,
              mimeType: 'application/pdf',
              name: doc.name,
            });
            inlinePdfBytesUsed += doc.pdfBlob!.size;
            continue;
          }
        } catch {
          // Fallback to File API or extracted text
        }
      }

      try {
        const ref = await ensureGeminiFileRef(
          doc,
          settings.gemini.apiKey.trim(),
          forceReuploadFiles,
        );
        if (ref && ref.uri) {
          geminiFiles.push({
            uri: ref.uri,
            mimeType: ref.mimeType,
            name: doc.name,
            docId: doc.id,
          });
          continue;
        }
      } catch {
        // Fallback to extracted text chunks if File API upload fails
      }
    }
    textDocs.push(doc);
  }

  const textResult = buildTextContextFromDocuments(
    textDocs,
    settings.context.tokenBudget,
    viewportHintText,
  );

  if (!textResult.textBlock && geminiFiles.length === 0 && geminiInlineFiles.length === 0) {
    if (emptyPdfNames.length > 0) {
      throw new Error(
        `Plik PDF „${emptyPdfNames[0]}” ma puste dane binarne. Usuń go i dodaj ponownie w ustawieniach wtyczki.`,
      );
    }
    return null;
  }

  return {
    ...textResult,
    geminiFiles,
    geminiInlineFiles,
  };
}
