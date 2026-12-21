"""Stage 2 - DATA CLEANING.

1. fix types + normalise text (strip, lower-case, spaces -> underscores)
2. missing values: drop rows with missing text/price, median-impute numbers
3. remove duplicate rows
4. remove outliers with the IQR rule
Prints a before/after summary.
"""
import logging

import pandas as pd

log = logging.getLogger("pipeline.clean")

TEXT_COLS = ["airline", "flight", "source_city", "departure_time", "stops",
             "arrival_time", "destination_city", "travel_class"]
NUM_COLS = ["duration", "days_left", "price"]


def _iqr_mask(s: pd.Series) -> pd.Series:
    """True for values inside [Q1 - 1.5*IQR, Q3 + 1.5*IQR]."""
    q1, q3 = s.quantile(0.25), s.quantile(0.75)
    iqr = q3 - q1
    return s.between(q1 - 1.5 * iqr, q3 + 1.5 * iqr)


def clean(df: pd.DataFrame) -> pd.DataFrame:
    rows_before = len(df)
    nulls_before = int(df.isna().sum().sum())
    df = df.copy()

    # 1. types
    for col in NUM_COLS:
        df[col] = pd.to_numeric(df[col], errors="coerce")

    # 2. missing values
    # Text columns and price cannot be guessed reliably -> drop those rows.
    # duration / days_left: the median is robust to outliers -> impute.
    df = df.dropna(subset=TEXT_COLS + ["price"])
    for col in ["duration", "days_left"]:
        df[col] = df[col].fillna(df[col].median())
    df["days_left"] = df["days_left"].astype(int)

    # normalise text
    for col in TEXT_COLS:
        df[col] = df[col].astype(str).str.strip().str.lower().str.replace(" ", "_")

    # 3. duplicates
    dups = int(df.duplicated().sum())
    df = df.drop_duplicates()

    # 4. outliers: price per class (business tickets are naturally pricier), duration overall
    n = len(df)
    df = df[df.groupby("travel_class")["price"].transform(_iqr_mask)]
    df = df[_iqr_mask(df["duration"])]
    outliers = n - len(df)

    log.info("CLEANING SUMMARY")
    log.info("  rows before: %d | rows after: %d", rows_before, len(df))
    log.info("  nulls before: %d | nulls after: %d", nulls_before, int(df.isna().sum().sum()))
    log.info("  duplicates removed: %d | outliers removed: %d", dups, outliers)
    return df.reset_index(drop=True)
