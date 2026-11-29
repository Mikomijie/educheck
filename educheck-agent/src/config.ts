export const DEFAULT_MAX_CONVERSATION_TURNS = 12;
export const DEFAULT_RAG_CHUNK_SIZE = 900;
export const DEFAULT_RAG_CHUNK_OVERLAP = 120;
export const DEFAULT_RAG_LIMIT = 4;

export const APPROVED_EXTERNAL_HOSTS = {
  world_bank: ["worldbank.org", "data360.worldbank.org"],
  imf: ["imf.org"],
} as const;

export const INDICATOR_NAMES = {
  outOfSchoolRate: "Out-of-school rate",
  lowerSecondaryCompletionRate: "Lower-secondary completion rate",
  gdpPerCapitaPpp: "GDP per capita, constant PPP international dollars",
  educationExpenditurePctGdp: "Government expenditure on education (% GDP)",
  pupilsPerQualifiedTeacher: "Primary pupil-qualified-teacher ratio",
  primarySchoolsWithInternetPct:
    "Primary-school Internet access for pedagogical purposes",
} as const;
