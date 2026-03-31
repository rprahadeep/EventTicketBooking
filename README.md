# Mini Project

This repository currently contains a working ticket-booking system split into:

- `ticket-booking-api`: a FastAPI backend for auth, events, seats, bookings, and payments
- `frontend`: a React + Vite frontend for browsing events and managing bookings
- `Event_Ticket.pdf`: the original project/reference document

## What Has Been Completed So Far

### Backend

The backend already includes:

- User registration and login
- JWT-based authentication
- Role-based access for `customer` and `organizer`
- Event listing and organizer-only event creation
- Automatic seat generation when an event is created
- Seat lookup by event
- Temporary seat locking through Redis
- Seat release
- Booking creation
- Booking confirmation and cancellation
- Payment recording and payment status lookup
- Middleware for CORS and request logging
- Custom exception handling

### Frontend

The frontend already includes:

- Event list with selectable event cards
- Seat map with visual statuses for available, selected, locked, and booked seats
- Login and registration forms
- Role-aware UI for customers and organizers
- Organizer event creation form
- Booking creation, confirmation, and cancellation controls
- Persisted auth token in `localStorage`
- Configurable API base URL through `VITE_API_URL`

## Tech Stack

- Frontend: React 19, Vite
- Backend: FastAPI
- Database: MongoDB
- Cache/locking: Redis
- Auth: JWT bearer tokens
- Tests: `pytest`

## Project Structure

```text
.
|-- frontend/
|   |-- src/
|   |   |-- App.jsx
|   |   |-- main.jsx
|   |   `-- styles.css
|   `-- package.json
|-- ticket-booking-api/
|   |-- app/
|   |-- scripts/
|   |-- tests/
|   |-- .env
|   `-- requirements.txt
|-- Event_Ticket.pdf
`-- README.md
```

## Environment Configuration

The backend currently expects these environment variables:

```env
MONGO_URI=mongodb://localhost:27017
DB_NAME=ticket_booking
SECRET_KEY=...
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
REDIS_HOST=localhost
REDIS_PORT=6379
```

There is already a `ticket-booking-api/.env` file in the repo with local development values.

## Running The Backend

From the repo root:

```powershell
cd "ticket-booking-api"
.\venv\Scripts\python.exe -m uvicorn app.main:app --reload
```

The API starts on `http://127.0.0.1:8000` by default.

Useful URLs:

- `http://127.0.0.1:8000/`
- `http://127.0.0.1:8000/docs`

## Running The Frontend

From the repo root:

```powershell
cd "frontend"
npm install
npm run dev
```

By default, the frontend talks to:

```text
http://127.0.0.1:8000
```

To point it somewhere else, set `VITE_API_URL` before starting Vite.

Example:

```powershell
$env:VITE_API_URL="http://127.0.0.1:8000"
npm run dev
```

## Current User Flows

### Customer

1. Register an account with role `customer`
2. Log in
3. Pick an event
4. Select seats from the seat map
5. Lock seats
6. Create a booking
7. Confirm or cancel the booking from the bookings panel

### Organizer

1. Register an account with role `organizer`
2. Log in
3. Create a new event
4. Let the backend generate seats automatically for that event

## API Areas Implemented

- `POST /auth/register`
- `POST /auth/login`
- `GET /auth/me`
- `GET /events`
- `POST /events`
- `PUT /events/{event_id}`
- `DELETE /events/{event_id}`
- `GET /events/{event_id}/seats`
- `POST /seats/lock`
- `POST /seats/release`
- `POST /bookings`
- `PUT /bookings/{booking_id}/confirm`
- `DELETE /bookings/{booking_id}`
- `GET /bookings/my`
- `POST /payments`
- `GET /payments/{payment_id}`

## Notes And Limitations

- The backend relies on local MongoDB and Redis being available.
- Seat locking is time-based through Redis and currently uses a 5-minute expiry.
- `ticket-booking-api/requirements.txt` is currently empty, so the checked-in backend virtual environment appears to be the main working setup right now.
- The frontend folder does not currently have a test setup.

## Running Tests

Backend tests live in `ticket-booking-api/tests`.

From the repo root, run:

```powershell
cd "ticket-booking-api"
.\venv\Scripts\python.exe -m pytest tests -q
```

Useful variants:

```powershell
.\venv\Scripts\python.exe -m pytest
.\venv\Scripts\python.exe -m pytest tests\test_auth.py -q
.\venv\Scripts\python.exe -m pytest -v
```

Notes:

- The `frontend` folder does not currently have a test setup.
- You may see warnings during the run, but the backend tests still pass.
