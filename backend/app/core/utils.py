"""Small helpers to convert MongoDB documents into JSON-friendly dicts."""
from bson import ObjectId

from app.core.errors import AppError


def to_oid(value: str) -> ObjectId:
    try:
        return ObjectId(value)
    except Exception:
        raise AppError(404, "Not found")


def user_out(doc: dict) -> dict:
    return {
        "id": str(doc["_id"]),
        "email": doc["email"],
        "username": doc["username"],
        "role": doc["role"],
    }


def prediction_out(doc: dict) -> dict:
    return {
        "id": str(doc["_id"]),
        "input": doc["input"],
        "predicted_price": doc["predicted_price"],
        "model_version": doc["model_version"],
        "note": doc.get("note", ""),
        "created_at": doc["created_at"],
        "user_email": doc.get("user_email"),
    }
