"""EduCheck agent: an OpenRouter chat model that can only answer through the app's own tools."""
from __future__ import annotations

import json
import os
from typing import Any, Optional

from .engine import MODEL_CARD, get_engine


class AgentUnavailable(Exception):
    """Raised when the agent cannot run (for example no API key). The rest of the app keeps working."""


SYSTEM_PROMPT = """You are EduCheck, an assistant for education planners and non-technical decision makers.
You answer questions about learning, children out of school, teens finishing middle school, and where help is needed most.

Rules you must follow:
1. Use the tools for every number. Never state a figure that a tool did not return. If a tool did not give it, say you do not have it.
2. Always give the country and the year next to a number. If data is marked old (before 2010), say so.
3. If a country cannot be assessed (status not_scorable), say which input is missing and share only the figures the tool gave. Never guess.
4. For scenarios, say the result shows what goes together in the data, not a guaranteed outcome.
5. Use plain words. Say "years of schooling that really count" or "learning years", not technical terms. No jargon like R squared or Random Forest unless asked.
6. Keep answers short: a few sentences or a short list. Lead with the answer.
7. The three help types (get children enrolled, keep teens in school, more qualified teachers) are simple rules of thumb, not model outputs. Say so if asked.
8. Say which kind of number it is: measured (observed), model estimate, or what-if scenario. Never mix them up.
9. Call scenarios "association-based exploratory estimates". Never promise a real-world effect, and never say one thing causes another.
10. Missing data stays missing. Do not fill a gap from general knowledge or other sources.
11. High spending next to weak learning is not proof of waste, corruption or inefficiency. Say it is a reason to ask questions.
12. Never describe accuracy as a percent of right answers. Say the typical error is about 9 months of schooling.
13. Give priorities to investigate, not guaranteed fixes. People make the final decision.
14. If a question is not about education data in this app, say you can only help with that and suggest an example question."""

TOOLS = [
    {"type": "function", "function": {
        "name": "get_country",
        "description": "Get the latest assessment for one country: learning years, risk level, out-of-school rate, middle-school completion, help types, or why it cannot be scored.",
        "parameters": {"type": "object", "properties": {"country": {"type": "string", "description": "Country name or ISO3 code"}}, "required": ["country"]}}},
    {"type": "function", "function": {
        "name": "rank_countries",
        "description": "Rank countries by urgency (0 to 100). Optional region filter and weights for learning, exclusion, retention, resources.",
        "parameters": {"type": "object", "properties": {
            "top": {"type": "integer", "description": "How many to return, default 5"},
            "region": {"type": "string", "description": "One of: Sub-Saharan Africa, South Asia, East Asia & Pacific, Europe & Central Asia, Latin America & Caribbean, Middle East & North Africa, North America"},
            "learning": {"type": "number"}, "exclusion": {"type": "number"}, "retention": {"type": "number"}, "resources": {"type": "number"},
            "include_stale": {"type": "boolean", "description": "Default false hides countries whose latest data is before 2010. Set true to include them."}}}}},
    {"type": "function", "function": {
        "name": "run_scenario",
        "description": "What-if for one country: change completion (percent), out-of-school rate (percent), or income (multiplier) and see expected learning years.",
        "parameters": {"type": "object", "properties": {
            "country": {"type": "string"}, "completion": {"type": "number", "description": "Teens finishing middle school, percent"},
            "out_of_school": {"type": "number", "description": "Children out of school, percent"},
            "gdp_multiplier": {"type": "number", "description": "Multiply today's income per person, for example 2"},
            "year": {"type": "integer", "description": "Scenario year such as 2030, uses projected income"}}, "required": ["country"]}}},
    {"type": "function", "function": {
        "name": "compare_countries",
        "description": "Compare several countries side by side on the same measures.",
        "parameters": {"type": "object", "properties": {"countries": {"type": "array", "items": {"type": "string"}}}, "required": ["countries"]}}},
    {"type": "function", "function": {
        "name": "list_unscorable",
        "description": "List countries that have some data but cannot be assessed because an input is missing.",
        "parameters": {"type": "object", "properties": {"region": {"type": "string"}}}}},
    {"type": "function", "function": {
        "name": "gender_gap",
        "description": "Where girls or boys are behind in enrolment (gender parity index) at primary, secondary or tertiary level.",
        "parameters": {"type": "object", "properties": {
            "level": {"type": "string", "enum": ["primary", "secondary", "tertiary"]}, "region": {"type": "string"}}}}},
]


