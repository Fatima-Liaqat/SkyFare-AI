"""POST /register, POST /token (OAuth2 password flow), GET /me."""
from datetime import datetime, timezone

from fastapi import APIRouter, Depends
from fastapi.security import OAuth2PasswordRequestForm
from pymongo.errors import DuplicateKeyError

from app.core.database import users
from app.core.errors import AppError
from app.models.schemas import RegisterIn, TokenOut, UserOut
from app.core.security import AUTH_HEADER, create_access_token, get_current_user, hash_password, verify_password
from app.core.utils import user_out

router = APIRouter(tags=["auth"])


@router.post("/register", response_model=UserOut, status_code=201)
def register(body: RegisterIn):
    email = body.email.lower()
    if users.find_one({"$or": [{"email": email}, {"username": body.username}]}):
        raise AppError(409, "Email or username already registered")
    doc = {
        "email": email,
        "username": body.username,
        "hashed_password": hash_password(body.password),  # plain password is never stored
        "role": "user",
        "created_at": datetime.now(timezone.utc),
    }
    try:
        doc["_id"] = users.insert_one(doc).inserted_id
    except DuplicateKeyError:
        raise AppError(409, "Email or username already registered")
    return user_out(doc)


@router.post("/token", response_model=TokenOut)
def login(form: OAuth2PasswordRequestForm = Depends()):
    """OAuth2 password flow: the form's `username` field carries the email."""
    user = users.find_one({"email": form.username.lower()})
    if not user or not verify_password(form.password, user["hashed_password"]):
        # same generic message for unknown email and wrong password
        raise AppError(401, "Incorrect email or password", AUTH_HEADER)
    return {"access_token": create_access_token(str(user["_id"]), user["role"]), "token_type": "bearer"}


@router.get("/me", response_model=UserOut)
def me(user: dict = Depends(get_current_user)):
    return user
