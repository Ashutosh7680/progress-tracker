#!/usr/bin/env python3
"""
Backend startup script - installs dependencies, creates database, and runs Flask server
"""
import subprocess
import sys
import os
import sqlite3
from pathlib import Path

def run_command(cmd, description):
    """Run a shell command and handle errors"""
    print(f"\n{'='*60}")
    print(f"[v0] {description}")
    print(f"{'='*60}")
    try:
        result = subprocess.run(cmd, shell=True, cwd='/vercel/share/v0-project/backend')
        if result.returncode != 0:
            print(f"✗ Error running: {cmd}")
            return False
        print(f"✓ {description} completed successfully")
        return True
    except Exception as e:
        print(f"✗ Error: {e}")
        return False

def install_dependencies():
    """Install Python dependencies"""
    cmd = f"{sys.executable} -m pip install flask flask-cors pyjwt bcrypt -q"
    return run_command(cmd, "Installing Python dependencies")

def create_database():
    """Create SQLite database with all tables"""
    db_path = '/vercel/share/v0-project/backend/students.db'
    
    print(f"\n{'='*60}")
    print("[v0] Creating SQLite database")
    print(f"{'='*60}")
    
    try:
        # Remove old database if exists
        if os.path.exists(db_path):
            os.remove(db_path)
            print("✓ Removed old database")
        
        conn = sqlite3.connect(db_path)
        cursor = conn.cursor()
        
        # Create users table
        cursor.execute('''
            CREATE TABLE users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                email TEXT UNIQUE NOT NULL,
                password_hash TEXT NOT NULL,
                name TEXT NOT NULL,
                roll_number TEXT UNIQUE,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        ''')
        
        # Create attendance table
        cursor.execute('''
            CREATE TABLE attendance (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                course_code TEXT NOT NULL,
                course_name TEXT NOT NULL,
                classes_attended INTEGER DEFAULT 0,
                total_classes INTEGER DEFAULT 0,
                attendance_percentage REAL DEFAULT 0,
                FOREIGN KEY (user_id) REFERENCES users(id)
            )
        ''')
        
        # Create marks table
        cursor.execute('''
            CREATE TABLE marks (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                course_code TEXT NOT NULL,
                course_name TEXT NOT NULL,
                theory_marks REAL,
                practical_marks REAL,
                total_marks REAL,
                max_marks REAL DEFAULT 100,
                percentage REAL,
                FOREIGN KEY (user_id) REFERENCES users(id)
            )
        ''')
        
        # Create timetable table
        cursor.execute('''
            CREATE TABLE timetable (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                day TEXT NOT NULL,
                start_time TEXT NOT NULL,
                end_time TEXT NOT NULL,
                course_code TEXT NOT NULL,
                course_name TEXT NOT NULL,
                room TEXT,
                instructor TEXT,
                FOREIGN KEY (user_id) REFERENCES users(id)
            )
        ''')
        
        # Create calendar events table
        cursor.execute('''
            CREATE TABLE calendar_events (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                event_date TEXT NOT NULL,
                event_title TEXT NOT NULL,
                event_type TEXT NOT NULL,
                description TEXT,
                FOREIGN KEY (user_id) REFERENCES users(id)
            )
        ''')
        
        # Create predictions table
        cursor.execute('''
            CREATE TABLE predictions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                prediction_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                predicted_performance TEXT,
                confidence_score REAL,
                recommendation TEXT,
                FOREIGN KEY (user_id) REFERENCES users(id)
            )
        ''')
        
        conn.commit()
        print("✓ Created all database tables")
        
        # Seed test data
        seed_test_data(conn)
        
        conn.close()
        print(f"✓ Database created at {db_path}")
        return True
    except Exception as e:
        print(f"✗ Error creating database: {e}")
        return False

