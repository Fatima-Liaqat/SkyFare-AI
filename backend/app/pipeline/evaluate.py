"""Stage 5 - ACCURACY / PERFORMANCE METRICS (regression).

Computes R2, MAE and RMSE on the held-out 20% test set, prepares the chart data
(actual vs predicted, residuals) and stores everything in MongoDB with the model
version and a timestamp. The React dashboard reads it through GET /metrics.
"""
import logging
from datetime import datetime, timezone

import numpy as np
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score

from app.core.database import metrics as metrics_collection

log = logging.getLogger("pipeline.evaluate")


def evaluate(model, X_test, y_test, version: str, n_train: int, extra: dict | None = None) -> dict:
    pred = model.predict(X_test)
    result = {
        "r2": float(r2_score(y_test, pred)),
        "mae": float(mean_absolute_error(y_test, pred)),
        "rmse": float(np.sqrt(mean_squared_error(y_test, pred))),
    }

    # 400 random test points are enough for the charts
    rng = np.random.default_rng(42)
    idx = rng.choice(len(y_test), size=min(400, len(y_test)), replace=False)
    scatter = [{"actual": float(y_test[i]), "predicted": float(pred[i])} for i in idx]
    residuals = [{"predicted": float(pred[i]), "residual": float(y_test[i] - pred[i])} for i in idx]

    doc = {
        "model_version": version,
        "model_name": "HistGradientBoostingRegressor",
        "created_at": datetime.now(timezone.utc),
        "n_train": n_train,
        "n_test": int(len(y_test)),
        "metrics": result,
        "charts": {"scatter": scatter, "residuals": residuals},
        **(extra or {}),  # e.g. route_stats for the public Market Snapshot page
    }
    metrics_collection.insert_one(dict(doc))  # copy: insert_one adds _id to the dict it receives
    log.info("Metrics: R2=%.4f MAE=%.0f RMSE=%.0f", result["r2"], result["mae"], result["rmse"])
    return doc
