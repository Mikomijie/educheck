import type {
  CountryProfile,
  Indicator,
  ScenarioContext,
} from "../schemas.js";

export interface CountryHistoryRequest {
  code: string;
}

export interface ScenarioRequest {
  code: string;
  baselineYear: number;
  scenarioInputs: Record<string, number>;
}

export interface IndicatorProvenance {
  indicatorId: string;
  source: string | null;
  sourceUrl: string | null;
  provenanceType: Indicator["provenanceType"];
  observationYear: number | null;
}

export interface ModelDocumentation {
  modelName: string;
  predictors: string[];
  dataset: { observations: number; entities: number };
  holdout: { trainingCountries: number; unseenTestCountries: number; countryOverlap: number };
  metrics: { mae: number; rmse: number; r2: number; targetUnit: string };
  interpretation: string;
  diagnosticModels: string;
}

export interface AvailableIndicators {
  code: string;
  year: number;
  indicators: Record<string, { available: boolean; value: number | null; unit: string }>;
}

export interface ResourceDiagnostics {
  code: string;
  year: number;
  investigationPriorities: Array<{ title: string; rationale: string; evidence: Indicator[] }>;
  limitations: string[];
}

export interface SimilarProfile {
  code: string;
  name: string;
  similarity: number;
  matchingDimensions: string[];
  profile: CountryProfile;
}

export interface SimilarProfilesResult {
  requestedCode: string;
  year: number;
  matches: SimilarProfile[];
}

export interface EduCheckProvider {
  getCountryProfile(input: { code: string; year: number }): Promise<CountryProfile | null>;
  getCountryHistory(input: CountryHistoryRequest): Promise<CountryProfile[]>;
  getScenarioComparison(input: ScenarioRequest): Promise<ScenarioContext | null>;
  getIndicatorProvenance(input: { indicatorIds: string[] }): Promise<IndicatorProvenance[]>;
  getModelDocumentation(): Promise<ModelDocumentation>;
  getAvailableIndicators(input: { code: string; year: number }): Promise<AvailableIndicators>;
  getResourceDiagnostics(input: { code: string; year: number }): Promise<ResourceDiagnostics>;
  findSimilarProfiles(input: { code: string; year: number; limit: number }): Promise<SimilarProfilesResult>;
}
