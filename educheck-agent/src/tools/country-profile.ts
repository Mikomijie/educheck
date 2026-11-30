import { z } from "zod";
import type { CountryProfile } from "../schemas.js";
import type { EduCheckProvider } from "./interfaces.js";

const requestSchema = z.object({ code: z.string().min(1), year: z.number().int() });

export async function getCountryProfile(
  provider: EduCheckProvider,
  input: { code: string; year: number },
): Promise<CountryProfile | null> {
  return provider.getCountryProfile(requestSchema.parse(input));
}
