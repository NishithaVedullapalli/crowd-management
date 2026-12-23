from __future__ import annotations

import certifi
from pymongo import MongoClient
from pymongo.database import Database

from app.core.config import settings

_client: MongoClient | None = None


def _build_client() -> MongoClient:
    uri = (settings.mongodb_uri or "").strip()
    if not uri:
        raise RuntimeError("MONGODB_URI is not configured")

    kwargs: dict[str, object] = {
        "serverSelectionTimeoutMS": 10000,
        "connectTimeoutMS": 10000,
        "socketTimeoutMS": 20000,
    }
    if "mongodb+srv://" in uri or "mongodb.net" in uri:
        kwargs["tlsCAFile"] = certifi.where()

    return MongoClient(uri, **kwargs)


def get_client() -> MongoClient:
    global _client
    if _client is None:
        _client = _build_client()
    return _client


def get_db() -> Database:
    return get_client()[settings.mongodb_db]


class _LazyClientProxy:
    def __getattr__(self, name: str):
        return getattr(get_client(), name)


class _LazyDbProxy:
    def __getattr__(self, name: str):
        return getattr(get_db(), name)


client = _LazyClientProxy()
db = _LazyDbProxy()