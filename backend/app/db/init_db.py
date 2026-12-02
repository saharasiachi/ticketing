import random
from datetime import datetime, timedelta

from app.core.security import hash_password
from app.db.session import SessionLocal
from app.models.ticket import Ticket
from app.models.ticket_category import TicketCategory
from app.models.ticket_message import TicketMessage
from app.models.user import User


def init_data():
    db = SessionLocal()

    if not db.query(User).first():
        admin = User(username="admin", hashed_password=hash_password("1234"), is_admin=True)
        db.add(admin)

        users = []
        for i in range(1, 10):
            user = User(username=f"user{i}", hashed_password=hash_password("pass"), is_admin=False)
            users.append(user)
        db.add_all(users)

    db.commit()

    if not db.query(TicketCategory).first():
        cats = [TicketCategory(name=name) for name in ["General", "Technical", "Billing"]]
        db.add_all(cats)
        db.commit()

    if not db.query(Ticket).first():
        users = db.query(User).filter(User.is_admin == False).all()
        admin = db.query(User).filter(User.is_admin == True).first()
        cats = db.query(TicketCategory).all()

        for i in range(100):
            user = random.choice(users)
            category = random.choice(cats)
            status = random.choices(["open", "closed"], weights=[0.7, 0.3])[0]
            waiting_for = random.choice(["user", "admin"])
            priority = random.choice(["low", "medium", "high", "urgent"])
            created_at = datetime.now() - timedelta(days=random.randint(1, 10))

            ticket = Ticket(
                title=f"Test Ticket {i + 1}",
                user_id=user.id,
                category_id=category.id,
                status=status,
                waiting_for=waiting_for,
                priority=priority,
                created_at=created_at,
                updated_at=created_at + timedelta(minutes=random.randint(10, 2000))
            )
            db.add(ticket)
            db.commit()

            messages = []
            msg_count = random.randint(1, 4)
            sender = user
            t = ticket.created_at
            for j in range(msg_count):
                t += timedelta(minutes=random.randint(3, 240))
                msg = TicketMessage(
                    ticket_id=ticket.id,
                    sender_id=sender.id,
                    message=f"Message {j + 1} from {'admin' if sender.is_admin else 'user'}",
                    created_at=t
                )
                messages.append(msg)
                sender = admin if sender != admin else user

            db.add_all(messages)
            db.commit()

    db.close()
