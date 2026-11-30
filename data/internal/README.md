# EduCheck Internal Case-Study Data

This directory contains the four education datasets supplied for the
10Alytics Global Hackathon Education Track and used as the starting
evidence base for EduCheck.

> **Important:** These files are treated as organizer-provided case-study
> inputs. We do not infer or assign an original external data provider
> where one was not explicitly supplied.

## Datasets

### `basic_edu_share.csv`
**Purpose:** Education access

Used to examine formal education exposure and how access varies across
countries, territories, regions, and time.

**Question it helps answer:**  
Who gains exposure to formal education?

---

### `gender_edu_gap.csv`
**Purpose:** Education participation and gender

Used as a supporting lens for examining differences in education
participation across primary, secondary, and tertiary levels.

**Question it helps answer:**  
How does participation vary by education level and gender?

---

### `learning_adjusted_years.csv`
**Purpose:** Effective learning

Contains learning-adjusted years of schooling, allowing EduCheck to move
beyond time spent in school toward the amount of effective learning
achieved.

**Question it helps answer:**  
Does schooling translate into meaningful learning?

This dataset also provides the main learning outcome used in EduCheck's
predictive analysis.

---

### `out_of_school_children.csv`
**Purpose:** Education exclusion

Used to examine children, adolescents, and youth who remain outside the
education system and how this burden varies across geography and time.

**Question it helps answer:**  
Who remains outside the education system?

---

## How EduCheck Uses These Files

The four datasets describe complementary parts of the education problem:

**Access → Participation → Learning → Exclusion**

They do not have identical geographic and temporal coverage.

EduCheck therefore does **not** force all four datasets into a single
country-year table. Instead, datasets are aligned only where the
country-year evidence required for a specific analysis is available.

This prevents an empty or misleading four-way merge and preserves as much
valid evidence as possible for each analytical question.

## Data Integration Principle

> **Strategic integration, not forced integration.**

For each analysis, EduCheck:

1. identifies the indicators required for the question;
2. normalizes country/territory identifiers where necessary;
3. aligns observations by appropriate country and year coverage;
4. keeps missing data visible rather than inventing values; and
5. separates descriptive evidence from predictive or diagnostic analysis.

External indicators used to enrich the modelling and diagnostic layers
are maintained separately from these organizer-provided files.

## Reproducibility and Guardrails

EduCheck is designed to preserve the limitations of the source evidence.

- Missing observations are not treated as observed values.
- Regional aggregates are not treated as individual countries.
- Correlations are not presented as causal relationships.
- Screening indicators are not proof of policy failure or inefficiency.
- Scenario outputs represent model-based associations, not guaranteed forecasts.
- Data provenance is kept distinct between supplied case-study data and
  externally sourced enrichment data.

## Project

These datasets support **EduCheck**, a decision-support system developed by
**WINNERS FC** for the **10Alytics Global Hackathon, Education Track**.

EduCheck follows the journey:

**Evidence → Insight → Prediction → Action**

The goal is to move beyond measuring access alone and help users explore
exclusion, retention, learning outcomes, resource pressures, and
country-level education priorities.
