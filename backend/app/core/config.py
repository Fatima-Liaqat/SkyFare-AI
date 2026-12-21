"""Settings loaded from the .env file. Secrets never live in source code."""
import os
from pathlib import Path

from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parents[2]  # backend/
load_dotenv(BASE_DIR / ".env")

SECRET_KEY = os.getenv("SECRET_KEY")
if not SECRET_KEY:
    raise RuntimeError("SECRET_KEY is missing. Copy .env.example to .env and set it.")

ALGORITHM = "HS256"
ACCESS_TOKEN_MINUTES = int(os.getenv("ACCESS_TOKEN_MINUTES", "30"))  # short-lived JWT
MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017")
DB_NAME = os.getenv("DB_NAME", "flight_ai")
FRONTEND_ORIGIN = os.getenv("FRONTEND_ORIGIN", "http://localhost:3000")
ADMIN_EMAIL = os.getenv("ADMIN_EMAIL")
ADMIN_PASSWORD = os.getenv("ADMIN_PASSWORD")

RAW_DIR = BASE_DIR / "data" / "raw"              # put Clean_Dataset.csv here; versioned raw copies are saved here too
SOURCE_DIR = RAW_DIR
PROCESSED_DIR = BASE_DIR / "data" / "processed"  # cleaned dataset
MODEL_DIR = BASE_DIR / "artifacts"               # model.joblib, preprocessor.joblib, meta.json
