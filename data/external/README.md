# EduCheck External Data

This directory contains the external indicators used to enrich the
organizer-provided case-study datasets for EduCheck.

We added external data selectively, not simply to increase the number of
features. Each indicator was chosen to help investigate a specific
education-system constraint that the supplied datasets could not fully
explain.

## Data Sources

### World Bank data sources

World Bank Education Statistics (EdStats), Human Capital Project (HCP),
and related World Bank-distributed indicators were used for education
access, progression, resources, and digital-readiness analysis.

The external education indicators include:

| Indicator | Role in EduCheck |
|---|---|
| Out-of-school rate | Measures education exclusion |
| Lower-secondary completion rate | Measures retention/progression |
| Government expenditure on education (% of GDP) | Adds an investment lens |
| Primary pupil-to-qualified-teacher ratio | Indicates teacher-capacity pressure |
| Primary-school Internet access for pedagogical purposes | Adds a digital-readiness lens |

### IMF / World Economic Outlook

GDP per capita in constant PPP international dollars provides the
economic-context indicator used in EduCheck.

For modelling, GDP per capita is log-transformed to reduce the effect of
the highly skewed income distribution.

## Why These Variables?

The provided case-study datasets established important patterns in
access, exclusion, participation, and learning, but could not fully
explain why education outcomes differed between countries.

We therefore enriched the analysis across six dimensions:

1. **Exclusion severity**
2. **Lower-secondary retention**
3. **Qualified-teacher pressure**
4. **Education spending**
5. **Digital readiness**
6. **Economic capacity**

These dimensions were selected because they relate directly to the
education questions EduCheck investigates.

## Role in the Predictive Model

EduCheck evaluated three progressively richer analytical datasets:

### Core Model
- Out-of-school rate
- Lower-secondary completion rate
- Log GDP per capita

This became the selected deployment basis because it provided the best
balance between useful predictive information and geographic coverage.

### Resource Model
Adds:
- Government education expenditure
- Qualified-teacher pressure

Used primarily as a diagnostic layer where sufficient aligned data is
available.

### Digital Model
Adds:
- Primary-school Internet access for pedagogical purposes

Used for digital-readiness analysis where aligned observations are
available.

More variables were not assumed to mean a better model. Adding each
indicator reduces the number of country-year observations with complete
coverage, so model richness was balanced against geographic coverage.

## Data Integration

External datasets are matched to the relevant case-study evidence using
country/territory and year where appropriate.

We do not force every indicator into a single universal dataset.

> **Use the evidence available for the question being asked, rather than
> manufacture completeness where the data does not support it.**

Missing data remains visible throughout the EduCheck application rather
than being presented as observed information.

## Important Interpretation Guardrails

External indicators provide context and predictive signal, but they
should not be interpreted as proof of causation.

In particular:

- correlation does not establish causal impact;
- predictive importance is not causal importance;
- higher education spending does not automatically imply better learning;
- screening scores identify investigation priorities, not proven
  inefficiency or policy failure;
- digital connectivity is treated as an enabling condition, not an
  education outcome;
- scenario estimates represent learned associations, not guaranteed
  future outcomes.

## Provenance

External data used by EduCheck comes from:

- **World Bank data sources**
  - Education Statistics / EdStats
  - Human Capital Project (HCP)
  - World Bank-distributed education indicators
- **International Monetary Fund (IMF)**
  - World Economic Outlook (WEO)

The files in this directory preserve the external data used during the
EduCheck analysis. Original data remains subject to the respective
providers' terms and licensing requirements.

## Project

**EduCheck** was developed by **WINNERS FC** for the 10Alytics Global
Hackathon, Education Track.

Our approach:

**Evidence → Insight → Prediction → Action**

External enrichment helps EduCheck move from identifying education
outcomes to investigating the measurable pressures surrounding them.
