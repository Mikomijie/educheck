# EduCheck Evidence Story

## Beyond Access. Into Outcomes.

The EduCheck Evidence Story is the public-facing, interactive storytelling experience for the EduCheck education analysis.

It translates the project's data analysis, findings, modelling approach, and limitations into a visual journey that can be understood by both technical and non-technical audiences.

**Live deployment:**  
https://educheck-evidence.vercel.app/

---

## What Is This?

Education access has expanded around the world, but getting learners into school is only the beginning.

The EduCheck Evidence Story investigates a broader question:

> Are learners entering education, remaining in the system, achieving meaningful learning outcomes, and benefiting from the conditions that can support those outcomes?

The story follows the evidence across several connected areas:

**Access → Exclusion → Retention → Learning → Resources → Prediction → Action**

Rather than presenting a collection of disconnected charts, the site explains how the investigation developed, what the data revealed, why additional indicators were introduced, how the predictive modelling was evaluated, and where the limitations of the analysis begin.

---

## Live Evidence Story

The deployed storytelling experience is available at:

**https://educheck-evidence.vercel.app/**

The website is designed as the evidence and communication layer of the wider EduCheck project.

It is separate from the EduCheck Intelligence Agent.

---

## What the Story Explores

### 1. Education Access

The investigation begins with access to formal education.

The analysis looks at how education exposure has changed while recognising that access alone does not demonstrate that learners remain in school or achieve strong learning outcomes.

### 2. Participation

Gender-enrolment information provides an additional view of participation across different levels of education.

This is used as supporting context rather than as the central intervention question.

### 3. Exclusion

Out-of-school data is used to examine where children, adolescents, and youth remain outside the education system.

The analysis considers both progress over time and the continuing burden of educational exclusion.

### 4. Retention

Access is not sufficient if learners do not progress through the education system.

Lower-secondary completion is therefore used as an important indicator of retention and progression.

### 5. Learning

Learning-adjusted years of schooling provide the main learning-outcome perspective used in the evidence story.

This helps distinguish the number of years associated with schooling from the amount of effective learning represented in the analysis.

### 6. Resources and Enabling Conditions

The investigation introduces additional indicators to better understand the conditions surrounding education outcomes.

These include:

- Education spending
- Qualified-teacher pressure
- Digital readiness
- Economic capacity
- Exclusion
- Lower-secondary completion

These indicators help identify patterns and investigation priorities.

They should not be interpreted as automatic proof that one condition directly causes another.

---

## Data Used in the Analysis

The evidence story combines supplied case-study education datasets with external enrichment data.

### Supplied Case-Study Data

The analysis uses four supplied education datasets covering:

- Basic education access
- Gender education participation
- Learning-adjusted years of schooling
- Out-of-school children, adolescents, and youth

The datasets have different geographic and temporal coverage.

For that reason, the analysis does not force every dataset into a single combined table when the required country-year observations do not align.

Instead, the relevant datasets are matched according to the question being investigated and the observations available.

---

## External Enrichment Data

Additional indicators were introduced to provide context around exclusion, retention, resources, digital readiness, and economic capacity.

### World Bank Data Sources

Education-related enrichment used in the project includes indicators distributed through World Bank data sources such as:

- Education Statistics / EdStats
- Human Capital Project
- Data360-distributed indicators

The indicators represented in the analysis include:

- Out-of-school rate
- Lower-secondary completion rate
- Government expenditure on education as a percentage of GDP
- Primary pupil-to-qualified-teacher ratio
- Primary-school Internet access for pedagogical purposes

### IMF World Economic Outlook

Economic context is represented using GDP-per-capita information from the IMF World Economic Outlook data used by the analysis.

Economic capacity is included as context for understanding differences in learning outcomes across countries and territories.

---

## Important Data Distinction

The evidence story contains both source observations and results created during the analysis.

These should not be confused.

### Source Observations

Source observations originate from the supplied case-study data or external data providers.

### Derived Analytical Results

The project also produces analytical outputs including:

- Matched country-year samples
- Correlations
- Screening indicators
- Model predictions
- Prediction errors
- Residual comparisons
- Model evaluation metrics
- Feature-importance results
- Data visualizations

These are results derived from the analysis.

They are not raw observations directly supplied by the original data providers.

---

## What the Evidence Revealed

The evidence story highlights several relationships found during the analysis.

These findings are presented as statistical associations and investigation signals.

They are **not presented as proof of causation**.

The story examines relationships involving:

- Educational exclusion and learning
- Lower-secondary completion and learning
- Education spending and learning
- Economic capacity and learning
- Digital access and learning
- Resource pressures and learning outcomes

The site also examines countries whose observed learning outcomes differ from what economic context alone might suggest.

These comparisons are intended to help identify questions worth investigating rather than label countries as successes or failures without additional context.

---

## From Evidence to Prediction

The project also investigates whether measurable country conditions can help estimate effective learning outcomes.

Candidate model configurations were considered using different combinations of available indicators.

The evidence story presents the selected modelling approach and its evaluation on countries that were held out from model training.

The intention is to test whether the model can generalise beyond the countries used during training rather than simply reproduce training data.

The storytelling experience also explains model evaluation measures and why predictive performance should not be confused with certainty.

---

## Responsible Interpretation

