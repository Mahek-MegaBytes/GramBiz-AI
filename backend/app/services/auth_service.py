from pwdlib import PasswordHash
from sqlalchemy.orm import Session

from app.models.user import User
from app.schemas.auth import RegisterRequest
from app.utils.security import create_access_token

password_hash = PasswordHash.recommended()


def register_user(data: RegisterRequest, db: Session) -> User:
    normalized_email = str(data.email).strip().lower()

    existing_user = (
        db.query(User)
        .filter(User.email == normalized_email)
        .first()
    )

    if existing_user:
        raise ValueError("An account with this email already exists.")

    user = User(
        full_name=data.full_name.strip(),
        email=normalized_email,
        hashed_password=password_hash.hash(data.password),
    )

    db.add(user)
    db.commit()
    db.refresh(user)

    return user


def login_user(email: str, password: str, db: Session) -> dict:
    normalized_email = email.strip().lower()

    user = (
        db.query(User)
        .filter(User.email == normalized_email)
        .first()
    )

    if not user or not password_hash.verify(
        password,
        user.hashed_password,
    ):
        raise ValueError("Invalid email or password.")

    if not user.is_active:
        raise ValueError("This account is inactive.")

    access_token = create_access_token(user.id)

    return {
        "access_token": access_token,
        "token_type": "bearer",
        "message": "Login successful.",
    }
