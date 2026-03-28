# Frontend-Backend Integration Guide

This document explains how the frontend and backend communicate in Progress Track.

## Architecture Overview

```
┌─────────────────────────────────────────────────────────┐
│                    Next.js Frontend                      │
│                   (React Components)                     │
│                                                          │
│  ┌──────────────────────────────────────────────────┐   │
│  │         API Client (lib/api-client.ts)          │   │
│  │  - Centralized HTTP requests                    │   │
│  │  - JWT token management                         │   │
│  │  - Error handling                               │   │
│  └──────────────────────────────────────────────────┘   │
│                          ↕                               │
│                     HTTP/REST                           │
│                          ↕                               │
└─────────────────────────────────────────────────────────┘
                           ↓
┌─────────────────────────────────────────────────────────┐
│                    Flask Backend                        │
│                   (REST API)                            │
│                                                          │
│  ┌──────────────────────────────────────────────────┐   │
│  │         Routes & Controllers                     │   │
│  │  - Authentication (/api/auth/*)                 │   │
│  │  - Attendance (/api/attendance)                 │   │
│  │  - Marks (/api/marks)                          │   │
│  │  - Timetable (/api/timetable)                  │   │
│  │  - Calendar (/api/calendar)                    │   │
│  │  - Prediction (/api/predict)                   │   │
│  └──────────────────────────────────────────────────┘   │
│                          ↕                               │
│  ┌──────────────────────────────────────────────────┐   │
│  │           Database Layer                         │   │
│  │  - SQLite Database (student_db.sqlite)         │   │
│  │  - CRUD Operations                             │   │
│  └──────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────┘
```

## API Client Layer

The API communication is handled through `lib/api-client.ts`:

### Core Function: `apiFetch()`

```typescript
apiFetch(endpoint: string, options?: ApiOptions)
```

- Handles all HTTP requests
- Manages JWT token in Authorization header
- Centralizes error handling
- Base URL: `process.env.NEXT_PUBLIC_API_URL`

### API Modules

#### Authentication API
```typescript
authAPI.register(email, password, name, roll_number)
authAPI.login(email, password)
authAPI.getMe(token)
```

#### Attendance API
```typescript
attendanceAPI.get(token)
attendanceAPI.add(token, subject, date, status)
```

#### Marks API
```typescript
marksAPI.get(token)
marksAPI.add(token, subject, code, exam_type, marks_obtained, total_marks)
```

#### Timetable API
```typescript
timetableAPI.get(token)
timetableAPI.add(token, day, start_time, end_time, subject, code, classroom)
```

#### Calendar API
```typescript
calendarAPI.get(token)
calendarAPI.add(token, date, event_type, title, description?)
```

#### Prediction API
```typescript
predictionAPI.predict(token, subject)
```

## Authentication Flow

```
User Input (Email/Password)
        ↓
Frontend: Login Form Component
        ↓
Call: authAPI.login(email, password)
        ↓
Backend: POST /api/auth/login
        ↓
Verify Credentials
        ↓
Generate JWT Token
        ↓
Backend Returns: { access_token, user_id, name, email, roll_number }
        ↓
Frontend: Store token in localStorage + Update AuthContext
        ↓
Redirect to Dashboard
```

## Data Flow Example: Fetching Attendance

```typescript
// In Dashboard Component
const { token } = useAuth();

useEffect(() => {
  const loadData = async () => {
    try {
      // Call API with user's JWT token
      const data = await attendanceAPI.get(token);
      
      // data = { attendance: [...], percentage: 85.5, total_classes: 20 }
      setAttendance(data);
    } catch (error) {
      // Handle error (e.g., unauthorized)
    }
  };
  
  loadData();
}, [token]);
```

## Authentication Context

`lib/auth-context.tsx` manages user authentication state:

### Context Properties
```typescript
{
  user: User | null,           // Current logged-in user
  token: string | null,        // JWT token
  isLoading: boolean,          // Auth state loading status
  isAuthenticated: boolean,    // Is user logged in?
  login(email, password),      // Login function
  register(...),               // Register function
  logout()                     // Logout function
}
```

