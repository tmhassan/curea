#!/usr/bin/env python3
"""
Initialize the database with tables.
"""

import sys
import os
from pathlib import Path

# Add backend to path
sys.path.append(str(Path(__file__).parent.parent / 'backend'))

# Load environment variables
from dotenv import load_dotenv
load_dotenv()

from app.database.connection import init_database, test_connection, engine
from app.database.models import Base
import logging

def main():
    """Initialize database tables."""
    print("=== Initializing Database Tables ===")
    
    # Set up logging
    logging.basicConfig(level=logging.INFO)
    logger = logging.getLogger(__name__)
    
    try:
        # Test connection first
        print("Testing database connection...")
        if not test_connection():
            print("❌ Database connection failed!")
            return False
        
        print("✓ Database connection successful")
        
        # Create all tables
        print("Creating database tables...")
        Base.metadata.create_all(bind=engine)
        print("✓ Database tables created successfully")
        
        # Verify tables were created
        from sqlalchemy import inspect
        inspector = inspect(engine)
        tables = inspector.get_table_names()
        print(f"✓ Created tables: {tables}")
        
        return True
        
    except Exception as e:
        logger.error(f"Database initialization failed: {e}")
        print(f"❌ Error: {e}")
        return False

if __name__ == '__main__':
    success = main()
    if success:
        print("\n=== Database Ready ===")
        print("You can now run the API server and import data")
    else:
        print("\n=== Database Initialization Failed ===")
        sys.exit(1)
