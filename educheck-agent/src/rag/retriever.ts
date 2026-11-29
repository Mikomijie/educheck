import { readFile, readdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { DEFAULT_RAG_LIMIT } from "../config.js";
import { chunkDocument } from "./chunker.js";
import type {
  KnowledgeDocument,
  KnowledgeRetriever,
  KnowledgeSearchResult,
} from "./knowledge-types.js";

const TOKEN_PATTERN = /[\p{L}\p{N}]+/gu;

function tokens(text: string): string[] {
  return (text.toLocaleLowerCase().match(TOKEN_PATTERN) ?? []).filter((token) => token.length > 1);
}

export function createKnowledgeRetriever(
  documents: KnowledgeDocument[],
): KnowledgeRetriever {
  const chunks = documents.flatMap((document) => chunkDocument(document));
  return {
    async searchEduCheckKnowledge({ query, limit = DEFAULT_RAG_LIMIT }) {
      const queryTokens = [...new Set(tokens(query))];
      if (!queryTokens.length || limit <= 0) return [];
      const scored = chunks.map((chunk) => {
        const contentTokens = tokens(`${chunk.title} ${chunk.content}`);
        const frequencies = new Map<string, number>();
        for (const token of contentTokens) frequencies.set(token, (frequencies.get(token) ?? 0) + 1);
        const score = queryTokens.reduce((sum, token) => {
          const frequency = frequencies.get(token) ?? 0;
          if (!frequency) return sum;
          const inverseDocumentFrequency = Math.log(1 + chunks.length / (1 + chunks.filter(
            (candidate) => tokens(`${candidate.title} ${candidate.content}`).includes(token),
          ).length));
          return sum + (1 + Math.log(frequency)) * inverseDocumentFrequency;
        }, 0);
        return { ...chunk, score };
      });
      return scored
        .filter((result) => result.score > 0)
        .sort((left, right) => right.score - left.score)
        .slice(0, limit);
    },
  };
}

export async function loadKnowledgeDocuments(
  directory = join(dirname(fileURLToPath(import.meta.url)), "..", "knowledge"),
): Promise<KnowledgeDocument[]> {
  const names = (await readdir(directory)).filter((name) => name.endsWith(".md")).sort();
  return Promise.all(
    names.map(async (name) => {
      const content = await readFile(join(directory, name), "utf8");
      const title = content.match(/^#\s+(.+)$/m)?.[1] ?? name.replace(/\.md$/, "");
      return {
        id: name.replace(/\.md$/, ""),
        title,
        content,
        source: `EduCheck knowledge/${name}`,
      };
    }),
  );
}

let defaultRetriever: KnowledgeRetriever | undefined;

export async function searchEduCheckKnowledge(input: {
  query: string;
  limit?: number;
}): Promise<KnowledgeSearchResult[]> {
  defaultRetriever ??= createKnowledgeRetriever(await loadKnowledgeDocuments());
  return defaultRetriever.searchEduCheckKnowledge(input);
}
