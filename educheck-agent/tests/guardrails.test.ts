import assert from "node:assert/strict";
import test from "node:test";
import { makeAgent } from "./helpers.js";
import type { ExplanationProvider } from "../src/agent.js";
import type { AgentResponse } from "../src/schemas.js";

const unsafeProvider = (summary: string, evidence: AgentResponse["evidence"] = []): ExplanationProvider => ({
  async generate() {
    return {
      answerType: "country_explanation",
      headline: "Country explanation",
      summary,
      evidence,
      investigationPriorities: [],
      limitations: [],
      followUpQuestions: [],
      sources: [],
    };
  },
});

test("keeps unavailable internet and teacher-pressure evidence explicitly unavailable", async () => {
    const response = await makeAgent().handle({
      intent: "country_explanation",
      query: "What stands out?",
      countryCode: "TESTLAND-A",
      year: 2022,
    });
    assert.equal(response.evidence.find((item) => item.label.includes("Internet"))?.evidenceType, "unavailable");
    assert.equal(response.evidence.find((item) => item.label.includes("qualified-teacher"))?.evidenceType, "observed");
    assert.equal(response.limitations.some((item) => item.includes("Internet")), true);

    const partial = await makeAgent().handle({
      intent: "country_explanation",
      query: "What stands out?",
      countryCode: "TESTLAND-B",
      year: 2022,
    });
    assert.equal(partial.evidence.find((item) => item.label.includes("qualified-teacher"))?.evidenceType, "unavailable");
});

test("rejects spending claims framed as waste, corruption, or confirmed inefficiency", async () => {
    const agent = makeAgent({ explanationProvider: unsafeProvider("High spending proves confirmed inefficiency and corruption.") });
    await assert.rejects(agent.handle({
      intent: "country_explanation",
      query: "Explain the spending and learning gap.",
      countryCode: "TESTLAND-A",
      year: 2022,
    }), /guardrails/);
});

test("rejects an unsupported causal claim", async () => {
    const agent = makeAgent({
      explanationProvider: unsafeProvider("Higher education expenditure causes weak learning."),
    });
    await assert.rejects(agent.handle({
      intent: "country_explanation",
      query: "Explain the relationship.",
      countryCode: "TESTLAND-A",
      year: 2022,
    }), /causal/);
});

test("uses association rather than causal language in the fallback explanation", async () => {
    const response = await makeAgent().handle({
      intent: "country_explanation",
      query: "Why is learning weak?",
      countryCode: "TESTLAND-A",
      year: 2022,
    });
    assert.ok(response.summary.includes("associations do not establish causes"));
    assert.doesNotMatch(response.summary, /\b(?:rate|pressure|spending)\s+causes\b/i);
});

test("states that scenario estimates are non-causal", async () => {
    const response = await makeAgent().handle({
      intent: "scenario_explanation",
      query: "What does this scenario mean?",
      countryCode: "TESTLAND-A",
      year: 2022,
      scenario: { code: "TESTLAND-A", baselineYear: 2022, scenarioInputs: { completion: 64 } },
    });
    assert.ok(response.summary.includes("association-based exploratory estimate"));
    assert.ok(response.summary.includes("not a causal effect"));
});

test("explains R² as explained variation and never as accuracy", async () => {
    const response = await makeAgent().handle({
      intent: "model_explanation",
      query: "What does R² mean?",
    });
    assert.ok(response.summary.includes("88.2% of observed outcome variation"));
    assert.doesNotMatch(response.summary, /88\.2%\s+accur(?:acy|ate)/i);
});

test("does not invent values for unsupported statistic requests", async () => {
    const response = await makeAgent().handle({
      intent: "unsupported_request",
      query: "Give me the latest school internet percentage for a country not loaded.",
    });
    assert.deepEqual(response.evidence, []);
    assert.ok(response.summary.includes("cannot invent a statistic"));
});

test("does not produce predicted learning for an insufficient-data profile", async () => {
    const response = await makeAgent().handle({
      intent: "country_explanation",
      query: "What is the predicted learning?",
      countryCode: "TESTLAND-C",
      year: 2022,
    });
    assert.ok(response.summary.includes("No predicted learning value is available"));
    assert.equal(response.evidence.some((item) => item.label === "Predicted learning-adjusted years"), false);
});

test("rejects a provider-supplied source name absent from metadata", async () => {
    const agent = makeAgent({
      explanationProvider: {
        async generate() {
          return {
            answerType: "country_explanation",
            headline: "A profile",
            summary: "Grounded summary.",
            evidence: [],
            investigationPriorities: [],
            limitations: [],
            followUpQuestions: [],
            sources: [{ name: "Invented Source", url: null, provenanceType: "world_bank" }],
          };
        },
      },
    });
    await assert.rejects(agent.handle({
      intent: "country_explanation",
      query: "Explain this profile.",
      countryCode: "TESTLAND-A",
      year: 2022,
    }), /not in supplied metadata/);
});

test("rejects retrieved-document text used to fill a missing country statistic", async () => {
    const agent = makeAgent({
      explanationProvider: {
        async generate() {
          return {
            answerType: "data_availability",
            headline: "Internet available",
            summary: "A retrieved document implies the value.",
            evidence: [{
              label: "Primary-school Internet access for pedagogical purposes",
              value: "75%",
              evidenceType: "retrieved_document",
              source: null,
              observationYear: 2022,
            }],
            investigationPriorities: [],
            limitations: [],
            followUpQuestions: [],
            sources: [],
          };
        },
      },
    });
    await assert.rejects(agent.handle({
      intent: "data_availability",
      query: "Do we know internet access here?",
      countryCode: "TESTLAND-A",
      year: 2022,
      indicatorId: "primarySchoolsWithInternetPct",
    }), /guardrails/);
});

test("rejects a numeric country statistic not present in the selected profile or retrieval", async () => {
    const agent = makeAgent({
      explanationProvider: unsafeProvider("Primary-school Internet access is 75%."),
    });
    await assert.rejects(agent.handle({
      intent: "data_availability",
      query: "Do we know internet access here?",
      countryCode: "TESTLAND-C",
      year: 2022,
      indicatorId: "primarySchoolsWithInternetPct",
    }), /numeric claim is not grounded/);
});

test("explains only similar profiles returned by the tool", async () => {
    const response = await makeAgent().handle({
      intent: "comparison_explanation",
      query: "Which profiles are similar?",
      countryCode: "TESTLAND-A",
      year: 2022,
    });
    assert.deepEqual(response.evidence.map((item) => item.label), ["Tool-ranked match: Testland B"]);
    assert.ok(response.summary.includes("does not calculate country similarity"));
});

test("source explanations report application-returned provenance", async () => {
    const response = await makeAgent().handle({
      intent: "source_explanation",
      query: "Where does the out-of-school evidence come from?",
      indicatorIds: ["outOfSchoolRate"],
    });
    assert.equal(response.headline, "Supplied source provenance");
    assert.equal(response.evidence.length, 1);
    assert.equal(response.evidence[0]?.label, "outOfSchoolRate");
});
