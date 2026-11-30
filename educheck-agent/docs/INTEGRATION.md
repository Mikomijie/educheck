# Main application integration

This module is an explanation engine called by the main EduCheck application. It does not own the globe, profile screens, filters, scenario controls, predictive model, or chat UI.

## Ownership

| Main application owns | Intelligence agent owns |
| --- | --- |
| Globe and selected country/year | Grounded explanations for supplied evidence |
| Country profile calculations and data joins | Internal-tool interfaces and evidence typing |
| Numerical predictions and scenario outputs | Non-causal explanations of those outputs |
| Similarity computation/ranking | Explanations of tool-returned matches |
| Chat and structured evidence rendering | Guardrails, local knowledge retrieval, bounded memory |

The model must never calculate predictions, scenario differences, or similar-country rankings. Replace the mock provider with app service calls; preserve the interfaces in `src/tools/interfaces.ts`.

## Request shape

The exact exported request contract is:

```ts
interface AgentRequest {
  intent:
    | "country_explanation"
    | "priority_guidance"
    | "scenario_explanation"
    | "model_explanation"
    | "data_availability"
    | "source_explanation"
    | "comparison_explanation"
    | "unsupported_request";
  query: string;
  countryCode?: string;
  year?: number;
  currentUiState?: {
    selectedCountryCode?: string | null;
    selectedCountryName?: string | null;
    selectedYear?: number | null;
    currentGoal?: string | null;
    activeScenario?: string | null;
    comparisonCountryCode?: string | null;
  };
  scenario?: {
    code: string;
    baselineYear: number;
    scenarioInputs: Record<string, number>;
  };
  indicatorId?: keyof CountryProfile["indicators"];
  indicatorIds?: string[];
  similarProfileLimit?: number;
}
```

`countryCode` and `year` are convenient call-level current selections. When `currentUiState` contains either field, that value takes precedence, including explicit `null` to clear a selection. The resolved current state overrides session memory.

## CountryProfile example

This illustrates shape only; the values below are synthetic and must not be used as live country data.

```ts
const profile: CountryProfile = {
  country: { code: "TESTLAND-A", name: "Testland A" },
  year: 2022,
  dataStatus: "partial_profile",
  indicators: {
    outOfSchoolRate: {
      value: null, unit: "%", source: null, observationYear: null,
      provenanceType: "unknown",
    },
    lowerSecondaryCompletionRate: {
      value: 61, unit: "%", source: "Application metadata source",
      observationYear: 2022, provenanceType: "provided_case_study",
    },
    gdpPerCapitaPpp: {
      value: null, unit: "constant PPP international dollars", source: null,
      observationYear: null, provenanceType: "unknown",
    },
    educationExpenditurePctGdp: {
      value: null, unit: "% GDP", source: null, observationYear: null,
      provenanceType: "unknown",
    },
    pupilsPerQualifiedTeacher: {
      value: null, unit: "pupils per qualified teacher", source: null,
      observationYear: null, provenanceType: "unknown",
    },
    primarySchoolsWithInternetPct: {
      value: null, unit: "%", source: null, observationYear: null,
      provenanceType: "unknown",
    },
  },
  learning: { predictedYears: null, observedYears: null, riskBand: null },
};
```

## ScenarioContext example

The application supplies the deterministic output; the agent only explains it.

```ts
const scenario: ScenarioContext = {
  label: "Exploratory scenario",
  baseline: {
    outOfSchoolRate: 12,
    lowerSecondaryCompletionRate: 61,
    gdpPerCapitaPpp: 8200,
    predictedLearningYears: 6.2,
  },
  scenario: {
    outOfSchoolRate: 10,
    lowerSecondaryCompletionRate: 64,
    gdpPerCapitaPpp: 8200,
    predictedLearningYears: 6.4,
  },
  difference: 0.2,
};
```

Values here are shape examples, not real country evidence.

## Response shape

`AgentResponseSchema` validates this exported shape:

