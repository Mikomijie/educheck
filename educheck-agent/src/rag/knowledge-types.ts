import type { ProvenanceType } from "../schemas.js";

export interface KnowledgeDocument {
  id: string;
  title: string;
  content: string;
  source: string;
}

export interface KnowledgeChunk {
  id: string;
  documentId: string;
  title: string;
  content: string;
  source: string;
  provenanceType: Extract<ProvenanceType, "retrieved_document">;
}

export interface KnowledgeSearchResult extends KnowledgeChunk {
  score: number;
}

export interface KnowledgeRetriever {
  searchEduCheckKnowledge(input: { query: string; limit?: number }): Promise<KnowledgeSearchResult[]>;
}
