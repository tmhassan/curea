#!/usr/bin/env python3
"""
Fix database path issues by ensuring the database is in the correct location.
"""

import sys
import os
import shutil
from pathlib import Path

# Add backend to path
sys.path.append(str(Path(__file__).parent.parent / 'backend'))

def main():
    """Fix database path issues."""
    print("=== Fixing Database Path Issues ===")
    
    project_root = Path(__file__).parent.parent
    correct_db_path = project_root / "traditional_medicine.db"
    backend_db_path = project_root / "backend" / "traditional_medicine.db"
    
    print(f"Project root: {project_root}")
    print(f"Correct DB path: {correct_db_path}")
    print(f"Backend DB path: {backend_db_path}")
    
    # Check if database exists in project root
    if correct_db_path.exists():
        print(f"✓ Database found at correct location: {correct_db_path}")
        
        # Check file size
        size = correct_db_path.stat().st_size
        print(f"✓ Database size: {size:,} bytes")
        
        if size > 1000000:  # More than 1MB means it has data
            print("✓ Database appears to contain data")
        else:
            print("⚠️  Database is small, may be empty")
    
    elif backend_db_path.exists():
        print(f"Database found in backend directory: {backend_db_path}")
        print("Moving to correct location...")
        shutil.move(str(backend_db_path), str(correct_db_path))
        print(f"✓ Database moved to: {correct_db_path}")
    
    else:
        print("❌ No database found in either location")
        print("You need to run the complete setup script again:")
        print("python scripts/complete_setup.py")
        return False
    
    # Test the database
    print("\nTesting database connection...")
    try:
        from dotenv import load_dotenv
        load_dotenv()
        
        from app.database.connection import test_connection, engine
        from sqlalchemy import inspect
        
        if test_connection():
            print("✓ Database connection successful")
            
            # Check tables
            inspector = inspect(engine)
            tables = inspector.get_table_names()
            print(f"✓ Tables found: {tables}")
            
            if 'medicines' in tables:
                print("✓ Medicines table exists")
                return True
            else:
                print("❌ Medicines table missing")
                return False
        else:
            print("❌ Database connection failed")
            return False
            
    except Exception as e:
        print(f"❌ Error testing database: {e}")
        return False

if __name__ == '__main__':
    success = main()
    if success:
        print("\n=== Database Path Fixed ===")
        print("You can now start the API server")
    else:
        print("\n=== Fix Failed ===")
        print("Run: python scripts/complete_setup.py")
