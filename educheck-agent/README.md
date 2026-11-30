# EduCheck Intelligence Agent

## Evidence You Can Question, Not Just View

The EduCheck Intelligence Agent is the conversational intelligence and evidence-explanation layer of the wider EduCheck project.

While the EduCheck Evidence Story presents the project's analytical journey visually, the Intelligence Agent is designed to help users interact with and understand EduCheck evidence through questions and structured explanations.

The agent helps explain country education profiles, available indicators, analytical results, scenarios, methodology, model information, and data provenance while maintaining clear boundaries around what the evidence can and cannot establish.

---

## How This Fits Into EduCheck

EduCheck has different components with different responsibilities.

### Evidence Story

The Evidence Story communicates the overall analytical journey:

**Access → Exclusion → Retention → Learning → Resources → Prediction → Action**

It presents the data, findings, visualizations, modelling approach, and limitations in an interactive web experience.

The Evidence Story is maintained under:

`storytelling-web/`

Live deployment:

**https://educheck-evidence.vercel.app/**

### EduCheck Intelligence Agent

The Intelligence Agent is maintained under:

`educheck-agent/`

Its job is different.

Instead of presenting the complete analysis as a webpage, the agent provides a structured way to retrieve and explain EduCheck evidence.

In simple terms:

**Evidence Story → tells the story of the analysis.**

**Intelligence Agent → helps users ask questions about and understand the evidence.**

---

## Why the Agent Exists

Education data can become difficult to interpret when information comes from multiple datasets, countries, years, indicators, models, and analytical outputs.

A useful evidence system therefore needs more than data retrieval.

It also needs to explain:

- What information is available
- What information is missing
- Where the information came from
- What a model result means
- What a model result does not mean
- How indicators should be interpreted
- Whether a statement is supported by the available evidence

The EduCheck Intelligence Agent was designed to provide that explanation layer.

---

## What the Agent Can Do

The Intelligence Agent can support explanations around areas such as:

- Country education profiles
- Available education indicators
- Country history information
- Resource diagnostics
- Model documentation
- Scenario results supplied by the application
- Similar-country results supplied by the application
- Data provenance
- Methodology
- Analytical guardrails
- Missing or unavailable information

The agent also includes mechanisms for structured responses, bounded conversational memory, retrieval from its documented knowledge base, and validation of information passed through its tools.

---

## What the Agent Does Not Do

The Intelligence Agent is deliberately separated from the main analytical computation layer.

The agent does **not independently**:

- Train the EduCheck machine-learning model
- Generate the main model predictions
- Calculate new scenario outcomes
- Calculate new similarity rankings
- Invent unavailable statistics
- Guarantee future education outcomes
- Convert statistical associations into causal claims
- Determine whether a government or education system has failed
- Recommend a policy as guaranteed to succeed
- Replace local education expertise

The agent explains results provided by the EduCheck system rather than silently recreating those analytical processes itself.

---

## Evidence Guardrails

Responsible interpretation is a core part of the agent.

### Missing Data Stays Missing

If an indicator is unavailable, the agent should communicate that the information is unavailable rather than invent a replacement value.

### Association Is Not Causation

A relationship between two education indicators does not automatically prove that one caused the other.

### Predictions Are Estimates

Predictive results should be explained as estimates under particular data and modelling conditions.

They are not guarantees.

### Screening Is Not Proof of Failure

A country appearing as an investigation priority does not automatically demonstrate waste, inefficiency, or policy failure.

### Evidence Has Context

Country-level quantitative indicators cannot capture every institutional, social, economic, and local factor affecting an education system.

The agent should therefore support investigation rather than replace human judgement.

---

## Data Provenance

The wider EduCheck analysis combines supplied case-study education datasets with external enrichment data.

### Case-Study Evidence

The case-study datasets cover areas including:

- Basic education access
- Gender and education participation
- Learning-adjusted years of schooling
- Out-of-school children, adolescents, and youth

These datasets form part of the evidence base used by the broader EduCheck analysis.

### External Enrichment

The wider analysis also uses external indicators from sources represented in the project, including:

- World Bank Education Statistics / EdStats
- World Bank Human Capital Project
- World Bank Data360-distributed indicators
- IMF World Economic Outlook

These support analysis involving indicators such as:

- Out-of-school rates
- Lower-secondary completion
- Government education expenditure
- Qualified-teacher pressure
- Primary-school Internet access for pedagogical purposes
- Economic capacity

---

## Source Data and Derived Results Are Different

The agent is designed to preserve an important distinction between original observations and analytical results.

### Source Data

Source data refers to observations originating from the supplied datasets or external data providers.

### Derived Results

The wider EduCheck analysis can produce derived information such as:

- Matched samples
- Correlations
- Screening scores
- Model predictions
- Prediction errors
- Similarity results
- Model evaluation metrics
- Feature importance
- Scenario outputs

These results are analytical outputs.

They should not be represented as if they were raw observations supplied directly by an external provider.

---

## External-Source Layer

The agent codebase contains a dedicated external-source layer under:

`src/external/`

This area contains the structures used to work with external information and provenance.

