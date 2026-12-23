from datetime import datetime, timezone
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from database.mongo import get_db

router = APIRouter(prefix="/auth", tags=["auth"])


class RegisterRequest(BaseModel):
    name: str = Field(..., min_length=2, max_length=100)
    mobile: str = Field(..., min_length=10, max_length=15)
    pin: str = Field(..., min_length=4, max_length=20)
    age: int = Field(default=32, ge=1, le=120)
    gender: str = Field(default="Male")
    idProofType: str = Field(default="Aadhaar")
    idProofNumber: str = Field(default="")


class LoginRequest(BaseModel):
    mobile: str = Field(..., min_length=10, max_length=15)
    pin: str = Field(..., min_length=4, max_length=20)


@router.post("/register", status_code=201)
async def register_user(payload: RegisterRequest):
    db = get_db()
    mobile = payload.mobile.strip()
    if db.users.find_one({"mobile": mobile}):
        raise HTTPException(status_code=409, detail="Mobile number already registered")

    doc = {
        "name": payload.name.strip(),
        "mobile": mobile,
        "pin": payload.pin.strip(),
        "age": payload.age,
        "gender": payload.gender,
        "idProofType": payload.idProofType,
        "idProofNumber": payload.idProofNumber.strip(),
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    db.users.insert_one(doc)
    doc.pop("_id", None)
    return {"user": doc}


@router.post("/login")
async def login_user(payload: LoginRequest):
    db = get_db()
    user = db.users.find_one({"mobile": payload.mobile.strip()}, {"_id": 0})
    if not user or user.get("pin") != payload.pin.strip():
        raise HTTPException(status_code=401, detail="Invalid mobile number or password")
    return {"user": user}
