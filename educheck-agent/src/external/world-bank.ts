import type { AdapterResult, ExternalIndicatorRequest, WorldBankAdapter } from "./external-types.js";

// The adapter stays explicit and inert until an approved provider endpoint is configured.
export async function searchWorldBankIndicator(
  _input: ExternalIndicatorRequest,
  adapter?: WorldBankAdapter,
): Promise<AdapterResult> {
  if (!adapter) {
    return { status: "not_configured", message: "World Bank indicator adapter is not configured." };
  }
  return adapter.searchWorldBankIndicator(_input);
}
