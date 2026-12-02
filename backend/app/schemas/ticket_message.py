from datetime import datetime

from pydantic import BaseModel


class TicketMessageCreate(BaseModel):
    message: str


class TicketMessageOut(BaseModel):
    id: int
    message: str
    sender_id: int
    is_mine: bool
    created_at: datetime

    model_config = {"from_attributes": True}
