import requests
from bs4 import BeautifulSoup
import time
import json
import re
from typing import List, Dict, Optional
import logging
from urllib.parse import urljoin, urlparse
import sys
import os

# Add the services path for imports
current_dir = os.path.dirname(os.path.abspath(__file__))
app_dir = os.path.dirname(current_dir)
services_dir = os.path.join(app_dir, 'services')
if services_dir not in sys.path:
    sys.path.insert(0, services_dir)

try:
    from data_import_service import DataImportService
except ImportError:
    class DataImportService:
        def import_plant(self, plant_data):
            print(f"Mock import: {plant_data.get('common_name', 'Unknown')}")
            return True

# Configure logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

class AmericanDragonScraper:
    def __init__(self):
        self.base_url = "https://www.americandragon.com"
        self.session = requests.Session()
        self.session.headers.update({
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
        })
        self.data_import_service = DataImportService()
        
    def get_herb_index_links(self, index_url: str) -> List[str]:
        """Extract all individual herb page links from the index page"""
        try:
            response = self.session.get(index_url, timeout=15)
            response.raise_for_status()
            logger.info(f"Successfully fetched index page: {index_url}")
        except requests.exceptions.RequestException as e:
            logger.error(f"Error fetching index page {index_url}: {e}")
            return []

        soup = BeautifulSoup(response.text, 'html.parser')
        herb_links = []

        for link in soup.find_all('a', href=True):
            href = link['href']
            if ('individualherbsupdate' in href.lower() or 'individualherbs' in href.lower()) and 'index' not in href.lower():
                full_url = urljoin(self.base_url, href)
                herb_links.append(full_url)
                
        herb_links = list(dict.fromkeys(herb_links))
        logger.info(f"Found {len(herb_links)} herb links in index")
        return herb_links

    def clean_text(self, text: str) -> str:
        """Clean and normalize text"""
        if not text:
            return ""
        text = re.sub(r'\s+', ' ', text.strip())
        return text

    def extract_name_section(self, soup: BeautifulSoup) -> Dict[str, str]:
        """Extract NAME section - FIXED based on HTML structure"""
        name_data = {}
        
        # Look for the NAME section in the accordion trigger
        name_trigger = soup.find('a', id='p7ABt1_1')
        if name_trigger:
            name_text = name_trigger.get_text(strip=True)
            # Remove "NAME:" prefix and clean up
            if 'NAME:' in name_text:
                name_clean = name_text.replace('NAME:', '').strip()
                name_data['name'] = self.clean_text(name_clean)
        
        # Extract from the NAME content section (p7ABc1_1)
        name_content = soup.find('div', id='p7ABc1_1')
        if name_content:
            # Find the table with Pharmaceutical Latin and Common English
            table = name_content.find('table')
            if table:
                rows = table.find_all('tr')
                for row in rows:
                    cells = row.find_all(['td', 'th'])
                    if len(cells) >= 2:
                        label = cells[0].get_text(strip=True)
                        content = cells[1].get_text(strip=True)
                        
                        if 'Pharmaceutical Latin' in label:
                            # Extract all pharmaceutical names
                            pharm_names = [name.strip() for name in content.split('\n') if name.strip()]
                            name_data['pharmaceutical_latin'] = ' '.join(pharm_names)
                        elif 'Common English' in label:
                            # Extract all common names
                            common_names = [name.strip() for name in content.split('\n') if name.strip()]
                            name_data['common_english'] = common_names
        
        return name_data

    def extract_category_section(self, soup: BeautifulSoup) -> str:
        """Extract CATEGORY section - FIXED based on HTML structure"""
        # Look for the CATEGORY content section (p7ABc1_2)
        category_content = soup.find('div', id='p7ABc1_2')
        if category_content:
            category_text = category_content.get_text(strip=True)
            return category_text
        
        return "Unknown Category"

    def extract_properties_section(self, soup: BeautifulSoup) -> Dict[str, any]:
        """Extract PROPERTIES section - FIXED based on HTML structure"""
        properties = {}
        
        # Look for the PROPERTIES content section (p7ABc1_3)
        properties_content = soup.find('div', id='p7ABc1_3')
        if properties_content:
            table = properties_content.find('table')
            if table:
                rows = table.find_all('tr')
                if len(rows) >= 2:
                    # First row is headers
                    header_row = rows[0]
                    headers = [th.get_text(strip=True) for th in header_row.find_all(['th', 'td'])]
                    
                    # Second row is data
                    data_row = rows[1]
                    data_cells = data_row.find_all(['td', 'th'])
                    
                    # Map headers to data
                    for i, header in enumerate(headers):
                        if i < len(data_cells):
                            cell_text = data_cells[i].get_text(strip=True)
                            
                            if 'Taste' in header:
                                tastes = [t.strip() for t in cell_text.split('\n') if t.strip()]
                                properties['taste'] = tastes
                            elif 'Temperature' in header:
                                properties['temperature'] = cell_text
                            elif 'Meridians' in header:
                                meridians = [m.strip() for m in cell_text.split('\n') if m.strip()]
                                properties['entering_meridians'] = meridians
                            elif 'Dosage' in header:
                                properties['dosage'] = cell_text
                    
                    logger.info(f"Successfully extracted properties: {properties}")
        
        return properties

    def extract_actions_and_indications(self, soup: BeautifulSoup) -> Dict[str, List[Dict[str, str]]]:
        """Extract ACTIONS AND INDICATIONS section - FIXED based on HTML structure"""
        actions_indications = []
        
        # Look for the ACTIONS AND INDICATIONS content section (p7ABc1_4)
        actions_content = soup.find('div', id='p7ABc1_4')
        if actions_content:
            table = actions_content.find('table')
            if table:
                rows = table.find_all('tr')
                if len(rows) >= 2:
                    # Skip header row, process data rows
                    for row in rows[1:]:
                        cells = row.find_all(['td', 'th'])
                        if len(cells) >= 2:
                            action = cells[0].get_text(strip=True)
                            indication = cells[1].get_text(strip=True)
                            
                            # Clean up action text (remove extra formatting)
                            action = re.sub(r'\s+', ' ', action)
                            indication = re.sub(r'\s+', ' ', indication)
                            
                            if action and indication and len(action) > 3 and len(indication) > 3:
                                actions_indications.append({
                                    'action': action,
                                    'indication': indication
                                })
                    
                    logger.info(f"Successfully extracted {len(actions_indications)} actions and indications")
        
        return {'actions_and_indications': actions_indications}

    def extract_contraindications_section(self, soup: BeautifulSoup) -> Dict[str, List[str]]:
        """Extract CONTRAINDICATIONS section - FIXED based on HTML structure"""
        contraindications_data = {
            'contraindications': [],
            'incompatibilities': [],
            'herb_drug_interactions': []
        }
        
        # Look for the CONTRAINDICATIONS content section (p7ABc1_5)
        contra_content = soup.find('div', id='p7ABc1_5')
        if contra_content:
            table = contra_content.find('table')
            if table:
                rows = table.find_all('tr')
                current_section = None
                
                for row in rows:
                    # Check if this row has a section header
                    header_cell = row.find('td', class_='leftcollevel3')
                    if header_cell:
                        header_text = header_cell.get_text(strip=True).upper()
                        if 'CONTRAINDICATIONS' in header_text and 'INCOMPATIBILITIES' not in header_text:
                            current_section = 'contraindications'
                        elif 'INCOMPATIBILITIES' in header_text:
                            current_section = 'incompatibilities'
                        elif 'HERB/DRUG INTERACTIONS' in header_text:
                            current_section = 'herb_drug_interactions'
                    else:
                        # This is a content row
                        content_cell = row.find('td', class_='rightcolslevel3')
                        if content_cell and current_section:
                            # Look for list items
                            list_items = content_cell.find_all('li')
                            if list_items:
                                for li in list_items:
                                    text = li.get_text(strip=True)
                                    if text:
                                        contraindications_data[current_section].append(text)
                            else:
                                # Get text content
                                text = content_cell.get_text(strip=True)
                                if text and text != '•' and len(text) > 5:
                                    contraindications_data[current_section].append(text)
        
        return contraindications_data

    def extract_major_combinations(self, soup: BeautifulSoup) -> List[Dict[str, str]]:
        """Extract MAJOR COMBINATIONS section - FIXED based on HTML structure"""
        combinations = []
        
        # Look for the MAJOR COMBINATIONS content section (p7ABc1_6)
        combinations_content = soup.find('div', id='p7ABc1_6')
        if combinations_content:
            table = combinations_content.find('table')
            if table:
                rows = table.find_all('tr')
                
                # Process rows in pairs (herb row + indication row)
                i = 0
                while i < len(rows) - 1:
                    herb_row = rows[i]
                    indication_row = rows[i + 1]
                    
                    # Check if herb row has leftcollevel3 class (herb combinations)
                    herb_cells = herb_row.find_all('td', class_='leftcollevel3')
                    indication_cells = indication_row.find_all('td', class_='rightcolslevel3')
                    
                    if herb_cells and indication_cells:
                        # Extract herbs and indications from each column
                        for j in range(min(len(herb_cells), len(indication_cells))):
                            herbs = herb_cells[j].get_text(strip=True)
                            indication = indication_cells[j].get_text(strip=True)
                            
                            # Clean up text and remove links
                            herbs = re.sub(r'\s+', ' ', herbs)
                            indication = re.sub(r'\s+', ' ', indication)
                            
                            if herbs and indication and len(herbs) > 5 and len(indication) > 5:
                                combinations.append({
                                    'herbs': herbs,
                                    'indication': indication
                                })
                    
                    i += 2  # Move to next pair
        
        return combinations

    def extract_notes_section(self, soup: BeautifulSoup) -> List[str]:
        """Extract NOTES section - FIXED based on HTML structure"""
        notes = []
        
        # Look for the NOTES content section (p7ABc1_7)
        notes_content = soup.find('div', id='p7ABc1_7')
        if notes_content:
            # Look for ordered list
            ol = notes_content.find('ol')
            if ol:
                list_items = ol.find_all('li')
                for li in list_items:
                    note_text = li.get_text(strip=True)
                    if note_text:
                        # Clean up note text
                        note_text = re.sub(r'\s+', ' ', note_text)
                        notes.append(note_text)
            else:
                # Fallback: get all text and split by sentences
                text = notes_content.get_text()
                sentences = re.split(r'[.]\s*(?=[A-Z])', text)
                for sentence in sentences:
                    sentence = sentence.strip()
                    if sentence and len(sentence) > 20:
                        notes.append(sentence)
        
        return notes

    def scrape_individual_herb(self, herb_url: str) -> Optional[Dict]:
        """Scrape detailed information from an individual herb page"""
        try:
            response = self.session.get(herb_url, timeout=15)
            response.raise_for_status()
        except requests.exceptions.RequestException as e:
            logger.error(f"Error fetching herb page {herb_url}: {e}")
            return None

        soup = BeautifulSoup(response.text, 'html.parser')
        
        # Initialize herb data
        herb_data = {
            'source_url': herb_url,
            'source': 'American Dragon',
            'cultural_system': 'Traditional Chinese Medicine'
        }

        # Extract NAME section
        name_data = self.extract_name_section(soup)
        herb_data.update(name_data)

        # Extract CATEGORY
        category = self.extract_category_section(soup)
        herb_data['category'] = category

        # Extract PROPERTIES
        properties = self.extract_properties_section(soup)
        herb_data.update(properties)

        # Extract ACTIONS AND INDICATIONS
        actions_data = self.extract_actions_and_indications(soup)
        herb_data.update(actions_data)

        # Extract CONTRAINDICATIONS, INCOMPATIBILITIES AND HERB/DRUG INTERACTIONS
        contraindications_data = self.extract_contraindications_section(soup)
        herb_data.update(contraindications_data)

        # Extract MAJOR COMBINATIONS
        combinations = self.extract_major_combinations(soup)
        if combinations:
            herb_data['major_combinations'] = combinations

        # Extract NOTES
        notes = self.extract_notes_section(soup)
        if notes:
            herb_data['notes'] = notes

        # Set scientific name and common names for database compatibility
        herb_data['scientific_name'] = herb_data.get('pharmaceutical_latin', herb_data.get('name', 'Unknown'))
        herb_data['common_names'] = herb_data.get('common_english', [herb_data.get('name', 'Unknown')])

        # Generate comprehensive description
        description_parts = []
        if herb_data.get('category'):
            description_parts.append(f"Category: {herb_data['category']}")
        if herb_data.get('taste'):
            taste_str = ', '.join(herb_data['taste']) if isinstance(herb_data['taste'], list) else str(herb_data['taste'])
            description_parts.append(f"Taste: {taste_str}")
        if herb_data.get('temperature'):
            description_parts.append(f"Temperature: {herb_data['temperature']}")
        if herb_data.get('entering_meridians'):
            description_parts.append(f"Entering Meridians: {', '.join(herb_data['entering_meridians'])}")
        if herb_data.get('dosage'):
            description_parts.append(f"Dosage: {herb_data['dosage']}")
            
        herb_data['description'] = '. '.join(description_parts) if description_parts else f"Traditional Chinese Medicine herb: {herb_data.get('name', 'Unknown')}"

        logger.info(f"Successfully scraped herb: {herb_data.get('name', 'Unknown')}")
        return herb_data

    def scrape_all_herbs(self, save_to_file: bool = True) -> List[Dict]:
        """Scrape all herbs from both index pages"""
        all_herbs = []
        
        index_urls = [
            "https://www.americandragon.com/IndividualHerbsIndex2.html",
            "https://www.americandragon.com/LatinIndividualHerbIndex2.html"
        ]
        
        all_herb_links = []
        
        for index_url in index_urls:
            logger.info(f"Scraping index page: {index_url}")
            herb_links = self.get_herb_index_links(index_url)
            all_herb_links.extend(herb_links)
            
        all_herb_links = list(dict.fromkeys(all_herb_links))
        logger.info(f"Total unique herb links found: {len(all_herb_links)}")
        
        for i, herb_url in enumerate(all_herb_links):
            logger.info(f"Scraping herb {i+1}/{len(all_herb_links)}: {herb_url}")
            
            herb_data = self.scrape_individual_herb(herb_url)
            if herb_data:
                all_herbs.append(herb_data)
                
            time.sleep(1)
            
            if save_to_file and (i + 1) % 50 == 0:
                self.save_progress(all_herbs, f"herbs_progress_{i+1}.json")
                
        logger.info(f"Successfully scraped {len(all_herbs)} herbs")
        
        if save_to_file:
            self.save_progress(all_herbs, "american_dragon_herbs_complete.json")
            
        return all_herbs

    def save_progress(self, herbs_data: List[Dict], filename: str):
        """Save scraped data to JSON file"""
        try:
            with open(filename, 'w', encoding='utf-8') as f:
                json.dump(herbs_data, f, indent=2, ensure_ascii=False)
            logger.info(f"Saved {len(herbs_data)} herbs to {filename}")
        except Exception as e:
            logger.error(f"Error saving to {filename}: {e}")

    def import_to_database(self, herbs_data: List[Dict]):
        """Import scraped herbs to the database"""
        logger.info(f"Importing {len(herbs_data)} herbs to database...")
        
        success_count = 0
        error_count = 0
        
        for herb_data in herbs_data:
            try:
                plant_data = {
                    'common_name': herb_data.get('name', 'Unknown'),
                    'scientific_name': herb_data.get('scientific_name', 'Unknown'),
                    'family': herb_data.get('family', 'Unknown'),
                    'description': herb_data.get('description', ''),
                    'medicinal_uses': [item['action'] for item in herb_data.get('actions_and_indications', [])],
                    'parts_used': herb_data.get('parts_used', []),
                    'preparation_methods': herb_data.get('preparation_methods', []),
                    'active_compounds': herb_data.get('active_compounds', []),
                    'safety_warnings': herb_data.get('contraindications', []),
                    'cultural_system': herb_data.get('cultural_system', 'Traditional Chinese Medicine'),
                    'source': herb_data.get('source', 'American Dragon'),
                    'source_url': herb_data.get('source_url', ''),
                    'notes': herb_data.get('notes', [])
                }
                
                result = self.data_import_service.import_plant(plant_data)
                if result:
                    success_count += 1
                else:
                    error_count += 1
                    
            except Exception as e:
                logger.error(f"Error importing herb {herb_data.get('name', 'Unknown')}: {e}")
                error_count += 1
                
        logger.info(f"Import complete: {success_count} successful, {error_count} errors")

def main():
    """Main function to run the scraper"""
    scraper = AmericanDragonScraper()
    herbs_data = scraper.scrape_all_herbs(save_to_file=True)
    
    if herbs_data:
        scraper.import_to_database(herbs_data)
    
    logger.info("Scraping and import process completed!")

if __name__ == "__main__":
    main()
