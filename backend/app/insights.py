"""Evidence for the Insights page: patterns across the supplied datasets, computed live from the data.

Everything here is descriptive. A correlation shows two things move together, not that one causes the other.
"""
from __future__ import annotations

from typing import Any, Optional

import numpy as np
import pandas as pd

from .engine import clean

LEARN = "observed_learning_years"
INCOME_YEAR = 2020

# (key, column, plain label, unit shown on the axis, uses log scale)
MEASURES = [
    ("exclusion", "out_of_school_rate", "Children out of school", "%", False),
    ("retention", "lower_secondary_completion_rate", "Teens finishing middle school", "%", False),
    ("spending", "spend_pct_gdp", "Government spending on education", "% of income", False),
    ("income", "gdp_per_capita_ppp", "Income per person", "US$", True),
]

_CACHE: dict[str, Any] = {}


def _countries(e) -> pd.DataFrame:
    """History table without regional totals such as 'World' or 'Sub-Saharan Africa'."""
    h = e.hist
    return h[h["region"] != "Other"].copy()


def _finding(h: pd.DataFrame, key: str, col: str, label: str, unit: str, log_x: bool) -> dict:
    m = h[["Code", "country", "Year", col, LEARN]].dropna()
    xs = np.log10(m[col]) if log_x else m[col]
    r = float(np.corrcoef(xs, m[LEARN])[0, 1])
    slope, intercept = np.polyfit(xs, m[LEARN], 1)
    x0, x1 = float(m[col].min()), float(m[col].max())

    def y_at(x: float) -> float:
        return float(intercept + slope * (np.log10(x) if log_x else x))

    points = [
        {"code": c, "country": n, "year": int(y), "x": round(float(x), 2), "y": round(float(v), 2)}
        for c, n, y, x, v in zip(m["Code"], m["country"], m["Year"], m[col], m[LEARN])
    ]
    return {
        "key": key, "label": label, "unit": unit, "log_x": log_x,
        "r": round(r, 2), "n": int(len(m)), "countries": int(m["Code"].nunique()),
        "line": {"x0": round(x0, 2), "y0": round(y_at(x0), 2), "x1": round(x1, 2), "y1": round(y_at(x1), 2)},
        "points": points,
    }


def _income_vs_expectation(h: pd.DataFrame, n: int = 4) -> dict:
    d = h[(h["Year"] == INCOME_YEAR)].dropna(subset=[LEARN, "gdp_per_capita_ppp"]).copy()
    lg = np.log10(d["gdp_per_capita_ppp"])
    slope, intercept = np.polyfit(lg, d[LEARN], 1)
    d["expected"] = intercept + slope * lg
    d["gap"] = d[LEARN] - d["expected"]
    d = d.sort_values("gap")

    def rows(frame: pd.DataFrame) -> list[dict]:
        return [
            {"code": r.Code, "country": r.country, "observed": round(float(getattr(r, LEARN)), 2),
             "expected": round(float(r.expected), 2), "gap": round(float(r.gap), 2)}
            for r in frame.itertuples()
        ]

    return {"year": INCOME_YEAR, "n": int(len(d)), "better": rows(d.tail(n).iloc[::-1]), "worse": rows(d.head(n))}


def _spending_vs_learning(h: pd.DataFrame, n: int = 5) -> dict:
    d = h[(h["Year"] == INCOME_YEAR)].dropna(subset=[LEARN, "spend_pct_gdp"]).copy()
    d["gap"] = d["spend_pct_gdp"].rank(pct=True) - d[LEARN].rank(pct=True)
    d = d.sort_values("gap", ascending=False).head(n)
    return {
        "year": INCOME_YEAR, "n": int(len(h[(h["Year"] == INCOME_YEAR)].dropna(subset=[LEARN, "spend_pct_gdp"]))),
        "rows": [
            {"code": r.Code, "country": r.country, "spend": round(float(r.spend_pct_gdp), 1),
             "learning": round(float(getattr(r, LEARN)), 1)}
            for r in d.itertuples()
        ],
    }


def build_insights(e, force: Optional[bool] = False) -> dict:
    if "v" in _CACHE and not force:
        return _CACHE["v"]
    h = _countries(e)
    out = clean({
        "findings": [_finding(h, *m) for m in MEASURES],
        "income": _income_vs_expectation(h),
        "spending": _spending_vs_learning(h),
    })
    _CACHE["v"] = out
    return out
