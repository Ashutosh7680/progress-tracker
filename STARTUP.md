# Progress Track - Startup Guide

## Quick Start

This guide will help you get both the frontend and backend running.

### Prerequisites
- Node.js 18+ (for frontend)
- Python 3.8+ (for backend)
- npm or pnpm (for frontend package manager)

### Step 1: Setup Backend

1. Navigate to the backend directory:
```bash
cd backend
```

2. Create and activate a virtual environment:
```bash
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
```

3. Install Python dependencies:
```bash
pip install -r requirements.txt
```

4. Initialize and seed the database:
```bash
python -c "from app import init_db; init_db(); print('Database initialized')"
python seed_db.py
```

5. Start the Flask server:
```bash
python app.py
```

The backend will run on `http://localhost:5000`

### Step 2: Setup Frontend

In a new terminal, from the project root:

1. Install dependencies:
```bash
pnpm install
```

2. Create a `.env.local` file with:
```
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

3. Start the development server:
```bash
pnpm dev
```

The frontend will run on `http://localhost:3000`

### Step 3: Test the Application

1. Open `http://localhost:3000` in your browser
2. You'll be redirected to the login page
3. Use test credentials:
   - Email: `ashutosh@university.edu`
   - Password: `password123`

## Architecture

### Frontend
- **Framework**: Next.js 16
- **UI Library**: shadcn/ui
- **State Management**: Context API + React hooks
- **Data Fetching**: Custom API client with SWR pattern
- **Styling**: Tailwind CSS

### Backend
- **Framework**: Flask
- **Authentication**: JWT (Flask-JWT-Extended)
- **Database**: SQLite
- **API Style**: REST

## File Structure

```
progress-track/
├── backend/
│   ├── app.py              # Main Flask app
│   ├── seed_db.py          # Database seeding script
│   ├── requirements.txt    # Python dependencies
│   └── student_db.sqlite   # Database (auto-created)
├── app/
│   ├── login/              # Login page
│   ├── signup/             # Signup page
│   ├── dashboard/          # Dashboard and sub-pages
│   ├── layout.tsx          # Root layout
│   └── page.tsx            # Home redirect
├── lib/
│   ├── api-client.ts       # API communication
│   ├── auth-context.tsx    # Authentication context
│   └── utils.ts            # Utility functions
├── components/
│   ├── navigation.tsx      # Bottom navigation
│   └── ui/                 # shadcn/ui components
├── package.json            # Node dependencies
└── tsconfig.json           # TypeScript config
```

## Features

### Implemented
- User authentication (register/login)
- Dashboard with quick stats
- Attendance tracking
- Marks visualization
- Timetable management
- Calendar with events
- More menu with options

### Backend API
- JWT-based authentication
- Attendance CRUD operations
- Marks storage and retrieval
- Timetable management
- Calendar event management
- Performance prediction (basic)

## Troubleshooting

### Port Already in Use
If port 5000 (Flask) or 3000 (Next.js) is in use:
```bash
# Find and kill the process or use different ports
# Flask: python app.py --port 5001
# Next.js: pnpm dev -p 3001
```

### Database Issues
To reset the database:
```bash
cd backend
rm student_db.sqlite
python app.py  # Creates fresh database
python seed_db.py
```

### API Connection Issues
1. Ensure Flask backend is running on `http://localhost:5000`
2. Check `NEXT_PUBLIC_API_URL` in `.env.local`
3. Verify CORS is enabled in `app.py`

## Next Steps

1. Customize the UI theme colors in `globals.css`
2. Add more prediction logic in `backend/app.py`
3. Implement chatbot functionality
4. Add more dashboard analytics
5. Deploy to production

## Production Deployment

For production:
1. Set proper JWT_SECRET_KEY
2. Use a production database (PostgreSQL recommended)
3. Deploy backend to a service (Heroku, Railway, AWS, etc.)
4. Deploy frontend to Vercel or similar
5. Update NEXT_PUBLIC_API_URL to production backend URL
