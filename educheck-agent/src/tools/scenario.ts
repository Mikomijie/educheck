import { z } from "zod";
import type { ScenarioContext } from "../schemas.js";
import type { EduCheckProvider } from "./interfaces.js";

const requestSchema = z.object({
  code: z.string().min(1),
  baselineYear: z.number().int(),
  scenarioInputs: z.record(z.string(), z.number().finite()),
});

export async function getScenarioComparison(
  provider: EduCheckProvider,
  input: { code: string; baselineYear: number; scenarioInputs: Record<string, number> },
): Promise<ScenarioContext | null> {
  // The deterministic application owns both prediction and scenario difference.
  return provider.getScenarioComparison(requestSchema.parse(input));
}
