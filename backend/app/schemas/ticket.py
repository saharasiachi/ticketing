from datetime import datetime
from typing import List, Literal

from pydantic import BaseModel

from app.schemas.ticket_category import TicketCategoryOut
from app.schemas.ticket_message import TicketMessageOut


class TicketOut(BaseModel):
    id: int
    title: str
    status: Literal["open", "closed"]
    waiting_for: Literal["admin", "user"]
    priority: Literal["low", "medium", "high", "urgent"]
    created_at: datetime
    updated_at: datetime
    user_id: int
    category: TicketCategoryOut | None = None

    model_config = {"from_attributes": True}


class TicketDetailOut(TicketOut):
    messages: List[TicketMessageOut] = []


class TicketCreate(BaseModel):
    title: str
    priority: Literal["low", "medium", "high", "urgent"]
    category_id: int | None = None
    message: str
