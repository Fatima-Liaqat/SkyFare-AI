"""FastAPI entry point. Run: uvicorn app.main:app --reload"""
import logging
from contextlib import asynccontextmanager
from datetime import datetime, timezone

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.core.config import ADMIN_EMAIL, ADMIN_PASSWORD, FRONTEND_ORIGIN
from app.core.database import users
from app.core.errors import AppError
from app.core.ml import load_model
from app.routers import admin, auth, metrics, predict, predictions, saved
from app.core.security import hash_password

log = logging.getLogger("app")


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Runs once at startup: indexes, first admin, and the ML model (NOT per request)
    users.create_index("email", unique=True)
    users.create_index("username", unique=True)
    if ADMIN_EMAIL and ADMIN_PASSWORD and not users.find_one({"email": ADMIN_EMAIL.lower()}):
        users.insert_one({
            "email": ADMIN_EMAIL.lower(), "username": "admin",
            "hashed_password": hash_password(ADMIN_PASSWORD),
            "role": "admin", "created_at": datetime.now(timezone.utc),
        })
    if load_model():
        log.info("Model loaded")
    else:
        log.warning("No trained model found. Run: python -m app.pipeline.run_pipeline")
    yield


app = FastAPI(title="SkyFare AI", lifespan=lifespan)

# CORS: only the frontend origin is allowed
app.add_middleware(
    CORSMiddleware,
    allow_origins=[FRONTEND_ORIGIN],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ---------- custom exception handlers ----------
@app.exception_handler(AppError)
async def app_error_handler(request: Request, exc: AppError):
    return JSONResponse(status_code=exc.status_code, content={"detail": exc.message}, headers=exc.headers)


@app.exception_handler(RequestValidationError)
async def validation_handler(request: Request, exc: RequestValidationError):
    parts = []
    for e in exc.errors():
        field = ".".join(str(p) for p in e["loc"][1:])
        parts.append(f"{field}: {e['msg'].replace('Value error, ', '')}")
    return JSONResponse(status_code=422, content={"detail": "; ".join(parts)})


@app.exception_handler(Exception)
async def unexpected_error_handler(request: Request, exc: Exception):
    log.exception("Unhandled error")
    return JSONResponse(status_code=500, content={"detail": "Internal server error"})


for r in (auth.router, predict.router, predictions.router, saved.router, metrics.router, admin.router):
    app.include_router(r)


@app.get("/")
def health():
    return {"status": "ok"}
