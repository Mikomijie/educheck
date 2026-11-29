import type { AdapterResult, ExternalIndicatorRequest, TrustedWebAdapter } from "./external-types.js";

// Unrestricted browsing is intentionally unavailable without a concrete approved search service.
export async function searchTrustedWeb(
  _input: ExternalIndicatorRequest,
  adapter?: TrustedWebAdapter,
): Promise<AdapterResult> {
  if (!adapter) {
    return { status: "not_configured", message: "Trusted web retrieval is not configured." };
  }
  return adapter.searchTrustedWeb(_input);
}
