from fastapi import APIRouter, Depends, Query, HTTPException
from sqlalchemy.orm import Session

from app.api.deps import get_db, get_current_user, require_admin
from app.models import TicketMessage, Ticket, User
from app.schemas.common import PaginatedResponse
from app.schemas.ticket import TicketCreate, TicketOut, TicketDetailOut
from app.schemas.ticket_message import TicketMessageOut

router = APIRouter()


@router.get("/", response_model=PaginatedResponse[TicketOut])
def list_tickets(
        db: Session = Depends(get_db),
        current_user: User = Depends(get_current_user),
        limit: int = Query(10, ge=1, le=100),
        offset: int = Query(0, ge=0),
        status: str | None = Query(None),
        priority: str | None = Query(None),
        category_id: int | None = Query(None)
):
    query = db.query(Ticket)

    if not current_user.is_admin:
        query = query.filter(Ticket.user_id == current_user.id)

    if status:
        query = query.filter(Ticket.status == status)
    if priority:
        query = query.filter(Ticket.priority == priority)
    if category_id is not None:
        query = query.filter(Ticket.category_id == category_id)

    total = query.count()
    items = query.order_by(Ticket.updated_at.desc()).offset(offset).limit(limit).all()
    return {"total": total, "items": items}


@router.get("/{ticket_id}", response_model=TicketDetailOut)
def get_ticket(
        ticket_id: int,
        db: Session = Depends(get_db),
        current_user: User = Depends(get_current_user)
):
    ticket = db.query(Ticket).filter(Ticket.id == ticket_id).first()
    if not ticket:
        raise HTTPException(status_code=404, detail="Ticket not found")

    if not current_user.is_admin and ticket.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Access denied")

    enriched_messages = []
    for msg in ticket.messages:
        enriched_messages.append(TicketMessageOut(
            id=msg.id,
            message=msg.message,
            sender_id=msg.sender_id,
            is_mine=(msg.sender_id == current_user.id),
            created_at=msg.created_at
        ))

    return {
        **ticket.__dict__,
        "messages": enriched_messages
    }


@router.post("/", response_model=TicketOut)
def create_ticket(
        data: TicketCreate,
        db: Session = Depends(get_db),
        current_user: User = Depends(get_current_user)
):
    try:
        ticket = Ticket(
            title=data.title,
            priority=data.priority,
            category_id=data.category_id,
            user_id=current_user.id,
            status="open",
            waiting_for="admin"
        )
        db.add(ticket)
        db.flush()

        message = TicketMessage(
            ticket_id=ticket.id,
            sender_id=current_user.id,
            message=data.message
        )
        db.add(message)
        db.commit()

        db.refresh(ticket)
        return ticket

    except Exception:
        db.rollback()
        raise HTTPException(status_code=500, detail="Failed to create ticket")


@router.put("/{ticket_id}/close")
def close_ticket(
        ticket_id: int,
        db: Session = Depends(get_db),
        admin: User = Depends(require_admin)
):
    ticket = db.query(Ticket).filter(Ticket.id == ticket_id).first()
    if not ticket:
        raise HTTPException(status_code=404, detail="Ticket not found")

    ticket.status = "closed"
    db.commit()
    return {"detail": "Ticket closed"}
