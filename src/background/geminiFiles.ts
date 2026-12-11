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

async function waitForFileActive(fileName: string, apiKey: string): Promise<void> {
  for (let attempt = 0; attempt < 12; attempt += 1) {
    const res = await fetch(`${GEMINI_FILES_BASE}/${fileName}`, {
      method: 'GET',
      headers: {
        'x-goog-api-key': apiKey,
      },
    });
    if (!res.ok) {
      return;
    }
    const data = (await res.json()) as GeminiFileMeta;
    if (data.state === 'ACTIVE') {
      return;
    }
    if (data.state === 'FAILED') {
      throw new Error(`Gemini nie mogło przetworzyć pliku PDF (${fileName}).`);
    }
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }
}

export async function uploadPdfToGeminiFiles(
  blob: Blob,
  displayName: string,
  apiKey: string,
): Promise<GeminiUploadedFileRef> {
  const startRes = await fetch(GEMINI_UPLOAD_URL, {
    method: 'POST',
    headers: {
      'x-goog-api-key': apiKey,
      'X-Goog-Upload-Protocol': 'resumable',
      'X-Goog-Upload-Command': 'start',
      'X-Goog-Upload-Header-Content-Length': String(blob.size),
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
      'Content-Length': String(blob.size),
      'X-Goog-Upload-Offset': '0',
      'X-Goog-Upload-Command': 'upload, finalize',
      'Content-Type': 'application/pdf',
    },
    body: blob,
  });

  if (!uploadRes.ok) {
    throw new Error(`Błąd wysyłania PDF do Gemini File API (HTTP ${uploadRes.status}).`);
  }

  const payload = (await uploadRes.json()) as GeminiFileResponse;
  const meta = payload.file;
  if (!meta?.uri || !meta?.name) {
    throw new Error('Niepełna odpowiedź z Gemini File API po wgraniu PDF.');
  }

  if (meta.state === 'PROCESSING') {
    await waitForFileActive(meta.name, apiKey);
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
  };
}

export async function ensureGeminiFileRef(
  doc: ContextDocument,
  apiKey: string,
): Promise<GeminiUploadedFileRef | null> {
  if (doc.geminiFile && doc.geminiFile.expiresAt > Date.now() + EXPIRY_SAFETY_BUFFER_MS) {
    return doc.geminiFile;
  }

  if (!doc.pdfBlob) {
    return null;
  }

  const uploaded = await uploadPdfToGeminiFiles(doc.pdfBlob, doc.name, apiKey);
  await updateDocumentGeminiFile(doc.id, uploaded);
  return uploaded;
}
