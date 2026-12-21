import base64
import hashlib
import hmac
import json
import os
import time


def _get_secret(secret_key: str | None = None) -> bytes:
    key = secret_key or os.getenv("QR_SECRET_KEY") or "dev-secret-change-me"
    return key.encode("utf-8")


def encode_token(payload: dict, secret_key: str | None = None, ttl_seconds: int = 3600) -> str:
    data = dict(payload)
    data.setdefault("iat", int(time.time()))
    data.setdefault("exp", data["iat"] + ttl_seconds)
    raw = json.dumps(data, separators=(",", ":"), sort_keys=True).encode("utf-8")
    body = base64.urlsafe_b64encode(raw).decode("ascii").rstrip("=")
    sig = hmac.new(_get_secret(secret_key), body.encode("ascii"), hashlib.sha256).digest()
    tag = base64.urlsafe_b64encode(sig).decode("ascii").rstrip("=")
    return f"{body}.{tag}"


def decode_token(token: str, secret_key: str | None = None) -> dict:
    parts = token.split(".")
    if len(parts) != 2:
        raise ValueError("Invalid token format")
    body, tag = parts
    expected = hmac.new(_get_secret(secret_key), body.encode("ascii"), hashlib.sha256).digest()
    expected_tag = base64.urlsafe_b64encode(expected).decode("ascii").rstrip("=")
    if not hmac.compare_digest(tag, expected_tag):
        raise ValueError("Invalid token signature")
    padded = body + "=" * (-len(body) % 4)
    payload = json.loads(base64.urlsafe_b64decode(padded.encode("ascii")).decode("utf-8"))
    if "exp" in payload and int(time.time()) > int(payload["exp"]):
        raise ValueError("Token expired")
    return payload
