
# EduCheck Data

This directory contains the complete data foundation used to build **EduCheck**, a decision-support solution developed by **WINNERS FC** for the **10Alytics Global Hackathon 2026 – Education Track**.

EduCheck combines organizer-provided case-study datasets with carefully selected real external datasets to investigate education beyond access: exclusion, retention, effective learning, resource pressures, digital readiness, and economic context.

Our data journey follows:

**Evidence → Insight → Prediction → Action**

---

## 📁 Data Structure

```text
data/
├── internal/
│   ├── basic_edu_share.csv
│   ├── gender_edu_gap.csv
│   ├── learning_adjusted_years.csv
│   ├── out_of_school_children.csv
│   └── README.md
│
├── external/
│   ├── World Bank education indicators
│   ├── World Bank Human Capital indicators
│   ├── IMF World Economic Outlook data
│   └── README.md
│
└── README.md
```

The separation between `internal/` and `external/` is intentional. It makes it clear which datasets were supplied for the hackathon case study and which datasets were added by our team for enrichment.

---

# 1. Internal Case-Study Data

The `internal/` directory contains the four datasets supplied as the starting point for the hackathon case study.

| Dataset | Analytical Role | Core Question |
|---|---|---|
| `basic_edu_share.csv` | Access | Who gains exposure to formal education? |
| `gender_edu_gap.csv` | Participation & equity | How does participation vary by education level and gender? |
| `learning_adjusted_years.csv` | Effective learning | Does schooling translate into meaningful learning? |
| `out_of_school_children.csv` | Exclusion | Who remains outside the education system? |

Together, these datasets allowed us to investigate education as more than enrolment alone.

They represent complementary dimensions of the problem, but they do not share identical geographic and temporal coverage.

For that reason, we did **not** force all four datasets into one universal country-year table.

> **Strategic integration, not forced integration.**

For each analytical question, we use the relevant datasets where valid country-year observations align.

For detailed documentation of the supplied datasets, see [`internal/README.md`](./internal/README.md).

---

# 2. External Data

The supplied datasets revealed important patterns, but they could not fully explain why education outcomes differ between countries.

We therefore introduced external data to investigate six additional dimensions:

1. **Exclusion severity**
2. **Lower-secondary retention**
3. **Qualified-teacher pressure**
4. **Education spending**
5. **Digital readiness**
6. **Economic capacity**

The external indicators used include:

| Indicator | Purpose |
|---|---|
| Out-of-school rate | Measures education exclusion severity |
| Lower-secondary completion rate | Measures retention and progression |
| Government expenditure on education (% of GDP) | Adds an education-investment lens |
| Primary pupil-to-qualified-teacher ratio | Indicates teacher-capacity pressure |
| Primary-school Internet access for pedagogical purposes | Adds a digital-readiness lens |
| GDP per capita, constant PPP international dollars | Provides economic context |

## External Data Sources

External enrichment used in EduCheck comes from established data sources including:

### World Bank data sources

- Education Statistics / EdStats
- Human Capital Project (HCP)
- Related World Bank-distributed education indicators

### International Monetary Fund (IMF)

- World Economic Outlook (WEO)

For dataset-level documentation, purpose, and provenance, see [`external/README.md`](./external/README.md).

---

# 3. External Data Compliance

Before incorporating external datasets, WINNERS FC sought clarification from the hackathon organizers on whether teams could supplement the supplied case-study data.

The guidance received confirmed that external data may be used, provided that the data is **real** and its **source is listed**.

EduCheck follows this requirement by:

- using real external datasets from established data providers;
- separating external enrichment from organizer-provided case-study data;
- documenting the source and purpose of external indicators;
- preserving data provenance throughout the project; and
- clearly distinguishing supplied evidence from team-added enrichment.

Private correspondence with the organizers is not reproduced in this repository. This section documents how our data approach follows the clarification received by the team.

---

# 4. Why We Did Not Merge Everything

The datasets used by EduCheck differ in:

- geographic coverage;
- temporal coverage;
- indicator availability; and
- missing observations.

The four supplied case-study datasets did not provide a complete shared country-year intersection suitable for a single four-way analytical dataset.

Forcing every dataset into one table would therefore discard substantial usable evidence and could create a misleading impression of completeness.

Instead, EduCheck follows a question-driven integration strategy:

> **Use the evidence available for the question being asked rather than manufacture completeness where the data does not support it.**

Each analysis uses the smallest valid combination of datasets required for that analytical question.

---

# 5. Analytical Framework

EduCheck organizes the investigation around five connected dimensions:

**Access → Exclusion → Retention → Learning → Resources**

## Access

Who enters or gains exposure to formal education?

## Exclusion

Who remains outside the education system?

## Retention

Who progresses through and completes lower-secondary education?

## Learning

How much schooling translates into effective learning?

## Resources

What measurable resource, capacity, digital, and economic pressures surround those outcomes?

