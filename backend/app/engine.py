"""EduCheck analytics engine.

Loads the country profiles table and the exported Random Forest, and answers every
question the dashboard and the agent ask: risk, priority, scenarios, equity, performance.
Nothing here is invented: every number comes from the data files or the model.
"""
from __future__ import annotations

import json
import math
from functools import lru_cache
from pathlib import Path
from typing import Any, Optional

import numpy as np
import pandas as pd

from .regions import REGIONS, region_for

DATA = Path(__file__).resolve().parent.parent / "data"
LAST_YEAR = 2023          # later years in the profiles table are GDP projections only
STALE_BEFORE = 2010       # data older than this is flagged "old data"
FEATURES = ["out_of_school_rate", "lower_secondary_completion_rate", "log_gdp_per_capita"]
RISK_LABELS = {"urgent": "Needs urgent help", "support": "Needs support", "on_track": "On track"}
DEFAULT_WEIGHTS = {"learning": 0.40, "exclusion": 0.25, "retention": 0.25, "resources": 0.10}

# Numbers copied from the validated notebook (country-grouped cross-validation and held-out test).
MODEL_CARD = {
    "target": "Learning-Adjusted Years of School",
    "model": "Random Forest (300 trees, depth 3, min leaf 10)",
    "inputs": ["Out-of-school rate", "Lower-secondary completion rate", "GDP per capita (PPP, log10)"],
    "training_rows": 313,
    "training_countries": 121,
    "cross_validated_r2": 0.835,
    "cross_validated_mae_years": 0.73,
    "held_out_r2": 0.882,
    "held_out_mae_years": 0.65,
    "held_out_countries": 25,
    "plain_accuracy": "About 9 months of schooling, on countries the model had never seen",
    "importance": {"gdp": 0.81, "completion": 0.13, "out_of_school": 0.05},
    "disclaimer": "Scenario estimates are associations, not guaranteed causal forecasts.",
}


def clean(x: Any) -> Any:
    """Make anything JSON safe: numpy types to Python, NaN/inf to None."""
    if isinstance(x, dict):
        return {str(k): clean(v) for k, v in x.items()}
    if isinstance(x, (list, tuple)):
        return [clean(v) for v in x]
    if isinstance(x, (np.integer,)):
        return int(x)
    if isinstance(x, (np.floating, float)):
        return None if (math.isnan(x) or math.isinf(x)) else float(x)
    if isinstance(x, np.bool_):
        return bool(x)
    return x


def _minmax(s: pd.Series) -> pd.Series:
    lo, hi = s.min(), s.max()
    return (s - lo) / (hi - lo) if hi > lo else s * 0.0


def _r(v: Any, n: int = 2) -> Optional[float]:
    return None if v is None or (isinstance(v, float) and math.isnan(v)) else round(float(v), n)


class Forest:
    """Plain numpy Random Forest, rebuilt from tree arrays exported out of the joblib."""

    def __init__(self, spec: dict):
        self.features = spec["features"]
        self.trees = [{k: np.asarray(v) for k, v in t.items()} for t in spec["trees"]]

    def per_tree(self, X: np.ndarray) -> np.ndarray:
        X = np.asarray(X, dtype=np.float32)
        n = len(X)
        rows = np.arange(n)
        out = np.empty((len(self.trees), n))
        for i, t in enumerate(self.trees):
            node = np.zeros(n, dtype=np.int64)
            while True:
                left = t["left"][node]
                leaf = left == -1
                if leaf.all():
                    break
                go_left = X[rows, t["feature"][node]] <= t["threshold"][node]
                nxt = np.where(go_left, left, t["right"][node])
                node = np.where(leaf, node, nxt)
            out[i] = t["value"][node]
        return out

    def predict(self, X: np.ndarray) -> np.ndarray:
        return self.per_tree(X).mean(axis=0)


