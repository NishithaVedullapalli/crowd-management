# WebSocket manager placeholder.
import asyncio
from collections import defaultdict
from typing import Any

from fastapi import WebSocket


class ConnectionManager:
    def __init__(self) -> None:
        self._rooms: dict[str, set[WebSocket]] = defaultdict(set)
        self._lock = asyncio.Lock()

    async def connect(self, ghat_id: str, websocket: WebSocket) -> None:
        await websocket.accept()
        async with self._lock:
            self._rooms[ghat_id].add(websocket)

    async def disconnect(self, ghat_id: str, websocket: WebSocket) -> None:
        async with self._lock:
            sockets = self._rooms.get(ghat_id)
            if sockets is not None:
                sockets.discard(websocket)
                if not sockets:
                    self._rooms.pop(ghat_id, None)

    async def broadcast(self, ghat_id: str, payload: dict[str, Any]) -> None:
        async with self._lock:
            targets = list(self._rooms.get(ghat_id, ()))

        stale: list[WebSocket] = []
        for ws in targets:
            try:
                await ws.send_json(payload)
            except Exception:
                stale.append(ws)

        if stale:
            async with self._lock:
                sockets = self._rooms.get(ghat_id)
                if sockets is not None:
                    for ws in stale:
                        sockets.discard(ws)
                    if not sockets:
                        self._rooms.pop(ghat_id, None)


ws_manager = ConnectionManager()