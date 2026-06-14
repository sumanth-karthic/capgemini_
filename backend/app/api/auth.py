from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.database.connection import get_db
from app.models.user import User
from app.schemas.auth import UserCreate, UserResponse, Token
from app.core.security import verify_password, get_password_hash, create_access_token

router = APIRouter(prefix="/auth", tags=["auth"])

@router.post("/register", response_model=UserResponse)
async def register(data: UserCreate, db: AsyncSession = Depends(get_db)):
    """Register a new user."""
    # Check if username already exists
    result = await db.execute(select(User).where(User.username == data.username))
    if result.scalar_one_or_none():
        raise HTTPException(status_code=400, detail="Username already registered")
    
    # Hash password and create user
    hashed_password = get_password_hash(data.password)
    user = User(username=data.username, password_hash=hashed_password)
    db.add(user)
    await db.flush()
    await db.refresh(user)
    return user

@router.post("/login")
async def login(response: Response, data: UserCreate, db: AsyncSession = Depends(get_db)):
    """Login and set HTTP-only cookie."""
    result = await db.execute(select(User).where(User.username == data.username))
    user = result.scalar_one_or_none()
    
    if not user or not verify_password(data.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Incorrect username or password")
    
    # Create JWT token
    access_token = create_access_token(data={"sub": user.username})
    
    # Set HTTP-only cookie
    response.set_cookie(
        key="auth_token",
        value=access_token,
        httponly=True,
        max_age=60 * 60 * 24 * 7, # 7 days
        expires=60 * 60 * 24 * 7,
        samesite="lax",
        secure=False, # Set to True in production with HTTPS
    )
    
    return {"message": "Login successful", "user": {"id": user.id, "username": user.username}}

@router.post("/logout")
async def logout(response: Response):
    """Logout user by clearing cookie."""
    response.delete_cookie(
        key="auth_token",
        httponly=True,
        samesite="lax",
        secure=False, # Set to True in production with HTTPS
    )
    return {"message": "Logged out successfully"}
