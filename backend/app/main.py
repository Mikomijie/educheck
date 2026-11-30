"""EduCheck API. Run:  uvicorn app.main:app --reload --port 8000"""
from __future__ import annotations

import os
from typing import Optional

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Query, Request
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

load_dotenv()

from .agent import AgentUnavailable, run_agent, write_brief  # noqa: E402
from .engine import DEFAULT_WEIGHTS, LAST_YEAR, MODEL_CARD, clean, get_engine  # noqa: E402
from .insights import build_insights  # noqa: E402
from .limits import check as rate_check  # noqa: E402
from .regions import REGIONS  # noqa: E402
from .sdg12 import build_sdg12  # noqa: E402

app = FastAPI(title="EduCheck API", version="1.0.0")
origins = [o.strip() for o in os.getenv("ALLOWED_ORIGINS", "*").split(",") if o.strip()]
app.add_middleware(CORSMiddleware, allow_origins=origins, allow_methods=["*"], allow_headers=["*"])


def _engine():
    return get_engine()


@app.get("/api/health")
def health():
    e = _engine()
    return {"status": "ok", "countries_scored": int(len(e.scored)), "agent_enabled": bool(os.getenv("OPENROUTER_API_KEY"))}


@app.get("/api/overview")
def overview():
    return _engine().overview()


@app.get("/api/regions")
def regions():
    return {"regions": REGIONS}


@app.get("/api/countries")
def countries():
    return _engine().countries_list()


@app.get("/api/years")
def years():
    return {"years": _engine().years()}


@app.get("/api/map")
def map_data(year: Optional[int] = Query(None, description="Leave empty for each country's latest scored year")):
    return _engine().map_data(year)


@app.get("/api/country/{code}")
def country(code: str):
    try:
        return _engine().country(code)
    except KeyError:
        raise HTTPException(404, f"Unknown country code {code}")


@app.get("/api/priority")
def priority(
    learning: Optional[float] = Query(None, ge=0, le=1), exclusion: Optional[float] = Query(None, ge=0, le=1),
    retention: Optional[float] = Query(None, ge=0, le=1), resources: Optional[float] = Query(None, ge=0, le=1),
    region: Optional[str] = None, limit: int = Query(200, ge=1, le=300), include_stale: bool = True,
):
    w = {"learning": learning, "exclusion": exclusion, "retention": retention, "resources": resources}
    return {"weights": {**DEFAULT_WEIGHTS, **{k: v for k, v in w.items() if v is not None}},
            "countries": _engine().priority(w, region, limit, include_stale),
            "note": "Help-type tags are simple rules of thumb, not model outputs."}


@app.get("/api/scenario")
def scenario(
    code: str, year: Optional[int] = None, out_of_school: Optional[float] = Query(None, ge=0, le=100),
    completion: Optional[float] = Query(None, ge=0, le=100), gdp: Optional[float] = Query(None, gt=0),
    gdp_multiplier: Optional[float] = Query(None, gt=0, le=20),
):
    try:
        return _engine().scenario(code, year, out_of_school, completion, gdp, gdp_multiplier)
    except KeyError:
        raise HTTPException(404, f"Unknown country code {code}")
    except ValueError as ex:
        raise HTTPException(400, str(ex))


@app.get("/api/insights")
def insights():
    return build_insights(_engine())


@app.get("/api/performance")
def performance(n: int = Query(5, ge=1, le=20)):
    return _engine().performance(n)


@app.get("/api/equity")
def equity(region: Optional[str] = None, level: str = Query("secondary", pattern="^(primary|secondary|tertiary)$")):
    return _engine().equity(region, level)


@app.get("/api/sdg12")
def sdg12(n: int = Query(12, ge=1, le=40)):
    return build_sdg12(_engine(), n)


@app.get("/api/method")
def method():
    e = _engine()
    return clean({
        "model": MODEL_CARD,
        "risk_cutoffs": {"urgent_below": e.cut_urgent, "support_below": e.cut_support},
        "scenario_limits": e.limits, "last_observed_year": LAST_YEAR,
        "data_gaps": [
            "Nigeria cannot be scored: our datasets have no out-of-school rate for it.",
            "Some countries' latest data is old (flagged 'old data' below 2010).",
            "Only about 104 countries report school internet access; 144 report pupils per qualified teacher.",
            "Help-type tags are rules of thumb, not model outputs.",
            "Doing-better-than-expected figures are a preview until held-out predictions are available.",
        ],
        "sources": ["World Bank EdStats", "UNESCO Institute for Statistics", "IMF World Economic Outlook",
                    "10Alytics hackathon datasets"],
    })


class AgentRequest(BaseModel):
    message: str = Field(min_length=1, max_length=1000)
    history: list[dict] = []


@app.post("/api/agent")
def agent(req: AgentRequest, request: Request):
    rate_check(request)
    try:
        return run_agent(req.message, req.history)
    except AgentUnavailable as ex:
        raise HTTPException(503, str(ex))
    except Exception as ex:  # network, quota, bad model name
        raise HTTPException(502, f"The AI service could not answer right now ({type(ex).__name__}). The rest of the app still works.")


@app.get("/api/brief/{code}")
def brief(code: str, request: Request):
    rate_check(request)
    e = _engine()
    code = (e.resolve(code) or "").upper()
    if not code:
        raise HTTPException(404, "Unknown country")
    try:
        return write_brief(code)
    except AgentUnavailable as ex:
        raise HTTPException(503, str(ex))
    except Exception as ex:
        raise HTTPException(502, f"The AI service could not write the brief right now ({type(ex).__name__}).")