This framework moves the analysis beyond asking only whether learners attend school.

---

# 6. From Evidence to Prediction

The data supports three main analytical layers within EduCheck.

## Evidence

We first use descriptive analysis to investigate patterns in:

- education access;
- participation;
- exclusion;
- retention;
- learning outcomes; and
- resource conditions.

## Diagnostics

We then investigate where multiple education pressures overlap, including:

- exclusion and weak learning;
- poor retention and weak learning;
- teacher-capacity pressure and weak learning;
- education spending and learning outcomes; and
- limited digital readiness alongside weak learning.

These are **screening signals for further investigation**, not proof of causation, waste, or policy failure.

## Prediction

Finally, we test whether measurable country conditions can estimate learning-adjusted years of schooling for countries completely excluded from model training.

---

# 7. Predictive Data Strategy

Rather than assuming that more variables automatically produce a better model, we constructed datasets with different levels of complexity and geographic coverage.

## Core Model

The deployment model uses:

- **Out-of-school rate**
- **Lower-secondary completion rate**
- **Log GDP per capita**

The Core Model was selected as the deployment basis because it provided a strong balance between predictive information and geographic coverage.

## Resource Model

The diagnostic resource layer adds:

- **Government expenditure on education (% of GDP)**
- **Qualified-teacher pressure**

Because fewer observations contain all required indicators simultaneously, this layer has reduced aligned-country coverage.

## Digital Model

The digital-readiness layer additionally uses:

- **Primary-school Internet access for pedagogical purposes**

This provides an additional technology lens but has the smallest aligned sample.

The modelling strategy therefore balances **feature richness against geographic coverage** rather than assuming more variables automatically produce a better model.

---

# 8. Model Validation

EduCheck uses a country-grouped evaluation strategy.

Entire countries were held out of model training. This creates a more demanding test of geographic generalization than allowing observations from the same country to appear in both training and testing.

For the selected Random Forest model:

- **96 countries** were represented in training
- **25 countries** were completely unseen during testing
- **0 countries** were shared between training and test groups
- **MAE:** 0.65 learning-adjusted years
- **RMSE:** 0.85
- **R²:** 0.882

R² = 0.882 means the model explained 88.2% of observed outcome variation in the fixed holdout “88.2% accurate.”

Predictive importance and model performance should also not be interpreted as evidence of causal relationships.

---

# 9. Data Integrity and Guardrails

Trust and transparency are central to EduCheck.

We deliberately:

- do not fabricate missing observations;
- do not hide unavailable country data;
- do not force incompatible datasets together;
- do not treat regional aggregates as individual countries;
- do not describe correlations as causal relationships;
- do not interpret predictive importance as causal importance;
- do not treat screening scores as proof of waste or policy failure;
- do not present scenario results as guaranteed forecasts; and
- preserve the year associated with observations where available.

When there is not enough evidence to assess something responsibly, EduCheck is designed to show that limitation rather than guess.

---

# 10. Data Provenance

We maintain a clear distinction between two categories of data.

## Organizer-Provided Case-Study Data

Stored in:

```text
data/internal/
```

These datasets are treated as the supplied starting evidence for the hackathon case study.

We do not infer or assign an original external provider where that provenance was not explicitly established.

Detailed documentation is available in:

./internal/README.md

## Team-Added External Data

Stored in:

```text
data/external/
```

These datasets provide the additional indicators required for retention, exclusion-rate, resource-capacity, investment, digital-readiness, and economic-context analysis.

External sources are documented rather than inferred.

Detailed documentation is available in:

./external/README.md

Original external datasets remain subject to their respective providers' definitions, terms, and licensing requirements.

---

# 11. Reproducibility and Transparency

Keeping supplied and external data separate makes the EduCheck workflow easier to inspect and reproduce.

A reviewer can distinguish:

1. what data was supplied for the case study;
2. what additional data WINNERS FC introduced;
3. why each external indicator was selected;
4. how datasets were integrated;
5. which indicators support different analytical layers; and
6. where the limitations of the available evidence remain.

This separation is intentional and forms part of EduCheck's approach to data transparency.

---

# 12. Directory Documentation

For more detailed documentation:

### Supplied case-study datasets

➡️ ./internal/README.md

### External enrichment datasets

➡️ ./external/README.md

---

# About EduCheck

**EduCheck** is an education decision-support system designed to help planners, donors, ministries, and other users move from complex country-level education data toward clear, transparent, and actionable insights.

It supports country exploration, learning-risk estimation, constraint diagnostics, prioritization, equity analysis, and transparent scenario exploration while keeping missing data and uncertainty visible.

Our guiding idea is simple:

> **Access is the beginning of education. It is not the outcome.**

## Evidence → Insight → Prediction → Action

**Built by WINNERS FC for the 10Alytics Global Hackathon 2026 – Education Track.**
