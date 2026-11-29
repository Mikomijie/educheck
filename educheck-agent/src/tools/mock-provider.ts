import { mockCountries } from "../fixtures/mock-countries.js";
import { mockScenario } from "../fixtures/mock-scenarios.js";
import type { CountryProfile } from "../schemas.js";
import type { EduCheckProvider } from "./interfaces.js";

const documentation = {
  modelName: "Random Forest",
  predictors: [
    "Out-of-school rate",
    "Lower-secondary completion rate",
    "Log GDP per capita",
  ],
  dataset: { observations: 313, entities: 121 },
  holdout: { trainingCountries: 96, unseenTestCountries: 25, countryOverlap: 0 },
  metrics: {
    mae: 0.65,
    rmse: 0.85,
    r2: 0.882,
    targetUnit: "learning-adjusted years",
  },
  interpretation:
    "R² = 0.882 means 88.2% of observed outcome variation was explained in the fixed holdout sample; it is not accuracy.",
  diagnosticModels:
    "Resource and Digital models are extended diagnostic layers because added indicators reduced aligned-country coverage and did not justify replacing the broader Core Model.",
};

const find = (code: string, year: number): CountryProfile | null =>
  mockCountries.find((profile) => profile.country.code === code && profile.year === year) ?? null;

export const mockProvider: EduCheckProvider = {
  async getCountryProfile({ code, year }) {
    return find(code, year);
  },
  async getCountryHistory({ code }) {
    return mockCountries.filter((profile) => profile.country.code === code);
  },
  async getScenarioComparison({ code }) {
    return code === "TESTLAND-A" ? mockScenario : null;
  },
  async getIndicatorProvenance({ indicatorIds }) {
    return indicatorIds.map((indicatorId) => {
      const entry = Object.entries(mockCountries[0]?.indicators ?? {})
        .find(([key]) => key === indicatorId)?.[1];
      return {
        indicatorId,
        source: entry?.source ?? null,
        sourceUrl: null,
        provenanceType: entry?.provenanceType ?? "unknown",
        observationYear: entry?.observationYear ?? null,
      };
    });
  },
  async getModelDocumentation() {
    return documentation;
  },
  async getAvailableIndicators({ code, year }) {
    const profile = find(code, year);
    return {
      code,
      year,
      indicators: Object.fromEntries(
        Object.entries(profile?.indicators ?? {}).map(([key, value]) => [
          key,
          { available: value.value !== null, value: value.value, unit: value.unit },
        ]),
      ),
    };
  },
  async getResourceDiagnostics({ code, year }) {
    const profile = find(code, year);
    if (!profile) {
      return {
        code,
        year,
        investigationPriorities: [],
        limitations: ["No profile is available for this country and year."],
      };
    }

    const priorities: Array<{
      title: string;
      rationale: string;
      evidence: CountryProfile["indicators"][keyof CountryProfile["indicators"]][];
    }> = [];
    if (profile.indicators.outOfSchoolRate.value !== null) {
      priorities.push({
        title: "Examine exclusion and participation barriers",
        rationale: "The supplied profile includes an observed out-of-school measure to investigate.",
        evidence: [profile.indicators.outOfSchoolRate],
      });
    }
    if (profile.indicators.lowerSecondaryCompletionRate.value !== null) {
      priorities.push({
        title: "Review lower-secondary retention",
        rationale: "The supplied profile includes a completion measure relevant to retention.",
        evidence: [profile.indicators.lowerSecondaryCompletionRate],
      });
    }

    return {
      code,
      year,
      investigationPriorities: priorities,
      limitations: Object.values(profile.indicators)
        .filter((indicator) => indicator.value === null)
        .map((indicator) => `A ${indicator.unit} indicator is unavailable in this synthetic profile.`),
    };
  },
  async findSimilarProfiles({ code, year, limit }) {
    const target = find(code, year);
    const candidates = mockCountries.filter((profile) =>
      profile.country.code !== code && profile.year === year && profile.dataStatus !== "insufficient_data",
    );
    return {
      requestedCode: code,
      year,
      matches: target
        ? candidates.slice(0, limit).map((profile) => ({
            code: profile.country.code,
            name: profile.country.name,
            similarity: 0.8,
            matchingDimensions: ["Synthetic fixture profile"],
            profile,
          }))
        : [],
    };
  },
};
