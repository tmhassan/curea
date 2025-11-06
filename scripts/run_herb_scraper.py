#!/usr/bin/env python3
import sys
import os

# Get the absolute path to the root directory
root_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# Add the backend directory to sys.path
backend_dir = os.path.join(root_dir, 'backend')
if backend_dir not in sys.path:
    sys.path.insert(0, backend_dir)

# Add the backend/app directory to sys.path
backend_app_dir = os.path.join(root_dir, 'backend', 'app')
if backend_app_dir not in sys.path:
    sys.path.insert(0, backend_app_dir)

print(f"Root directory: {root_dir}")
print(f"Backend directory: {backend_dir}")
print(f"Backend app directory: {backend_app_dir}")
print(f"Python path: {sys.path[:3]}")

# Now try to import
try:
    from scrapers.american_dragon_scraper import AmericanDragonScraper
    print("Successfully imported AmericanDragonScraper")
except ImportError as e:
    print(f"Import error: {e}")
    print("Checking if files exist...")
    
    scraper_file = os.path.join(backend_app_dir, 'scrapers', 'american_dragon_scraper.py')
    init_file = os.path.join(backend_app_dir, 'scrapers', '__init__.py')
    
    print(f"Scraper file exists: {os.path.exists(scraper_file)}")
    print(f"Init file exists: {os.path.exists(init_file)}")
    print(f"Scrapers directory exists: {os.path.exists(os.path.join(backend_app_dir, 'scrapers'))}")
    
    # List contents of backend/app if it exists
    if os.path.exists(backend_app_dir):
        print(f"Contents of {backend_app_dir}: {os.listdir(backend_app_dir)}")
    
    sys.exit(1)

import logging

logging.basicConfig(level=logging.INFO)

def main():
    scraper = AmericanDragonScraper()
    
    print("Starting American Dragon herb database scraping...")
    print("This will scrape both index pages and all individual herb pages.")
    print("The process may take several hours due to respectful delays.")
    
    confirm = input("Do you want to continue? (y/N): ")
    if confirm.lower() != 'y':
        print("Scraping cancelled.")
        return
    
    try:
        # Scrape all herbs
        herbs_data = scraper.scrape_all_herbs(save_to_file=True)
        
        if herbs_data:
            print(f"\nSuccessfully scraped {len(herbs_data)} herbs!")
            
            # Ask if user wants to import to database
            import_confirm = input("Do you want to import to database? (y/N): ")
            if import_confirm.lower() == 'y':
                scraper.import_to_database(herbs_data)
            else:
                print("Data saved to JSON files only.")
        else:
            print("No herbs were scraped successfully.")
            
    except KeyboardInterrupt:
        print("\nScraping interrupted by user.")
    except Exception as e:
        print(f"Error during scraping: {e}")

if __name__ == "__main__":
    main()
