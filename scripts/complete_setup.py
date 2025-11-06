#!/usr/bin/env python3
"""
Complete database setup - creates tables and imports data.
"""
import sys
import os
from pathlib import Path

# Add backend to path
sys.path.append(str(Path(__file__).parent.parent / 'backend'))

# Load environment variables
from dotenv import load_dotenv
load_dotenv()

import logging

def import_american_dragon_data():
    """Import American Dragon herb data if available"""
    print("\n4. Checking for American Dragon herb data...")
    
    herb_files = [
        'american_dragon_herbs_complete.json'
    ]
    
    existing_herb_files = [f for f in herb_files if os.path.exists(f)]
    
    if existing_herb_files:
        print(f"Found herb files: {existing_herb_files}")
        
        # Import the import function
        from import_american_dragon_herbs import import_american_dragon_herbs
        
        for file in existing_herb_files:
            print(f"Importing {file}...")
            try:
                success = import_american_dragon_herbs(file)
                if success:
                    print(f"✓ Successfully imported herbs from {file}")
                    break  # Only import the first successful file
                else:
                    print(f"❌ Failed to import {file}")
                    
            except Exception as e:
                print(f"❌ Error importing {file}: {e}")
    else:
        print("No American Dragon herb files found.")
        print("You can run the scraper later with: python scripts/run_herb_scraper.py")

def main():
    """Complete database setup."""
    print("=== Complete Database Setup ===")
    
    # Set up logging
    logging.basicConfig(level=logging.INFO)
    logger = logging.getLogger(__name__)
    
    try:
        # Step 1: Create tables
        print("\n1. Creating database tables...")
        from app.database.connection import engine
        from app.database.models import Base
        
        # Create all tables
        Base.metadata.create_all(bind=engine)
        
        # Verify tables
        from sqlalchemy import inspect
        inspector = inspect(engine)
        tables = inspector.get_table_names()
        print(f"✓ Created tables: {tables}")
        
        # Step 2: Test basic database operations
        print("\n2. Testing database operations...")
        from app.database.connection import get_db_session
        from app.database.models import Medicine, Plant, Symptom, CulturalSystem
        
        with get_db_session() as db:
            # Test queries
            medicine_count = db.query(Medicine).count()
            plant_count = db.query(Plant).count()
            symptom_count = db.query(Symptom).count()
            system_count = db.query(CulturalSystem).count()
            
            print(f"✓ Current counts - Medicines: {medicine_count}, Plants: {plant_count}, Symptoms: {symptom_count}, Systems: {system_count}")
        
        # Step 3: Import existing data if files exist
        print("\n3. Checking for existing data files...")
        data_files = [
            'data/processed/traditional_medicine_cleaned.json',
            'data/processed/expanded_traditional_medicine_cleaned.json'
        ]
        
        existing_files = [f for f in data_files if os.path.exists(f)]
        
        if existing_files:
            print(f"Found data files: {existing_files}")
            print("Importing existing data...")
            try:
                from app.services.data_import_service import AdvancedDataImportService
                importer = AdvancedDataImportService()
                importer.import_all_collected_data(existing_files)
                print("✓ Existing data import completed")
            except ImportError:
                print("⚠ AdvancedDataImportService not found, skipping existing data import")
            except Exception as e:
                print(f"⚠ Error importing existing data: {e}")
        else:
            print("No existing data files found.")
        
        # Step 4: Import American Dragon herbs
        import_american_dragon_data()
        
        # Step 5: Final database summary
        print("\n5. Final database summary...")
        with get_db_session() as db:
            final_medicine_count = db.query(Medicine).count()
            final_plant_count = db.query(Plant).count()
            final_symptom_count = db.query(Symptom).count()
            final_system_count = db.query(CulturalSystem).count()
            
            print(f"📊 Final database counts:")
            print(f"   Medicines: {final_medicine_count}")
            print(f"   Plants: {final_plant_count}")
            print(f"   Symptoms: {final_symptom_count}")
            print(f"   Cultural Systems: {final_system_count}")
            
            # Show TCM herbs if any
            tcm_medicines = db.query(Medicine).filter(
                Medicine.primary_system == 'traditional_chinese_medicine'
            ).count()
            
            if tcm_medicines > 0:
                print(f"   Traditional Chinese Medicine herbs: {tcm_medicines}")
        
        print("\n=== Setup Complete ===")
        print("🎉 Database is ready! You can now:")
        print("   • Start the API server")
        print("   • Use the web interface")
        print("   • Run additional data imports")
        
        return True
        
    except Exception as e:
        logger.error(f"Setup failed: {e}")
        print(f"❌ Error: {e}")
        import traceback
        traceback.print_exc()
        return False

if __name__ == '__main__':
    success = main()
    if success:
        print("\n✅ Database setup completed successfully!")
    else:
        print("\n❌ Setup failed!")
        sys.exit(1)
