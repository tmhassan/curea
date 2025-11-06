#!/usr/bin/env python3
"""
Main script to orchestrate the data collection process for traditional medicine app.
"""

import sys
import os
import logging
from pathlib import Path

# Add backend to path
sys.path.append(str(Path(__file__).parent.parent / 'backend'))

from app.scrapers.wikipedia_scraper import WikipediaTraditionalMedicineScraper
from app.scrapers.data_cleaner import TraditionalMedicineDataCleaner

def setup_logging():
    """Set up logging configuration."""
    logging.basicConfig(
        level=logging.INFO,
        format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
        handlers=[
            logging.FileHandler('data_collection.log'),
            logging.StreamHandler()
        ]
    )

def create_directory_structure():
    """Create necessary directory structure."""
    directories = [
        'data/raw/wikipedia',
        'data/processed',
        'data/embeddings',
        'logs'
    ]
    
    for directory in directories:
        os.makedirs(directory, exist_ok=True)
        print(f"Created directory: {directory}")

def main():
    """Main execution function."""
    print("=== Traditional Medicine Data Collection Pipeline ===")
    
    # Setup
    setup_logging()
    create_directory_structure()
    
    logger = logging.getLogger(__name__)
    logger.info("Starting data collection pipeline...")
    
    try:
        # Phase 1: Scrape Wikipedia data
        print("\n1. Scraping Wikipedia data...")
        scraper = WikipediaTraditionalMedicineScraper(delay=1.0)
        raw_data = scraper.scrape_comprehensive_data()
        
        # Save raw data
        import json
        with open('data/raw/wikipedia/traditional_medicine_comprehensive.json', 'w', encoding='utf-8') as f:
            json.dump(raw_data, f, ensure_ascii=False, indent=2)
        
        print(f"✓ Scraped {raw_data['statistics']['successful_scrapes']} articles")
        
        # Phase 2: Clean and structure data
        print("\n2. Cleaning and structuring data...")
        cleaner = TraditionalMedicineDataCleaner()
        cleaned_data = cleaner.clean_and_structure_data(raw_data)
        
        # Save cleaned data
        with open('data/processed/traditional_medicine_cleaned.json', 'w', encoding='utf-8') as f:
            json.dump(cleaned_data, f, ensure_ascii=False, indent=2)
        
        print(f"✓ Processed {cleaned_data['statistics']['total_medicines']} medicines")
        print(f"✓ Processed {cleaned_data['statistics']['total_plants']} plants")
        print(f"✓ Identified {cleaned_data['statistics']['total_symptoms']} symptoms")
        
        # Phase 3: Generate summary report
        print("\n3. Generating summary report...")
        generate_summary_report(cleaned_data)
        
        print("\n=== Data Collection Complete ===")
        print("Next steps:")
        print("1. Review the cleaned data in data/processed/")
        print("2. Set up the database schema")
        print("3. Import data into the database")
        print("4. Begin frontend development")
        
    except Exception as e:
        logger.error(f"Error in data collection pipeline: {e}")
        print(f"❌ Error: {e}")
        sys.exit(1)

def generate_summary_report(cleaned_data):
    """Generate a summary report of collected data."""
    report = f"""
# Traditional Medicine Data Collection Report

## Summary Statistics
- **Total Medicines**: {cleaned_data['statistics']['total_medicines']}
- **Total Plants**: {cleaned_data['statistics']['total_plants']}
- **Total Symptoms**: {cleaned_data['statistics']['total_symptoms']}
- **Traditional Systems**: {cleaned_data['statistics']['total_systems']}

## Top Medical Uses
"""
    
    for use, count in cleaned_data['statistics']['most_common_symptoms']:
        report += f"- {use}: {count} mentions\n"
    
    with open('data/collection_report.md', 'w', encoding='utf-8') as f:
        f.write(report)
    
    print("✓ Summary report saved to data/collection_report.md")

if __name__ == '__main__':
    main()
