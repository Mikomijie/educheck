import type { ExternalIndicatorResult, ProvenanceType } from "../schemas.js";

export interface ExternalIndicatorRequest {
  indicator: string;
  countryCode?: string;
  query?: string;
}

export type AdapterResult =
  | { status: "ok"; result: ExternalIndicatorResult }
  | { status: "not_configured"; message: string }
  | { status: "unavailable"; message: string };

export interface WorldBankAdapter {
  searchWorldBankIndicator(input: ExternalIndicatorRequest): Promise<AdapterResult>;
}

export interface ImfAdapter {
  searchImfIndicator(input: ExternalIndicatorRequest): Promise<AdapterResult>;
}

export interface TrustedWebAdapter {
  searchTrustedWeb(input: ExternalIndicatorRequest): Promise<AdapterResult>;
}

export interface AcceptedExternalEvidence extends ExternalIndicatorResult {
  provenanceType: Exclude<ProvenanceType, "internal_model" | "provided_case_study" | "scenario_engine" | "retrieved_document">;
}

export interface InternalIndicatorLookup {
  getInternalIndicator(input: ExternalIndicatorRequest): Promise<{
    label: string;
    value: number | string | null;
    unit: string;
    source: string | null;
    observationYear: number | null;
    provenanceType: ProvenanceType;
  } | null>;
}