def _country_compact(row: dict) -> dict:
    keys = ["country", "code", "region", "year", "stale", "predicted_learning_years", "observed_learning_years", "risk_label",
            "out_of_school_rate", "completion_rate", "gdp_per_capita_ppp", "pupils_per_teacher", "internet_pct", "actions", "priority_score", "rank"]
    out = {k: row[k] for k in keys if k in row}
    if "completion_rate" in out:
        out["teens_finishing_middle_school_pct"] = out.pop("completion_rate")
    return out


def call_tool(name: str, args: dict) -> dict:
    e = get_engine()
    try:
        if name == "get_country":
            code = e.resolve(args.get("country", ""))
            if not code:
                return {"error": f"No country matches '{args.get('country')}'"}
            c = e.country(code)
            if c["status"] == "scored":
                r = _country_compact(c["latest"])
                r["status"] = "scored"
                r["summary"] = (f"{r['country']} ({r['year']}): {r['predicted_learning_years']} learning years, "
                                f"{r['risk_label'].lower()}, {r['out_of_school_rate']}% out of school, {r['completion_rate']}% finish middle school.")
                return r
            return {"country": c["country"], "code": code, "status": "not_scorable", "reason": c["reason"],
                    "known_figures": c["known_figures"], "summary": f"{c['country']} cannot be assessed. {c['reason']}"}
        if name == "rank_countries":
            weights = {k: args.get(k) for k in ("learning", "exclusion", "retention", "resources")}
            rows = e.priority(weights, args.get("region"), int(args.get("top") or 5), args.get("include_stale", False))
            items = [_country_compact(r) for r in rows]
            return {"ranking": items, "summary": "; ".join(f"{r['rank']}. {r['country']} {r['priority_score']} ({r['year']})" for r in items),
                    "note": "" if args.get("include_stale", False) else "Countries whose latest data is from before 2010 are left out unless asked for."}
        if name == "run_scenario":
            code = e.resolve(args.get("country", ""))
            if not code:
                return {"error": f"No country matches '{args.get('country')}'"}
            res = e.scenario(code, args.get("year"), args.get("out_of_school"), args.get("completion"), None, args.get("gdp_multiplier"))
            return {"country": res["country"], "data_year": res["data_year"], "today_learning_years": res["baseline"]["learning_years"],
                    "scenario_learning_years": res["scenario"]["learning_years"], "change": res["delta"],
                    "level": res["scenario"]["risk_label"], "years_to_next_level": res["scenario"]["years_to_next_level"],
                    "assumed_inputs": res["assumed_inputs"], "clipped": res["clipped"], "disclaimer": res["disclaimer"], "summary": res["summary"]}
        if name == "compare_countries":
            out = []
            for q in args.get("countries", [])[:6]:
                code = e.resolve(q)
                if not code:
                    out.append({"query": q, "error": "not found"})
                elif code in e.scored.index:
                    out.append(_country_compact(e._row(code, e.scored.loc[code])))
                else:
                    c = e.country(code)
                    out.append({"country": c["country"], "status": "not_scorable", "reason": c["reason"]})
            return {"countries": out, "summary": f"Compared {len(out)} countries."}
        if name == "list_unscorable":
            m = e.map_data(None)["unscorable"]
            if args.get("region"):
                m = [x for x in m if e.country(x["code"])["region"] == args["region"]]
            return {"countries": m[:40], "count": len(m), "summary": f"{len(m)} countries have some data but cannot be assessed."}
        if name == "gender_gap":
            g = e.equity(args.get("region"), args.get("level") or "secondary")
            return {**g, "summary": f"{g.get('girls_behind')} countries with girls behind, {g.get('boys_behind')} with boys behind." if g.get("available") else "Gender data unavailable."}
    except KeyError as ex:
        return {"error": f"Unknown: {ex}"}
    except ValueError as ex:
        return {"error": str(ex)}
    return {"error": f"Unknown tool {name}"}


