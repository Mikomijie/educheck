import type { AdapterResult, ExternalIndicatorRequest, ImfAdapter } from "./external-types.js";

export async function searchImfIndicator(
  _input: ExternalIndicatorRequest,
  adapter?: ImfAdapter,
): Promise<AdapterResult> {
  if (!adapter) {
    return { status: "not_configured", message: "IMF indicator adapter is not configured." };
  }
  return adapter.searchImfIndicator(_input);
}
