import { z } from "zod";
import type { EduCheckProvider } from "./interfaces.js";

const requestSchema = z.object({
  code: z.string().min(1),
  year: z.number().int(),
  limit: z.number().int().positive().max(20),
});

export async function findSimilarProfiles(
  provider: EduCheckProvider,
  input: { code: string; year: number; limit: number },
) {
  // Similarity ranking is supplied by the app/tool; the language model only explains it.
  return provider.findSimilarProfiles(requestSchema.parse(input));
}
