import {
  AgentRequestSchema,
  AgentResponseSchema,
  type AgentIntent,
  type AgentResponse,
  type CountryProfile,
  type EvidenceType,
  type Indicator,
  type ProvenanceType,
} from "./schemas.js";
import { EDUCHECK_SYSTEM_PROMPT } from "./system-prompt.js";
import type { ControlledRetrievalOptions, EvidenceLookupResult } from "./external/index.js";
import { retrieveIndicatorEvidence } from "./external/index.js";
import type { ConversationMemory, SessionMemory, SessionStateUpdate } from "./memory/index.js";
import type { KnowledgeRetriever, KnowledgeSearchResult } from "./rag/index.js";
import {
  findSimilarProfiles,
  getAvailableIndicators,
  getCountryHistory,
  getCountryProfile,
  getIndicatorProvenance,
  getModelDocumentation,
  getResourceDiagnostics,
  getScenarioComparison,
} from "./tools/index.js";
import type {
  AvailableIndicators,
  EduCheckProvider,
  IndicatorProvenance,
  ModelDocumentation,
  ResourceDiagnostics,
  ScenarioRequest,
  SimilarProfilesResult,
} from "./tools/interfaces.js";

export interface AgentRequest {
  intent: AgentIntent;
  query: string;
  countryCode?: string;
  year?: number;
  currentUiState?: SessionStateUpdate;
  scenario?: ScenarioRequest;
  indicatorId?: keyof CountryProfile["indicators"];
  indicatorIds?: string[];
  similarProfileLimit?: number;
}

export interface ExplanationContext {
  profile: CountryProfile | null;
  modelDocumentation: ModelDocumentation | null;
  scenario: Awaited<ReturnType<typeof getScenarioComparison>> | null;
  availableIndicators: AvailableIndicators | null;
  resourceDiagnostics: ResourceDiagnostics | null;
  provenance: IndicatorProvenance[];
  similarProfiles: SimilarProfilesResult | null;
  externalEvidence: EvidenceLookupResult | null;
  knowledge: KnowledgeSearchResult[];
  recentConversation: ReturnType<ConversationMemory["getRecent"]>;
  session: ReturnType<SessionMemory["get"]>;
}

export interface ExplanationProvider {
  generate(input: {
    systemPrompt: string;
    request: AgentRequest;
    context: ExplanationContext;
  }): Promise<unknown>;
}

export interface AgentDependencies {
  tools: EduCheckProvider;
  conversationMemory: ConversationMemory;
  sessionMemory: SessionMemory;
  knowledge: KnowledgeRetriever;
  explanationProvider?: ExplanationProvider;
  externalRetrieval?: Omit<ControlledRetrievalOptions, "internal">;
}

const indicatorLabels: Record<keyof CountryProfile["indicators"], string> = {
  outOfSchoolRate: "Out-of-school rate",
  lowerSecondaryCompletionRate: "Lower-secondary completion rate",
  gdpPerCapitaPpp: "GDP per capita, constant PPP international dollars",
  educationExpenditurePctGdp: "Government expenditure on education (% GDP)",
  pupilsPerQualifiedTeacher: "Primary pupil-qualified-teacher ratio",
  primarySchoolsWithInternetPct: "Primary-school Internet access for pedagogical purposes",
};

const responseShell = (answerType: AgentIntent, headline: string, summary: string): AgentResponse => ({
  answerType,
  headline,
  summary,
  evidence: [],
  investigationPriorities: [],
  limitations: [],
  followUpQuestions: [],
  sources: [],
});

function indicatorEvidence(
  label: string,
  indicator: Indicator,
): AgentResponse["evidence"][number] {
  return {
    label,
    value: indicator.value === null ? "Unavailable" : `${indicator.value} ${indicator.unit}`.trim(),
    evidenceType: indicator.value === null ? "unavailable" : "observed",
    source: indicator.source,
    observationYear: indicator.observationYear,
  };
}

