import sqlite3

DATABASE = 'student_db.sqlite'

def update_timetable():
    """Clear existing timetable and insert new data for user_id=1"""
    conn = sqlite3.connect(DATABASE)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    
    # Delete existing
    cursor.execute("DELETE FROM timetable WHERE user_id = 1")
    print("Cleared old timetable.")
    
    # New timetable data
    timetable_data = [
        (1, 'Monday', '08:00', '09:30', 'Social Engineering', '21CSE201', 'Room A'),
        (1, 'Monday', '10:00', '11:30', 'Database Management Systems', '21CSE301', 'Room B'),
        (1, 'Tuesday', '09:00', '10:30', 'Internet of Things', '21CSE253T', 'Room C'),
        (1, 'Wednesday', '08:00', '09:30', 'Artificial Intelligence', '21CSE401', 'Room D'),
        (1, 'Thursday', '10:00', '11:30', 'Cloud Computing', '21CSE451', 'Room E'),
        (1, 'Friday', '09:00', '10:30', 'Web Development', '21CSE501', 'Room F'),  # Added as requested
    ]
    
    cursor.executemany('''
        INSERT INTO timetable (user_id, day, start_time, end_time, subject, code, classroom)
        VALUES (?, ?, ?, ?, ?, ?, ?)
    ''', timetable_data)
    
    conn.commit()
    conn.close()
    print(f"Updated timetable with {len(timetable_data)} entries!")

if __name__ == '__main__':
    update_timetable()