class Engine:
    def __init__(self) -> None:
        self.cfg = json.loads((DATA / "app_config.json").read_text())
        self.limits = self.cfg["training_limits"]
        self.cut_urgent = float(self.cfg["risk_cutoffs"]["high_risk_upper"])
        self.cut_support = float(self.cfg["risk_cutoffs"]["moderate_risk_upper"])
        self.forest = Forest(json.loads((DATA / "model_trees.json").read_text()))

        df = pd.read_csv(DATA / "country_profiles.csv")
        names = df.sort_values("Year").groupby("Code")["Entity"].last()
        df["country"] = df["Code"].map(names)
        df["region"] = df["Code"].map(region_for)
        df = df.rename(columns={
            "Learning-Adjusted Years of School": "observed_learning_years",
            "education_expenditure_pct_gdp": "spend_pct_gdp",
            "primary_pupils_per_qualified_teacher": "pupils_per_teacher",
            "primary_schools_with_internet_pct": "internet_pct",
        })
        self.all = df
        self.hist = df[df["Year"] <= LAST_YEAR].copy()
        self.codes = set(df["Code"].unique())
        self.name_of = names.to_dict()

        scored = (self.hist[self.hist["predicted_learning_years"].notna()]
                  .sort_values("Year").groupby("Code").tail(1).set_index("Code"))
        self.scored = scored

        # latest value of each context indicator per country (any year up to LAST_YEAR)
        def latest(col: str) -> pd.DataFrame:
            d = (self.hist.dropna(subset=[col]).sort_values("Year").groupby("Code").tail(1)
                 .set_index("Code")[[col, "Year"]])
            return d.rename(columns={col: col, "Year": col + "_year"})

        self.ctx = pd.concat([latest("pupils_per_teacher"), latest("spend_pct_gdp"), latest("internet_pct")], axis=1)
        ppt_rank = self.ctx["pupils_per_teacher"].rank(pct=True)
        spend_rank = self.ctx["spend_pct_gdp"].rank(pct=True)
        self.ctx["resource_constraint"] = pd.concat([ppt_rank, 1 - spend_rank], axis=1).mean(axis=1, skipna=True)

        self._load_equity()

    # ------------------------------------------------------------------ helpers
    def resolve(self, query: str) -> Optional[str]:
        q = (query or "").strip()
        if not q:
            return None
        if q.upper() in self.codes:
            return q.upper()
        aliases = {"drc": "COD", "dr congo": "COD", "congo": "COG", "ivory coast": "CIV", "turkey": "TUR",
                   "south korea": "KOR", "russia": "RUS", "vietnam": "VNM", "usa": "USA", "uk": "GBR"}
        if q.lower() in aliases:
            return aliases[q.lower()]
        low = q.lower()
        names = {c: str(n).lower() for c, n in self.name_of.items()}
        for c, n in names.items():
            if n == low:
                return c
        for c, n in names.items():
            if n.startswith(low):
                return c
        for c, n in names.items():
            if low in n:
                return c
        return None

    def risk_key(self, years: float) -> str:
        if years < self.cut_urgent:
            return "urgent"
        if years < self.cut_support:
            return "support"
        return "on_track"

    def _actions(self, oos, completion, ppt, predicted) -> list[str]:
        out = []
        if oos is not None and not _isnan(oos) and oos >= 40:
            out.append("Get children enrolled")
        if completion is not None and not _isnan(completion) and completion < 40:
            out.append("Keep teens in school")
        if ppt is not None and not _isnan(ppt) and ppt > 40:
            out.append("More qualified teachers")
        if not out:
            out.append("Review learning quality" if predicted is not None and predicted < self.cut_urgent
                       else "Sustain progress")
        return out

    @staticmethod
    def _materials_hint(internet) -> str:
        if internet is None or _isnan(internet):
            return "Digital access unknown: check before choosing digital materials"
        if internet < 50:
            return "Low digital access: prioritise reusable print materials"
        return "Digital access is workable: reusable digital materials are viable"

    # ------------------------------------------------------------------ rows
    def _row(self, code: str, s: pd.Series) -> dict:
        ctx = self.ctx.loc[code] if code in self.ctx.index else None
        ppt = None if ctx is None else ctx["pupils_per_teacher"]
        internet = None if ctx is None else ctx["internet_pct"]
        y = float(s["predicted_learning_years"])
        rk = self.risk_key(y)
        return clean({
            "code": code, "country": self.name_of.get(code, code), "region": s["region"],
            "year": int(s["Year"]), "stale": int(s["Year"]) < STALE_BEFORE,
            "predicted_learning_years": _r(y), "observed_learning_years": _r(s.get("observed_learning_years")),
            "risk": rk, "risk_label": RISK_LABELS[rk],
            "out_of_school_rate": _r(s["out_of_school_rate"], 1),
            "completion_rate": _r(s["lower_secondary_completion_rate"], 1),
            "gdp_per_capita_ppp": _r(s["gdp_per_capita_ppp"], 0),
            "pupils_per_teacher": _r(ppt, 1), "pupils_per_teacher_year": None if ctx is None or _isnan(ctx["pupils_per_teacher_year"]) else int(ctx["pupils_per_teacher_year"]),
            "spend_pct_gdp": None if ctx is None else _r(ctx["spend_pct_gdp"], 2),
            "internet_pct": _r(internet, 0),
            "actions": self._actions(s["out_of_school_rate"], s["lower_secondary_completion_rate"], ppt, y),
            "materials_hint": self._materials_hint(internet),
        })

    # ------------------------------------------------------------------ priority
    def priority(self, weights: Optional[dict] = None, region: Optional[str] = None,
                 limit: Optional[int] = None, include_stale: bool = True) -> list[dict]:
        w = dict(DEFAULT_WEIGHTS)
        for k, v in (weights or {}).items():
            if v is not None and k in w:
                w[k] = max(0.0, float(v))
        if sum(w.values()) == 0:
            w = dict(DEFAULT_WEIGHTS)
        s = self.scored.copy()
        comps = pd.DataFrame({
            "learning": 1 - _minmax(s["predicted_learning_years"]),
            "exclusion": _minmax(s["out_of_school_rate"]),
            "retention": 1 - _minmax(s["lower_secondary_completion_rate"]),
            "resources": self.ctx["resource_constraint"].reindex(s.index),
        })
        wv = pd.Series(w)
        num = (comps.fillna(0) * wv).sum(axis=1)
        den = (comps.notna() * wv).sum(axis=1).replace(0, np.nan)
        s["priority_score"] = (num / den * 100).round(1)
        rows = []
        for code, row in s.sort_values("priority_score", ascending=False).iterrows():
            if region and row["region"] != region:
                continue
            if not include_stale and int(row["Year"]) < STALE_BEFORE:
                continue
            d = self._row(code, row)
            d["priority_score"] = _r(row["priority_score"], 1)
            d["components"] = clean({k: _r(v * 100, 0) for k, v in comps.loc[code].items()})
            d["resources_missing"] = bool(pd.isna(comps.loc[code, "resources"]))
            rows.append(d)
        for i, d in enumerate(rows, 1):
            d["rank"] = i
        return rows[:limit] if limit else rows

    # ------------------------------------------------------------------ model
    def predict_one(self, oos: float, completion: float, gdp: float) -> dict:
        X = np.array([[oos, completion, math.log10(gdp)]])
        per = self.forest.per_tree(X)[:, 0]
        y = float(per.mean())
        rk = self.risk_key(y)
        gap = None
        if rk == "urgent":
            gap = self.cut_urgent - y
        elif rk == "support":
            gap = self.cut_support - y
        return {"learning_years": round(y, 2), "low": round(float(np.percentile(per, 10)), 2),
                "high": round(float(np.percentile(per, 90)), 2), "risk": rk, "risk_label": RISK_LABELS[rk],
                "years_to_next_level": None if gap is None else round(gap, 2)}

    def _region_median(self, region: str, col: str) -> float:
        s = self.scored[self.scored["region"] == region][col].dropna()
        return float(s.median()) if len(s) else float(self.scored[col].median())

    def scenario_defaults(self, code: str) -> dict:
        h = self.hist[self.hist["Code"] == code]
        region = region_for(code)
        out = {}
        mapping = [("out_of_school", "out_of_school_rate"), ("completion", "lower_secondary_completion_rate"),
                   ("gdp", "gdp_per_capita_ppp")]
        for key, col in mapping:
            if code in self.scored.index:
                row = self.scored.loc[code]
                out[key] = {"value": float(row[col]), "year": int(row["Year"]), "source": "observed"}
                continue
            s = h.dropna(subset=[col]).sort_values("Year")
            if len(s):
                out[key] = {"value": float(s[col].iloc[-1]), "year": int(s["Year"].iloc[-1]), "source": "observed"}
            else:
                out[key] = {"value": self._region_median(region, col), "year": None, "source": "assumed regional median"}
        return out

    def gdp_for_year(self, code: str, year: int) -> Optional[dict]:
        g = self.all[(self.all["Code"] == code) & self.all["gdp_per_capita_ppp"].notna()].set_index("Year")["gdp_per_capita_ppp"]
        if g.empty:
            return None
        if year in g.index:
            return {"value": float(g[year]), "source": "IMF projection" if year > LAST_YEAR else "observed"}
        last = int(g.index.max())
        base = 2026 if 2026 in g.index else int(g.index.min())
        span = max(last - base, 1)
        cagr = (float(g[last]) / float(g[base])) ** (1 / span) - 1
        return {"value": float(g[last]) * (1 + cagr) ** (year - last), "source": f"extrapolated at {cagr*100:.1f}% a year"}

    def scenario(self, code: str, year: Optional[int] = None, out_of_school: Optional[float] = None,
                 completion: Optional[float] = None, gdp: Optional[float] = None,
                 gdp_multiplier: Optional[float] = None) -> dict:
        code = code.upper()
        if code not in self.codes:
            raise KeyError(f"Unknown country code {code}")
        d = self.scenario_defaults(code)
        base = self.predict_one(d["out_of_school"]["value"], d["completion"]["value"], d["gdp"]["value"])
        oos = d["out_of_school"]["value"] if out_of_school is None else float(out_of_school)
        comp = d["completion"]["value"] if completion is None else float(completion)
        gdp_note = d["gdp"]["source"]
        if gdp is not None:
            g = float(gdp)
            gdp_note = "user choice"
        elif gdp_multiplier is not None:
            g = d["gdp"]["value"] * float(gdp_multiplier)
            gdp_note = f"today's income x{gdp_multiplier:g}"
        elif year:
            p = self.gdp_for_year(code, int(year))
            g, gdp_note = (p["value"], p["source"]) if p else (d["gdp"]["value"], d["gdp"]["source"])
        else:
            g = d["gdp"]["value"]
        lim = self.limits
        clipped = {}
        def clip(name, v, lo, hi):
            c = min(max(v, lo), hi)
            if c != v:
                clipped[name] = {"asked": round(v, 2), "used": round(c, 2)}
            return c
        oos = clip("out_of_school", oos, lim["out_of_school_rate"]["min"], lim["out_of_school_rate"]["max"])
        comp = clip("completion", comp, lim["lower_secondary_completion_rate"]["min"], lim["lower_secondary_completion_rate"]["max"])
        g = clip("gdp", g, lim["gdp_per_capita_ppp"]["min"], lim["gdp_per_capita_ppp"]["max"])
        res = self.predict_one(oos, comp, g)
        delta = round(res["learning_years"] - base["learning_years"], 2)
        assumptions = [k for k, v in d.items() if v["source"] != "observed"]
        base_year = d["out_of_school"]["year"]
        summary = (f"{self.name_of.get(code, code)}: {base['learning_years']} learning years today -> "
                   f"{res['learning_years']} ({delta:+.2f}), {res['risk_label'].lower()}.")
        return clean({
            "code": code, "country": self.name_of.get(code, code), "scorable_by_data": code in self.scored.index,
            "scenario_year": year, "baseline": {**base, "inputs": d},
            "scenario": {**res, "inputs": {"out_of_school": oos, "completion": comp, "gdp": g, "gdp_basis": gdp_note}},
            "delta": delta, "clipped": clipped, "assumed_inputs": assumptions, "data_year": base_year,
            "summary": summary, "disclaimer": MODEL_CARD["disclaimer"],
        })

    # ------------------------------------------------------------------ country
    def country(self, code: str) -> dict:
        code = code.upper()
        if code not in self.codes:
            raise KeyError(code)
        h = self.hist[self.hist["Code"] == code].sort_values("Year")
        series = [{
            "year": int(r["Year"]), "out_of_school": r["out_of_school_rate"], "completion": r["lower_secondary_completion_rate"],
            "gdp": r["gdp_per_capita_ppp"], "predicted": r["predicted_learning_years"], "observed": r["observed_learning_years"],
            "spend_pct_gdp": r["spend_pct_gdp"], "pupils_per_teacher": r["pupils_per_teacher"], "internet_pct": r["internet_pct"],
        } for _, r in h.iterrows()]
        base = {"code": code, "country": self.name_of.get(code, code), "region": region_for(code), "series": series,
                "defaults": self.scenario_defaults(code)}
        if code in self.scored.index:
            base["status"] = "scored"
            base["latest"] = self._row(code, self.scored.loc[code])
            base["missing_inputs"] = []
        else:
            names = {"out_of_school_rate": "out-of-school rate", "lower_secondary_completion_rate": "middle-school completion",
                     "gdp_per_capita_ppp": "income per person"}
            missing = [n for c, n in names.items() if h[c].notna().sum() == 0]
            obs = h.dropna(subset=["observed_learning_years"])
            ctx = self.ctx.loc[code] if code in self.ctx.index else None
            base["status"] = "not_scorable"
            base["missing_inputs"] = missing
            base["reason"] = ("The model needs three inputs. Our datasets have no value for: " + ", ".join(missing) + "."
                              if missing else "Inputs were never available in the same year.")
            base["known_figures"] = clean({
                "observed_learning_years": None if obs.empty else {"value": _r(obs["observed_learning_years"].iloc[-1]), "year": int(obs["Year"].iloc[-1])},
                "pupils_per_teacher": None if ctx is None or _isnan(ctx["pupils_per_teacher"]) else {"value": _r(ctx["pupils_per_teacher"], 1), "year": int(ctx["pupils_per_teacher_year"])},
                "spend_pct_gdp": None if ctx is None or _isnan(ctx["spend_pct_gdp"]) else {"value": _r(ctx["spend_pct_gdp"], 2), "year": int(ctx["spend_pct_gdp_year"])},
            })
        return clean(base)

    def countries_list(self) -> list[dict]:
        out = []
        for code in sorted(self.codes, key=lambda c: self.name_of.get(c, c)):
            out.append({"code": code, "country": self.name_of.get(code, code), "region": region_for(code),
                        "status": "scored" if code in self.scored.index else "not_scorable"})
        return out

    # ------------------------------------------------------------------ map
    def years(self) -> list[int]:
        c = self.hist[self.hist["predicted_learning_years"].notna()].groupby("Year")["Code"].nunique()
        return [int(y) for y, n in c.items() if n >= 50]

    def map_data(self, year: Optional[int] = None) -> dict:
        if year is None:
            rows = [self._row(c, r) for c, r in self.scored.iterrows()]
        else:
            h = self.hist[(self.hist["Year"] == year) & self.hist["predicted_learning_years"].notna()].set_index("Code")
            rows = [self._row(c, r) for c, r in h.iterrows()]
        have = {r["code"] for r in rows}
        unscorable = []
        for code in sorted(self.codes - set(self.scored.index)):
            h = self.hist[self.hist["Code"] == code]
            if h[["out_of_school_rate", "lower_secondary_completion_rate", "gdp_per_capita_ppp"]].notna().any().any():
                unscorable.append({"code": code, "country": self.name_of.get(code, code)})
        return clean({"year": year, "countries": rows, "unscorable": unscorable, "count": len(have)})

    # ------------------------------------------------------------------ performance
    def performance(self, n: int = 5) -> dict:
        h = self.hist.dropna(subset=["observed_learning_years", "predicted_learning_years"])
        o = h.sort_values("Year").groupby("Code").tail(1).copy()
        o["gap"] = o["observed_learning_years"] - o["predicted_learning_years"]
        def rows(df):
            return [{"code": r.Code, "country": self.name_of.get(r.Code, r.Code), "region": region_for(r.Code),
                     "year": int(r.Year), "observed": _r(r.observed_learning_years), "expected": _r(r.predicted_learning_years),
                     "gap": _r(r.gap), "gdp_per_capita_ppp": _r(r.gdp_per_capita_ppp, 0)} for r in df.itertuples()]
        return clean({
            "basis": "preview: expected values come from the saved model, which saw these countries in training. "
                     "Replace with held-out (cross-validated) predictions for a fair comparison.",
            "doing_better": rows(o.sort_values("gap", ascending=False).head(n)),
            "doing_worse": rows(o.sort_values("gap").head(n)),
            "countries_compared": int(len(o)),
        })

    # ------------------------------------------------------------------ equity
    def _load_equity(self) -> None:
        p = DATA / "gender_edu_gap.csv"
        self.equity_df = None
        if not p.exists():
            return
        g = pd.read_csv(p)
        g = g[g["Code"].isin(self.codes)].copy()
        cols = {
            "primary": ("Combined total net enrolment rate, primary, female", "Combined total net enrolment rate, primary, male"),
            "secondary": ("Combined total net enrolment rate, secondary, female", "Combined total net enrolment rate, secondary, male"),
            "tertiary": ("Combined gross enrolment ratio for tertiary education, female", "Combined gross enrolment ratio for tertiary education, male"),
        }
        recs: dict = {}
        for level, (fc, mc) in cols.items():
            d = g.dropna(subset=[fc, mc])
            d = d[d[mc] > 0].sort_values("Year").groupby("Code").tail(1)
            for _, r in d.iterrows():
                code = r["Code"]
                rec = recs.setdefault(code, {"code": code, "country": self.name_of.get(code, code),
                                             "region": region_for(code), "levels": {}})
                rec["levels"][level] = {"female": round(float(r[fc]), 1), "male": round(float(r[mc]), 1),
                                        "gpi": round(float(r[fc]) / float(r[mc]), 2), "year": int(r["Year"])}
        self.equity_df = recs

    def equity(self, region: Optional[str] = None, level: str = "secondary", n: int = 8) -> dict:
        if not self.equity_df:
            return {"available": False}
        rows = [r for r in self.equity_df.values() if level in r["levels"] and r["levels"][level]["year"] >= STALE_BEFORE and (not region or r["region"] == region)]
        gpis = [(r, r["levels"][level]["gpi"]) for r in rows]
        girls = sorted([x for x in gpis if x[1] < 0.97], key=lambda x: x[1])
        boys = sorted([x for x in gpis if x[1] > 1.03], key=lambda x: -x[1])
        def pack(lst):
            return [{"code": r["code"], "country": r["country"], "region": r["region"], "gpi": g,
                     "female": r["levels"][level]["female"], "male": r["levels"][level]["male"], "year": r["levels"][level]["year"]}
                    for r, g in lst[:n]]
        return clean({
            "available": True, "level": level, "region": region, "countries": len(rows),
            "girls_behind": len(girls), "at_parity": len(rows) - len(girls) - len(boys), "boys_behind": len(boys),
            "lowest_girls_gpi": pack(girls), "lowest_boys_gpi": pack(boys),
            "note": "Gender parity index = female rate divided by male rate. 0.97 to 1.03 counts as parity. "
                    "Net enrolment for primary and secondary, gross for tertiary. Latest year per country. Countries whose latest figure is from before 2010 are left out.",
        })

    # ------------------------------------------------------------------ SDG 12 panel
    def sdg12(self, n: int = 12) -> dict:
        rows = [r for r in self.priority(include_stale=False) if r["risk"] == "urgent"][:n]
        out = [{"code": r["code"], "country": r["country"], "region": r["region"], "year": r["year"],
                "internet_pct": r["internet_pct"], "pupils_per_teacher": r["pupils_per_teacher"],
                "actions": r["actions"], "materials_hint": r["materials_hint"], "priority_score": r["priority_score"]} for r in rows]
        known = sum(1 for r in out if r["internet_pct"] is not None)
        return clean({
            "countries": out, "internet_known_among_listed": known,
            "internet_coverage_countries": int(self.ctx["internet_pct"].notna().sum()),
            "note": "Where learning is weakest and inputs are scarce, reusable and digital learning materials could go first. "
                    "Countries whose latest data is from before 2010 are left out. This is a targeting aid, not a measure of resource waste: none of these datasets measure waste directly. "
                    "School internet data exists for few countries, so many rows say 'unknown'.",
        })

    # ------------------------------------------------------------------ overview
    def overview(self) -> dict:
        s = self.scored
        risks = s["predicted_learning_years"].map(self.risk_key)
        by_risk = risks.value_counts().to_dict()
        reg = {}
        for region in REGIONS:
            m = s["region"] == region
            if m.any():
                rc = risks[m].value_counts().to_dict()
                reg[region] = {"countries": int(m.sum()), "urgent": int(rc.get("urgent", 0)),
                               "support": int(rc.get("support", 0)), "on_track": int(rc.get("on_track", 0))}
        urgent = int(by_risk.get("urgent", 0))
        ssa = reg.get("Sub-Saharan Africa", {}).get("urgent", 0)
        sas = reg.get("South Asia", {}).get("urgent", 0)
        stale = int((s["Year"] < STALE_BEFORE).sum())
        unscorable = [c for c in self.codes if c not in s.index and
                      self.hist[self.hist["Code"] == c][["out_of_school_rate", "lower_secondary_completion_rate", "gdp_per_capita_ppp"]].notna().any().any()]
        insights = [{
            "kind": "pattern", "title": f"{ssa} of the {urgent} countries needing urgent help are in Sub-Saharan Africa.",
            "body": f"South Asia has {sas} more. Together they hold {round((ssa + sas) / max(urgent, 1) * 100)}% of the urgent group.",
        }]
        if "NER" in s.index:
            a = self.scenario("NER", completion=60)
            b = self.scenario("NER", gdp_multiplier=2)
            c0 = a["baseline"]["inputs"]["completion"]["value"]
            insights.append({
                "kind": "scenario", "title": "Keeping teens in school is strongly linked to learning.",
                "body": f"Across countries, middle-school completion and learning rise together. In the model, Niger gains about {a['delta']:.1f} years if completion rose from {c0:.0f}% to 60%, "
                        f"against {b['delta']:.1f} for doubling income. Small rises show no change, because the model only reacts past a certain point. A rough guide, not a forecast.",
            })
        ng = self.country("NGA") if "NGA" in self.codes else None
        if ng and ng["status"] == "not_scorable":
            insights.append({"kind": "gap", "title": "We cannot assess Nigeria yet: our datasets have no " + " or ".join(ng["missing_inputs"]) + ".",
                             "body": "We show what is known instead of guessing."})
        insights.append({"kind": "caution", "title": f"{stale} countries' latest data is from before {STALE_BEFORE}.",
                         "body": "Every number in the app shows its year. Older rows are tagged 'old data'."})
        return clean({
            "countries_scored": int(len(s)), "countries_in_data": len(self.codes),
            "by_risk": {"urgent": urgent, "support": int(by_risk.get("support", 0)), "on_track": int(by_risk.get("on_track", 0))},
            "by_region": reg, "stale_countries": stale, "unscorable_with_data": len(unscorable),
            "model": MODEL_CARD, "insights": insights, "top_priority": self.priority(limit=10, include_stale=False),
            "cutoffs": {"urgent_below": self.cut_urgent, "support_below": self.cut_support},
        })


def _isnan(v: Any) -> bool:
    try:
        return v is None or math.isnan(float(v))
    except (TypeError, ValueError):
        return True


@lru_cache(maxsize=1)
def get_engine() -> Engine:
    return Engine()
