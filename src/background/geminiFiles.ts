import { updateDocumentGeminiFile } from '../shared/contextDb';
import type { ContextDocument, GeminiUploadedFileRef } from '../shared/types';

const GEMINI_UPLOAD_URL = 'https://generativelanguage.googleapis.com/upload/v1beta/files';
const GEMINI_FILES_BASE = 'https://generativelanguage.googleapis.com/v1beta';
const EXPIRY_SAFETY_BUFFER_MS = 5 * 60 * 1000;

interface GeminiFileMeta {
  name?: string;
  uri?: string;
  mimeType?: string;
  expirationTime?: string;
  state?: string;
}

interface GeminiFileResponse {
  file?: GeminiFileMeta;
}

export function fingerprintApiKey(apiKey: string): string {
  const trimmed = apiKey.trim();
  if (trimmed.length <= 8) return trimmed;
  return `${trimmed.slice(0, 4)}...${trimmed.slice(-4)}:${trimmed.length}`;
}

export async function blobToBase64(blob: Blob): Promise<string> {
  const bytes = new Uint8Array(await blob.arrayBuffer());
  const parts: string[] = [];
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    parts.push(String.fromCharCode(...bytes.subarray(i, i + chunkSize)));
  }
  return btoa(parts.join(''));
}

async function waitForFileActive(fileName: string, apiKey: string): Promise<boolean> {
  for (let attempt = 0; attempt < 15; attempt += 1) {
    const res = await fetch(`${GEMINI_FILES_BASE}/${fileName}`, {
      method: 'GET',
      headers: {
        'x-goog-api-key': apiKey,
      },
    });
    if (res.ok) {
      const data = (await res.json()) as GeminiFileMeta;
      if (data.state === 'ACTIVE') {
        return true;
      }
      if (data.state === 'FAILED') {
        throw new Error(`Gemini nie mogło przetworzyć pliku PDF (${fileName}).`);
      }
    }
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }
  return false;
}

export async function uploadPdfToGeminiFiles(
  blob: Blob,
  displayName: string,
  apiKey: string,
): Promise<GeminiUploadedFileRef> {
  const buffer = await blob.arrayBuffer();
  if (buffer.byteLength === 0) {
    throw new Error(`Plik PDF (${displayName}) jest pusty.`);
  }

  const startRes = await fetch(GEMINI_UPLOAD_URL, {
    method: 'POST',
    headers: {
      'x-goog-api-key': apiKey,
      'X-Goog-Upload-Protocol': 'resumable',
      'X-Goog-Upload-Command': 'start',
      'X-Goog-Upload-Header-Content-Length': String(buffer.byteLength),
      'X-Goog-Upload-Header-Content-Type': 'application/pdf',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      file: { display_name: displayName },
    }),
  });

  if (!startRes.ok) {
    throw new Error(`Błąd inicjalizacji uploadu PDF do Gemini (HTTP ${startRes.status}).`);
  }

  const uploadUrl = startRes.headers.get('x-goog-upload-url');
  if (!uploadUrl) {
    throw new Error('Gemini File API nie zwróciło adresu uploadu.');
  }

  const uploadRes = await fetch(uploadUrl, {
    method: 'POST',
    headers: {
      'x-goog-api-key': apiKey,
      'X-Goog-Upload-Offset': '0',
      'X-Goog-Upload-Command': 'upload, finalize',
      'Content-Type': 'application/pdf',
    },
    body: buffer,
  });

  if (!uploadRes.ok) {
    throw new Error(`Błąd wysyłania PDF do Gemini File API (HTTP ${uploadRes.status}).`);
  }

  const payload = (await uploadRes.json()) as GeminiFileResponse;
  const meta = payload.file;
  if (!meta?.uri || !meta?.name) {
    throw new Error('Niepełna odpowiedź z Gemini File API po wgraniu PDF.');
  }

  // Always verify file is propagated and ACTIVE before generateContent
  const isReady = await waitForFileActive(meta.name, apiKey);
  if (!isReady) {
    throw new Error(`Plik PDF (${displayName}) nie osiągnął statusu ACTIVE w Gemini File API.`);
  }

  const parsedExpiry = meta.expirationTime ? Date.parse(meta.expirationTime) : Number.NaN;
  const expiresAt = Number.isFinite(parsedExpiry)
    ? parsedExpiry
    : Date.now() + 47 * 60 * 60 * 1000;

  return {
    uri: meta.uri,
    name: meta.name,
    mimeType: meta.mimeType || 'application/pdf',
    expiresAt,
    apiKeyFingerprint: fingerprintApiKey(apiKey),
  };
}

export async function ensureGeminiFileRef(
  doc: ContextDocument,
  apiKey: string,
  forceReupload = false,
): Promise<GeminiUploadedFileRef | null> {
  const currentFingerprint = fingerprintApiKey(apiKey);
  const cached = doc.geminiFile;

  if (
    !forceReupload &&
    cached &&
    cached.expiresAt > Date.now() + EXPIRY_SAFETY_BUFFER_MS &&
    cached.apiKeyFingerprint === currentFingerprint
  ) {
    return cached;
  }

  if (!doc.pdfBlob || doc.pdfBlob.size === 0) {
    return null;
  }

  const uploaded = await uploadPdfToGeminiFiles(doc.pdfBlob, doc.name, apiKey);
  await updateDocumentGeminiFile(doc.id, uploaded);
  return uploaded;
}

export async function clearDocumentGeminiFile(docId: string): Promise<void> {
  await updateDocumentGeminiFile(docId, undefined);
}