### Usage in Components
```typescript
import { useAuth } from '@/lib/auth-context';

export default function MyComponent() {
  const { user, token, isAuthenticated, logout } = useAuth();
  
  // Use token for API calls
  if (isAuthenticated) {
    // Show authenticated content
  }
}
```

## Token Management

### Storage
- JWT tokens are stored in `localStorage` under key `auth_token`
- User info stored in `localStorage` under key `user`
- Persists across page refreshes

### Usage in Requests
```typescript
// In API client, token is automatically added to requests:
headers['Authorization'] = `Bearer ${token}`;
```

### Token Expiration
- Default expiration: 30 days (configurable in Flask)
- After expiration, user must login again
- Consider adding refresh token logic for production

## Protected Routes

All dashboard pages (`/dashboard/*`) are protected:

```typescript
// In dashboard/layout.tsx
export default function DashboardLayout({ children }) {
  const { isAuthenticated, isLoading } = useAuth();
  
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/login');  // Redirect to login if not authenticated
    }
  }, [isAuthenticated, isLoading]);
}
```

## Error Handling

### API Errors
```typescript
try {
  const data = await attendanceAPI.get(token);
} catch (error) {
  // error = Error object with message from API
  // Common errors:
  // - 401: Unauthorized (invalid/expired token)
  // - 400: Bad request (validation error)
  // - 404: Not found
  // - 500: Server error
}
```

### Response Format
All API responses follow a consistent format:

Success (200-201):
```json
{
  "attendance": [...],
  "percentage": 85.5,
  "total_classes": 20
}
```

Error (4xx-5xx):
```json
{
  "error": "Invalid credentials"
}
```

## CORS Configuration

The Flask backend is configured with CORS enabled:
```python
CORS(app)  # Allows requests from any origin
```

For production, consider restricting to specific domains:
```python
CORS(app, origins=['https://yourdomain.com'])
```

## Environment Variables

### Frontend (.env.local)
```
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

### Backend (.env)
```
FLASK_ENV=development
JWT_SECRET_KEY=your-secret-key
```

## Testing the Integration

### 1. Verify Backend is Running
```bash
curl http://localhost:5000/api/health
# Should return: {"status": "ok"}
```

### 2. Test Registration
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123",
    "name": "Test User",
    "roll_number": "ts0001"
  }'
```

### 3. Test Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "ashutosh@university.edu",
    "password": "password123"
  }'
# Returns: {"access_token": "...", "user_id": 1, ...}
```

### 4. Test Protected Endpoint
```bash
curl http://localhost:5000/api/attendance \
  -H "Authorization: Bearer <access_token>"
```

## Common Issues & Solutions

### CORS Errors
**Problem**: `Access to XMLHttpRequest blocked by CORS policy`
**Solution**: Ensure Flask backend has `CORS(app)` enabled

### 401 Unauthorized
**Problem**: Token is invalid or expired
**Solution**: Login again to get a new token, or implement token refresh

### Network Errors
**Problem**: `Failed to fetch from /api/...`
**Solution**: Check if Flask backend is running on correct port/URL

### Blank Dashboard
**Problem**: Data not loading
**Solution**: Check browser console for API errors, verify token in localStorage

## Performance Considerations

1. **Caching**: Consider implementing SWR caching for frequently accessed data
2. **Pagination**: For large datasets, implement pagination in API
3. **Lazy Loading**: Load data on-demand rather than all at once
4. **Connection Pooling**: Database connection pooling in Flask for production

## Security Best Practices

1. **HTTPS Only**: Always use HTTPS in production
2. **Secure Cookies**: Store tokens in secure, httpOnly cookies if possible
3. **Rate Limiting**: Implement rate limiting on backend
4. **Input Validation**: Validate all inputs on both frontend and backend
5. **SQL Injection**: Use parameterized queries (already done in Flask)
6. **CSRF Protection**: Implement CSRF tokens for state-changing operations

## Scaling Considerations

For production deployment:
1. Replace SQLite with PostgreSQL
2. Implement connection pooling
3. Add caching layer (Redis)
4. Implement API rate limiting
5. Add comprehensive logging
6. Set up monitoring and alerts
7. Use environment-specific configurations
