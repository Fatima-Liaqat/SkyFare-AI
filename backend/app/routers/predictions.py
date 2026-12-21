"""CRUD on the `predictions` collection (history of the logged-in user).

Create  -> POST /predict (see predict.py)
Read    -> GET /predictions, GET /predictions/{id}
Update  -> PUT /predictions/{id}
Delete  -> DELETE /predictions/{id}
"""
from typing import Optional

from fastapi import APIRouter, Depends, Query

from app.core.database import predictions
from app.core.errors import AppError
from app.models.schemas import NoteUpdate, PredictionOut
from app.core.security import get_current_user
from app.core.utils import prediction_out, to_oid

router = APIRouter(tags=["history"])


def _get_own(prediction_id: str, user: dict) -> dict:
    doc = predictions.find_one({"_id": to_oid(prediction_id), "user_id": user["id"]})
    if not doc:
        raise AppError(404, "Prediction not found")
    return doc


@router.get("/predictions", response_model=list[PredictionOut])
def list_predictions(
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    airline: Optional[str] = None,
    user: dict = Depends(get_current_user),
):
    query = {"user_id": user["id"]}
    if airline:
        query["input.airline"] = airline.lower()
    cursor = predictions.find(query).sort("created_at", -1).skip(skip).limit(limit)
    return [prediction_out(d) for d in cursor]


@router.get("/predictions/{prediction_id}", response_model=PredictionOut)
def get_prediction(prediction_id: str, user: dict = Depends(get_current_user)):
    return prediction_out(_get_own(prediction_id, user))


@router.put("/predictions/{prediction_id}", response_model=PredictionOut)
def update_note(prediction_id: str, body: NoteUpdate, user: dict = Depends(get_current_user)):
    doc = _get_own(prediction_id, user)
    predictions.update_one({"_id": doc["_id"]}, {"$set": {"note": body.note}})
    doc["note"] = body.note
    return prediction_out(doc)


@router.delete("/predictions/{prediction_id}", status_code=204)
def delete_prediction(prediction_id: str, user: dict = Depends(get_current_user)):
    doc = _get_own(prediction_id, user)
    predictions.delete_one({"_id": doc["_id"]})
