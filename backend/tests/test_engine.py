import numpy as np
import pytest
from fastapi.testclient import TestClient

from app.engine import FEATURES, get_engine
from app.main import app

client = TestClient(app)


def test_model_matches_saved_predictions():
    """Our numpy forest must reproduce the notebook's saved predictions exactly."""
    e = get_engine()
    df = e.all[e.all["predicted_learning_years"].notna()].copy()
    df["log_gdp_per_capita"] = np.log10(df["gdp_per_capita_ppp"])
    pred = e.forest.predict(df[FEATURES].to_numpy())
    assert np.abs(pred - df["predicted_learning_years"].to_numpy()).max() < 1e-4


def test_overview_counts():
    o = get_engine().overview()
    assert o["countries_scored"] == sum(o["by_risk"].values())
    assert o["by_risk"]["urgent"] > 40
    assert o["by_region"]["Sub-Saharan Africa"]["urgent"] > 25


def test_niger_in_top_three_and_nigeria_not_scorable():
    e = get_engine()
    top = e.priority(limit=3)
    assert "NER" in [r["code"] for r in top]
    assert all(r["region"] == "Sub-Saharan Africa" for r in top)
    ng = e.country("NGA")
    assert ng["status"] == "not_scorable"
    assert "out-of-school rate" in ng["missing_inputs"]


def test_scenario_completion_beats_gdp_for_niger():
    e = get_engine()
    comp = e.scenario("NER", completion=60)
    gdp = e.scenario("NER", gdp_multiplier=2)
    assert comp["delta"] > 2.0
    assert gdp["delta"] < 0.5
    assert comp["scenario"]["risk"] == "urgent"   # still not out of the urgent group


def test_scenario_clips_to_training_range():
    r = get_engine().scenario("NER", completion=100, out_of_school=0)
    assert r["clipped"].get("out_of_school") is not None


def test_priority_weights_change_order():
    e = get_engine()
    a = [r["code"] for r in e.priority(limit=10)]
    b = [r["code"] for r in e.priority({"learning": 0, "exclusion": 1, "retention": 0, "resources": 0}, limit=10)]
    assert a != b


def test_resolve_names():
    e = get_engine()
    assert e.resolve("niger") == "NER"
    assert e.resolve("DR Congo") == "COD"
    assert e.resolve("zzzz") is None


@pytest.mark.parametrize("path", [
    "/api/health", "/api/overview", "/api/countries", "/api/years", "/api/map", "/api/map?year=2020",
    "/api/country/NER", "/api/country/NGA", "/api/priority?limit=5", "/api/priority?region=South%20Asia",
    "/api/scenario?code=NER&completion=60", "/api/scenario?code=NGA&out_of_school=30&year=2030",
    "/api/performance", "/api/equity", "/api/equity?region=Sub-Saharan%20Africa&level=primary", "/api/sdg12", "/api/method",
])
def test_endpoints_ok(path):
    r = client.get(path)
    assert r.status_code == 200, r.text
    assert "NaN" not in r.text


def test_errors():
    assert client.get("/api/country/XXX").status_code == 404
    assert client.get("/api/scenario?code=XXX").status_code == 404


def test_agent_without_key_is_503(monkeypatch):
    monkeypatch.delenv("OPENROUTER_API_KEY", raising=False)
    r = client.post("/api/agent", json={"message": "hello"})
    assert r.status_code == 503