```ts
interface AgentResponse {
  answerType: AgentIntent;
  headline: string;
  summary: string;
  evidence: Array<{
    label: string;
    value: string;
    evidenceType:
      | "observed"
      | "model_estimate"
      | "scenario"
      | "external_retrieval"
      | "retrieved_document"
      | "unavailable";
    source: string | null;
    observationYear: number | null;
  }>;
  investigationPriorities: Array<{ title: string; rationale: string }>;
  limitations: string[];
  followUpQuestions: string[]; // Maximum three.
  sources: Array<{
    name: string;
    url: string | null;
    provenanceType:
      | "provided_case_study"
      | "world_bank"
      | "imf"
      | "internal_model"
      | "scenario_engine"
      | "retrieved_document"
      | "unknown";
  }>;
}
```

## Construct and invoke the service

```ts
import {
  ConversationMemory,
  EduCheckAgent,
  SessionMemory,
  loadKnowledgeDocuments,
  createKnowledgeRetriever,
} from "educheck-intelligence-agent";

const agent = new EduCheckAgent({
  tools: applicationTools, // implements EduCheckProvider
  conversationMemory: new ConversationMemory(12),
  sessionMemory: new SessionMemory(),
  knowledge: createKnowledgeRetriever(await loadKnowledgeDocuments()),
  explanationProvider, // app-owned provider adapter; no provider SDK is required here
});

const response = await agent.handle({
  intent: "country_explanation",
  query: "What stands out?",
  currentUiState: {
    selectedCountryCode: globeSelection.code,
    selectedCountryName: globeSelection.name,
    selectedYear: yearFilter,
  },
});
```

Call the agent from a server-side service/API boundary when a provider requires a secret. Do not send API keys to browser code.

## Replace mock tools

Implement `EduCheckProvider` with the app’s actual profile, history, scenario, provenance, documentation, availability, diagnostic, and similarity functions. Then inject it as `tools`. The app adapter must:

1. Use the actual globe-selected country and year.
2. Return `null` for absent values and preserve source/year metadata.
3. Return only application-computed predictions, differences, and similar-profile matches.
4. Keep country/year joins and metric calculations outside the LLM.
5. Preserve source identifiers and source URLs when available.

`src/tools/mock-provider.ts` is an interface example only. Its values and rankings are synthetic.

## Pass selected country/year

Send current selected state on every turn rather than relying on session memory:

```ts
currentUiState: {
  selectedCountryCode: selectedCountry?.code ?? null,
  selectedCountryName: selectedCountry?.name ?? null,
  selectedYear: yearFilter ?? null,
}
```

An explicit `null` clears remembered state. Never let a prior chat turn silently switch the country or year shown by the UI.

## Pass scenario output

Pass the user's scenario controls as `AgentRequest.scenario`. The injected `EduCheckProvider.getScenarioComparison` must call the application's deterministic scenario function and return its exact baseline, scenario, and `difference` result as `ScenarioContext`. The agent will not run the model or derive a new difference. If the app returns no result, the response will state that it is unavailable.

## Render structured evidence

Render `headline` and `summary` as the response text. Render each `evidence` item with its `evidenceType`, `source`, and `observationYear` visible. Keep `limitations` and `investigationPriorities` distinct from evidence, and render `sources` as source links only when `url` is non-null. Treat `"Unavailable"`/`evidenceType: "unavailable"` as missing, not as zero.

## Errors and missing data

- Parse profile and scenario objects with the exported Zod schemas before calling the agent.
- Catch and log provider/tool failures at the server boundary; return an explicit service error to the chat UI rather than a success-shaped empty answer.
- `AgentResponseSchema` validation failures and guardrail rejections are errors; do not silently display unvalidated model output.
- A `null` indicator remains unavailable. RAG documentation cannot fill a country statistic.
- External retrieval runs only after internal data is absent and only through configured approved adapters. If no approved result exists, return unavailable.
- Avoid retry loops on malformed model responses; surface the validation error and retain the user's current UI selection.
