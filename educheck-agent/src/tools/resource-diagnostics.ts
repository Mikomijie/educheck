import { z } from "zod";
import type { EduCheckProvider } from "./interfaces.js";

const requestSchema = z.object({ code: z.string().min(1), year: z.number().int() });

export async function getAvailableIndicators(
  provider: EduCheckProvider,
  input: { code: string; year: number },
) {
  return provider.getAvailableIndicators(requestSchema.parse(input));
}

export async function getResourceDiagnostics(
  provider: EduCheckProvider,
  input: { code: string; year: number },
) {
  return provider.getResourceDiagnostics(requestSchema.parse(input));
}
