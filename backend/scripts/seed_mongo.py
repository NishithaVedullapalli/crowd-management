import asyncio
import sys
from datetime import date, timedelta
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parents[2]
BACKEND_DIR = ROOT_DIR / "backend"
for p in (str(ROOT_DIR), str(BACKEND_DIR)):
    if p not in sys.path:
        sys.path.insert(0, p)

from app.core.config import settings  # noqa: E402
from database import mongo as mongo_mod  # noqa: E402


def get_mongo_db():
    if hasattr(mongo_mod, "get_db") and callable(mongo_mod.get_db):
        return mongo_mod.get_db()
    if hasattr(mongo_mod, "db"):
        return mongo_mod.db
    if hasattr(mongo_mod, "client"):
        return mongo_mod.client[settings.mongodb_db]
    raise RuntimeError("Could not find get_db(), db, or client in database/mongo.py")


SAMPLE_GHATS = [
    {"ghat_id": "GHAT-01", "name": "Ram Ghat", "zone": "North", "max_capacity": 500, "status": "active"},
    {"ghat_id": "GHAT-02", "name": "Triveni Ghat", "zone": "Central", "max_capacity": 800, "status": "active"},
    {"ghat_id": "GHAT-03", "name": "Saraswati Ghat", "zone": "South", "max_capacity": 350, "status": "active"},
]

SLOT_CODES = [
    ("05:00-06:30", 0.6),
    ("06:30-08:00", 0.8),
    ("17:00-18:30", 1.0),
    ("18:30-20:00", 0.9),
]


async def seed_data() -> None:
    db = get_mongo_db()
    print(f"Seeding MongoDB database: {settings.mongodb_db}")

    for ghat in SAMPLE_GHATS:
        await asyncio.to_thread(
            db.ghats.update_one,
            {"ghat_id": ghat["ghat_id"]},
            {"$set": ghat},
            upsert=True,
        )

    today = date.today()
    for day_offset in range(3):
        slot_date = (today + timedelta(days=day_offset)).isoformat()
        for ghat in SAMPLE_GHATS:
            for slot_code, ratio in SLOT_CODES:
                capacity = int(ghat["max_capacity"] * ratio)
                doc = {
                    "ghat_id": ghat["ghat_id"],
                    "date": slot_date,
                    "slot_code": slot_code,
                    "capacity": capacity,
                    "booked_count": 0,
                    "status": "open",
                }
                await asyncio.to_thread(
                    db.time_slots.update_one,
                    {"ghat_id": doc["ghat_id"], "date": doc["date"], "slot_code": doc["slot_code"]},
                    {"$setOnInsert": doc},
                    upsert=True,
                )

    ghat_count = await asyncio.to_thread(db.ghats.count_documents, {})
    slot_count = await asyncio.to_thread(db.time_slots.count_documents, {})
    print(f"Seed complete -> ghats: {ghat_count}, time_slots: {slot_count}")


if __name__ == "__main__":
    asyncio.run(seed_data())
