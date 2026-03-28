# Progress Track Backend

Flask-based REST API for the Progress Track Student Performance Prediction System.

## Setup

### Prerequisites
- Python 3.8+
- pip or pip3

### Installation

1. Navigate to the backend directory:
```bash
cd backend
```

2. Create a virtual environment:
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

3. Install dependencies:
```bash
pip install -r requirements.txt
```

4. Initialize the database:
```bash
python
>>> from app import init_db
>>> init_db()
>>> exit()
```

5. Seed sample data:
```bash
python seed_db.py
```

### Running the Server

```bash
python app.py
```

The API will be available at `http://localhost:5000`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user info

### Attendance
- `GET /api/attendance` - Get user attendance records
- `POST /api/attendance` - Add attendance record

### Marks
- `GET /api/marks` - Get user marks
- `POST /api/marks` - Add marks record

### Timetable
- `GET /api/timetable` - Get user timetable
- `POST /api/timetable` - Add timetable entry

### Calendar
- `GET /api/calendar` - Get calendar events
- `POST /api/calendar` - Add calendar event

### Prediction
- `POST /api/predict` - Get performance prediction for a subject

## Database Schema

The SQLite database includes the following tables:
- `users` - User accounts and authentication
- `attendance` - Attendance records
- `marks` - Academic marks and grades
- `timetable` - Class schedule
- `calendar_events` - Academic events and holidays
- `predictions` - Performance predictions

## Environment Variables

Set these in a `.env` file:
```
FLASK_ENV=development
JWT_SECRET_KEY=your-secret-key
```

## Default Test Credentials

After running `seed_db.py`:
- Email: `ashutosh@university.edu`
- Password: `password123`
