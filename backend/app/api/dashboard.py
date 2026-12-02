from datetime import timedelta, datetime

from fastapi import APIRouter, Depends
from sqlalchemy import extract
from sqlalchemy.orm import Session

from app.api.deps import get_db, require_admin
from app.models.ticket import Ticket
from app.models.ticket_category import TicketCategory
from app.models.user import User

router = APIRouter()

from sqlalchemy import func
from app.models.ticket_message import TicketMessage


@router.get("/summary")
def admin_dashboard_summary(
        db: Session = Depends(get_db),
        admin=Depends(require_admin)
):
    total = db.query(func.count(Ticket.id)).scalar()
    open_count = db.query(func.count()).filter(Ticket.status == "open").scalar()
    closed_count = db.query(func.count()).filter(Ticket.status == "closed").scalar()
    waiting_user = db.query(func.count()).filter(Ticket.status == "open", Ticket.waiting_for == "user").scalar()
    waiting_admin = db.query(func.count()).filter(Ticket.status == "open", Ticket.waiting_for == "admin").scalar()

    by_priority = dict(
        db.query(Ticket.priority, func.count())
        .group_by(Ticket.priority).all()
    )

    by_category = dict(db.query(TicketCategory.name, func.count()).join(Ticket).group_by(TicketCategory.name).all())

    tickets_with_admin_reply = db.query(Ticket).join(TicketMessage).filter(
        TicketMessage.sender_id.in_(db.query(User.id).filter(User.is_admin == True))).distinct().all()

    first_response_deltas = []
    for ticket in tickets_with_admin_reply:
        first_admin_message = next(
            (m for m in sorted(ticket.messages, key=lambda x: x.created_at) if m.sender.is_admin),
            None
        )
        if first_admin_message:
            delta = (first_admin_message.created_at - ticket.created_at).total_seconds() / 60
            first_response_deltas.append(delta)

    avg_response_time = round(sum(first_response_deltas) / len(first_response_deltas),
                              2) if first_response_deltas else None

    closed_tickets = db.query(Ticket).filter(Ticket.status == "closed").all()
    close_deltas = [
        (t.updated_at - t.created_at).total_seconds() / 60
        for t in closed_tickets if t.updated_at and t.created_at
    ]
    avg_close_time = round(sum(close_deltas) / len(close_deltas), 2) if close_deltas else None

    return {
        "total_tickets": total,
        "open_tickets": open_count,
        "closed_tickets": closed_count,
        "waiting_for_user": waiting_user,
        "waiting_for_admin": waiting_admin,
        "avg_response_time_minutes": avg_response_time,
        "avg_close_time_minutes": avg_close_time,
        "by_priority": by_priority,
        "by_category": by_category
    }


@router.get("/times")
def dashboard_times(
        db: Session = Depends(get_db),
        admin: User = Depends(require_admin)
):
    tickets_with_admin_reply = db.query(Ticket).join(TicketMessage).filter(
        TicketMessage.sender_id.in_(
            db.query(User.id).filter(User.is_admin == True)
        )
    ).distinct().all()

    first_response_deltas = []
    for ticket in tickets_with_admin_reply:
        first_admin_msg = next(
            (m for m in sorted(ticket.messages, key=lambda x: x.created_at) if m.sender.is_admin),
            None
        )
        if first_admin_msg:
            delta = (first_admin_msg.created_at - ticket.created_at).total_seconds() / 60
            first_response_deltas.append(delta)

    avg_first_response_time = round(sum(first_response_deltas) / len(first_response_deltas),
                                    2) if first_response_deltas else None

    closed_tickets = db.query(Ticket).filter(Ticket.status == "closed").all()
    resolution_times = [
        (t.updated_at - t.created_at).total_seconds() / 60
        for t in closed_tickets if t.updated_at and t.created_at
    ]
    avg_resolution_time = round(sum(resolution_times) / len(resolution_times), 2) if resolution_times else None

    gaps = []
    tickets_with_multiple_msgs = db.query(Ticket).join(TicketMessage).group_by(Ticket.id).having(
        func.count(TicketMessage.id) > 1).all()
    for ticket in tickets_with_multiple_msgs:
        msgs = sorted(ticket.messages, key=lambda x: x.created_at)
        for i in range(1, len(msgs)):
            gap = (msgs[i].created_at - msgs[i - 1].created_at).total_seconds() / 60
            gaps.append(gap)
    avg_message_gap = round(sum(gaps) / len(gaps), 2) if gaps else None

    reopened_count = db.query(Ticket).filter(
        Ticket.status == "open",
        Ticket.updated_at != Ticket.created_at
    ).count()
    total_closed_or_opened = db.query(Ticket).count()
    reopen_rate = round(100 * reopened_count / total_closed_or_opened, 2) if total_closed_or_opened else 0

    return {
        "avg_first_response_time_minutes": avg_first_response_time,
        "avg_resolution_time_minutes": avg_resolution_time,
        "avg_message_gap_minutes": avg_message_gap,
        "reopen_rate_percent": reopen_rate
    }


