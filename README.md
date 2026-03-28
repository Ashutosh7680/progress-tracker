# Progress Track - Student Performance Prediction System

A comprehensive AI-powered student performance tracking and prediction system with an intelligent chatbot for personalized study guidance.

![Progress Track](https://img.shields.io/badge/version-1.0.0-blue)
![License](https://img.shields.io/badge/license-MIT-green)
![Status](https://img.shields.io/badge/status-active-success)

## Features

### Student Dashboard
- **Real-time Performance Metrics**: View attendance percentage and average marks at a glance
- **Attendance Tracking**: Track class attendance with detailed records by subject
- **Marks Management**: View and analyze exam scores across subjects with visual progress bars
- **Timetable**: Organized class schedule with subject codes and classroom information
- **Calendar**: Academic events, holidays, and important dates
- **Performance Prediction**: AI-powered predictions of pass/fail status based on current performance

### AI Study Companion
- **Intelligent Chatbot**: Get personalized study tips and motivation
- **Context-Aware Responses**: Responses based on your performance metrics
- **Multiple Topics**: Study tips, exam prep, motivation, and guidance

### Analytics
- **Performance Dashboard**: Comprehensive analytics showing overall performance
- **Course-wise Analysis**: Detailed breakdown by course with insights
- **Attendance Analytics**: Visual representation of attendance trends
- **Predictive Insights**: Actionable recommendations based on performance

### Additional Features
- **CGPA Calculator**: Quick CGPA calculation tool
- **Clubs Directory**: Browse and join campus clubs
- **Study Materials**: Access course materials and resources
- **User Management**: Secure authentication and profile management

## Tech Stack

### Frontend
- **Framework**: Next.js 16
- **UI Library**: shadcn/ui with Radix UI
- **Styling**: Tailwind CSS
- **State Management**: React Context API
- **HTTP Client**: Custom API client with JWT support
- **Icons**: Lucide React

### Backend
- **Framework**: Flask 2.3.3
- **Authentication**: JWT (Flask-JWT-Extended)
- **Database**: SQLite3
- **Security**: Werkzeug password hashing
- **CORS**: Flask-CORS enabled

### Machine Learning
- **Prediction Model**: Random Forest Classifier
- **Features**: Attendance percentage, marks average
- **Prediction Target**: Pass/Fail status with confidence score

## Project Structure

```
progress-track/
├── app/                          # Next.js app directory
│   ├── layout.tsx               # Root layout with AuthProvider
│   ├── page.tsx                 # Home redirect page
│   ├── login/
│   │   └── page.tsx            # Login page
│   ├── signup/
│   │   └── page.tsx            # Registration page
│   └── dashboard/               # Protected dashboard routes
│       ├── layout.tsx          # Dashboard layout wrapper
│       ├── page.tsx            # Dashboard home
│       ├── attendance/
│       ├── marks/
│       ├── timetable/
│       ├── calendar/
│       ├── chatbot/
│       ├── analytics/
│       ├── clubs/
│       ├── cgpa/
│       ├── materials/
│       └── about/
├── components/
│   ├── navigation.tsx          # Bottom navigation bar
│   └── ui/                     # shadcn/ui components
├── lib/
│   ├── api-client.ts          # API communication layer
│   ├── auth-context.tsx       # Authentication context
│   └── utils.ts               # Utility functions
├── backend/                    # Flask backend
│   ├── app.py                 # Flask application & routes
│   ├── seed_db.py             # Database seeding
│   ├── requirements.txt        # Python dependencies
│   ├── student_db.sqlite      # SQLite database
│   └── README.md              # Backend documentation
├── public/                     # Static assets
├── package.json               # Node dependencies
├── tsconfig.json              # TypeScript config
├── tailwind.config.ts         # Tailwind configuration
├── STARTUP.md                 # Quick start guide
├── INTEGRATION_GUIDE.md       # Frontend-backend integration
└── README.md                  # This file
```

## Installation & Setup

### Prerequisites
- Node.js 18+ and npm/pnpm
- Python 3.8+
- SQLite3

### Quick Start

See [STARTUP.md](./STARTUP.md) for detailed setup instructions.

#### 1. Backend Setup
```bash
cd backend
python -m venv venv
source venv/bin/activate  # or: venv\Scripts\activate on Windows
pip install -r requirements.txt
python -c "from app import init_db; init_db()"
python seed_db.py
python app.py
```

#### 2. Frontend Setup
```bash
# In a new terminal from project root
pnpm install
echo "NEXT_PUBLIC_API_URL=http://localhost:5000/api" > .env.local
pnpm dev
```

#### 3. Access Application
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000/api

### Test Credentials
After running the seed script:
- **Email**: ashutosh@university.edu
- **Password**: password123

## API Documentation

### Base URL
```
http://localhost:5000/api
```

### Authentication Endpoints
```
POST   /auth/register        - Register new user
POST   /auth/login           - Login user
GET    /auth/me              - Get current user (requires token)
```

### Data Endpoints
```
GET    /attendance           - Get attendance records
POST   /attendance           - Add attendance record
GET    /marks                - Get marks
POST   /marks                - Add marks record
GET    /timetable            - Get timetable
POST   /timetable            - Add timetable entry
GET    /calendar             - Get calendar events
POST   /calendar             - Add calendar event
POST   /predict              - Get performance prediction
GET    /health               - Health check
```

### Request Headers
```
Authorization: Bearer <jwt_token>
Content-Type: application/json
```

## Usage

### Login
1. Navigate to http://localhost:3000
2. Use test credentials or sign up for a new account
3. You'll be redirected to the dashboard

### Dashboard Navigation
The bottom navigation bar provides quick access to:
- **Home**: Main dashboard with stats
- **Atten**: Attendance tracking
- **TimeT**: Class timetable
- **Marks**: Grade analytics
- **Calen**: Calendar and events
- **More**: Additional features and settings

### Using the Chatbot
1. Go to More → Chatbot Help
2. Ask questions about studying, exam prep, or get motivation
3. The AI companion responds with helpful tips and guidance

## Configuration

### Environment Variables

**.env.local** (Frontend)
```
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

**.env** (Backend)
```
FLASK_ENV=development
JWT_SECRET_KEY=your-secret-key-change-in-production
```

## Database Schema

### Users Table
```sql
users(id, email, password, name, roll_number, created_at)
```

### Attendance Table
```sql
attendance(id, user_id, subject, date, status)
```

### Marks Table
```sql
marks(id, user_id, subject, code, exam_type, marks_obtained, total_marks, percentage)
```

### Timetable Table
```sql
timetable(id, user_id, day, start_time, end_time, subject, code, classroom)
```

### Calendar Table
```sql
calendar_events(id, user_id, date, event_type, title, description)
```

### Predictions Table
```sql
predictions(id, user_id, subject, prediction, confidence)
```

## Development

### Adding a New Dashboard Page
1. Create a new folder in `app/dashboard/`
2. Add a `page.tsx` file
3. Use the `useAuth()` hook to get user data
4. Call API endpoints using the API client
5. Navigation automatically picks it up (if added to navigation.tsx)

### Adding an API Endpoint
1. Add the route in `backend/app.py`
2. Add the corresponding API function in `lib/api-client.ts`
3. Use in frontend components

### Styling
The project uses Tailwind CSS for styling with a dark theme. Customize colors in:
- `tailwind.config.ts` - Tailwind theme configuration
- `app/globals.css` - Global styles

## Performance Optimization

- **SWR Caching**: Implement SWR for data fetching in production
- **Code Splitting**: Next.js automatically code-splits pages
- **Image Optimization**: Use Next.js Image component for images
- **Database Indexing**: Add indexes to frequently queried columns

## Security

### Current Protections
- JWT-based authentication
- Bcrypt password hashing
- Protected routes (protected by auth check)
- CORS enabled for development
- Parameterized SQL queries

### Production Recommendations
- Use HTTPS/SSL
- Set secure JWT secret
- Implement rate limiting
- Enable CSRF protection
- Use environment-based configs
- Add API request logging
- Implement monitoring and alerts

## Troubleshooting

### Port Already in Use
```bash
# Kill process on port 5000 (Flask)
lsof -ti:5000 | xargs kill -9

# Or use different port
python app.py --port 5001
```

### Database Connection Error
```bash
# Reset database
cd backend
rm student_db.sqlite
python app.py  # Auto-creates database
python seed_db.py
```

### CORS Errors
- Ensure Flask backend is running
- Check NEXT_PUBLIC_API_URL is correct
- Verify CORS(app) is in Flask app.py

### Authentication Issues
- Clear localStorage and login again
- Check token expiration
- Verify JWT_SECRET_KEY matches between sessions

## Future Enhancements

- [ ] Advanced ML prediction models
- [ ] Real-time notifications
- [ ] Mobile app (React Native)
- [ ] Video lectures integration
- [ ] Peer comparison analytics
- [ ] Study group matching
- [ ] Instructor feedback system
- [ ] Parent portal
- [ ] Advanced chatbot (GPT integration)
- [ ] Discussion forums

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

This project is licensed under the MIT License - see LICENSE file for details.

## Support

For issues, questions, or suggestions:
1. Check existing documentation
2. Review [INTEGRATION_GUIDE.md](./INTEGRATION_GUIDE.md)
3. Check [STARTUP.md](./STARTUP.md)
4. Review [backend/README.md](./backend/README.md)

## Acknowledgments

Built with:
- Next.js and React
- Flask and Python
- shadcn/ui and Tailwind CSS
- Lucide React Icons

## Author

Progress Track Development Team

---

**Version**: 1.0.0  
**Last Updated**: March 26, 2026  
**Status**: Active Development
