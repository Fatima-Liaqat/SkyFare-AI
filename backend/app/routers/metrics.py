"""Model metrics: GET /metrics (protected) and GET /public/snapshot (public summary)."""
from fastapi import APIRouter, Depends

from app.core.database import metrics
from app.core.errors import AppError
from app.core.security import get_current_user

router = APIRouter(tags=["metrics"])


@router.get("/metrics")
def latest_metrics(user: dict = Depends(get_current_user)):
    """Full metrics + chart data of the newest model (login required)."""
    doc = metrics.find_one({}, {"_id": 0}, sort=[("created_at", -1)])
    if not doc:
        raise AppError(404, "No metrics yet. Run the training pipeline first.")
    return doc


@router.get("/public/snapshot")
def snapshot():
    """Public summary for the ISR page: headline model numbers + route price benchmarks. No chart data."""
    doc = metrics.find_one({}, {"_id": 0, "charts": 0}, sort=[("created_at", -1)])
    if not doc:
        raise AppError(404, "No model trained yet")
    return {
        "model_version": doc["model_version"],
        "metrics": doc["metrics"],
        "n_train": doc["n_train"],
        "n_test": doc["n_test"],
        "route_stats": doc.get("route_stats", []),
    }
