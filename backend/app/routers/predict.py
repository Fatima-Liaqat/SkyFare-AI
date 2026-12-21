"""POST /predict (protected). Uses the model that was loaded once at startup."""
from datetime import datetime, timezone

import pandas as pd
from fastapi import APIRouter, Depends

from app.core.database import predictions
from app.core.errors import AppError
from app.core.ml import state
from app.models.schemas import PredictIn, PredictOut
from app.core.security import get_current_user

router = APIRouter(tags=["predict"])

FEATURES = ["airline", "source_city", "departure_time", "stops", "arrival_time",
            "destination_city", "travel_class", "duration", "days_left"]


@router.post("/predict", response_model=PredictOut)
def predict(body: PredictIn, user: dict = Depends(get_current_user)):
    if "model" not in state:
        raise AppError(503, "Model is not trained yet. Run the training pipeline first.")

    data = body.model_dump()
    X = state["preprocessor"].transform(pd.DataFrame([data], columns=FEATURES))
    price = max(float(state["model"].predict(X)[0]), 0.0)
    mae = state["meta"]["mae"]  # regression has no "confidence"; we return +/- test MAE instead
    version = state["meta"]["version"]

    result = predictions.insert_one({
        "user_id": user["id"],
        "user_email": user["email"],
        "input": data,
        "predicted_price": round(price, 2),
        "model_version": version,
        "note": "",
        "created_at": datetime.now(timezone.utc),
    })
    return {
        "id": str(result.inserted_id),
        "predicted_price": round(price, 2),
        "price_range_low": round(max(price - mae, 0), 2),
        "price_range_high": round(price + mae, 2),
        "model_version": version,
        "model_r2": state["meta"]["r2"],
    }
