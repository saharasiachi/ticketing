# Ticketing System

A full-stack support-ticket management system (Bachelor's project). Users open tickets and chat with admins; admins manage tickets and categories and monitor activity on a dashboard.

## Features
- JWT authentication (Argon2 password hashing)
- User and admin roles
- Ticket creation with category, priority, and status
- Per-ticket message thread (user and admin)
- Admin panel: ticket list, category management
- Dashboard: summary, traffic, performance/response times, SLA alerts, user stats

## Tech Stack
**Backend:** Python, FastAPI, SQLAlchemy, SQLite, python-jose, passlib (Argon2)
**Frontend:** React 19, TypeScript, Vite, Tailwind CSS 4, React Router, Axios, Recharts

## Getting Started

### Backend
```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```
On first run the SQLite database is created and filled with demo data.
API docs: http://localhost:8000/docs

### Frontend
```bash
cd frontend
npm install
npm run dev
```
Open http://localhost:5173

### Demo accounts
| Role  | Username        | Password |
|-------|-----------------|----------|
| Admin | `admin`         | `1234`   |
| User  | `user1` to `user9` | `pass` |

These are demo credentials for local development only.

## Author
Your Name, Bachelor's thesis project, Your University
