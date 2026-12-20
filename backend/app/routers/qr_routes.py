# QR routes placeholder.
import base64
import hashlib
import hmac
import json
from datetime import datetime, timezone

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from app.core.config import settings
from database.mongo import get_db

router = APIRouter(prefix="/qr", tags=["qr"])


class QRIssueRequest(BaseModel):
    booking_id: str = Field(..., min_length=3, max_length=32)


class QRVerifyRequest(BaseModel):
    token: str = Field(..., min_length=10, max_length=2048)


def _signing_key() -> bytes:
    secret = getattr(settings, "qr_secret", None) or getattr(settings, "secret_key", "dev-qr-secret")
    return str(secret).encode("utf-8")


def _sign_payload(payload_b64: str) -> str:
    return hmac.new(_signing_key(), payload_b64.encode("utf-8"), hashlib.sha256).hexdigest()


@router.post("/issue")
async def issue_qr_token(payload: QRIssueRequest):
    db = get_db()
    booking_id = payload.booking_id.strip()
    booking = db.bookings.find_one({"booking_id": booking_id}, {"_id": 0})
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")

    raw_payload = {
        "booking_id": booking["booking_id"],
        "ghat_id": booking["ghat_id"],
        "date": booking["date"],
        "slot_code": booking["slot_code"],
        "people_count": int(booking.get("people_count", 1)),
        "issued_at": datetime.now(timezone.utc).isoformat(),
    }
    encoded = base64.urlsafe_b64encode(json.dumps(raw_payload, separators=(",", ":")).encode("utf-8")).decode("utf-8")
    signature = _sign_payload(encoded)
    token = f"{encoded}.{signature}"

    return {"booking_id": booking_id, "qr_token": token, "payload": raw_payload}


@router.post("/verify")
async def verify_qr_token(payload: QRVerifyRequest):
    token = payload.token.strip()
    if "." not in token:
        raise HTTPException(status_code=400, detail="Malformed QR token")

    encoded, provided_sig = token.rsplit(".", 1)
    expected_sig = _sign_payload(encoded)
    if not hmac.compare_digest(provided_sig, expected_sig):
        raise HTTPException(status_code=401, detail="Invalid QR signature")

    try:
        padded = encoded + "=" * (-len(encoded) % 4)
        decoded = json.loads(base64.urlsafe_b64decode(padded.encode("utf-8")).decode("utf-8"))
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid QR payload")

    db = get_db()
    booking = db.bookings.find_one({"booking_id": decoded.get("booking_id")}, {"_id": 0})
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")

    return {
        "valid": booking.get("status") != "cancelled",
        "status": booking.get("status"),
        "payload": decoded,
    }