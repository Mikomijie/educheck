import { z } from "zod";

export const ProvenanceTypeSchema = z.enum([
  "provided_case_study",
  "world_bank",
  "imf",
  "internal_model",
  "scenario_engine",
  "retrieved_document",
  "unknown",
]);
export type ProvenanceType = z.infer<typeof ProvenanceTypeSchema>;

export const EvidenceTypeSchema = z.enum([
  "observed",
  "model_estimate",
  "scenario",
  "external_retrieval",
  "retrieved_document",
  "unavailable",
]);
export type EvidenceType = z.infer<typeof EvidenceTypeSchema>;

export const DataStatusSchema = z.enum([
  "prediction_ready",
  "partial_profile",
  "insufficient_data",
]);
export type DataStatus = z.infer<typeof DataStatusSchema>;

export const IndicatorSchema = z.object({
  value: z.number().finite().nullable(),
  unit: z.string(),
  source: z.string().nullable(),
  observationYear: z.number().int().nullable(),
  provenanceType: ProvenanceTypeSchema,
});
export type Indicator = z.infer<typeof IndicatorSchema>;

const CountryIndicatorsSchema = z.object({
  outOfSchoolRate: IndicatorSchema,
  lowerSecondaryCompletionRate: IndicatorSchema,
  gdpPerCapitaPpp: IndicatorSchema,
  educationExpenditurePctGdp: IndicatorSchema,
  pupilsPerQualifiedTeacher: IndicatorSchema,
  primarySchoolsWithInternetPct: IndicatorSchema,
});

export const CountryProfileSchema = z.object({
  country: z.object({
    code: z.string().min(1),
    name: z.string().min(1),
  }),
  year: z.number().int(),
  dataStatus: DataStatusSchema,
  indicators: CountryIndicatorsSchema,
  learning: z.object({
    predictedYears: z.number().finite().nullable(),
    observedYears: z.number().finite().nullable(),
    riskBand: z.enum(["high", "moderate", "lower"]).nullable(),
  }),
}).superRefine((profile, context) => {
  if (profile.dataStatus === "insufficient_data" && profile.learning.predictedYears !== null) {
    context.addIssue({
      code: "custom",
      path: ["learning", "predictedYears"],
      message: "An insufficient-data profile cannot contain a predicted-learning value.",
    });
  }
});
export type CountryProfile = z.infer<typeof CountryProfileSchema>;

export const ScenarioContextSchema = z.object({
  label: z.string().min(1),
  baseline: z.object({
    outOfSchoolRate: z.number().finite(),
    lowerSecondaryCompletionRate: z.number().finite(),
    gdpPerCapitaPpp: z.number().finite(),
    predictedLearningYears: z.number().finite(),
  }),
  scenario: z.object({
    outOfSchoolRate: z.number().finite(),
    lowerSecondaryCompletionRate: z.number().finite(),
    gdpPerCapitaPpp: z.number().finite(),
    predictedLearningYears: z.number().finite(),
  }),
  difference: z.number().finite(),
});
export type ScenarioContext = z.infer<typeof ScenarioContextSchema>;

export const AgentIntentSchema = z.enum([
  "country_explanation",
  "priority_guidance",
  "scenario_explanation",
  "model_explanation",
  "data_availability",
  "source_explanation",
  "comparison_explanation",
  "unsupported_request",
]);
export type AgentIntent = z.infer<typeof AgentIntentSchema>;

export const AgentRequestSchema = z.object({
  intent: AgentIntentSchema,
  query: z.string().trim().min(1),
  countryCode: z.string().min(1).optional(),
  year: z.number().int().optional(),
  currentUiState: z.object({
    selectedCountryCode: z.string().nullable().optional(),
    selectedCountryName: z.string().nullable().optional(),
    selectedYear: z.number().int().nullable().optional(),
    currentGoal: z.string().nullable().optional(),
    activeScenario: z.string().nullable().optional(),
    comparisonCountryCode: z.string().nullable().optional(),
  }).optional(),
  scenario: z.object({
    code: z.string().min(1),
    baselineYear: z.number().int(),
    scenarioInputs: z.record(z.string(), z.number().finite()),
  }).optional(),
  indicatorId: z.enum([
    "outOfSchoolRate",
    "lowerSecondaryCompletionRate",
    "gdpPerCapitaPpp",
    "educationExpenditurePctGdp",
    "pupilsPerQualifiedTeacher",
    "primarySchoolsWithInternetPct",
  ]).optional(),
  indicatorIds: z.array(z.string().min(1)).optional(),
  similarProfileLimit: z.number().int().positive().max(20).optional(),
});

export const AgentResponseSchema = z.object({
  answerType: AgentIntentSchema,
  headline: z.string(),
  summary: z.string(),
  evidence: z.array(
    z.object({
      label: z.string(),
      value: z.string(),
      evidenceType: EvidenceTypeSchema,
      source: z.string().nullable(),
      observationYear: z.number().int().nullable(),
    }),
  ),
  investigationPriorities: z.array(
    z.object({
      title: z.string(),
      rationale: z.string(),
    }),
  ),
  limitations: z.array(z.string()),
  followUpQuestions: z.array(z.string()).max(3),
  sources: z.array(
    z.object({
      name: z.string(),
      url: z.string().url().nullable(),
      provenanceType: ProvenanceTypeSchema,
    }),
  ),
});
export type AgentResponse = z.infer<typeof AgentResponseSchema>;

export const ExternalIndicatorResultSchema = z.object({
  sourceName: z.string().min(1),
  sourceUrl: z.string().url().nullable(),
  indicator: z.string().min(1),
  value: z.union([z.number().finite(), z.string()]).nullable(),
  observationYear: z.number().int().nullable(),
  retrievedAt: z.string().datetime(),
  provenanceType: z.enum(["world_bank", "imf", "unknown"]),
});
export type ExternalIndicatorResult = z.infer<
  typeof ExternalIndicatorResultSchema
>;
