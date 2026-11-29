import { DEFAULT_RAG_CHUNK_OVERLAP, DEFAULT_RAG_CHUNK_SIZE } from "../config.js";
import type { KnowledgeChunk, KnowledgeDocument } from "./knowledge-types.js";

export function chunkDocument(
  document: KnowledgeDocument,
  chunkSize = DEFAULT_RAG_CHUNK_SIZE,
  overlap = DEFAULT_RAG_CHUNK_OVERLAP,
): KnowledgeChunk[] {
  if (!Number.isInteger(chunkSize) || chunkSize < 1) throw new RangeError("chunkSize must be a positive integer.");
  if (!Number.isInteger(overlap) || overlap < 0 || overlap >= chunkSize) {
    throw new RangeError("overlap must be an integer from zero up to, but not including, chunkSize.");
  }

  const chunks: KnowledgeChunk[] = [];
  const paragraphs = document.content.split(/\n\s*\n/);
  let buffer = "";
  const flush = () => {
    if (!buffer.trim()) return;
    chunks.push({
      id: `${document.id}:${chunks.length}`,
      documentId: document.id,
      title: document.title,
      content: buffer.trim(),
      source: document.source,
      provenanceType: "retrieved_document",
    });
    buffer = overlap ? buffer.slice(-overlap) : "";
  };

  for (const paragraph of paragraphs) {
    const text = paragraph.trim();
    if (!text) continue;
    if (text.length > chunkSize) {
      flush();
      for (let start = 0; start < text.length; start += chunkSize - overlap) {
        chunks.push({
          id: `${document.id}:${chunks.length}`,
          documentId: document.id,
          title: document.title,
          content: text.slice(start, start + chunkSize),
          source: document.source,
          provenanceType: "retrieved_document",
        });
      }
      continue;
    }
    if (buffer.length + text.length + 2 > chunkSize) flush();
    buffer = buffer ? `${buffer}\n\n${text}` : text;
  }
  flush();
  return chunks;
}
