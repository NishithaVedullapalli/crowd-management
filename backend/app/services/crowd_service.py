# Crowd service placeholder.
from datetime import datetime, timezone
from typing import Any

from app.ws_manager import ws_manager
from database.mongo import get_db


def _classify_crowd_level(ratio: float) -> str:
    if ratio >= 0.9:
        return "critical"
    if ratio >= 0.7:
        return "high"
    if ratio >= 0.4:
        return "moderate"
    return "low"


def get_ghat_crowd_snapshot(ghat_id: str, date: str | None = None) -> dict[str, Any] | None:
    db = get_db()
    ghat = db.ghats.find_one({"ghat_id": ghat_id}, {"_id": 0})
    if not ghat:
        return None

    slot_query: dict[str, Any] = {"ghat_id": ghat_id}
    if date:
        slot_query["date"] = date

    slots = list(db.time_slots.find(slot_query, {"_id": 0}))
    booked_total = sum(int(s.get("booked_count", 0)) for s in slots)
    slot_capacity_total = sum(int(s.get("capacity", 0)) for s in slots)
    max_capacity = int(ghat.get("max_capacity") or slot_capacity_total or 1)

    ratio = booked_total / max_capacity if max_capacity else 0.0

    return {
        "ghat_id": ghat_id,
        "name": ghat.get("name", ghat_id),
        "zone": ghat.get("zone"),
        "date": date,
        "active_slots": len(slots),
        "current_count": booked_total,
        "max_capacity": max_capacity,
        "occupancy_ratio": round(ratio, 3),
        "crowd_level": _classify_crowd_level(ratio),
        "updated_at": datetime.now(timezone.utc).isoformat(),
    }


async def record_and_broadcast_crowd(
    ghat_id: str,
    delta: int,
    source: str = "gate",
    date: str | None = None,
) -> dict[str, Any] | None:
    db = get_db()
    ghat = db.ghats.find_one({"ghat_id": ghat_id}, {"_id": 0})
    if not ghat:
        return None

    event = {
        "ghat_id": ghat_id,
        "delta": delta,
        "source": source,
        "date": date,
        "recorded_at": datetime.now(timezone.utc).isoformat(),
    }
    db.crowd_logs.insert_one(event)

    snapshot = get_ghat_crowd_snapshot(ghat_id=ghat_id, date=date)
    if snapshot:
        await ws_manager.broadcast(
            ghat_id,
            {
                "type": "crowd_update",
                "data": snapshot,
            },
        )
    return snapshot