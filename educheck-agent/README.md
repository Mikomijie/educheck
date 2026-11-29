# EduCheck Intelligence Agent

EduCheck is an education decision-support project that moves beyond the question of whether learners have access to school and looks more closely at whether learners remain in education, achieve meaningful learning outcomes, and have access to the conditions that support learning.

The **EduCheck Intelligence Agent** is the explanation and evidence layer of that project. It helps users understand the education data, country profiles, model results, scenarios, methodology, data sources, and limitations behind EduCheck in a clear and responsible way.

The agent is designed to explain evidence rather than invent it. It does not replace the analytical model and does not silently generate new education statistics.

---

## Live Evidence Story

The analysis behind EduCheck is available as an interactive evidence story:

**Live deployment:**  
https://educheck-evidence.vercel.app/

The evidence story takes users through the project from the original education challenge to the final modelling approach.

It explores:

- Education access
- Exclusion from education
- Lower-secondary retention and completion
- Learning-adjusted years of schooling
- Education spending
- Teacher-capacity pressure
- Digital readiness
- Economic context
- Relationships between these indicators and learning outcomes
- Predictive modelling
- Model limitations and analytical guardrails

The source code for the evidence story is included in this repository under:

`storytelling-web/`

---

## Why EduCheck Was Built

Access to education is important, but access alone does not tell the whole story.

A learner may enter school but still face challenges with progression, completion, learning quality, infrastructure, teacher capacity, or other constraints.

EduCheck therefore follows a broader evidence journey:

**Access → Exclusion → Retention → Learning → Resources → Prediction → Action**

The goal is not to claim that one indicator causes another.

Instead, EduCheck helps identify patterns, compare education conditions, highlight areas that deserve further investigation, and communicate the evidence transparently.

---

## What the EduCheck Intelligence Agent Does

The agent helps users understand information that already exists within the EduCheck evidence and analytical system.

The agent can:

- Retrieve and explain country education profiles.
- Explain available model results.
- Explain scenario results supplied by the main application.
- Explain similar-country results supplied by the application.
- Report which education indicators are available or unavailable.
- Explain where a statistic or indicator comes from.
- Provide information about data provenance.
- Explain the EduCheck methodology.
- Explain the model and its limitations.
- Describe analytical guardrails.
- Maintain limited conversation context during an interaction.
- Maintain selected application context such as the currently selected country, year, goal, or scenario.
- Validate structured requests and responses.
- Avoid presenting unavailable information as if it were known.

The aim is to make EduCheck evidence easier to understand without changing the underlying evidence.

---

## What the Agent Does Not Do

The EduCheck Intelligence Agent is not the prediction engine.

The agent does **not independently**:

- Train the EduCheck machine-learning model.
- Calculate new model predictions.
- Calculate new scenario outcomes.
- Generate new similarity rankings.
- Invent missing education statistics.
- Treat correlations as proof of causation.
- Claim that a policy will definitely produce a specific outcome.
- Guarantee future education outcomes.
- Treat screening indicators as proof of waste, inefficiency, or policy failure.
- Replace local education-system knowledge or expert judgement.

Predictions, scenario calculations, and similarity calculations remain responsibilities of the main EduCheck analytical application.

The agent's role is to explain the evidence and results supplied to it.

---

## Data Used in the EduCheck Analysis

EduCheck combines case-study education datasets with external enrichment indicators.

These data sources should be understood separately from the calculations, charts, model outputs, and other results created during the analysis.

### Case-Study Education Data

The project works with supplied case-study datasets covering areas such as:

1. Basic education access
2. Gender and education participation
3. Learning-adjusted years of schooling
4. Out-of-school children, adolescents, and youth

These datasets provide different views of the education challenge.

Because the datasets do not necessarily have identical country and year coverage, the analysis does not assume that every dataset can be combined into one complete country-year table.

Instead, datasets are matched according to the analytical question and the observations available.

---

## External Data Enrichment

The wider EduCheck analysis also uses external education and economic indicators from established international data sources.

Sources represented in the project include:

### World Bank Data Sources

World Bank education-related sources used in the analysis include indicators distributed through sources such as:

- Education Statistics / EdStats
- Human Capital Project
- Data360-distributed indicators

The education enrichment covers indicators such as:

- Out-of-school rate
- Lower-secondary completion rate
- Government expenditure on education as a percentage of GDP
- Primary pupil-to-qualified-teacher ratio
- Primary-school Internet access for pedagogical purposes

### IMF World Economic Outlook

Economic context is represented using GDP-per-capita information from the IMF World Economic Outlook data used by the analysis.

Economic indicators provide context for comparing education outcomes across different economic environments.

---

## Raw Data vs. Analytical Results

It is important to distinguish between source data and results produced during the EduCheck analysis.

### Source Data

Source data refers to observations originating from the supplied case-study datasets or external data providers.

### Derived Analytical Results

EduCheck also produces results from analysis performed on those observations.

These can include:

- Matched country-year samples
- Correlations
- Screening scores
- Model predictions
- Prediction errors
- Residuals
- Similarity results
- Model evaluation metrics
- Feature-importance results
- Charts and visualizations

These are **derived analytical outputs**, not raw observations supplied directly by the original data providers.

This distinction is important when interpreting the evidence.

---

## Correlation Is Not Causation

EduCheck deliberately distinguishes statistical relationships from causal claims.

For example, if two indicators move together, this can identify an important relationship worth investigating.

It does **not**, by itself, prove that changing one indicator will directly cause the other indicator to change.

The same principle applies to:

- Education spending
- Internet access
- Teacher capacity
- Exclusion
- Completion
- Economic capacity
- Learning outcomes

