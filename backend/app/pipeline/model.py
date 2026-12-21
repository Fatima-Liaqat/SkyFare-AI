"""Stage 4 - MODEL.

Trains a Gradient Boosting regressor (fast, accurate, small file) and saves it.
FastAPI loads this file once at startup (see app/ml.py).
"""
import logging

import joblib
from sklearn.ensemble import HistGradientBoostingRegressor

from app.core.config import MODEL_DIR

log = logging.getLogger("pipeline.model")


def train_model(X_train, y_train):
    model = HistGradientBoostingRegressor(max_iter=300, learning_rate=0.1, random_state=42)
    model.fit(X_train, y_train)
    MODEL_DIR.mkdir(parents=True, exist_ok=True)
    joblib.dump(model, MODEL_DIR / "model.joblib")
    log.info("Model trained and saved")
    return model
