"""Simple in-memory request limit for the AI endpoints, so one visitor cannot drain the free key."""
from __future__ import annotations

import time
from collections import defaultdict, deque

from fastapi import HTTPException, Request

WINDOW_SECONDS = 600
PER_VISITOR = 20
PER_DAY = 400

_visits: dict[str, deque] = defaultdict(deque)
_today: deque = deque()


def check(request: Request) -> None:
    now = time.time()
    fwd = request.headers.get("x-forwarded-for", "")
    who = fwd.split(",")[0].strip() or (request.client.host if request.client else "unknown")
    mine = _visits[who]
    while mine and now - mine[0] > WINDOW_SECONDS:
        mine.popleft()
    while _today and now - _today[0] > 86400:
        _today.popleft()
    if len(mine) >= PER_VISITOR:
        raise HTTPException(429, "You have asked a lot in a short time. Please wait a few minutes and try again.")
    if len(_today) >= PER_DAY:
        raise HTTPException(429, "The AI has reached its daily limit. The rest of the app still works. Please try again tomorrow.")
    mine.append(now)
    _today.append(now)
