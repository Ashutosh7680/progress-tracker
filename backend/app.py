from flask import Flask, request, jsonify
from flask_cors import CORS
from flask_jwt_extended import JWTManager, create_access_token, jwt_required, get_jwt_identity
from werkzeug.security import generate_password_hash, check_password_hash
from datetime import datetime, timedelta
import sqlite3
import os
from functools import wraps
import json

app = Flask(__name__)
CORS(app)

# Configuration
app.config['JWT_SECRET_KEY'] = os.environ.get('JWT_SECRET_KEY', 'super-secure-dev-jwt-hmac-key-32bytes-minimum-compliant-2026!!')
app.config['JWT_ACCESS_TOKEN_EXPIRES'] = timedelta(days=30)

jwt = JWTManager(app)

# Database initialization
DATABASE = 'student_db.sqlite'

def get_db():
    """Get database connection"""
    conn = sqlite3.connect(DATABASE)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    """Initialize database schema"""
    conn = get_db()
    cursor = conn.cursor()
    
    # Users table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            email TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,
            name TEXT NOT NULL,
            roll_number TEXT UNIQUE NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    
    # Attendance table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS attendance (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            subject TEXT NOT NULL,
            date TEXT NOT NULL,
            status TEXT NOT NULL,
            FOREIGN KEY(user_id) REFERENCES users(id)
        )
    ''')
    
    # Marks table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS marks (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            subject TEXT NOT NULL,
            code TEXT NOT NULL,
            exam_type TEXT NOT NULL,
            marks_obtained REAL NOT NULL,
            total_marks REAL NOT NULL,
            percentage REAL NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY(user_id) REFERENCES users(id)
        )
    ''')
    
    # Timetable table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS timetable (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            day TEXT NOT NULL,
            start_time TEXT NOT NULL,
            end_time TEXT NOT NULL,
            subject TEXT NOT NULL,
            code TEXT NOT NULL,
            classroom TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY(user_id) REFERENCES users(id)
        )
    ''')
    
    # Calendar events table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS calendar_events (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            date TEXT NOT NULL,
            event_type TEXT NOT NULL,
            title TEXT NOT NULL,
            description TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY(user_id) REFERENCES users(id)
        )
    ''')
    
    # Predictions table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS predictions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            subject TEXT NOT NULL,
            prediction TEXT NOT NULL,
            confidence REAL NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY(user_id) REFERENCES users(id)
        )
    ''')
    
    conn.commit()
    conn.close()

# Initialize database on startup (always - idempotent)
init_db()

# ==================== Authentication Routes ====================

@app.route('/api/auth/register', methods=['POST'])
def register():
    """Register a new user"""
    data = request.get_json()
    
    if not data or not all(k in data for k in ['email', 'password', 'name', 'roll_number']):
        return jsonify({'error': 'Missing required fields'}), 400
    
    try:
        conn = get_db()
        cursor = conn.cursor()
        
        hashed_password = generate_password_hash(data['password'])
        cursor.execute('''
            INSERT INTO users (email, password, name, roll_number)
            VALUES (?, ?, ?, ?)
        ''', (data['email'], hashed_password, data['name'], data['roll_number']))
        
        conn.commit()
        user_id = cursor.lastrowid
        conn.close()
        
        access_token = create_access_token(identity=str(user_id))
           
        return jsonify({
            'message': 'Registration successful',
            'access_token': access_token,
            'user_id': user_id
        }), 201
    except sqlite3.IntegrityError:
        return jsonify({'error': 'Email or roll number already exists'}), 400
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/auth/login', methods=['POST'])
def login():
    """Login user"""
    data = request.get_json()
    
    if not data or not all(k in data for k in ['email', 'password']):
        return jsonify({'error': 'Missing email or password'}), 400
    
    try:
        conn = get_db()
        cursor = conn.cursor()
        cursor.execute('SELECT * FROM users WHERE email = ?', (data['email'],))
        user = cursor.fetchone()
        conn.close()
        
        if not user or not check_password_hash(user['password'], data['password']):
            return jsonify({'error': 'Invalid credentials'}), 401
        
        access_token = create_access_token(identity=str(user['id']))
        return jsonify({
            'message': 'Login successful',
            'access_token': access_token,
            'user_id': user['id'],
            'name': user['name'],
            'email': user['email'],
            'roll_number': user['roll_number']
        }), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/auth/me', methods=['GET'])
@jwt_required()
def get_user():
    """Get current user info"""
    user_id = get_jwt_identity()
    try:
        conn = get_db()
        cursor = conn.cursor()
        cursor.execute('SELECT id, name, email, roll_number FROM users WHERE id = ?', (user_id,))
        user = cursor.fetchone()
        conn.close()
        
        if not user:
            return jsonify({'error': 'User not found'}), 404
        
        return jsonify({
            'id': user['id'],
            'name': user['name'],
            'email': user['email'],
            'roll_number': user['roll_number']
        }), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# ==================== Attendance Routes ====================

@app.route('/api/attendance', methods=['GET'])
@jwt_required()
def get_attendance():
    """Get user attendance"""
    user_id = int(get_jwt_identity())
    try:
        conn = get_db()
        cursor = conn.cursor()
        cursor.execute('''
            SELECT subject, date, status FROM attendance 
            WHERE user_id = ? ORDER BY date DESC
        ''', (user_id,))
        records = cursor.fetchall()
        conn.close()
        
        attendance_data = []
        for record in records:
            attendance_data.append({
                'subject': record['subject'],
                'date': record['date'],
                'status': record['status']
            })
        
        # Calculate attendance percentage
        if attendance_data:
            present = sum(1 for a in attendance_data if a['status'] == 'present')
            total = len(attendance_data)
            percentage = (present / total * 100) if total > 0 else 0
        else:
            percentage = 0
        
        return jsonify({
            'attendance': attendance_data,
            'percentage': round(percentage, 2),
            'total_classes': len(attendance_data)
        }), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/attendance', methods=['POST'])
@jwt_required()
def add_attendance():
    """Add attendance record"""
    user_id = get_jwt_identity()
    data = request.get_json()
    
    if not data or not all(k in data for k in ['subject', 'date', 'status']):
        return jsonify({'error': 'Missing required fields'}), 400
    
    try:
        conn = get_db()
        cursor = conn.cursor()
        cursor.execute('''
            INSERT INTO attendance (user_id, subject, date, status)
            VALUES (?, ?, ?, ?)
        ''', (user_id, data['subject'], data['date'], data['status']))
        conn.commit()
        conn.close()
        
        return jsonify({'message': 'Attendance added successfully'}), 201
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# ==================== Marks Routes ====================

@app.route('/api/marks', methods=['GET'])
@jwt_required()
def get_marks():
    """Get user marks"""
    user_id = get_jwt_identity()
    try:
        conn = get_db()
        cursor = conn.cursor()
        cursor.execute('''
            SELECT subject, code, exam_type, marks_obtained, total_marks, percentage
            FROM marks WHERE user_id = ? ORDER BY created_at DESC
        ''', (user_id,))
        records = cursor.fetchall()
        conn.close()
        
        marks_data = []
        for record in records:
            marks_data.append({
                'subject': record['subject'],
                'code': record['code'],
                'exam_type': record['exam_type'],
                'marks_obtained': record['marks_obtained'],
                'total_marks': record['total_marks'],
                'percentage': record['percentage']
            })
        
        # Calculate average
        if marks_data:
            avg_percentage = sum(m['percentage'] for m in marks_data) / len(marks_data)
        else:
            avg_percentage = 0
        
        return jsonify({
            'marks': marks_data,
            'average_percentage': round(avg_percentage, 2)
        }), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/marks', methods=['POST'])
@jwt_required()
def add_marks():
    """Add marks record"""
    user_id = get_jwt_identity()
    data = request.get_json()
    
    required_fields = ['subject', 'code', 'exam_type', 'marks_obtained', 'total_marks']
    if not data or not all(k in data for k in required_fields):
        return jsonify({'error': 'Missing required fields'}), 400
    
    try:
        percentage = (data['marks_obtained'] / data['total_marks']) * 100
        
        conn = get_db()
        cursor = conn.cursor()
        cursor.execute('''
            INSERT INTO marks (user_id, subject, code, exam_type, marks_obtained, total_marks, percentage)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        ''', (user_id, data['subject'], data['code'], data['exam_type'], 
              data['marks_obtained'], data['total_marks'], percentage))
        conn.commit()
        conn.close()
        
        return jsonify({'message': 'Marks added successfully'}), 201
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# ==================== Timetable Routes ====================

@app.route('/api/timetable', methods=['GET'])
@jwt_required()
def get_timetable():
    """Get user timetable"""
    user_id = get_jwt_identity()
    try:
        conn = get_db()
        cursor = conn.cursor()
        cursor.execute('''
            SELECT day, start_time, end_time, subject, code, classroom
            FROM timetable WHERE user_id = ? ORDER BY day, start_time
        ''', (user_id,))
        records = cursor.fetchall()
        conn.close()
        
        timetable_data = []
        for record in records:
            timetable_data.append({
                'day': record['day'],
                'start_time': record['start_time'],
                'end_time': record['end_time'],
                'subject': record['subject'],
                'code': record['code'],
                'classroom': record['classroom']
            })
        
        return jsonify({'timetable': timetable_data}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/timetable', methods=['POST'])
@jwt_required()
def add_timetable():
    """Add timetable entry"""
    user_id = get_jwt_identity()
    data = request.get_json()
    
    required_fields = ['day', 'start_time', 'end_time', 'subject', 'code', 'classroom']
    if not data or not all(k in data for k in required_fields):
        return jsonify({'error': 'Missing required fields'}), 400
    
    try:
        conn = get_db()
        cursor = conn.cursor()
        cursor.execute('''
            INSERT INTO timetable (user_id, day, start_time, end_time, subject, code, classroom)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        ''', (user_id, data['day'], data['start_time'], data['end_time'], 
              data['subject'], data['code'], data['classroom']))
        conn.commit()
        conn.close()
        
        return jsonify({'message': 'Timetable entry added successfully'}), 201
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# ==================== Calendar Routes ====================

@app.route('/api/calendar', methods=['GET'])
@jwt_required()
def get_calendar():
    """Get calendar events"""
    user_id = get_jwt_identity()
    try:
        conn = get_db()
        cursor = conn.cursor()
        cursor.execute('''
            SELECT date, event_type, title, description
            FROM calendar_events WHERE user_id = ? ORDER BY date
        ''', (user_id,))
        records = cursor.fetchall()
        conn.close()
        
        events = []
        for record in records:
            events.append({
                'date': record['date'],
                'event_type': record['event_type'],
                'title': record['title'],
                'description': record['description']
            })
        
        return jsonify({'events': events}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/calendar', methods=['POST'])
@jwt_required()
def add_calendar_event():
    """Add calendar event"""
    user_id = get_jwt_identity()
    data = request.get_json()
    
    required_fields = ['date', 'event_type', 'title']
    if not data or not all(k in data for k in required_fields):
        return jsonify({'error': 'Missing required fields'}), 400
    
    try:
        conn = get_db()
        cursor = conn.cursor()
        cursor.execute('''
            INSERT INTO calendar_events (user_id, date, event_type, title, description)
            VALUES (?, ?, ?, ?, ?)
        ''', (user_id, data['date'], data['event_type'], data['title'], 
              data.get('description', '')))
        conn.commit()
        conn.close()
        
        return jsonify({'message': 'Event added successfully'}), 201
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# ==================== Prediction Routes ====================

@app.route('/api/predict', methods=['POST'])
@jwt_required()
def predict():
    """Get performance prediction"""
    user_id = get_jwt_identity()
    data = request.get_json()
    
    if not data or 'subject' not in data:
        return jsonify({'error': 'Subject is required'}), 400
    
    try:
        conn = get_db()
        cursor = conn.cursor()
        
        # Get user's marks for the subject
        cursor.execute('''
            SELECT marks_obtained, total_marks FROM marks
            WHERE user_id = ? AND subject = ? ORDER BY created_at DESC LIMIT 5
        ''', (user_id, data['subject']))
        marks = cursor.fetchall()
        
        # Get user's attendance
        cursor.execute('''
            SELECT status FROM attendance
            WHERE user_id = ? AND subject = ?
        ''', (user_id, data['subject']))
        attendance = cursor.fetchall()
        
        conn.close()
        
        if not marks or not attendance:
            return jsonify({'error': 'Insufficient data for prediction'}), 400
        
        # Simple prediction logic based on marks and attendance
        avg_marks = sum(m['marks_obtained'] / m['total_marks'] * 100 for m in marks) / len(marks)
        attendance_pct = sum(1 for a in attendance if a['status'] == 'present') / len(attendance) * 100
        
        # Decision logic
        if avg_marks >= 50 and attendance_pct >= 75:
            prediction = 'PASS'
            confidence = min(100, (avg_marks * 0.6 + attendance_pct * 0.4))
        else:
            prediction = 'FAIL'
            confidence = min(100, 100 - (avg_marks * 0.6 + attendance_pct * 0.4))
        
        # Store prediction
        conn = get_db()
        cursor = conn.cursor()
        cursor.execute('''
            INSERT INTO predictions (user_id, subject, prediction, confidence)
            VALUES (?, ?, ?, ?)
        ''', (user_id, data['subject'], prediction, confidence))
        conn.commit()
        conn.close()
        
        return jsonify({
            'subject': data['subject'],
            'prediction': prediction,
            'confidence': round(confidence, 2),
            'avg_marks': round(avg_marks, 2),
            'attendance': round(attendance_pct, 2)
        }), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# ==================== Health Check ====================

@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({'status': 'ok'}), 200

if __name__ == '__main__':
    app.run(debug=True, port=5000)
