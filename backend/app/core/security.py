"""Password hashing, JWT creation and the auth dependencies (C1 - C4)."""
from datetime import datetime, timedelta, timezone

from jose import JWTError, jwt
from passlib.context import CryptContext
from fastapi import Depends
from fastapi.security import OAuth2PasswordBearer

from app.core.config import ACCESS_TOKEN_MINUTES, ALGORITHM, SECRET_KEY
from app.core.database import users
from app.core.errors import AppError
from app.core.utils import to_oid, user_out

# Reads "Authorization: Bearer <token>"; missing header -> automatic 401
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="token")
AUTH_HEADER = {"WWW-Authenticate": "Bearer"}


pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")  # same as Lab 11


def hash_password(password: str) -> str:
    """bcrypt adds a random salt automatically."""
    return pwd_context.hash(password)


def verify_password(password: str, hashed: str) -> bool:
    try:
        return pwd_context.verify(password, hashed)
    except Exception:
        return False


def create_access_token(user_id: str, role: str) -> str:
    expire = datetime.now(timezone.utc) + timedelta(minutes=ACCESS_TOKEN_MINUTES)
    return jwt.encode({"sub": user_id, "role": role, "exp": expire}, SECRET_KEY, algorithm=ALGORITHM)


def get_current_user(token: str = Depends(oauth2_scheme)) -> dict:
    """Decode + verify the JWT, then load the user. Any problem -> 401."""
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user = users.find_one({"_id": to_oid(payload["sub"])})
    except (JWTError, KeyError, AppError):
        raise AppError(401, "Invalid or expired token", AUTH_HEADER)
    if not user:
        raise AppError(401, "Invalid or expired token", AUTH_HEADER)
    return user_out(user)


def require_admin(user: dict = Depends(get_current_user)) -> dict:
    """Valid token but wrong role -> 403."""
    if user["role"] != "admin":
        raise AppError(403, "Admin access required")
    return user
