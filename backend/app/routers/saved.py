"""Full CRUD on the `saved_estimates` collection (the user's fare watchlist).

Create -> POST   /saved
Read   -> GET    /saved (filters: city, max_budget), GET /saved/{id}
Update -> PUT    /saved/{id}
Delete -> DELETE /saved/{id}
"""
import re
from datetime import datetime, timezone
from typing import Optional

from fastapi import APIRouter, Depends, Query

from app.core.database import saved_estimates
from app.core.errors import AppError
from app.core.security import get_current_user
from app.core.utils import to_oid
from app.models.schemas import SavedCreate, SavedOut, SavedUpdate

router = APIRouter(prefix="/saved", tags=["watchlist"])


def _out(doc: dict) -> dict:
    return {
        "id": str(doc["_id"]),
        "route_label": doc["route_label"],
        "airline": doc["airline"],
        "travel_class": doc["travel_class"],
        "predicted_price": doc["predicted_price"],
        "target_budget": doc["target_budget"],
        "note": doc.get("note", ""),
        "created_at": doc["created_at"],
    }


def _get_own(item_id: str, user: dict) -> dict:
    doc = saved_estimates.find_one({"_id": to_oid(item_id), "user_id": user["id"]})
    if not doc:
        raise AppError(404, "Saved estimate not found")
    return doc


@router.post("", response_model=SavedOut, status_code=201)
def create_saved(body: SavedCreate, user: dict = Depends(get_current_user)):
    doc = {
        "user_id": user["id"],
        "route_label": f"{body.source_city.title()} → {body.destination_city.title()}",
        "airline": body.airline,
        "travel_class": body.travel_class,
        "predicted_price": body.predicted_price,
        "target_budget": body.target_budget,
        "note": body.note,
        "created_at": datetime.now(timezone.utc),
    }
    doc["_id"] = saved_estimates.insert_one(doc).inserted_id
    return _out(doc)


@router.get("", response_model=list[SavedOut])
def list_saved(
    city: Optional[str] = None,
    max_budget: Optional[float] = Query(None, gt=0),
    user: dict = Depends(get_current_user),
):
    query: dict = {"user_id": user["id"]}
    if city and city.strip():
        # re.escape: users cannot inject regex patterns
        query["route_label"] = {"$regex": re.escape(city.strip()), "$options": "i"}
    if max_budget is not None:
        query["target_budget"] = {"$lte": max_budget}
    return [_out(d) for d in saved_estimates.find(query).sort("created_at", -1)]


@router.get("/{item_id}", response_model=SavedOut)
def get_saved(item_id: str, user: dict = Depends(get_current_user)):
    return _out(_get_own(item_id, user))


@router.put("/{item_id}", response_model=SavedOut)
def update_saved(item_id: str, body: SavedUpdate, user: dict = Depends(get_current_user)):
    doc = _get_own(item_id, user)
    changes = body.model_dump(exclude_none=True)
    if not changes:
        raise AppError(400, "Nothing to update")
    saved_estimates.update_one({"_id": doc["_id"]}, {"$set": changes})
    doc.update(changes)
    return _out(doc)


@router.delete("/{item_id}", status_code=204)
def delete_saved(item_id: str, user: dict = Depends(get_current_user)):
    doc = _get_own(item_id, user)
    saved_estimates.delete_one({"_id": doc["_id"]})