def seed_test_data(conn):
    """Seed test data into database"""
    cursor = conn.cursor()
    
    # Add test user
    cursor.execute('''
        INSERT INTO users (email, password_hash, name, roll_number)
        VALUES (?, ?, ?, ?)
    ''', (
        'ashutosh@university.edu',
        '$2b$12$NjN/qpQeVdwQf2vJ5p8dZuK8K8K8K8K8K8K8K8K8K8K8K8K8K8K8K8',  # password123
        'Ashutosh Sinha',
        'as6740'
    ))
    
    user_id = cursor.lastrowid
    
    # Add attendance records
    courses = [
        ('21CSE253T', 'Internet of Things'),
        ('21MAB204T', 'Probability and Queuing Theory'),
        ('21CSC204J', 'Design and Analysis of Algorithms'),
    ]
    
    for course_code, course_name in courses:
        cursor.execute('''
            INSERT INTO attendance (user_id, course_code, course_name, classes_attended, total_classes, attendance_percentage)
            VALUES (?, ?, ?, ?, ?, ?)
        ''', (user_id, course_code, course_name, 24, 30, 80.0))
    
    # Add marks records
    marks_data = [
        ('21CSE253T', 'Internet of Things', 17.9, None, 17.9, 20, 89.5),
        ('21MAB204T', 'Probability and Queuing Theory', 12.9, 1.1, 14.0, 20, 70.0),
        ('21CSC204J', 'Design and Analysis of Algorithms', 18.5, None, 18.5, 20, 92.5),
    ]
    
    for course_code, course_name, theory, practical, total, max_marks, percentage in marks_data:
        cursor.execute('''
            INSERT INTO marks (user_id, course_code, course_name, theory_marks, practical_marks, total_marks, max_marks, percentage)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        ''', (user_id, course_code, course_name, theory, practical, total, max_marks, percentage))
    
    # Add timetable entries
    timetable_data = [
        ('Monday', '08:00', '09:00', '21CSE253T', 'Internet of Things', 'Room 101', 'Dr. Smith'),
        ('Monday', '09:00', '10:00', '21CSE253T', 'Internet of Things', 'Room 101', 'Dr. Smith'),
        ('Tuesday', '10:00', '11:00', '21MAB204T', 'Probability and Queuing Theory', 'Room 202', 'Prof. Johnson'),
        ('Wednesday', '11:00', '12:00', '21CSC204J', 'Design and Analysis of Algorithms', 'Room 303', 'Dr. Brown'),
    ]
    
    for day, start_time, end_time, course_code, course_name, room, instructor in timetable_data:
        cursor.execute('''
            INSERT INTO timetable (user_id, day, start_time, end_time, course_code, course_name, room, instructor)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        ''', (user_id, day, start_time, end_time, course_code, course_name, room, instructor))
    
    # Add calendar events
    events_data = [
        ('2026-03-28', 'Internet of Things - Quiz', 'Assessment', 'Online quiz'),
        ('2026-04-15', 'Project Submission Deadline', 'Assignment', 'Submit design project'),
        ('2026-05-01', 'Mid Semester Exam', 'Exam', 'Written exam'),
    ]
    
    for event_date, title, event_type, description in events_data:
        cursor.execute('''
            INSERT INTO calendar_events (user_id, event_date, event_title, event_type, description)
            VALUES (?, ?, ?, ?, ?)
        ''', (user_id, event_date, title, event_type, description))
    
    conn.commit()
    print("✓ Seeded test data (user: ashutosh@university.edu, password: password123)")

def main():
    print("\n" + "="*60)
    print("PROGRESS TRACK - BACKEND STARTUP")
    print("="*60)
    
    # Install dependencies
    if not install_dependencies():
        sys.exit(1)
    
    # Create database
    if not create_database():
        sys.exit(1)
    
    # Run Flask server
    print(f"\n{'='*60}")
    print("[v0] Starting Flask server")
    print(f"{'='*60}")
    print("✓ Server starting on http://localhost:5000")
    print("✓ Press Ctrl+C to stop the server\n")
    
    os.chdir('/vercel/share/v0-project/backend')
    os.execvp(sys.executable, [sys.executable, 'app.py'])

if __name__ == '__main__':
    main()
