from datetime import datetime, timezone
from uuid import uuid4

from database.mongo import get_db


def create_booking(
    ghat_id: str,
    date: str,
    slot_code: str,
    people_count: int,
    user_id: str | None = None,
    phone: str | None = None,
    pilgrim_name: str | None = None,
    ration_card_number: str | None = None,
    family_members: list[dict] | None = None,
) -> dict:
    if people_count <= 0:
        raise ValueError("people_count must be greater than 0")

    db = get_db()

    slot = db.time_slots.find_one_and_update(
        {
            "ghat_id": ghat_id,
            "date": date,
            "slot_code": slot_code,
            "$expr": {
                "$lte": [{"$add": ["$booked_count", people_count]}, "$capacity"]
            },
        },
        {"$inc": {"booked_count": people_count}},
        return_document=True,
    )
    if not slot:
        raise LookupError("Slot not found or insufficient capacity")

    booking_id = f"BKG-{uuid4().hex[:10].upper()}"
    doc = {
        "booking_id": booking_id,
        "ghat_id": ghat_id,
        "date": date,
        "slot_code": slot_code,
        "people_count": people_count,
        "user_id": user_id,
        "phone": phone,
        "pilgrim_name": pilgrim_name,
        "ration_card_number": ration_card_number,
        "family_members": family_members or [],
        "status": "confirmed",
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    db.bookings.insert_one(doc)
    doc.pop("_id", None)
    return doc


def list_user_bookings(phone: str) -> list[dict]:
    db = get_db()
    return list(
        db.bookings.find({"phone": phone}, {"_id": 0}).sort("created_at", -1)
    )


def get_booking(booking_id: str) -> dict | None:
    db = get_db()
    return db.bookings.find_one({"booking_id": booking_id}, {"_id": 0})


def cancel_booking(booking_id: str) -> dict | None:
    db = get_db()
    booking = db.bookings.find_one_and_update(
        {"booking_id": booking_id, "status": {"$ne": "cancelled"}},
        {"$set": {"status": "cancelled", "cancelled_at": datetime.now(timezone.utc).isoformat()}},
        return_document=True,
    )
    if not booking:
        return None

    db.time_slots.update_one(
        {
            "ghat_id": booking["ghat_id"],
            "date": booking["date"],
            "slot_code": booking["slot_code"],
        },
        {"$inc": {"booked_count": -int(booking["people_count"])}},
    )
    booking.pop("_id", None)
    return booking