@router.get("/users")
def dashboard_user_stats(
        db: Session = Depends(get_db),
        admin: User = Depends(require_admin)
):
    open_tickets_by_user = db.query(User.username, func.count(Ticket.id)) \
        .join(Ticket, Ticket.user_id == User.id) \
        .filter(Ticket.status == "open", User.is_admin == False) \
        .group_by(User.username).all()

    admin_reply_counts = db.query(User.username, func.count(TicketMessage.id)) \
        .join(TicketMessage, TicketMessage.sender_id == User.id) \
        .filter(User.is_admin == True) \
        .group_by(User.username).all()

    admin_ids = [a.id for a in db.query(User).filter(User.is_admin == True).all()]
    response_times_by_admin = {}

    tickets = db.query(Ticket).all()
    for ticket in tickets:
        admin_msg = next(
            (m for m in sorted(ticket.messages, key=lambda x: x.created_at) if m.sender_id in admin_ids),
            None
        )
        if admin_msg:
            admin_user = admin_msg.sender.username
            delta = (admin_msg.created_at - ticket.created_at).total_seconds() / 60
            response_times_by_admin.setdefault(admin_user, []).append(delta)

    avg_response_time_by_admin = {
        username: round(sum(times) / len(times), 2)
        for username, times in response_times_by_admin.items()
    }

    return {
        "open_tickets_by_user": dict(open_tickets_by_user),
        "admin_reply_counts": dict(admin_reply_counts),
        "avg_first_response_time_by_admin": avg_response_time_by_admin
    }


@router.get("/traffic")
def dashboard_traffic(
        db: Session = Depends(get_db),
        admin: User = Depends(require_admin)
):
    today = datetime.now().date()
    last_7_days = [today - timedelta(days=i) for i in range(6, -1, -1)]
    daily_counts = {day.isoformat(): 0 for day in last_7_days}

    rows = db.query(func.date(Ticket.created_at), func.count()).group_by(func.date(Ticket.created_at)).all()
    for day, count in rows:
        day_str = str(day)
        if day_str in daily_counts:
            daily_counts[day_str] = count

    hourly_rows = db.query(extract("hour", Ticket.created_at), func.count()).group_by(
        extract("hour", Ticket.created_at)).all()
    hourly_counts = {int(h): c for h, c in hourly_rows}

    return {
        "tickets_per_day": daily_counts,
        "tickets_per_hour": hourly_counts
    }


@router.get("/sla")
def dashboard_sla(
        db: Session = Depends(get_db),
        admin: User = Depends(require_admin)
):
    tickets = db.query(Ticket).all()
    admin_ids = [u.id for u in db.query(User).filter(User.is_admin == True).all()]

    first_response_under_60 = 0
    one_touch_resolved = 0
    unanswered_closed = 0
    reopened_tickets = 0

    for t in tickets:
        messages = sorted(t.messages, key=lambda x: x.created_at)
        if not messages:
            continue

        admin_response = next((m for m in messages if m.sender_id in admin_ids), None)
        if admin_response:
            delta = (admin_response.created_at - t.created_at).total_seconds() / 60
            if delta <= 60:
                first_response_under_60 += 1

        if len(messages) == 2:
            if messages[0].sender_id != messages[1].sender_id:
                one_touch_resolved += 1

        if t.status == "closed":
            has_admin_reply = any(m.sender_id in admin_ids for m in messages)
            if not has_admin_reply:
                unanswered_closed += 1

        if t.status == "open" and t.updated_at != t.created_at:
            reopened_tickets += 1

    total = len(tickets)

    return {
        "sla_under_60min_percent": round(100 * first_response_under_60 / total, 2) if total else 0,
        "one_touch_resolution_percent": round(100 * one_touch_resolved / total, 2) if total else 0,
        "closed_without_admin_reply_percent": round(100 * unanswered_closed / total, 2) if total else 0,
        "reopened_percent": round(100 * reopened_tickets / total, 2) if total else 0
    }
