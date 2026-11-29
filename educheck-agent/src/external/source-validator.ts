import { APPROVED_EXTERNAL_HOSTS } from "../config.js";
import { ExternalIndicatorResultSchema, type ExternalIndicatorResult } from "../schemas.js";

function hostIsAllowed(url: string, approved: readonly string[]): boolean {
  try {
    const parsedUrl = new URL(url);
    if (parsedUrl.protocol !== "https:") return false;
    const hostname = parsedUrl.hostname.toLowerCase();
    return approved.some((host) => hostname === host || hostname.endsWith(`.${host}`));
  } catch {
    return false;
  }
}

export function validateExternalResult(
  input: unknown,
  expectedProvider: "world_bank" | "imf",
): ExternalIndicatorResult | null {
  const parsed = ExternalIndicatorResultSchema.safeParse(input);
  if (!parsed.success || parsed.data.provenanceType !== expectedProvider) return null;

  const approvedHosts = APPROVED_EXTERNAL_HOSTS[expectedProvider];
  if (parsed.data.sourceUrl && !hostIsAllowed(parsed.data.sourceUrl, approvedHosts)) return null;
  return parsed.data;
}

export function validateTrustedWebResult(input: unknown): ExternalIndicatorResult | null {
  const parsed = ExternalIndicatorResultSchema.safeParse(input);
  if (!parsed.success || parsed.data.provenanceType !== "unknown") return null;
  return parsed.data;
}
