from pydantic import BaseModel


class TicketCategoryBase(BaseModel):
    name: str


class TicketCategoryCreate(TicketCategoryBase):
    pass


class TicketCategoryUpdate(TicketCategoryBase):
    pass


class TicketCategoryOut(TicketCategoryBase):
    id: int

    model_config = {"from_attributes": True}