function sourceList(profile: CountryProfile | null, provenance: IndicatorProvenance[]) {
  const found = new Map<string, { name: string; url: string | null; provenanceType: ProvenanceType }>();
  const add = (name: string | null, url: string | null, provenanceType: ProvenanceType) => {
    if (name) found.set(`${name}:${url ?? ""}`, { name, url, provenanceType });
  };
  if (profile) {
    for (const indicator of Object.values(profile.indicators)) {
      add(indicator.source, null, indicator.provenanceType);
    }
  }
  for (const item of provenance) add(item.source, item.sourceUrl, item.provenanceType);
  return [...found.values()];
}

function buildFallbackResponse(
  request: AgentRequest,
  context: ExplanationContext,
): AgentResponse {
  const response = responseShell(request.intent, "", "");
  const profile = context.profile;

  if (request.intent === "unsupported_request") {
    response.headline = "That request is outside EduCheck’s evidence scope.";
    response.summary = "I can explain supplied country evidence, model documentation, provenance, or a scenario returned by the application. I cannot invent a statistic or calculate a new prediction.";
    response.limitations.push("No supplied evidence supports the requested statistic or action.");
    return response;
  }

  if (request.intent === "scenario_explanation") {
    const scenario = context.scenario;
    response.headline = scenario ? scenario.label : "Scenario evidence is unavailable.";
    response.summary = scenario
      ? `The application supplied a scenario difference of ${scenario.difference} learning-adjusted years. This is an association-based exploratory estimate, not a causal effect or a promise of a real-world outcome.`
      : "No scenario result was returned by the deterministic application, so I cannot estimate a scenario outcome.";
    if (scenario) {
      response.evidence.push({
        label: "Application-supplied scenario difference",
        value: `${scenario.difference} learning-adjusted years`,
        evidenceType: "scenario",
        source: "EduCheck scenario engine",
        observationYear: null,
      });
      response.sources.push({
        name: "EduCheck scenario engine",
        url: null,
        provenanceType: "scenario_engine",
      });
    } else {
      response.limitations.push("Scenario inputs and deterministic application output are unavailable.");
    }
    return response;
  }

  if (request.intent === "model_explanation") {
    const model = context.modelDocumentation;
    response.headline = model ? `${model.modelName} model documentation` : "Model documentation is unavailable.";
    response.summary = model
      ? `${model.interpretation} The grouped holdout tested ${model.holdout.unseenTestCountries} completely unseen countries with ${model.holdout.countryOverlap} country overlap.`
      : "No model documentation was returned by the application.";
    if (model) {
      response.evidence.push(
        { label: "MAE", value: `${model.metrics.mae} ${model.metrics.targetUnit}`, evidenceType: "retrieved_document", source: "EduCheck model documentation", observationYear: null },
        { label: "RMSE", value: `${model.metrics.rmse} ${model.metrics.targetUnit}`, evidenceType: "retrieved_document", source: "EduCheck model documentation", observationYear: null },
        { label: "R²", value: `${model.metrics.r2} — explained variation, not accuracy`, evidenceType: "retrieved_document", source: "EduCheck model documentation", observationYear: null },
      );
      response.sources.push({ name: "EduCheck model documentation", url: null, provenanceType: "retrieved_document" });
      response.limitations.push(model.diagnosticModels);
    }
    return response;
  }

  if (request.intent === "source_explanation") {
    if (context.provenance.length) {
      response.headline = "Supplied source provenance";
      response.summary = "The following source metadata was returned by the application tools. Retrieved documentation is separate from country observations.";
      for (const item of context.provenance) {
        response.evidence.push({
          label: item.indicatorId,
          value: item.source ?? "Unavailable",
          evidenceType: item.source ? "observed" : "unavailable",
          source: item.source,
          observationYear: item.observationYear,
        });
      }
      for (const item of context.provenance) {
        if (!item.source) continue;
        response.sources.push({
          name: item.source,
          url: item.sourceUrl,
          provenanceType: item.provenanceType,
        });
      }
    } else {
      response.headline = "Source provenance is unavailable.";
      response.summary = "No provenance metadata was returned for the requested indicators.";
      response.limitations.push("Source names and observation years could not be verified.");
    }
    for (const document of context.knowledge) {
      response.sources.push({
        name: document.source,
        url: null,
        provenanceType: "retrieved_document",
      });
    }
    return response;
  }

  if (!profile) {
    const external = context.externalEvidence?.status === "found" &&
      context.externalEvidence.tier !== "internal"
      ? context.externalEvidence.evidence
      : null;
    if (request.intent === "data_availability" && request.indicatorId && external?.value !== null && external) {
      response.headline = `${indicatorLabels[request.indicatorId]} was found in external retrieval`;
      response.summary = `${indicatorLabels[request.indicatorId]} is available from ${external.sourceName}; this is external retrieval, not an internal profile observation.`;
      response.evidence.push({
        label: indicatorLabels[request.indicatorId],
        value: String(external.value),
        evidenceType: "external_retrieval",
        source: external.sourceName,
        observationYear: external.observationYear,
      });
      response.sources.push({
        name: external.sourceName,
        url: external.sourceUrl,
        provenanceType: external.provenanceType,
      });
      return response;
    }
    response.headline = "Country evidence is unavailable.";
    response.summary = "No profile was returned for the selected country and year. I cannot infer missing statistics or model outputs.";
    response.limitations.push("The selected country/year has no available profile.");
    return response;
  }

  response.headline = `${profile.country.name}: ${profile.dataStatus.replaceAll("_", " ")} profile`;
  if (profile.dataStatus === "insufficient_data") {
    response.summary = "This profile has insufficient supplied evidence for a learning prediction. No predicted learning value is available.";
  } else {
    response.summary = profile.learning.predictedYears === null
      ? "The supplied profile is partial; no predicted learning value is available. The listed indicators describe evidence, not causes."
      : `The application supplies a model estimate of ${profile.learning.predictedYears} learning-adjusted years${profile.learning.observedYears === null ? "" : ` and an observed value of ${profile.learning.observedYears} years`}. These are distinct evidence types; associations do not establish causes.`;
  }

  for (const [key, indicator] of Object.entries(profile.indicators) as Array<[keyof CountryProfile["indicators"], Indicator]>) {
    response.evidence.push(indicatorEvidence(indicatorLabels[key], indicator));
    if (indicator.value === null) response.limitations.push(`${indicatorLabels[key]} is unavailable for this profile.`);
  }
  if (profile.learning.predictedYears !== null) {
    response.evidence.push({
      label: "Predicted learning-adjusted years",
      value: `${profile.learning.predictedYears}`,
      evidenceType: "model_estimate",
      source: "EduCheck Core Model",
      observationYear: profile.year,
    });
  }
  if (profile.learning.observedYears !== null) {
    response.evidence.push({
      label: "Observed learning-adjusted years",
      value: `${profile.learning.observedYears}`,
      evidenceType: "observed",
      source: null,
      observationYear: profile.year,
    });
  }

  if (request.intent === "data_availability" && request.indicatorId) {
    const indicator = profile.indicators[request.indicatorId];
    const external = context.externalEvidence?.status === "found" &&
      context.externalEvidence.tier !== "internal"
      ? context.externalEvidence.evidence
      : null;
    if (indicator.value === null && external?.value !== null && external) {
      response.headline = `${indicatorLabels[request.indicatorId]} was found in external retrieval`;
      response.summary = `${indicatorLabels[request.indicatorId]} is available from ${external.sourceName}; this is external retrieval, not an internal profile observation.`;
      response.evidence = [{
        label: indicatorLabels[request.indicatorId],
        value: String(external.value),
        evidenceType: "external_retrieval",
        source: external.sourceName,
        observationYear: external.observationYear,
      }];
      response.sources.push({
        name: external.sourceName,
        url: external.sourceUrl,
        provenanceType: external.provenanceType,
      });
    } else {
      response.headline = indicator.value === null ? `${indicatorLabels[request.indicatorId]} is unavailable` : `${indicatorLabels[request.indicatorId]} is available`;
      response.summary = indicator.value === null
        ? `${indicatorLabels[request.indicatorId]} evidence is unavailable for this profile.`
        : `${indicatorLabels[request.indicatorId]} is supplied as ${indicator.value} ${indicator.unit}.`;
      response.evidence = [indicatorEvidence(indicatorLabels[request.indicatorId], indicator)];
    }
  }

  if (request.intent === "priority_guidance" || request.intent === "country_explanation") {
    response.investigationPriorities = context.resourceDiagnostics?.investigationPriorities.map(({ title, rationale }) => ({ title, rationale })) ?? [];
    response.limitations.push(...(context.resourceDiagnostics?.limitations ?? []));
  }
  if (request.intent === "comparison_explanation") {
    const matches = context.similarProfiles?.matches ?? [];
    response.headline = matches.length ? "Tool-ranked similar profiles" : "No similar profiles were returned.";
    response.summary = matches.length
      ? "These matches and similarity values were returned by the application tool; this agent does not calculate country similarity."
      : "The application did not return similar profiles, so no comparison is available.";
    response.evidence = matches.map((match) => ({
      label: `Tool-ranked match: ${match.name}`,
      value: `Similarity ${match.similarity}; matching dimensions: ${match.matchingDimensions.join(", ")}`,
      evidenceType: "observed",
      source: "EduCheck similarity tool",
      observationYear: match.profile.year,
    }));
    if (matches.length) response.sources.push({ name: "EduCheck similarity tool", url: null, provenanceType: "internal_model" });
  }
  response.sources.push(...sourceList(profile, context.provenance));
  return response;
}

