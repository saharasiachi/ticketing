from fastapi import APIRouter

from app.api import auth, users, ticket_categories, tickets, ticket_messages, dashboard

api_router = APIRouter()
api_router.include_router(auth.router, prefix="/auth", tags=["auth"])
api_router.include_router(users.router, prefix="/users", tags=["users"])
api_router.include_router(ticket_categories.router, prefix="/categories", tags=["ticket categories"])
api_router.include_router(tickets.router, prefix="/tickets", tags=["tickets"])
api_router.include_router(ticket_messages.router, prefix="/tickets", tags=["ticket messages"])

api_router.include_router(dashboard.router, prefix="/dashboard", tags=["dashboard"])
