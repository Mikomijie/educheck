"""Where to target (SDG 12): an overlap screen of school pressures, plus a labelled rule of thumb.

Not a measure of waste. It counts how many pressures overlap in each country that already needs urgent help.
"""
from __future__ import annotations

import numpy as np

from .engine import clean

PRESSURES = [
    ("out_of_school_rate", "high", 67, "Many children out of school"),
    ("completion_rate", "low", 33, "Few teens finish middle school"),
    ("pupils_per_teacher", "high", 67, "Crowded classrooms"),
    ("internet_pct", "low", 33, "Little school internet"),
]


def build_sdg12(e, n: int = 12) -> dict:
    rows = e.priority(include_stale=False)
    cut: dict[str, float] = {}
    for key, _, q, _ in PRESSURES:
        vals = [r[key] for r in rows if r.get(key) is not None]
        if vals:
            cut[key] = float(np.percentile(vals, q))

    out = []
    for r in rows:
        if r["risk"] != "urgent":
            continue
        found, checked = [], 0
        for key, side, _, label in PRESSURES:
            v = r.get(key)
            if v is None or key not in cut:
                continue
            checked += 1
            if (side == "high" and v >= cut[key]) or (side == "low" and v <= cut[key]):
                found.append(label)
        few_finish = r.get("completion_rate") is not None and "completion_rate" in cut and r["completion_rate"] <= cut["completion_rate"]
        rule = (
            "Start lessons on sustainable living in primary school. Few teens reach the later grades, so waiting for secondary school would miss most children."
            if few_finish
            else "Add lessons on sustainable living in middle school, where most children still reach."
        )
        out.append({
            "code": r["code"], "country": r["country"], "region": r["region"], "year": r["year"],
            "internet_pct": r["internet_pct"], "pupils_per_teacher": r["pupils_per_teacher"],
            "actions": r["actions"], "materials_hint": r["materials_hint"], "priority_score": r["priority_score"],
            "pressures": found, "pressures_checked": checked, "sustainability_rule": rule,
        })
    out = [x for x in out if x["pressures_checked"] >= 3]
    out.sort(key=lambda x: (-(len(x["pressures"]) / x["pressures_checked"]), -x["priority_score"]))
    out = out[:n]
    known = sum(1 for r in out if r["internet_pct"] is not None)
    return clean({
        "countries": out, "internet_known_among_listed": known,
        "internet_coverage_countries": int(e.ctx["internet_pct"].notna().sum()),
        "cutoffs": {k: round(v, 1) for k, v in cut.items()},
        "note": "Only countries that already need urgent help are listed, and only data from 2010 or later is used. "
                "We count how many of four pressures overlap: many children out of school, few teens finishing middle school, crowded classrooms, "
                "and little school internet. A pressure counts when a country is in the worst third on that measure. "
                "Countries with fewer than three known measures are left out, and an unknown measure is never counted as a pressure. "
                "This is a targeting aid, not a measure of resource waste: none of these datasets measure waste directly.",
    })
