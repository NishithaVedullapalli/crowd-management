# Booking routes placeholder.
from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel, Field

from app.services.booking_service import cancel_booking, create_booking, get_booking

router = APIRouter(prefix="/bookings", tags=["bookings"])


class CreateBookingRequest(BaseModel):
    ghat_id: str = Field(..., min_length=2, max_length=32)
    date: str = Field(..., min_length=8, max_length=20)
    slot_code: str = Field(..., min_length=2, max_length=32)
    people_count: int = Field(..., ge=1, le=50)
    user_id: str | None = Field(default=None, max_length=64)


@router.post("", status_code=201)
async def create_booking_endpoint(payload: CreateBookingRequest):
    try:
        booking = create_booking(
            ghat_id=payload.ghat_id.strip(),
            date=payload.date.strip(),
            slot_code=payload.slot_code.strip(),
            people_count=payload.people_count,
            user_id=payload.user_id.strip() if payload.user_id else None,
        )
        return {"booking": booking}
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))
    except LookupError as exc:
        raise HTTPException(status_code=409, detail=str(exc))


@router.get("/{booking_id}")
async def get_booking_endpoint(booking_id: str):
    booking = get_booking(booking_id.strip())
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")
    return {"booking": booking}


@router.post("/{booking_id}/cancel")
async def cancel_booking_endpoint(booking_id: str, reason: str | None = Query(default=None)):
    booking = cancel_booking(booking_id.strip())
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found or already cancelled")
    return {"booking": booking, "reason": reason}