function assertGuardrails(
  response: AgentResponse,
  context: ExplanationContext,
): void {
  const text = [
    response.headline,
    response.summary,
    ...response.evidence.map((item) => `${item.label} ${item.value}`),
    ...response.investigationPriorities.flatMap((item) => [item.title, item.rationale]),
    ...response.limitations,
  ].join(" ").toLocaleLowerCase();
  const prohibited = [
    /\b(?:waste|corruption|confirmed inefficiency)\b/,
    /\bwill (?:improve|increase|reduce|produce|cause)\b/,
    /88\.2%\s+accurate/,
  ];
  const causalAction = /\b(?:causes?|caused|proves?|leads to|results in|drives?|produces?|improves?|increases?|reduces?)\b/i;
  const unsupportedCausalClaim = text.split(/[.!?]\s*/).some((sentence) => {
    const action = causalAction.exec(sentence);
    if (!action) return false;
    const beforeAction = sentence.slice(0, action.index);
    return !/\b(?:not|no|never|cannot|can't|doesn't|does not|isn't|is not)\b/i.test(beforeAction);
  });
  if (prohibited.some((pattern) => pattern.test(text)) || unsupportedCausalClaim) {
    throw new Error("Explanation rejected by EduCheck guardrails: unsupported causal, policy, or accuracy claim.");
  }

  const groundedNumbers = new Set(
    JSON.stringify({
      profile: context.profile,
      modelDocumentation: context.modelDocumentation,
      scenario: context.scenario,
      availableIndicators: context.availableIndicators,
      resourceDiagnostics: context.resourceDiagnostics,
      provenance: context.provenance,
      similarProfiles: context.similarProfiles,
      externalEvidence: context.externalEvidence?.status === "found"
        ? context.externalEvidence.evidence
        : null,
      knowledge: context.knowledge.map((item) => item.content),
      selectedYear: context.session.selectedYear,
    })
      .match(/(?<![\p{L}\p{N}])[-+]?\d+(?:,\d{3})*(?:\.\d+)?%?(?![\p{L}\p{N}])/gu)
      ?.map((value) => Number(value.replace(/,/g, "").replace(/%$/, ""))) ?? [],
  );
  const responseNumbers = text.match(
    /(?<![\p{L}\p{N}])[-+]?\d+(?:,\d{3})*(?:\.\d+)?%?(?![\p{L}\p{N}])/gu,
  ) ?? [];
  if (responseNumbers.some((value) =>
    !groundedNumbers.has(Number(value.replace(/,/g, "").replace(/%$/, ""))),
  )) {
    throw new Error("Explanation rejected by EduCheck guardrails: numeric claim is not grounded in supplied evidence.");
  }

  const allowedSources = new Set<string>();
  for (const source of context.profile ? Object.values(context.profile.indicators).map((item) => item.source) : []) {
    if (source) allowedSources.add(source);
  }
  for (const item of context.provenance) if (item.source) allowedSources.add(item.source);
  for (const item of context.knowledge) allowedSources.add(item.source);
  if (context.modelDocumentation) allowedSources.add("EduCheck model documentation");
  if (context.scenario) allowedSources.add("EduCheck scenario engine");
  if (context.similarProfiles?.matches.length) allowedSources.add("EduCheck similarity tool");
  if (context.profile && context.profile.learning.predictedYears !== null) {
    allowedSources.add("EduCheck Core Model");
  }
  const externalSource = context.externalEvidence?.status === "found" &&
    context.externalEvidence.tier !== "internal"
    ? context.externalEvidence.evidence.sourceName
    : null;
  if (externalSource) allowedSources.add(externalSource);
  for (const source of response.sources) {
    if (!allowedSources.has(source.name)) {
      throw new Error(`Explanation rejected by EduCheck guardrails: source "${source.name}" is not in supplied metadata.`);
    }
  }
  for (const item of response.evidence) {
    if (item.source && !allowedSources.has(item.source)) {
      throw new Error(`Explanation rejected by EduCheck guardrails: evidence source "${item.source}" is not in supplied metadata.`);
    }
  }

  const profile = context.profile;
  if (profile?.dataStatus === "insufficient_data" && profile.learning.predictedYears === null) {
    const predictedEvidence = response.evidence.find((item) =>
      /predicted|prediction|model estimate/i.test(item.label) &&
      item.evidenceType !== "unavailable" &&
      item.value.toLowerCase() !== "unavailable",
    );
    if (predictedEvidence) {
      throw new Error("Explanation rejected by EduCheck guardrails: insufficient profile cannot have a predicted-learning value.");
    }
  }
  if (profile) {
    for (const [key, indicator] of Object.entries(profile.indicators) as Array<[keyof CountryProfile["indicators"], Indicator]>) {
      if (indicator.value !== null) continue;
      const labelPattern = new RegExp(indicatorLabels[key].replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      const invented = response.evidence.find((item) =>
        labelPattern.test(item.label) &&
        item.evidenceType !== "unavailable" &&
        item.value.toLowerCase() !== "unavailable" &&
        !(
          context.externalEvidence?.status === "found" &&
          context.externalEvidence.tier !== "internal" &&
          item.evidenceType === "external_retrieval" &&
          item.source === context.externalEvidence.evidence.sourceName &&
          item.value === String(context.externalEvidence.evidence.value) &&
          item.observationYear === context.externalEvidence.evidence.observationYear
        ),
      );
      if (invented) {
        throw new Error(`Explanation rejected by EduCheck guardrails: unavailable indicator "${indicatorLabels[key]}" was filled in.`);
      }
    }
  }
}

function profileLookup(profile: CountryProfile | null) {
  return {
    async getInternalIndicator(input: { indicator: string }) {
      if (!profile) return null;
      const id = (Object.keys(indicatorLabels) as Array<keyof CountryProfile["indicators"]>)
        .find((key) => key === input.indicator || indicatorLabels[key] === input.indicator);
      if (!id) return null;
      const value = profile.indicators[id];
      return {
        label: indicatorLabels[id],
        value: value.value,
        unit: value.unit,
        source: value.source,
        observationYear: value.observationYear,
        provenanceType: value.provenanceType,
      };
    },
  };
}

export class EduCheckAgent {
  constructor(private readonly dependencies: AgentDependencies) {}

  async handle(input: AgentRequest): Promise<AgentResponse> {
    const request = AgentRequestSchema.parse(input);
    const currentUiState: SessionStateUpdate = {
      ...(request.countryCode !== undefined ? { selectedCountryCode: request.countryCode } : {}),
      ...(request.year !== undefined ? { selectedYear: request.year } : {}),
      ...request.currentUiState,
    };
    const session = this.dependencies.sessionMemory.resolve(currentUiState);
    const countryCode = session.selectedCountryCode;
    const year = session.selectedYear;
    if (countryCode !== null || year !== null) this.dependencies.sessionMemory.update(session);

    let profile: CountryProfile | null = null;
    if (countryCode && year !== null && request.intent !== "unsupported_request") {
      profile = await getCountryProfile(this.dependencies.tools, { code: countryCode, year });
    }

    const [
      modelDocumentation,
      scenario,
      availableIndicators,
      resourceDiagnostics,
      provenance,
      similarProfiles,
      knowledge,
    ] = await Promise.all([
      request.intent === "model_explanation" ? getModelDocumentation(this.dependencies.tools) : Promise.resolve(null),
      request.intent === "scenario_explanation" && request.scenario
        ? getScenarioComparison(this.dependencies.tools, request.scenario)
        : Promise.resolve(null),
      request.intent === "data_availability" && countryCode && year !== null
        ? getAvailableIndicators(this.dependencies.tools, { code: countryCode, year })
        : Promise.resolve(null),
      (request.intent === "priority_guidance" || request.intent === "country_explanation") && countryCode && year !== null
        ? getResourceDiagnostics(this.dependencies.tools, { code: countryCode, year })
        : Promise.resolve(null),
      request.intent === "source_explanation" && request.indicatorIds?.length
        ? getIndicatorProvenance(this.dependencies.tools, { indicatorIds: request.indicatorIds })
        : Promise.resolve([]),
      request.intent === "comparison_explanation" && countryCode && year !== null
        ? findSimilarProfiles(this.dependencies.tools, {
            code: countryCode,
            year,
            limit: request.similarProfileLimit ?? 5,
          })
        : Promise.resolve(null),
      request.intent === "model_explanation" || request.intent === "source_explanation"
        ? this.dependencies.knowledge.searchEduCheckKnowledge({ query: request.query })
        : Promise.resolve([]),
    ]);

    let externalEvidence: EvidenceLookupResult | null = null;
    if (request.intent === "data_availability" && request.indicatorId) {
      externalEvidence = await retrieveIndicatorEvidence(
        { indicator: indicatorLabels[request.indicatorId], countryCode: countryCode ?? undefined },
        {
          internal: profileLookup(profile),
          ...this.dependencies.externalRetrieval,
        },
      );
    }

    const context: ExplanationContext = {
      profile,
      modelDocumentation,
      scenario,
      availableIndicators,
      resourceDiagnostics,
      provenance,
      similarProfiles,
      externalEvidence,
      knowledge,
      recentConversation: this.dependencies.conversationMemory.getRecent(),
      session,
    };

    if (request.intent === "unsupported_request" || !this.dependencies.explanationProvider) {
      const response = buildFallbackResponse(request, context);
      assertGuardrails(response, context);
      this.dependencies.conversationMemory.add({ role: "user", content: request.query });
      this.dependencies.conversationMemory.add({ role: "assistant", content: response.summary });
      return AgentResponseSchema.parse(response);
    }

    const rawResponse = await this.dependencies.explanationProvider.generate({
      systemPrompt: EDUCHECK_SYSTEM_PROMPT,
      request,
      context,
    });
    const response = AgentResponseSchema.parse(rawResponse);
    assertGuardrails(response, context);
    this.dependencies.conversationMemory.add({ role: "user", content: request.query });
    this.dependencies.conversationMemory.add({ role: "assistant", content: response.summary });
    return response;
  }
}

export function createEduCheckAgent(dependencies: AgentDependencies): EduCheckAgent {
  return new EduCheckAgent(dependencies);
}
