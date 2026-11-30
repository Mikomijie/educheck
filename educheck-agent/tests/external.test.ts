import assert from "node:assert/strict";
import test from "node:test";
import { retrieveIndicatorEvidence } from "../src/external/index.js";
import { validateExternalResult } from "../src/external/source-validator.js";
import { makeAgent } from "./helpers.js";
import type { ExternalIndicatorResult } from "../src/schemas.js";

const result = (overrides: Partial<ExternalIndicatorResult> = {}): ExternalIndicatorResult => ({
  sourceName: "World Bank EdStats",
  sourceUrl: "https://api.worldbank.org/v2/indicator/example",
  indicator: "Out-of-school rate",
  value: 12,
  observationYear: 2020,
  retrievedAt: new Date().toISOString(),
  provenanceType: "world_bank",
  ...overrides,
});

test("unconfigured provider returns a clear not-configured status", async () => {
  const { searchWorldBankIndicator } = await import("../src/external/world-bank.js");
  assert.equal((await searchWorldBankIndicator({ indicator: "Out-of-school rate" })).status, "not_configured");
});

test("internal evidence is checked before calling external providers", async () => {
    let worldBankCalls = 0;
    const response = await retrieveIndicatorEvidence(
      { indicator: "Out-of-school rate", countryCode: "TESTLAND-A" },
      {
        internal: {
          async getInternalIndicator() {
            return {
              label: "Out-of-school rate",
              value: 12,
              unit: "%",
              source: "Internal metadata source",
              observationYear: 2022,
              provenanceType: "provided_case_study",
            };
          },
        },
        worldBank: {
          async searchWorldBankIndicator() {
            worldBankCalls += 1;
            return { status: "unavailable" as const, message: "Should not run." };
          },
        },
      },
    );
    assert.equal(response.status, "found");
    if (response.status === "found") assert.equal(response.tier, "internal");
    assert.equal(worldBankCalls, 0);
});

test("rejects external results with mismatched provider provenance or unapproved hosts", () => {
  assert.equal(validateExternalResult(result({ provenanceType: "imf" }), "world_bank"), null);
  assert.equal(validateExternalResult(result({ sourceUrl: "https://example.com/data" }), "world_bank"), null);
  assert.equal(validateExternalResult(result({ sourceUrl: "http://api.worldbank.org/v2/data" }), "world_bank"), null);
});

test("accepts provider metadata only when it matches its adapter", () => {
  assert.equal(validateExternalResult(result(), "world_bank")?.sourceName, "World Bank EdStats");
});

test("falls through unavailable internal data to approved provider evidence", async () => {
    const response = await retrieveIndicatorEvidence(
      { indicator: "Out-of-school rate" },
      {
        internal: { async getInternalIndicator() { return { label: "Out-of-school rate", value: null, unit: "%", source: null, observationYear: null, provenanceType: "unknown" }; } },
        worldBank: {
          async searchWorldBankIndicator() {
            return { status: "ok", result: result() };
          },
        },
      },
    );
    assert.equal(response.status, "found");
    if (response.status === "found") assert.equal(response.tier, "world_bank");
});

test("agent identifies a valid external fallback as external retrieval", async () => {
  const agent = makeAgent({
    externalRetrieval: {
      worldBank: {
        async searchWorldBankIndicator() {
          return { status: "ok", result: result() };
        },
      },
    },
  });
  const response = await agent.handle({
    intent: "data_availability",
    query: "Do we know internet access here?",
    countryCode: "TESTLAND-C",
    year: 2022,
    indicatorId: "primarySchoolsWithInternetPct",
  });
  assert.equal(response.evidence[0]?.evidenceType, "external_retrieval");
  assert.equal(response.evidence[0]?.source, "World Bank EdStats");
});
