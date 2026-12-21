"""Stage 1 - DATA GATHERING.

Reads the Kaggle CSV, validates every record with Pydantic (invalid rows are
logged and rejected) and saves the accepted rows as a versioned raw file in data/raw/.
"""
import logging
from datetime import datetime

import pandas as pd
from pydantic import BaseModel, ConfigDict, Field, ValidationError

from app.core.config import RAW_DIR, SOURCE_DIR

log = logging.getLogger("pipeline.gather")


class FlightRecord(BaseModel):
    """Structure of one raw record."""
    model_config = ConfigDict(populate_by_name=True)

    airline: str
    flight: str
    source_city: str
    departure_time: str
    stops: str
    arrival_time: str
    destination_city: str
    travel_class: str = Field(alias="class")  # "class" is a Python keyword
    duration: float = Field(gt=0)
    days_left: int = Field(ge=0)
    price: float = Field(gt=0)


def gather(csv_name: str = "Clean_Dataset.csv") -> pd.DataFrame:
    path = SOURCE_DIR / csv_name
    if not path.exists():
        raise FileNotFoundError(f"Download the dataset from Kaggle and place it at {path}")

    df = pd.read_csv(path)
    valid, rejected = [], 0
    for i, row in enumerate(df.to_dict("records")):
        try:
            valid.append(FlightRecord.model_validate(row).model_dump())
        except ValidationError as err:
            rejected += 1
            if rejected <= 20:  # don't flood the log
                log.warning("Rejected row %d: %s", i, err.errors()[0]["msg"])
    log.info("Gathered %d rows: %d valid, %d rejected", len(df), len(valid), rejected)

    raw = pd.DataFrame(valid)
    RAW_DIR.mkdir(parents=True, exist_ok=True)
    out = RAW_DIR / f"flights_raw_{datetime.now():%Y%m%d_%H%M%S}.csv"  # new file = new version
    raw.to_csv(out, index=False)
    log.info("Saved raw data to %s", out)
    return raw
