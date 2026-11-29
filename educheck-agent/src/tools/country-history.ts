import { z } from "zod";
import type { EduCheckProvider } from "./interfaces.js";

const requestSchema = z.object({ code: z.string().min(1) });

export async function getCountryHistory(
  provider: EduCheckProvider,
  input: { code: string },
) {
  return provider.getCountryHistory(requestSchema.parse(input));
}