The source includes components for World Bank-related information, IMF-related information, trusted-source handling, external types, and source validation.

The existence of an external-source integration does not mean that every agent response automatically performs a live external-data lookup.

External information should only be presented when it is actually available through the configured provider or supplied application context.

---

## Knowledge and Retrieval

The agent includes a knowledge layer under:

`src/knowledge/`

This contains documentation used to help explain the EduCheck system, including:

- Data definitions
- Methodology
- Model information
- Data sources
- Analytical guardrails

The retrieval layer under:

`src/rag/`

supports finding relevant information from this knowledge material when an explanation is required.

This helps keep answers grounded in documented EduCheck information rather than relying purely on generated text.

---

## Agent Tools

The agent includes structured tools for working with different types of EduCheck information.

These cover areas such as:

- Country profiles
- Country history
- Resource diagnostics
- Scenario information
- Similar profiles
- Model documentation
- Provenance

The tools provide a structured boundary between the conversational agent and the information supplied by the wider EduCheck system.

---

## Memory

The agent contains bounded memory components under:

`src/memory/`

These support conversation context and relevant session state.

The purpose of memory is to preserve useful context during an interaction without turning conversation history into a replacement for the underlying evidence.

Application context may include information such as a selected country, year, goal, or scenario when that information is provided to the agent.

---

## Mock and Test Data

The repository includes files such as:

`src/fixtures/mock-countries.ts`

`src/fixtures/mock-scenarios.ts`

and:

`src/tools/mock-provider.ts`

These are development and testing components.

Mock information is **not the same thing as real external education data**.

Mock providers and fixtures make it possible to test agent behaviour in a predictable environment without presenting test values as external observations.

This separation is intentional.

---

## Testing

The agent contains automated tests covering important parts of the implementation.

The test directory includes areas covering:

- External-source behaviour
- Guardrails
- Memory
- Knowledge retrieval
- Schema validation
- Agent tools

These tests help verify expected software behaviour.

They do not establish the real-world accuracy of the underlying education datasets or predictive model.

---

## Project Structure

    educheck-agent/
    │
    ├── docs/
    │   ├── INTEGRATION.md
    │   ├── MEMORY.md
    │   ├── SAFETY.md
    │   └── TOOLING.md
    │
    ├── src/
    │   ├── external/
    │   │   ├── external-types.ts
    │   │   ├── imf.ts
    │   │   ├── source-validator.ts
    │   │   ├── trusted-web.ts
    │   │   └── world-bank.ts
    │   │
    │   ├── fixtures/
    │   │   ├── mock-countries.ts
    │   │   └── mock-scenarios.ts
    │   │
    │   ├── knowledge/
    │   │   ├── data-dictionary.md
    │   │   ├── guardrails.md
    │   │   ├── methodology.md
    │   │   ├── model-card.md
    │   │   └── sources.md
    │   │
    │   ├── memory/
    │   ├── rag/
    │   ├── tools/
    │   ├── agent.ts
    │   ├── config.ts
    │   ├── schemas.ts
    │   ├── system-prompt.ts
    │   └── index.ts
    │
    ├── tests/
    │   ├── external.test.ts
    │   ├── guardrails.test.ts
    │   ├── memory.test.ts
    │   ├── rag.test.ts
    │   ├── schemas.test.ts
    │   └── tools.test.ts
    │
    ├── .env.example
    ├── .gitignore
    ├── package.json
    ├── package-lock.json
    ├── README.md
    └── tsconfig.json

---

## Technical Documentation

More detailed information is available in:

- `docs/INTEGRATION.md` — integration documentation
- `docs/MEMORY.md` — memory behaviour
- `docs/SAFETY.md` — safety and evidence boundaries
- `docs/TOOLING.md` — agent tools
- `src/knowledge/data-dictionary.md` — data definitions
- `src/knowledge/methodology.md` — analytical methodology
- `src/knowledge/model-card.md` — model information
- `src/knowledge/sources.md` — source documentation
- `src/knowledge/guardrails.md` — interpretation guardrails

---

## Local Development

Install dependencies:

    npm install

Run the project's configured tests:

    npm test

Environment configuration should follow the example provided in:

`.env.example`

Real credentials, tokens, API keys, and local `.env` files should not be committed to the repository.

Generated development files such as `node_modules/`, `dist/`, and `coverage/` are also excluded from version control.

---

## Current Scope

The EduCheck Intelligence Agent is currently an explanation and retrieval layer for the wider EduCheck system.

It provides the architecture for:

**Evidence → Retrieval → Explanation → Responsible Interpretation**

The agent should not be described as the component that creates EduCheck's core predictive analysis.

Instead, the agent sits between structured EduCheck evidence and the user, making that evidence easier to question, understand, trace, and interpret.

---

## Related EduCheck Evidence Story

To explore the analytical journey visually, visit:

**https://educheck-evidence.vercel.app/**

The Evidence Story explains how EduCheck moved from questions about education access toward exclusion, retention, learning, resources, modelling, and decision support.

The two components work toward the same goal from different directions:

> **The Evidence Story shows the journey. The Intelligence Agent helps explain the evidence behind it.**
