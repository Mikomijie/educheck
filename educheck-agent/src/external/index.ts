import type { ProvenanceType } from "../schemas.js";
import { searchImfIndicator } from "./imf.js";
import { validateExternalResult, validateTrustedWebResult } from "./source-validator.js";
import type {
  AcceptedExternalEvidence,
  AdapterResult,
  ExternalIndicatorRequest,
  ImfAdapter,
  InternalIndicatorLookup,
  TrustedWebAdapter,
  WorldBankAdapter,
} from "./external-types.js";
import { searchTrustedWeb } from "./trusted-web.js";
import { searchWorldBankIndicator } from "./world-bank.js";

export * from "./external-types.js";
export * from "./source-validator.js";
export { searchImfIndicator } from "./imf.js";
export { searchTrustedWeb } from "./trusted-web.js";
export { searchWorldBankIndicator } from "./world-bank.js";

export type EvidenceLookupResult =
  | { status: "found"; tier: "internal"; evidence: InternalEvidence }
  | { status: "found"; tier: "world_bank" | "imf" | "trusted_web"; evidence: AcceptedExternalEvidence }
  | { status: "unavailable"; reason: string };

export interface InternalEvidence {
  label: string;
  value: number | string | null;
  unit: string;
  source: string | null;
  observationYear: number | null;
  provenanceType: ProvenanceType;
}

export interface ControlledRetrievalOptions {
  internal: InternalIndicatorLookup;
  worldBank?: WorldBankAdapter;
  imf?: ImfAdapter;
  trustedWeb?: TrustedWebAdapter;
}

async function externalResult(
  call: () => Promise<AdapterResult>,
  provider: "world_bank" | "imf",
): Promise<AcceptedExternalEvidence | null> {
  const response = await call();
  if (response.status !== "ok") return null;
  return validateExternalResult(response.result, provider) ?? null;
}

export async function retrieveIndicatorEvidence(
  input: ExternalIndicatorRequest,
  options: ControlledRetrievalOptions,
): Promise<EvidenceLookupResult> {
  // Internal evidence has priority; external retrieval is fallback, never a replacement for model output.
  const internal = await options.internal.getInternalIndicator(input);
  if (internal?.value !== null && internal !== null) {
    return { status: "found", tier: "internal", evidence: internal };
  }

  const worldBankResult = await externalResult(
    () => searchWorldBankIndicator(input, options.worldBank),
    "world_bank",
  );
  if (worldBankResult?.value !== null && worldBankResult) {
    return { status: "found", tier: "world_bank", evidence: worldBankResult };
  }

  const imfResult = await externalResult(() => searchImfIndicator(input, options.imf), "imf");
  if (imfResult?.value !== null && imfResult) {
    return { status: "found", tier: "imf", evidence: imfResult };
  }

  const webResponse = await searchTrustedWeb(input, options.trustedWeb);
  if (webResponse.status === "ok") {
    const webResult = validateTrustedWebResult(webResponse.result);
    if (webResult?.value !== null && webResult) {
      return { status: "found", tier: "trusted_web", evidence: webResult };
    }
  }

  return { status: "unavailable", reason: "No internal or approved external evidence is available." };
}
