import sqlite3
from werkzeug.security import generate_password_hash
from datetime import datetime, timedelta

DATABASE = 'student_db.sqlite'

def seed_database():
    """Populate database with sample data"""
    conn = sqlite3.connect(DATABASE)
    cursor = conn.cursor()
    
    # Add sample user (Ashutosh Sinha)
    try:
        cursor.execute('''
            INSERT INTO users (email, password, name, roll_number)
            VALUES (?, ?, ?, ?)
        ''', ('ashutosh@university.edu', generate_password_hash('password123'), 'Ashutosh Sinha', 'as6740'))
        user_id = cursor.lastrowid
    except:
        # User might already exist
        cursor.execute('SELECT id FROM users WHERE email = ?', ('ashutosh@university.edu',))
        user_id = cursor.fetchone()[0]
    
    # Add sample timetable data
    timetable_data = [
        (user_id, 'Monday', '08:00', '09:30', 'Social Engineering', '21CSE201', 'Room A'),
        (user_id, 'Monday', '10:00', '11:30', 'Database Management Systems', '21CSE301', 'Room B'),
        (user_id, 'Tuesday', '09:00', '10:30', 'Internet of Things', '21CSE253T', 'Room C'),
        (user_id, 'Wednesday', '08:00', '09:30', 'Artificial Intelligence', '21CSE401', 'Room D'),
        (user_id, 'Thursday', '10:00', '11:30', 'Cloud Computing', '21CSE451', 'Room E'),
        (user_id, 'Friday', '09:00', '10:30', 'Web Development', '21CSE501', 'Room F'),
    ]
    
    for data in timetable_data:
        try:
            cursor.execute('''
                INSERT INTO timetable (user_id, day, start_time, end_time, subject, code, classroom)
                VALUES (?, ?, ?, ?, ?, ?, ?)
            ''', data)
        except:
            pass
    
    # Add sample attendance data
    subjects = [
        'Social Engineering', 'Database Management Systems', 'Internet of Things',
        'Artificial Intelligence', 'Probability and Queuing Theory', 'Design and Analysis of Algorithms'
    ]
    
    base_date = datetime.now()
    for i, subject in enumerate(subjects):
        for j in range(20):
            date = (base_date - timedelta(days=20-j)).strftime('%Y-%m-%d')
            status = 'present' if (i + j) % 3 != 0 else 'absent'
            try:
                cursor.execute('''
                    INSERT INTO attendance (user_id, subject, date, status)
                    VALUES (?, ?, ?, ?)
                ''', (user_id, subject, date, status))
            except:
                pass
    
    # Add sample marks data
    marks_data = [
        (user_id, 'Internet of Things', '21CSE253T', 'FT-I', 5.0, 5.0, 100),
        (user_id, 'Internet of Things', '21CSE253T', 'FT-II', 12.9, 15.0, 86),
        (user_id, 'Internet of Things', '21CSE253T', 'Final', 17.9, 20.0, 89.5),
        
        (user_id, 'Probability and Queuing Theory', '21MAB204T', 'FT-I', 30.0, 30.0, 100),
        (user_id, 'Probability and Queuing Theory', '21MAB204T', 'FT-II', 9.0, 9.0, 100),
        (user_id, 'Probability and Queuing Theory', '21MAB204T', 'Final', 39.0, 39.0, 100),
        
        (user_id, 'Design and Analysis of Algorithms', '21CSC204J', 'FT-I', 25.0, 25.0, 100),
        (user_id, 'Design and Analysis of Algorithms', '21CSC204J', 'FT-II', 3.0, 3.0, 100),
        (user_id, 'Design and Analysis of Algorithms', '21CSC204J', 'Final', 28.0, 28.0, 100),
    ]
    
    for data in marks_data:
        try:
            cursor.execute('''
                INSERT INTO marks (user_id, subject, code, exam_type, marks_obtained, total_marks, percentage)
                VALUES (?, ?, ?, ?, ?, ?, ?)
            ''', data)
        except:
            pass
    
    # Add sample calendar events
    calendar_events = [
        (user_id, '2026-04-15', 'Exam', 'Final Exams Start', 'Start of final semester exams'),
        (user_id, '2026-04-20', 'Holiday', 'Easter Holiday', 'University holiday'),
        (user_id, '2026-04-25', 'Event', 'Tech Fest', 'Annual technology festival'),
        (user_id, '2026-05-10', 'Exam', 'Result Declaration', 'Final results announced'),
    ]
    
    for data in calendar_events:
        try:
            cursor.execute('''
                INSERT INTO calendar_events (user_id, date, event_type, title, description)
                VALUES (?, ?, ?, ?, ?)
            ''', data)
        except:
            pass
    
    conn.commit()
    conn.close()
    print("Database seeded successfully!")

if __name__ == '__main__':
    seed_database()
