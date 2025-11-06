import requests
from bs4 import BeautifulSoup
import json
import time
import re
import os
from typing import List, Dict, Optional
from urllib.parse import urljoin
import logging

# Import the base scraper to reuse methods
import sys
from pathlib import Path
sys.path.append(str(Path(__file__).parent))
from wikipedia_scraper import WikipediaTraditionalMedicineScraper

logger = logging.getLogger(__name__)

class ExpandedTraditionalMedicineScraper(WikipediaTraditionalMedicineScraper):
    def __init__(self, delay: float = 1.0):
        super().__init__(delay)
        
    def get_expanded_medicine_systems(self) -> Dict:
        """Comprehensive scraping of all traditional medicine systems."""
        logger.info("Starting expanded traditional medicine systems scraping...")
        
        expanded_targets = {
            'asian_systems': {
                'categories': [
                    "https://en.wikipedia.org/wiki/Category:Traditional_Japanese_medicine",
                    "https://en.wikipedia.org/wiki/Category:Traditional_Korean_medicine", 
                    "https://en.wikipedia.org/wiki/Category:Traditional_Vietnamese_medicine",
                    "https://en.wikipedia.org/wiki/Category:Traditional_Thai_medicine",
                    "https://en.wikipedia.org/wiki/Category:Tibetan_medicine",
                    "https://en.wikipedia.org/wiki/Category:Unani_medicine",
                    "https://en.wikipedia.org/wiki/Category:Siddha_medicine",
                    "https://en.wikipedia.org/wiki/Category:Acupuncture",
                    "https://en.wikipedia.org/wiki/Category:Traditional_Asian_medicine"
                ],
                'articles': [
                    "https://en.wikipedia.org/wiki/Kampo",
                    "https://en.wikipedia.org/wiki/Traditional_Korean_medicine",
                    "https://en.wikipedia.org/wiki/Traditional_Vietnamese_medicine",
                    "https://en.wikipedia.org/wiki/Traditional_Thai_medicine",
                    "https://en.wikipedia.org/wiki/Traditional_Mongolian_medicine",
                    "https://en.wikipedia.org/wiki/Traditional_Tibetan_medicine",
                    "https://en.wikipedia.org/wiki/Unani",
                    "https://en.wikipedia.org/wiki/Siddha_medicine",
                    "https://en.wikipedia.org/wiki/Acupuncture",
                    "https://en.wikipedia.org/wiki/Moxibustion",
                    "https://en.wikipedia.org/wiki/Cupping_therapy",
                    "https://en.wikipedia.org/wiki/Gua_sha",
                    "https://en.wikipedia.org/wiki/Tui_na",
                    "https://en.wikipedia.org/wiki/Shiatsu"
                ]
            },
            
            'african_middle_eastern': {
                'categories': [
                    "https://en.wikipedia.org/wiki/Category:Traditional_African_medicine",
                    "https://en.wikipedia.org/wiki/Category:Islamic_medicine",
                    "https://en.wikipedia.org/wiki/Category:Ancient_Egyptian_medicine",
                    "https://en.wikipedia.org/wiki/Category:Medicinal_plants_of_Africa"
                ],
                'articles': [
                    "https://en.wikipedia.org/wiki/Traditional_African_medicine",
                    "https://en.wikipedia.org/wiki/Islamic_medicine",
                    "https://en.wikipedia.org/wiki/Ancient_Egyptian_medicine",
                    "https://en.wikipedia.org/wiki/Ethiopian_traditional_medicine",
                    "https://en.wikipedia.org/wiki/Prophetic_medicine",
                    "https://en.wikipedia.org/wiki/Iranian_traditional_medicine",
                    "https://en.wikipedia.org/wiki/Yoruba_medicine",
                    "https://en.wikipedia.org/wiki/Muti",
                    "https://en.wikipedia.org/wiki/Sangoma",
                    "https://en.wikipedia.org/wiki/Inyanga",
                    "https://en.wikipedia.org/wiki/Moroccan_traditional_medicine",
                    "https://en.wikipedia.org/wiki/Berber_traditional_medicine"
                ],
                'lists': [
                    "https://en.wikipedia.org/wiki/List_of_African_medicinal_plants",
                    "https://en.wikipedia.org/wiki/List_of_plants_used_in_Islamic_medicine"
                ]
            },
            
            'indigenous_systems': {
                'categories': [
                    "https://en.wikipedia.org/wiki/Category:Traditional_medicine_by_culture",
                    "https://en.wikipedia.org/wiki/Category:Native_American_medicine",
                    "https://en.wikipedia.org/wiki/Category:Shamanism"
                ],
                'articles': [
                    "https://en.wikipedia.org/wiki/Native_American_medicine",
                    "https://en.wikipedia.org/wiki/Traditional_medicine_among_the_Cherokee",
                    "https://en.wikipedia.org/wiki/Bush_medicine",
                    "https://en.wikipedia.org/wiki/Brazilian_traditional_medicine", 
                    "https://en.wikipedia.org/wiki/Maya_medicine",
                    "https://en.wikipedia.org/wiki/Curanderismo",
                    "https://en.wikipedia.org/wiki/Shamanism",
                    "https://en.wikipedia.org/wiki/Mapuche_medicine",
                    "https://en.wikipedia.org/wiki/Inuit_traditional_medicine",
                    "https://en.wikipedia.org/wiki/Aboriginal_Australian_medicine",
                    "https://en.wikipedia.org/wiki/Maori_traditional_medicine",
                    "https://en.wikipedia.org/wiki/Andean_traditional_medicine",
                    "https://en.wikipedia.org/wiki/Amazonian_traditional_medicine"
                ]
            },
            
            'european_other': {
                'categories': [
                    "https://en.wikipedia.org/wiki/Category:European_traditional_medicine",
                    "https://en.wikipedia.org/wiki/Category:Homeopathy",
                    "https://en.wikipedia.org/wiki/Category:Phytotherapy"
                ],
                'articles': [
                    "https://en.wikipedia.org/wiki/European_herbalism",
                    "https://en.wikipedia.org/wiki/Phytotherapy",
                    "https://en.wikipedia.org/wiki/Homeopathy",
                    "https://en.wikipedia.org/wiki/Anthroposophic_medicine",
                    "https://en.wikipedia.org/wiki/Bach_flower_remedies",
                    "https://en.wikipedia.org/wiki/Flower_essence_therapy",
                    "https://en.wikipedia.org/wiki/Celtic_medicine",
                    "https://en.wikipedia.org/wiki/Germanic_traditional_medicine",
                    "https://en.wikipedia.org/wiki/Slavic_traditional_medicine",
                    "https://en.wikipedia.org/wiki/Mediterranean_traditional_medicine"
                ]
            },
            
            'specific_plant_families': {
                'categories': [
                    "https://en.wikipedia.org/wiki/Category:Medicinal_plants_of_Africa",
                    "https://en.wikipedia.org/wiki/Category:Medicinal_plants_of_Asia", 
                    "https://en.wikipedia.org/wiki/Category:Medicinal_plants_of_North_America",
                    "https://en.wikipedia.org/wiki/Category:Medicinal_plants_of_South_America",
                    "https://en.wikipedia.org/wiki/Category:Medicinal_plants_of_Europe",
                    "https://en.wikipedia.org/wiki/Category:Medicinal_plants_of_Australia",
                    "https://en.wikipedia.org/wiki/Category:Medicinal_plants_of_the_Caribbean"
                ],
                'lists': [
                    "https://en.wikipedia.org/wiki/List_of_plants_used_in_herbalism",
                    "https://en.wikipedia.org/wiki/List_of_traditional_Chinese_medicines",
                    "https://en.wikipedia.org/wiki/List_of_Ayurvedic_medicines",
                    "https://en.wikipedia.org/wiki/List_of_herbs_with_known_adverse_effects"
                ]
            },
            
            'specialized_topics': {
                'articles': [
                    "https://en.wikipedia.org/wiki/Aromatherapy",
                    "https://en.wikipedia.org/wiki/Crystal_healing",
                    "https://en.wikipedia.org/wiki/Energy_medicine",
                    "https://en.wikipedia.org/wiki/Reflexology",
                    "https://en.wikipedia.org/wiki/Reiki",
                    "https://en.wikipedia.org/wiki/Chiropractic",
                    "https://en.wikipedia.org/wiki/Osteopathy",
                    "https://en.wikipedia.org/wiki/Naturopathy",
                    "https://en.wikipedia.org/wiki/Balneotherapy",
                    "https://en.wikipedia.org/wiki/Hydrotherapy"
                ]
            }
        }
        
        return self.scrape_system_data(expanded_targets)
    
    def scrape_system_data(self, targets: Dict) -> Dict:
        """Scrape data from all target URLs organized by system."""
        all_article_urls = set()
        scraped_data = {
            'articles': [],
            'systems': {},
            'statistics': {},
            'metadata': {
                'scraping_date': time.strftime('%Y-%m-%d %H:%M:%S'),
                'total_sources': 0,
                'systems_covered': list(targets.keys())
            }
        }
        
        # Process each system
        for system_name, system_data in targets.items():
            logger.info(f"Processing system: {system_name}")
            system_urls = set()
            
            # Process categories
            if 'categories' in system_data:
                for category_url in system_data['categories']:
                    logger.info(f"Processing category: {category_url}")
                    category_articles = self.get_category_articles(category_url)
                    system_urls.update(category_articles)
                    time.sleep(self.delay)
            
            # Process lists
            if 'lists' in system_data:
                for list_url in system_data['lists']:
                    logger.info(f"Processing list: {list_url}")
                    list_articles = self.get_list_articles(list_url)
                    system_urls.update(list_articles)
                    time.sleep(self.delay)
            
            # Add direct articles
            if 'articles' in system_data:
                system_urls.update(system_data['articles'])
            
            scraped_data['systems'][system_name] = {
                'urls_found': len(system_urls),
                'articles': []
            }
            
            all_article_urls.update(system_urls)
            logger.info(f"Found {len(system_urls)} articles for {system_name}")
        
        logger.info(f"Total unique articles to scrape: {len(all_article_urls)}")
        
        # Scrape individual articles
        successful_scrapes = 0
        for i, article_url in enumerate(all_article_urls, 1):
            logger.info(f"Scraping article {i}/{len(all_article_urls)}: {article_url}")
            
            article_data = self.scrape_article_content(article_url)
            if article_data:
                # Categorize article by system
                article_system = self.categorize_article_by_system(article_data, targets)
                article_data['primary_system'] = article_system
                
                scraped_data['articles'].append(article_data)
                scraped_data['systems'][article_system]['articles'].append(article_data)
                successful_scrapes += 1
            
            # Progress update every 25 articles
            if i % 25 == 0:
                logger.info(f"Progress: {i}/{len(all_article_urls)} articles processed")
            
            time.sleep(self.delay)
        
        # Update statistics
        scraped_data['statistics'] = {
            'total_articles_found': len(all_article_urls),
            'successful_scrapes': successful_scrapes,
            'failed_scrapes': len(all_article_urls) - successful_scrapes,
            'success_rate': f"{(successful_scrapes/len(all_article_urls)*100):.1f}%",
            'articles_by_system': {
                system: len(data['articles']) 
                for system, data in scraped_data['systems'].items()
            }
        }
        scraped_data['metadata']['total_sources'] = successful_scrapes
        
        logger.info(f"Expanded scraping completed. Successfully scraped {successful_scrapes} articles.")
        return scraped_data
    
    def categorize_article_by_system(self, article: Dict, targets: Dict) -> str:
        """Categorize article by traditional medicine system."""
        title = article.get('title', '').lower()
        content = article.get('content', '').lower()
        url = article.get('url', '').lower()
        
        # System keywords for classification
        system_keywords = {
            'asian_systems': [
                'chinese', 'ayurveda', 'japanese', 'korean', 'vietnamese', 
                'thai', 'tibetan', 'mongolian', 'unani', 'siddha', 'kampo',
                'acupuncture', 'moxibustion', 'qi', 'meridian', 'dosha'
            ],
            'african_middle_eastern': [
                'african', 'islamic', 'egyptian', 'ethiopian', 'prophetic',
                'iranian', 'yoruba', 'muti', 'sangoma', 'berber', 'moroccan'
            ],
            'indigenous_systems': [
                'native american', 'aboriginal', 'maori', 'maya', 'inuit',
                'shamanic', 'curandero', 'andean', 'amazonian', 'bush medicine'
            ],
            'european_other': [
                'european', 'homeopathy', 'phytotherapy', 'anthroposophic',
                'bach flower', 'celtic', 'germanic', 'slavic', 'mediterranean'
            ],
            'specialized_topics': [
                'aromatherapy', 'crystal healing', 'energy medicine', 'reflexology',
                'reiki', 'chiropractic', 'osteopathy', 'naturopathy', 'balneotherapy'
            ]
        }
        
        # Check which system this article belongs to
        for system, keywords in system_keywords.items():
            for keyword in keywords:
                if keyword in title or keyword in content or keyword in url:
                    return system
        
        # Default to specific_plant_families if it mentions plants
        plant_keywords = ['plant', 'herb', 'botanical', 'medicinal plant']
        if any(keyword in title or keyword in content for keyword in plant_keywords):
            return 'specific_plant_families'
        
        return 'asian_systems'  # Default fallback

def main():
    """Main execution function for expanded scraping."""
    # Ensure output directory exists
    os.makedirs('data/raw/wikipedia', exist_ok=True)
    
    # Initialize expanded scraper
    scraper = ExpandedTraditionalMedicineScraper(delay=1.0)
    
    # Scrape expanded data
    expanded_data = scraper.get_expanded_medicine_systems()
    
    # Save to JSON file
    output_file = 'data/raw/wikipedia/expanded_traditional_medicine.json'
    with open(output_file, 'w', encoding='utf-8') as f:
        json.dump(expanded_data, f, ensure_ascii=False, indent=2)
    
    print(f"\nExpanded scraping completed!")
    print(f"Data saved to: {output_file}")
    print(f"Total articles scraped: {expanded_data['statistics']['successful_scrapes']}")
    print(f"Success rate: {expanded_data['statistics']['success_rate']}")
    
    print("\nArticles by system:")
    for system, count in expanded_data['statistics']['articles_by_system'].items():
        print(f"  {system}: {count} articles")

if __name__ == '__main__':
    main()
