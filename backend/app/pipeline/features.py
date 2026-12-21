"""Stage 3 - FEATURE ENGINEERING.

Three transformations: One-Hot Encoding (cities, airline, ...), Ordinal Encoding
(stops: zero < one < two_or_more) and Standard Scaling (duration, days_left).
The 80/20 split happens first; transformers are fitted on TRAIN data only and saved
with joblib so /predict applies the identical transformations.
"""
import logging

import joblib
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import OneHotEncoder, OrdinalEncoder, StandardScaler

from app.core.config import MODEL_DIR

log = logging.getLogger("pipeline.features")

CATEGORICAL = ["airline", "source_city", "departure_time", "arrival_time", "destination_city", "travel_class"]
NUMERIC = ["duration", "days_left"]
ORDINAL = ["stops"]
FEATURES = CATEGORICAL + ORDINAL + NUMERIC
TARGET = "price"


def build_features(df: pd.DataFrame):
    X, y = df[FEATURES], df[TARGET]
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

    preprocessor = ColumnTransformer([
        ("onehot", OneHotEncoder(handle_unknown="ignore", sparse_output=False), CATEGORICAL),
        ("ordinal", OrdinalEncoder(categories=[["zero", "one", "two_or_more"]]), ORDINAL),
        ("scale", StandardScaler(), NUMERIC),
    ])
    X_train_t = preprocessor.fit_transform(X_train)  # fit on train only
    X_test_t = preprocessor.transform(X_test)

    MODEL_DIR.mkdir(parents=True, exist_ok=True)
    joblib.dump(preprocessor, MODEL_DIR / "preprocessor.joblib")
    log.info("Features: %d train rows, %d test rows, %d columns after encoding",
             len(X_train), len(X_test), X_train_t.shape[1])
    return X_train_t, X_test_t, y_train.to_numpy(), y_test.to_numpy()
