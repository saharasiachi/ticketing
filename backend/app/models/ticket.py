from datetime import datetime

from sqlalchemy import Column, Integer, String, Enum, ForeignKey, DateTime
from sqlalchemy.orm import relationship

from app.db.base import Base


class Ticket(Base):
    __tablename__ = "tickets"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(200), nullable=False)
    status = Column(
        Enum("open", "closed", name="ticket_status"),
        default="open",
        nullable=False
    )
    waiting_for = Column(
        Enum("admin", "user", name="ticket_waiting_for"),
        default="admin",
        nullable=False
    )
    priority = Column(
        Enum("low", "medium", "high", "urgent", name="ticket_priority"),
        default="medium",
        nullable=False
    )
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    category_id = Column(Integer, ForeignKey("ticket_categories.id"), nullable=True)

    user = relationship("User", backref="tickets")
    category = relationship("TicketCategory", back_populates="tickets")
    messages = relationship("TicketMessage", back_populates="ticket", cascade="all, delete-orphan")