EduCheck uses these relationships as evidence for investigation and decision support rather than automatic proof of policy effectiveness.

---

## Predictive Model

The wider EduCheck analytical work includes a predictive modelling layer used to estimate learning outcomes from measurable country conditions.

The evidence story documents the model design, comparison process, holdout evaluation, results, and limitations.

The agent can explain model information that is provided to it.

The agent does not retrain or independently reproduce the predictive model during a conversation.

This separation helps keep the responsibilities clear:

- **Analytical model:** performs the underlying modelling and calculations.
- **EduCheck application:** provides data, model outputs, country context, and scenario information.
- **Intelligence agent:** retrieves and explains that information.
- **Evidence story:** communicates the analytical journey and findings.

---

## Test and Mock Data

The agent codebase contains development and testing components such as:

`src/fixtures/mock-countries.ts`

`src/fixtures/mock-scenarios.ts`

`src/tools/mock-provider.ts`

These mock or fixture components exist to support software development and automated testing.

They should **not** be interpreted as external real-world observations.

Their presence allows agent behaviour to be tested without presenting test values as real education evidence.

Real external data provenance and test fixtures are intentionally treated as separate concepts.

---

## Safety and Evidence Guardrails

EduCheck is designed to communicate uncertainty rather than hide it.

The agent follows several important principles:

### Do not invent unavailable data

If an indicator is unavailable, the agent should report that it is unavailable instead of generating a value.

### Do not turn association into causation

Statistical relationships should not automatically be described as causal relationships.

### Do not overstate predictions

A model estimate is not a guarantee of a future outcome.

### Preserve provenance

Users should be able to understand where information originates when source information is available.

### Keep analysis separate from policy claims

Analytical results can help identify areas for investigation, but they do not automatically prove that a particular intervention or policy will succeed.

### Recognize local context

Country-level quantitative evidence does not replace detailed knowledge of local education systems, communities, institutions, and implementation conditions.

---

## Project Structure

The agent is organised into separate components so that retrieval, memory, external-source handling, tools, safety rules, and knowledge can be maintained independently.

The main structure is:

    educheck-agent/
    ├── docs/
    │   ├── INTEGRATION.md
    │   ├── MEMORY.md
    │   ├── SAFETY.md
    │   └── TOOLING.md
    │
    ├── src/
    │   ├── external/
    │   ├── fixtures/
    │   ├── knowledge/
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
    ├── .env.example
    ├── .gitignore
    ├── package.json
    ├── package-lock.json
    └── tsconfig.json

### `external/`

Contains interfaces and utilities related to external information sources and source validation.

### `fixtures/`

Contains mock information used for development and testing.

### `knowledge/`

Contains documented knowledge about methodology, sources, the model, data definitions, and analytical guardrails.

### `memory/`

Manages bounded conversation and session context.

### `rag/`

Supports retrieval of relevant information from the agent's knowledge material.

### `tools/`

Contains the tools and interfaces used by the agent to retrieve and explain structured EduCheck information.

### `tests/`

Contains automated tests for important agent behaviour.

---

## Agent Documentation

Additional implementation and methodology documentation is available in:

- `docs/INTEGRATION.md`
- `docs/MEMORY.md`
- `docs/SAFETY.md`
- `docs/TOOLING.md`
- `src/knowledge/data-dictionary.md`
- `src/knowledge/guardrails.md`
- `src/knowledge/methodology.md`
- `src/knowledge/model-card.md`
- `src/knowledge/sources.md`

These documents provide more technical detail for contributors and reviewers who want to understand how the agent works internally.

---

## Running the Agent Locally

The following information is intended for developers working with the agent code.

Install project dependencies:

    npm install

Run the available test suite using the project's configured test command:

    npm test

Environment configuration should follow:

`.env.example`

Actual environment files, credentials, tokens, and secrets should not be committed to the repository.

The repository's ignore rules exclude local environment and generated dependency/build files.

---

## Repository Hygiene

Generated or local development directories should remain outside version control.

Examples include:

- `node_modules/`
- `dist/`
- `coverage/`
- `.next/`
- `.vercel/`
- Local `.env` files

The example environment configuration file, `.env.example`, can remain in version control because it documents expected configuration without containing real secrets.

---

## Current Integration Status

The EduCheck Intelligence Agent provides an explanation-oriented layer for working with EduCheck evidence, structured results, methodology, provenance, memory, and analytical guardrails.

The agent remains deliberately separated from the core model-computation layer.

This means the agent can explain predictions, scenarios, similarities, country information, and methodology when those results are supplied to it, without silently becoming a second prediction engine.

The broader production integration between the agent and the complete EduCheck application should therefore be treated separately from the agent implementation itself.

---

## Evidence Story Source

The interactive evidence storytelling application is maintained separately in:

`storytelling-web/`

The deployed version is available here:

**https://educheck-evidence.vercel.app/**

The evidence story provides a non-technical walkthrough of the problem, data, analysis, modelling approach, findings, limitations, and path toward the broader EduCheck decision-support experience.

---

## Responsible Interpretation

EduCheck is intended to support investigation and evidence-informed discussion.

The results should be interpreted as analytical evidence rather than automatic policy prescriptions.

Country-level indicators can help identify patterns and areas that deserve deeper investigation, but decisions about education systems also require local evidence, institutional knowledge, implementation context, and human judgement.

The goal of the EduCheck Intelligence Agent is therefore simple:

> Help people understand what the evidence says, where it came from, what it can support, and where its limits begin.

---

## Live Demo

Explore the EduCheck evidence story:

**https://educheck-evidence.vercel.app/**
