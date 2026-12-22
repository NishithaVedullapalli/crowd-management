import asyncio
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from starlette.middleware.base import BaseHTTPMiddleware

from app.core.config import settings
from app.routers import auth, bookings, crowd, gates, ghats, qr_routes
from database.mongo import get_db


class SecurityHeadersMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request, call_next):
        response = await call_next(request)
        response.headers.setdefault("X-Content-Type-Options", "nosniff")
        response.headers.setdefault("X-Frame-Options", "DENY")
        response.headers.setdefault("Referrer-Policy", "strict-origin-when-cross-origin")
        return response


@asynccontextmanager
async def lifespan(app: FastAPI):
    db = get_db()
    await asyncio.to_thread(
        db.time_slots.create_index,
        [("ghat_id", 1), ("date", 1), ("slot_code", 1)],
        unique=True,
    )
    await asyncio.to_thread(
        db.bookings.create_index,
        "booking_id",
        unique=True,
    )
    yield


app = FastAPI(title=settings.app_name, lifespan=lifespan)

origins = [o.strip() for o in settings.cors_origins.split(",") if o.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins or ["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.add_middleware(SecurityHeadersMiddleware)


@app.get("/health")
async def health():
    return {"status": "ok", "service": "ghatslot-backend", "db": "mongodb"}


app.include_router(auth.router)
app.include_router(ghats.router)
app.include_router(bookings.router)
app.include_router(crowd.router)
app.include_router(gates.router)
app.include_router(qr_routes.router)

