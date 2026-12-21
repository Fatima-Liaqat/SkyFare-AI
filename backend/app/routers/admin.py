"""Admin-only routes: manage users, view all logs, retrain / reload the model."""
import logging

from fastapi import APIRouter, BackgroundTasks, Depends, Query

from app.core.database import predictions, saved_estimates, users
from app.core.errors import AppError
from app.core.ml import load_model
from app.models.schemas import PredictionOut, UserOut, UserUpdate
from app.core.security import require_admin
from app.core.utils import prediction_out, to_oid, user_out

router = APIRouter(prefix="/admin", tags=["admin"], dependencies=[Depends(require_admin)])
log = logging.getLogger("admin")


@router.get("/users", response_model=list[UserOut])
def list_users(skip: int = Query(0, ge=0), limit: int = Query(50, ge=1, le=200)):
    return [user_out(u) for u in users.find().skip(skip).limit(limit)]


@router.put("/users/{user_id}", response_model=UserOut)
def change_role(user_id: str, body: UserUpdate, admin: dict = Depends(require_admin)):
    if user_id == admin["id"]:
        raise AppError(400, "You cannot change your own role")
    doc = users.find_one_and_update({"_id": to_oid(user_id)}, {"$set": {"role": body.role}}, return_document=True)
    if not doc:
        raise AppError(404, "User not found")
    return user_out(doc)


@router.delete("/users/{user_id}", status_code=204)
def delete_user(user_id: str, admin: dict = Depends(require_admin)):
    if user_id == admin["id"]:
        raise AppError(400, "You cannot delete yourself")
    if users.delete_one({"_id": to_oid(user_id)}).deleted_count == 0:
        raise AppError(404, "User not found")
    predictions.delete_many({"user_id": user_id})
    saved_estimates.delete_many({"user_id": user_id})


@router.get("/predictions", response_model=list[PredictionOut])
def all_predictions(skip: int = Query(0, ge=0), limit: int = Query(50, ge=1, le=200)):
    """Logs of all users."""
    return [prediction_out(d) for d in predictions.find().sort("created_at", -1).skip(skip).limit(limit)]


def _retrain_and_reload():
    try:
        from app.pipeline.run_pipeline import run
        run()
        load_model()
    except Exception:
        log.exception("Retraining failed")


@router.post("/retrain", status_code=202)
def retrain(background: BackgroundTasks):
    background.add_task(_retrain_and_reload)  # training can take a minute, so run in background
    return {"message": "Retraining started. Refresh the metrics page in a minute."}


@router.post("/reload-model")
def reload_model():
    if not load_model():
        raise AppError(404, "No trained model files found")
    return {"message": "Model reloaded"}
