from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.api.deps import get_db
from app.models import Ticket, User
from app.models.ticket_message import TicketMessage
from app.schemas.ticket_message import TicketMessageCreate

router = APIRouter()


@router.post("/{ticket_id}/messages")
def add_ticket_message(
        ticket_id: int,
        data: TicketMessageCreate,
        db: Session = Depends(get_db),
        current_user: User = Depends(get_current_user)
):
    ticket = db.query(Ticket).filter(Ticket.id == ticket_id).first()
    if not ticket:
        raise HTTPException(status_code=404, detail="Ticket not found")

    if not current_user.is_admin and ticket.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not allowed to reply to this ticket")

    if ticket.status == "closed" and not current_user.is_admin:
        raise HTTPException(status_code=400, detail="Ticket is closed")

    message = TicketMessage(
        ticket_id=ticket.id,
        sender_id=current_user.id,
        message=data.message
    )
    db.add(message)

    if ticket.status == "closed" and current_user.is_admin:
        ticket.status = "open"
        ticket.waiting_for = "user"
    else:
        ticket.waiting_for = "user" if current_user.is_admin else "admin"

    ticket.updated_at = datetime.now()
    db.commit()

    return {"detail": "Message added successfully"}
