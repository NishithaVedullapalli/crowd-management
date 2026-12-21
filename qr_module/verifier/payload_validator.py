from qr_module.generator.token_codec import decode_token


def validate_qr_payload(token: str, secret_key: str | None = None) -> dict:
    payload = decode_token(token=token, secret_key=secret_key)
    for field in ("pass_id", "exp"):
        if field not in payload:
            raise ValueError(f"Missing required field: {field}")
    return {
        "valid": True,
        "pass_id": str(payload["pass_id"]),
        "slot_id": payload.get("slot_id"),
        "gate_id": payload.get("gate_id"),
        "exp": int(payload["exp"]),
    }