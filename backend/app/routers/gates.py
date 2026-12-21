# Gate routes placeholder.
from datetime import datetime, timezone

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from app.services.crowd_service import record_and_broadcast_crowd
from database.mongo import get_db

router = APIRouter(prefix="/gates", tags=["gates"])


class GateScanRequest(BaseModel):
    booking_id: str = Field(..., min_length=3, max_length=32)
    gate_id: str = Field(..., min_length=2, max_length=32)
    action: str = Field(default="entry", pattern="^(entry|exit)$")


@router.post("/scan")
async def scan_gate_pass(payload: GateScanRequest):
    db = get_db()
    booking_id = payload.booking_id.strip()

    booking = db.bookings.find_one({"booking_id": booking_id})
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")

    if booking.get("status") == "cancelled":
        raise HTTPException(status_code=409, detail="Booking is cancelled")

    people_count = int(booking.get("people_count", 1))
    ghat_id = booking["ghat_id"]
    now_iso = datetime.now(timezone.utc).isoformat()

    if payload.action == "entry":
        if booking.get("status") == "checked_in":
            raise HTTPException(status_code=409, detail="Booking already checked in")

        db.bookings.update_one(
            {"booking_id": booking_id},
            {
                "$set": {
                    "status": "checked_in",
                    "entry_gate": payload.gate_id.strip(),
                    "checked_in_at": now_iso,
                }
            },
        )
        delta = people_count
    else:
        db.bookings.update_one(
            {"booking_id": booking_id},
            {
                "$set": {
                    "status": "checked_out",
                    "exit_gate": payload.gate_id.strip(),
                    "checked_out_at": now_iso,
                }
            },
        )
        delta = -people_count

    db.gate_logs.insert_one(
        {
            "booking_id": booking_id,
            "ghat_id": ghat_id,
            "gate_id": payload.gate_id.strip(),
            "action": payload.action,
            "people_count": people_count,
            "recorded_at": now_iso,
        }
    )

    snapshot = await record_and_broadcast_crowd(
        ghat_id=ghat_id,
        delta=delta,
        source=f"gate:{payload.gate_id.strip()}",
        date=booking.get("date"),
    )

    return {
        "status": "ok",
        "booking_id": booking_id,
        "action": payload.action,
        "crowd": snapshot,
    }