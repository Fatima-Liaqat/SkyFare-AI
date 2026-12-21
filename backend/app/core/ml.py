"""Holds the trained model + transformers in memory (loaded once at startup)."""
import json

import joblib

from app.core.config import MODEL_DIR

state: dict = {}  # keys: model, preprocessor, meta


def load_model() -> bool:
    """Load artifacts from disk into global state. Returns False if not trained yet."""
    files = [MODEL_DIR / "model.joblib", MODEL_DIR / "preprocessor.joblib", MODEL_DIR / "meta.json"]
    if not all(f.exists() for f in files):
        state.clear()
        return False
    state["model"] = joblib.load(files[0])
    state["preprocessor"] = joblib.load(files[1])
    state["meta"] = json.loads(files[2].read_text())
    return True
