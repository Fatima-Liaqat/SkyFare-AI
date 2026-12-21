"""Pydantic request/response models (input validation lives here)."""
import re
from datetime import datetime
from typing import Literal, Optional

from pydantic import BaseModel, EmailStr, Field, field_validator, model_validator

# Allowed values (same as the cleaned dataset: lower-case text)
CHOICES = {
    "airline": {"spicejet", "airasia", "vistara", "go_first", "indigo", "air_india"},
    "source_city": {"delhi", "mumbai", "bangalore", "kolkata", "hyderabad", "chennai"},
    "destination_city": {"delhi", "mumbai", "bangalore", "kolkata", "hyderabad", "chennai"},
    "departure_time": {"early_morning", "morning", "afternoon", "evening", "night", "late_night"},
    "arrival_time": {"early_morning", "morning", "afternoon", "evening", "night", "late_night"},
    "stops": {"zero", "one", "two_or_more"},
    "travel_class": {"economy", "business"},
}


# ---------- Auth ----------
class RegisterIn(BaseModel):
    email: EmailStr
    username: str = Field(min_length=3, max_length=30, pattern=r"^[A-Za-z0-9_]+$")
    password: str = Field(min_length=8, max_length=72)

    @field_validator("password")
    @classmethod
    def strong_password(cls, v: str) -> str:
        if not (re.search(r"[A-Z]", v) and re.search(r"[a-z]", v) and re.search(r"\d", v)):
            raise ValueError("Password needs an uppercase letter, a lowercase letter and a number")
        return v


class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"


class UserOut(BaseModel):
    id: str
    email: str
    username: str
    role: str


class UserUpdate(BaseModel):
    role: Literal["user", "admin"]


# ---------- Prediction ----------
class PredictIn(BaseModel):
    airline: str
    source_city: str
    departure_time: str
    stops: str
    arrival_time: str
    destination_city: str
    travel_class: str
    duration: float = Field(gt=0.2, lt=60, description="Flight duration in hours")
    days_left: int = Field(ge=1, le=49, description="Days between booking and departure")

    @field_validator(
        "airline", "source_city", "departure_time", "stops",
        "arrival_time", "destination_city", "travel_class",
    )
    @classmethod
    def valid_choice(cls, v: str, info) -> str:
        v = v.strip().lower()
        if v not in CHOICES[info.field_name]:
            raise ValueError(f"{info.field_name} must be one of {sorted(CHOICES[info.field_name])}")
        return v

    @model_validator(mode="after")
    def different_cities(self):
        if self.source_city == self.destination_city:
            raise ValueError("source_city and destination_city must be different")
        return self


class PredictOut(BaseModel):
    id: str
    predicted_price: float
    price_range_low: float   # prediction - test MAE
    price_range_high: float  # prediction + test MAE
    model_version: str
    model_r2: float          # test R2 of the model, shown on the dashboard


class PredictionOut(BaseModel):
    id: str
    input: dict
    predicted_price: float
    model_version: str
    note: str = ""
    created_at: datetime
    user_email: Optional[str] = None


class NoteUpdate(BaseModel):
    note: str = Field(max_length=200)


# ---------- Saved watchlist ----------
class SavedCreate(BaseModel):
    source_city: str
    destination_city: str
    airline: str
    travel_class: str
    predicted_price: float = Field(gt=0)
    target_budget: float = Field(gt=0, lt=10_000_000)
    note: str = Field(default="", max_length=200)

    @field_validator("source_city", "destination_city", "airline", "travel_class")
    @classmethod
    def valid_choice(cls, v: str, info) -> str:
        v = v.strip().lower()
        key = "travel_class" if info.field_name == "travel_class" else info.field_name
        if v not in CHOICES[key]:
            raise ValueError(f"{info.field_name} is not valid")
        return v


class SavedUpdate(BaseModel):
    target_budget: Optional[float] = Field(default=None, gt=0, lt=10_000_000)
    note: Optional[str] = Field(default=None, max_length=200)


class SavedOut(BaseModel):
    id: str
    route_label: str
    airline: str
    travel_class: str
    predicted_price: float
    target_budget: float
    note: str = ""
    created_at: datetime
