import { z } from "zod";
import type { EduCheckProvider } from "./interfaces.js";

const requestSchema = z.object({ indicatorIds: z.array(z.string().min(1)) });

export async function getIndicatorProvenance(
  provider: EduCheckProvider,
  input: { indicatorIds: string[] },
) {
  return provider.getIndicatorProvenance(requestSchema.parse(input));
}
