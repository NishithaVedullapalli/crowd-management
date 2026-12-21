from datetime import datetime, timezone

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from app.core.config import settings
from database.mongo import get_db
from qr_module.generator.token_codec import encode_token
from qr_module.verifier.payload_validator import validate_qr_payload

router = APIRouter(prefix="/qr", tags=["qr"])


class QRIssueRequest(BaseModel):
    booking_id: str = Field(..., min_length=3, max_length=32)


class QRVerifyRequest(BaseModel):
    token: str = Field(..., min_length=10, max_length=2048)


def _secret_key() -> str:
    return str(
        getattr(settings, "qr_secret", None)
        or getattr(settings, "secret_key", None)
        or "dev-qr-secret"
    )


@router.post("/issue")
async def issue_qr_token(payload: QRIssueRequest):
    db = get_db()
    booking_id = payload.booking_id.strip()
    booking = db.bookings.find_one({"booking_id": booking_id}, {"_id": 0})
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")

    issued_at = datetime.now(timezone.utc).isoformat()
    claims = {
        "pass_id": booking["booking_id"],
        "booking_id": booking["booking_id"],
        "ghat_id": booking["ghat_id"],
        "date": booking["date"],
        "slot_code": booking["slot_code"],
        "people_count": int(booking.get("people_count", 1)),
        "issued_at": issued_at,
    }
    token = encode_token(claims, secret_key=_secret_key())

    return {
        "booking_id": booking_id,
        "qr_token": token,
        "payload": claims,
    }


@router.post("/verify")
async def verify_qr_token(payload: QRVerifyRequest):
    token = payload.token.strip()
    try:
        validated = validate_qr_payload(token, secret_key=_secret_key())
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))

    booking_id = validated["pass_id"]
    db = get_db()
    booking = db.bookings.find_one({"booking_id": booking_id}, {"_id": 0})
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")

    return {
        "valid": booking.get("status") != "cancelled",
        "status": booking.get("status"),
        "payload": {
            "booking_id": booking_id,
            "pass_id": validated["pass_id"],
            "slot_id": validated.get("slot_id"),
            "gate_id": validated.get("gate_id"),
            "exp": validated["exp"],
            "ghat_id": booking.get("ghat_id"),
            "date": booking.get("date"),
            "slot_code": booking.get("slot_code"),
            "people_count": int(booking.get("people_count", 1)),
        },
    }