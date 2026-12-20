# Crowd management routes placeholder.
from fastapi import APIRouter, HTTPException, Query, WebSocket, WebSocketDisconnect
from pydantic import BaseModel, Field

from app.services.crowd_service import get_ghat_crowd_snapshot, record_and_broadcast_crowd
from app.ws_manager import ws_manager

router = APIRouter(prefix="/crowd", tags=["crowd"])


class CrowdEventRequest(BaseModel):
    delta: int = Field(..., ge=-500, le=500)
    source: str = Field(default="gate", min_length=2, max_length=32)
    date: str | None = Field(default=None, max_length=20)


@router.get("/{ghat_id}")
async def ghat_crowd_snapshot(ghat_id: str, date: str | None = Query(default=None)):
    snapshot = get_ghat_crowd_snapshot(ghat_id=ghat_id.strip(), date=date)
    if not snapshot:
        raise HTTPException(status_code=404, detail="Ghat not found")
    return {"crowd": snapshot}


@router.post("/{ghat_id}/events")
async def publish_crowd_event(ghat_id: str, payload: CrowdEventRequest):
    snapshot = await record_and_broadcast_crowd(
        ghat_id=ghat_id.strip(),
        delta=payload.delta,
        source=payload.source.strip(),
        date=payload.date,
    )
    if not snapshot:
        raise HTTPException(status_code=404, detail="Ghat not found")
    return {"crowd": snapshot}


@router.websocket("/ws/{ghat_id}")
async def crowd_websocket(websocket: WebSocket, ghat_id: str):
    clean_ghat_id = ghat_id.strip()
    await ws_manager.connect(clean_ghat_id, websocket)
    try:
        initial = get_ghat_crowd_snapshot(clean_ghat_id)
        if initial:
            await websocket.send_json({"type": "crowd_snapshot", "data": initial})
        while True:
            message = await websocket.receive_text()
            if message == "ping":
                await websocket.send_json({"type": "pong"})
    except WebSocketDisconnect:
        await ws_manager.disconnect(clean_ghat_id, websocket)
    except Exception:
        await ws_manager.disconnect(clean_ghat_id, websocket)