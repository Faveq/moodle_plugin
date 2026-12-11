import type { ContextChunk } from '../../shared/types';

export function parsePlainTextChunks(rawText: string, maxChunkChars = 3500): ContextChunk[] {
  const normalized = rawText.replace(/\r\n?/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
  if (!normalized) {
    return [];
  }

  // Split by markdown headings or blank lines into logical blocks
  const blocks = normalized
    .split(/\n(?= #{0,3}#+\s)|\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean);

  const chunks: ContextChunk[] = [];
  let buffer = '';
  let index = 1;

  const flush = () => {
    const text = buffer.trim();
    if (!text) return;
    chunks.push({
      index,
      label: `Sekcja ${index}`,
      text,
    });
    index += 1;
    buffer = '';
  };

  for (const block of blocks) {
    if (!buffer) {
      if (block.length <= maxChunkChars) {
        buffer = block;
      } else {
        // Hard-wrap oversized single paragraphs
        for (let offset = 0; offset < block.length; offset += maxChunkChars) {
          buffer = block.slice(offset, offset + maxChunkChars);
          flush();
        }
      }
      continue;
    }

    if (buffer.length + 2 + block.length <= maxChunkChars) {
      buffer = `${buffer}\n\n${block}`;
    } else {
      flush();
      if (block.length <= maxChunkChars) {
        buffer = block;
      } else {
        for (let offset = 0; offset < block.length; offset += maxChunkChars) {
          buffer = block.slice(offset, offset + maxChunkChars);
          flush();
        }
      }
    }
  }

  flush();
  return chunks;
}