The predictive model is a decision-support component.

It is not a guarantee of future education outcomes.

Model predictions describe estimated outcomes under the information and assumptions supplied to the model.

They should not be interpreted as:

- Guaranteed forecasts
- Proof of causal relationships
- Proof that a policy will succeed
- A replacement for local education knowledge
- A complete explanation of an education system

The evidence story makes these boundaries visible so that results can be interpreted responsibly.

---

## Correlation Is Not Causation

Throughout the EduCheck analysis, statistical relationships are treated as associations unless stronger evidence supports a causal interpretation.

For example, a relationship between an education indicator and learning outcomes can identify an important pattern.

It does not automatically mean that changing that indicator will directly produce a specific change in learning.

This distinction is especially important when discussing:

- Education expenditure
- Internet access
- Teacher capacity
- School completion
- Out-of-school rates
- Economic capacity

The purpose of these relationships is to support investigation and evidence-informed discussion.

---

## Screening Scores

Some analysis views combine multiple pressures to highlight potential investigation priorities.

These screening results are not intended to prove:

- Waste
- Government failure
- Policy failure
- Causal inefficiency
- Guaranteed intervention opportunities

They are signals that can help identify where deeper investigation may be useful.

---

## Relationship to the EduCheck Intelligence Agent

The Evidence Story and Intelligence Agent are two different parts of the EduCheck project.

### Evidence Story

This folder:

`storytelling-web/`

contains the interactive website that communicates the project's:

- Problem
- Data journey
- Analysis
- Findings
- Visualizations
- Modelling approach
- Limitations
- Decision-support direction

### Intelligence Agent

The separate folder:

`educheck-agent/`

contains the EduCheck Intelligence Agent.

The agent is designed to retrieve and explain structured EduCheck evidence, methodology, provenance, model information, country information, and supplied analytical results.

The agent and evidence story therefore have different responsibilities:

**Evidence Story → explains the overall analytical journey visually.**

**Intelligence Agent → provides an explanation and retrieval layer for interacting with EduCheck evidence.**

---

## Project Structure

The storytelling application is organised approximately as follows:

    storytelling-web/
    ├── public/
    │   └── images/
    │       └── analysis/
    ├── src/
    │   └── app/
    │       ├── globals.css
    │       ├── layout.tsx
    │       └── page.tsx
    ├── .gitignore
    ├── eslint.config.mjs
    ├── next.config.ts
    ├── package.json
    ├── package-lock.json
    ├── README.md
    └── tsconfig.json

### `src/app/page.tsx`

Contains the main evidence-story experience and page content.

### `src/app/globals.css`

Contains the global styling used by the storytelling interface.

### `public/images/analysis/`

Contains the analysis visualizations presented throughout the evidence story.

---

## Analysis Visualizations

The repository includes visualizations used to communicate different stages of the investigation.

These cover areas such as:

- Education access over time
- Regional access differences
- Access and learning
- Out-of-school trends
- Country-level exclusion burden
- Exclusion and learning
- Retention and learning
- Education spending and learning
- Economic capacity and learning
- Internet access and learning
- Gender participation
- Resource-pressure screening
- Learning-outcome gaps
- Model comparison
- Observed versus predicted outcomes

The visualizations are analytical outputs created from the project's data preparation and analysis.

They should therefore be interpreted alongside the methodology and source information rather than as independent raw datasets.

---

## Running the Story Locally

This section is for developers who want to run the storytelling application locally.

Install the project dependencies:

    npm install

Start the development environment:

    npm run dev

Then use the local address reported by the development server to view the application.

---

## Repository Hygiene

Local dependencies, generated build files, deployment metadata, and secrets should not be committed.

Examples include:

- `node_modules/`
- `.next/`
- `.vercel/`
- Local environment files

The repository contains the source code and assets required to maintain the storytelling experience without intentionally including these generated local directories.

---

## Deployment

The current evidence-story deployment is available at:

**https://educheck-evidence.vercel.app/**

This deployment provides reviewers, judges, collaborators, and other users with a direct way to explore the evidence journey without running the project locally.

---

## Analytical Guardrails

The evidence story follows several principles:

1. Do not force datasets together when their observations do not properly align.
2. Do not treat regional aggregates as if they were individual countries.
3. Do not describe correlations as causal effects.
4. Do not describe screening results as proof of waste or failure.
5. Do not treat scenario labels as guaranteed forecasts.
6. Do not evaluate a predictive model using training performance alone.
7. Clearly distinguish raw source observations from derived analytical outputs.
8. Recognise missing data and differences in country and year coverage.

---

## The Bigger EduCheck Journey

The Evidence Story explains how the project moved from raw education questions toward decision support.

The broader journey is:

**Evidence → Insight → Prediction → Action**

The evidence story focuses on making that journey transparent and understandable.

The wider EduCheck project can then build on that foundation with country exploration, learning-risk estimates, constraint diagnostics, scenario exploration, and evidence explanation.

---

## Explore the Evidence Story

**EduCheck: Beyond Access. Into Outcomes.**

Live deployment:

https://educheck-evidence.vercel.app/

The goal is not simply to ask who gets into school.

The goal is to understand who progresses, what learners gain, where pressures overlap, what the evidence can support, and where its limits begin.
