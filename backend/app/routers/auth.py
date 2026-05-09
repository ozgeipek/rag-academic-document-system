from fastapi import APIRouter, HTTPException, Depends
from backend.app.database import SessionLocal
from backend.app.models.user import User
from backend.app.schemas.user import UserCreate, UserLogin, UserResponse, TokenResponse
from backend.app.services.auth_service import hash_password, verify_password, create_access_token
from fastapi.security import OAuth2PasswordRequestForm


router = APIRouter()

@router.post("/register", response_model=UserResponse)
def register(user_data: UserCreate):
    db = SessionLocal()

    existing_user = db.query(User).filter(
        (User.email == user_data.email) | (User.username == user_data.username)
    ).first()

    if existing_user:
        db.close()
        raise HTTPException(status_code=400, detail="Bu email veya kullanıcı adı zaten kayıtlı")

    new_user = User(
        username=user_data.username,
        email=user_data.email,
        hashed_password=hash_password(user_data.password)
    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    db.close()

    return new_user


@router.post("/login", response_model=TokenResponse)
def login(form_data: OAuth2PasswordRequestForm = Depends()):
    db = SessionLocal()

    user = db.query(User).filter(User.username == form_data.username).first()

    if not user or not verify_password(form_data.password, user.hashed_password):
        db.close()
        raise HTTPException(status_code=401, detail="Kullanıcı adı veya şifre hatalı")

    access_token = create_access_token({
        "sub": str(user.id),
        "email": user.email,
        "username": user.username,
        "is_admin": bool(user.is_admin)
    })

    db.close()

    return {
        "access_token": access_token,
        "token_type": "bearer"
    }