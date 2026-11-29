import assert from "node:assert/strict";
import test from "node:test";
import { chunkDocument } from "../src/rag/chunker.js";
import { createKnowledgeRetriever } from "../src/rag/retriever.js";

test("chunks source text and returns relevant documentation with provenance", async () => {
    const document = {
      id: "model",
      title: "Model card",
      content: "Random Forest validation used a country-grouped holdout.\n\nR squared describes explained variation.",
      source: "EduCheck model card",
    };
    assert.ok(chunkDocument(document, 60, 10).length > 1);
    const retriever = createKnowledgeRetriever([document]);
    const results = await retriever.searchEduCheckKnowledge({ query: "country holdout validation", limit: 1 });
    assert.equal(results[0]?.source, "EduCheck model card");
    assert.equal(results[0]?.provenanceType, "retrieved_document");
});

test("returns no statistical records when no documentation matches the query", async () => {
    const retriever = createKnowledgeRetriever([]);
    assert.deepEqual(await retriever.searchEduCheckKnowledge({ query: "invented country internet rate" }), []);
});