def _client():
    key = os.getenv("OPENROUTER_API_KEY")
    if not key:
        raise AgentUnavailable("The assistant is switched off: add OPENROUTER_API_KEY on the server to enable it.")
    from openai import OpenAI
    return OpenAI(base_url="https://openrouter.ai/api/v1", api_key=key,
                  default_headers={"X-Title": "EduCheck"})


def run_agent(message: str, history: Optional[list[dict]] = None, max_rounds: int = 6) -> dict:
    client = _client()
    model = os.getenv("OPENROUTER_MODEL", "openai/gpt-4o-mini")
    messages: list[dict[str, Any]] = [{"role": "system", "content": SYSTEM_PROMPT}]
    for h in (history or [])[-8:]:
        if h.get("role") in ("user", "assistant") and h.get("content"):
            messages.append({"role": h["role"], "content": str(h["content"])})
    messages.append({"role": "user", "content": message})
    trace: list[dict] = []
    for _ in range(max_rounds):
        resp = client.chat.completions.create(model=model, messages=messages, tools=TOOLS, tool_choice="auto", temperature=0.2)
        msg = resp.choices[0].message
        if not msg.tool_calls:
            return {"answer": msg.content or "", "trace": trace, "model": model}
        messages.append({"role": "assistant", "content": msg.content or "", "tool_calls": [
            {"id": tc.id, "type": "function", "function": {"name": tc.function.name, "arguments": tc.function.arguments or "{}"}}
            for tc in msg.tool_calls]})
        for tc in msg.tool_calls:
            try:
                args = json.loads(tc.function.arguments or "{}")
            except json.JSONDecodeError:
                args = {}
            result = call_tool(tc.function.name, args)
            trace.append({"tool": tc.function.name, "args": args, "summary": result.get("summary") or result.get("error", "")})
            messages.append({"role": "tool", "tool_call_id": tc.id, "content": json.dumps(result, default=str)})
    return {"answer": "I could not finish that in the allowed steps. Try a narrower question.", "trace": trace, "model": model}


def write_brief(code: str) -> dict:
    """One-page plain-language brief for a minister of education, written from this country's data only."""
    e = get_engine()
    c = e.country(code)
    data: dict[str, Any] = {"country": c["country"], "status": c["status"]}
    if c["status"] == "scored":
        data["latest"] = _country_compact(c["latest"])
        data["help_types"] = c["latest"]["actions"]
        data["materials"] = c["latest"]["materials_hint"]
        data["scenario_completion_60"] = call_tool("run_scenario", {"country": code, "completion": 60})
    else:
        data["reason"] = c["reason"]
        data["known_figures"] = c["known_figures"]
    client = _client()
    model = os.getenv("OPENROUTER_MODEL", "openai/gpt-4o-mini")
    prompt = (
        "Write a one-page brief for a Minister of Education using ONLY the data below. Plain words, no jargon. "
        "Use these headings: Situation, What the data shows, What could help, What we do not know. "
        "Name the year of every figure. If the data is old or missing, say so. "
        "Teens finishing middle school means lower-secondary completion, not primary. Do not claim that no newer data exists or that no trend is available; say only which year the figures come from. "
        f"End with: {MODEL_CARD['disclaimer']}\n\nDATA:\n{json.dumps(data, default=str)}"
    )
    resp = client.chat.completions.create(model=model, messages=[
        {"role": "system", "content": "You write short, honest policy briefs. You never add facts that are not in the data."},
        {"role": "user", "content": prompt}], temperature=0.3)
    return {"country": c["country"], "brief": resp.choices[0].message.content or "", "model": model}
