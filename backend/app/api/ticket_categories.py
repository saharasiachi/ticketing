from fastapi import APIRouter, Depends, Query, HTTPException
from sqlalchemy.orm import Session

from app.api.deps import get_db, require_admin
from app.models.ticket_category import TicketCategory
from app.schemas.common import PaginatedResponse
from app.schemas.ticket_category import TicketCategoryOut, TicketCategoryCreate, TicketCategoryUpdate

router = APIRouter()


@router.get("/", response_model=PaginatedResponse[TicketCategoryOut])
def list_categories(
        db: Session = Depends(get_db),
        limit: int = Query(10, ge=1, le=100),
        offset: int = Query(0, ge=0)
):
    query = db.query(TicketCategory)
    total = query.count()
    items = query.offset(offset).limit(limit).all()
    return {"total": total, "items": items}


@router.post("/", response_model=TicketCategoryOut)
def create_category(
        data: TicketCategoryCreate,
        db: Session = Depends(get_db),
        admin=Depends(require_admin)
):
    if db.query(TicketCategory).filter(TicketCategory.name == data.name).first():
        raise HTTPException(status_code=400, detail="Category already exists")

    category = TicketCategory(name=data.name)
    db.add(category)
    db.commit()
    db.refresh(category)
    return category


@router.put("/{category_id}", response_model=TicketCategoryOut)
def update_category(
        category_id: int,
        data: TicketCategoryUpdate,
        db: Session = Depends(get_db),
        admin=Depends(require_admin)
):
    category = db.query(TicketCategory).filter(TicketCategory.id == category_id).first()
    if not category:
        raise HTTPException(status_code=404, detail="Category not found")

    category.name = data.name
    db.commit()
    db.refresh(category)
    return category


@router.delete("/{category_id}")
def delete_category(
        category_id: int,
        db: Session = Depends(get_db),
        admin=Depends(require_admin)
):
    category = db.query(TicketCategory).filter(TicketCategory.id == category_id).first()
    if not category:
        raise HTTPException(status_code=404, detail="Category not found")

    db.delete(category)
    db.commit()
    return {"detail": "Category deleted successfully"}
