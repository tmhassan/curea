#!/usr/bin/env python3
"""
Database setup and initialization script.
"""

import sys
import os
from pathlib import Path

# Add backend to path
sys.path.append(str(Path(__file__).parent.parent / 'backend'))

from app.database.connection import init_database, test_connection
from app.services.data_import_service import AdvancedDataImportService
import logging

def setup_logging():
    """Set up logging configuration."""
    logging.basicConfig(
        level=logging.INFO,
        format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
        handlers=[
            logging.FileHandler('database_setup.log'),
            logging.StreamHandler()
        ]
    )

def main():
    """Main database setup function."""
    print("=== Traditional Medicine Database Setup ===")
    
    setup_logging()
    logger = logging.getLogger(__name__)
    
    try:
        # Test database connection
        print("\n1. Testing database connection...")
        if test_connection():
            print("✓ Database connection successful")
        else:
            print("❌ Database connection failed")
            return
        
        # Initialize database schema
        print("\n2. Initializing database schema...")
        init_database()
        print("✓ Database schema created successfully")
        
        # Import collected data
        print("\n3. Importing collected data...")
        importer = AdvancedDataImportService()
        
        # Check which data files exist
        data_files = []
        potential_files = [
            'data/processed/traditional_medicine_cleaned.json',
            'data/processed/expanded_traditional_medicine_cleaned.json'
        ]
        
        for file_path in potential_files:
            if os.path.exists(file_path):
                data_files.append(file_path)
                print(f"  Found data file: {file_path}")
        
        if data_files:
            importer.import_all_collected_data(data_files)
            print("✓ Data import completed successfully")
        else:
            print("⚠️  No data files found. Run data collection first.")
        
        print("\n=== Database Setup Complete ===")
        print("Your traditional medicine database is ready!")
        print("Next steps:")
        print("1. Start the FastAPI backend server")
        print("2. Begin frontend development")
        print("3. Integrate AI-powered symptom analysis")
        
    except Exception as e:
        logger.error(f"Database setup failed: {e}")
        print(f"❌ Error: {e}")
        sys.exit(1)

if __name__ == '__main__':
    main()
