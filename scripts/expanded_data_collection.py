#!/usr/bin/env python3
"""
Expanded data collection script for comprehensive traditional medicine systems.
"""

import sys
import os
import logging
from pathlib import Path

# Add backend to path
sys.path.append(str(Path(__file__).parent.parent / 'backend'))

from app.scrapers.expanded_wikipedia_scraper import ExpandedTraditionalMedicineScraper
from app.scrapers.data_cleaner import TraditionalMedicineDataCleaner

def setup_logging():
    """Set up logging configuration."""
    logging.basicConfig(
        level=logging.INFO,
        format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
        handlers=[
            logging.FileHandler('expanded_data_collection.log'),
            logging.StreamHandler()
        ]
    )

def main():
    """Main execution function."""
    print("=== Expanded Traditional Medicine Data Collection ===")
    
    setup_logging()
    logger = logging.getLogger(__name__)
    
    try:
        # Phase 1: Scrape expanded Wikipedia data
        print("\n1. Scraping expanded traditional medicine systems...")
        scraper = ExpandedTraditionalMedicineScraper(delay=1.0)
        expanded_data = scraper.get_expanded_medicine_systems()
        
        # Save expanded raw data
        import json
        with open('data/raw/wikipedia/expanded_traditional_medicine.json', 'w', encoding='utf-8') as f:
            json.dump(expanded_data, f, ensure_ascii=False, indent=2)
        
        print(f"✓ Scraped {expanded_data['statistics']['successful_scrapes']} articles")
        
        # Show breakdown by system
        print("\nArticles by traditional medicine system:")
        for system, count in expanded_data['statistics']['articles_by_system'].items():
            print(f"  • {system.replace('_', ' ').title()}: {count} articles")
        
        # Phase 2: Clean and structure expanded data
        print("\n2. Cleaning and structuring expanded data...")
        cleaner = TraditionalMedicineDataCleaner()
        cleaned_expanded_data = cleaner.clean_and_structure_data(expanded_data)
        
        # Save cleaned expanded data
        with open('data/processed/expanded_traditional_medicine_cleaned.json', 'w', encoding='utf-8') as f:
            json.dump(cleaned_expanded_data, f, ensure_ascii=False, indent=2)
        
        print(f"✓ Processed {cleaned_expanded_data['statistics']['total_medicines']} medicines")
        print(f"✓ Processed {cleaned_expanded_data['statistics']['total_plants']} plants")
        print(f"✓ Identified {cleaned_expanded_data['statistics']['total_symptoms']} symptoms")
        print(f"✓ Documented {cleaned_expanded_data['statistics']['total_systems']} traditional systems")
        
        print("\n=== Expanded Data Collection Complete ===")
        print("You now have comprehensive data covering:")
        print("• Asian traditional medicine systems")
        print("• African and Middle Eastern systems") 
        print("• Indigenous healing traditions")
        print("• European and other systems")
        print("• Specialized therapeutic approaches")
        print("• Regional medicinal plant databases")
        
        print(f"\nNext step: Set up database and import this data!")
        
    except Exception as e:
        logger.error(f"Error in expanded data collection: {e}")
        print(f"❌ Error: {e}")
        sys.exit(1)

if __name__ == '__main__':
    main()
