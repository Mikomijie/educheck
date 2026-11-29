import assert from "node:assert/strict";
import test from "node:test";
import {
  AgentRequestSchema,
  AgentResponseSchema,
  CountryProfileSchema,
  ScenarioContextSchema,
} from "../src/schemas.js";
import { mockCountries } from "../src/fixtures/mock-countries.js";
import { mockScenario } from "../src/fixtures/mock-scenarios.js";

test("runtime schemas accept the three synthetic profile statuses", () => {
    assert.deepEqual(mockCountries.map((profile) => CountryProfileSchema.parse(profile).dataStatus), [
      "prediction_ready",
      "partial_profile",
      "insufficient_data",
    ]);
});

test("scenario schema accepts deterministic app outputs without calculating them", () => {
    assert.equal(ScenarioContextSchema.parse(mockScenario).difference, 0.2);
});

test("insufficient-data profiles cannot carry a predicted-learning value", () => {
    const profile = structuredClone(mockCountries[2]);
    profile.learning.predictedYears = 5;
    assert.equal(CountryProfileSchema.safeParse(profile).success, false);
});

test("response schema limits follow-up questions to three", () => {
    const response = {
      answerType: "unsupported_request",
      headline: "Unsupported",
      summary: "Not available.",
      evidence: [],
      investigationPriorities: [],
      limitations: [],
      followUpQuestions: ["one", "two", "three", "four"],
      sources: [],
    };
    assert.equal(AgentResponseSchema.safeParse(response).success, false);
});

test("agent request schema rejects malformed selections and indicator identifiers", () => {
    assert.equal(AgentRequestSchema.safeParse({
      intent: "data_availability",
      query: "Is this available?",
      year: 2022.5,
      indicatorId: "madeUpIndicator",
    }).success, false);
    assert.equal(AgentRequestSchema.safeParse({
      intent: "country_explanation",
      query: "   ",
    }).success, false);
});
