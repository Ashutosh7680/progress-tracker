#!/usr/bin/env python3
"""
Complete backend setup script - installs dependencies, creates database, and seeds data
"""
import subprocess
import sys
import os

def run_command(cmd, description):
    """Run a shell command and report status"""
    print(f"\n{'='*60}")
    print(f"[v0] {description}")
    print(f"{'='*60}")
    try:
        result = subprocess.run(cmd, shell=True, cwd='/vercel/share/v0-project/backend')
        if result.returncode == 0:
            print(f"✓ {description} - SUCCESS")
            return True
        else:
            print(f"✗ {description} - FAILED")
            return False
    except Exception as e:
        print(f"✗ Error: {str(e)}")
        return False

def main():
    backend_dir = '/vercel/share/v0-project/backend'
    
    print("\n" + "="*60)
    print("PROGRESS TRACK - BACKEND SETUP")
    print("="*60)
    
    # Step 1: Install dependencies
    if not run_command(
        f"{sys.executable} -m pip install -q flask flask-cors pyjwt bcrypt",
        "Installing Python dependencies"
    ):
        print("\n✗ Failed to install dependencies")
        return False
    
    # Step 2: Run seed script
    print(f"\n{'='*60}")
    print("[v0] Creating and seeding database")
    print(f"{'='*60}")
    
    try:
        # Import and run the seed script
        sys.path.insert(0, backend_dir)
        from seed_db import init_db, seed_data
        
        print("[v0] Initializing database schema...")
        init_db()
        
        print("[v0] Seeding test data...")
        seed_data()
        
        print("✓ Database created and seeded successfully!")
    except Exception as e:
        print(f"✗ Database setup failed: {str(e)}")
        import traceback
        traceback.print_exc()
        return False
    
    print("\n" + "="*60)
    print("BACKEND SETUP COMPLETE!")
    print("="*60)
    print("\nNext steps:")
    print("1. Run the backend: python /vercel/share/v0-project/backend/app.py")
    print("2. Open http://localhost:3000 in your browser")
    print("3. Login with:")
    print("   Email: ashutosh@university.edu")
    print("   Password: password123")
    print("="*60 + "\n")
    
    return True

if __name__ == "__main__":
    success = main()
    sys.exit(0 if success else 1)
