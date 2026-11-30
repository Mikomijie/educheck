# EduCheck model card

## Selected model

The selected Core Model is a Random Forest with out-of-school rate, lower-secondary completion rate, and log GDP per capita as predictors.

## Dataset and validation

- Core modelling dataset: 313 observations across 121 country/territory entities.
- Final grouped holdout: 96 training countries and 25 completely unseen test countries.
- Country overlap between training and test: zero.

## Fixed holdout performance

- MAE: 0.65 learning-adjusted years.
- RMSE: 0.85 learning-adjusted years.
- R²: 0.882.

R² = 0.882 means 88.2% of observed outcome variation was explained in the fixed holdout sample. It does not mean 88.2% accuracy.

Resource and Digital models were retained as extended/diagnostic layers because additional indicators reduced aligned-country coverage and did not justify replacing the broader Core Model.

These are validated project model facts. Do not extrapolate them into country-level predictions or guarantees.
