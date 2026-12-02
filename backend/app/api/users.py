from fastapi import APIRouter, Depends, Query
from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.api.deps import get_db, require_admin
from app.core.security import hash_password
from app.models.user import User
from app.schemas.common import PaginatedResponse
from app.schemas.user import ResetPassword, UserCreate
from app.schemas.user import UserOut
from app.services import user as user_service

router = APIRouter()


@router.post("/", response_model=UserOut)
def create_user(
        user_in: UserCreate,
        db: Session = Depends(get_db),
        admin: User = Depends(require_admin)
):
    return user_service.create_user(db, user_in)


@router.get("/", response_model=PaginatedResponse[UserOut])
def list_users(
        db: Session = Depends(get_db),
        admin=Depends(require_admin),
        limit: int = Query(10, ge=1, le=100),
        offset: int = Query(0, ge=0)
):
    query = db.query(User)
    total = query.count()
    items = query.offset(offset).limit(limit).all()
    return {"total": total, "items": items}


@router.put("/{user_id}/reset-password")
def reset_user_password(
        user_id: int,
        data: ResetPassword,
        db: Session = Depends(get_db),
        admin: User = Depends(require_admin)
):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    user.hashed_password = hash_password(data.password)
    db.commit()
    return {"detail": "Password reset successfully"}
