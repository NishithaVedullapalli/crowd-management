# Ghat routes placeholder.
from fastapi import APIRouter, HTTPException, Query
from database.mongo import get_db

router = APIRouter(prefix="/ghats", tags=["ghats"])


@router.get("")
async def list_ghats():
    db = get_db()
    ghats = list(db.ghats.find({}, {"_id": 0}))
    return {"ghats": ghats}


@router.get("/{ghat_id}/slots")
async def list_ghat_slots(ghat_id: str, date: str | None = Query(default=None)):
    db = get_db()
    ghat = db.ghats.find_one({"ghat_id": ghat_id}, {"_id": 0})
    if not ghat:
        raise HTTPException(status_code=404, detail="Ghat not found")

    query = {"ghat_id": ghat_id}
    if date:
        query["date"] = date

    slots = list(db.time_slots.find(query, {"_id": 0}))
    return {"ghat_id": ghat_id, "slots": slots}