import type { EduCheckProvider } from "./interfaces.js";

export async function getModelDocumentation(provider: EduCheckProvider) {
  return provider.getModelDocumentation();
}
