import { ConversationMemory, SessionMemory } from "../src/memory/index.js";
import { createKnowledgeRetriever } from "../src/rag/index.js";
import { mockProvider } from "../src/tools/mock-provider.js";
import { createEduCheckAgent, type AgentDependencies } from "../src/agent.js";
import type { KnowledgeDocument } from "../src/rag/knowledge-types.js";

export function makeDependencies(overrides: Partial<AgentDependencies> = {}): AgentDependencies {
  const documents: KnowledgeDocument[] = [
    {
      id: "model-card",
      title: "EduCheck model card",
      content: "R² means explained variation in a fixed holdout sample, not accuracy.",
      source: "EduCheck knowledge/model-card.md",
    },
    {
      id: "data-dictionary",
      title: "EduCheck data dictionary",
      content: "A null indicator is unavailable and must not be inferred.",
      source: "EduCheck knowledge/data-dictionary.md",
    },
  ];
  return {
    tools: mockProvider,
    conversationMemory: new ConversationMemory(),
    sessionMemory: new SessionMemory(),
    knowledge: createKnowledgeRetriever(documents),
    ...overrides,
  };
}

export function makeAgent(overrides: Partial<AgentDependencies> = {}) {
  return createEduCheckAgent(makeDependencies(overrides));
}
