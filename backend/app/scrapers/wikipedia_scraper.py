import requests
from bs4 import BeautifulSoup
import json
import time
import re
import os
from typing import List, Dict, Optional
from urllib.parse import urljoin, urlparse
import logging

# Set up logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class WikipediaTraditionalMedicineScraper:
    def __init__(self, delay: float = 1.0):
        self.session = requests.Session()
        self.session.headers.update({
            'User-Agent': 'Traditional Medicine Research Bot 1.0 (Educational Purpose)'
        })
        self.delay = delay
        self.base_url = "https://en.wikipedia.org"
        
    def get_category_articles(self, category_url: str) -> List[str]:
        """Extract article links from Wikipedia category pages with pagination support."""
        article_links = []
        current_url = category_url
        
        while current_url:
            try:
                response = self.session.get(current_url)
                response.raise_for_status()
                soup = BeautifulSoup(response.text, 'html.parser')
                
                # Find category content - multiple possible structures
                category_content = (
                    soup.find('div', {'id': 'mw-category-media'}) or
                    soup.find('div', {'id': 'mw-pages'}) or
                    soup.find('div', {'class': 'mw-category'}) or
                    soup.find('div', {'class': 'mw-category-group'})
                )
                
                if category_content:
                    # Extract article links
                    for link in category_content.find_all('a'):
                        href = link.get('href')
                        if href and href.startswith('/wiki/') and ':' not in href:
                            full_url = urljoin(self.base_url, href)
                            article_links.append(full_url)
                
                # Check for next page
                next_link = soup.find('a', string=re.compile(r'next \d+', re.I))
                current_url = urljoin(self.base_url, next_link['href']) if next_link else None
                
                if current_url:
                    time.sleep(self.delay)
                    
            except Exception as e:
                logger.error(f"Error scraping category {current_url}: {e}")
                break
                
        return list(set(article_links))  # Remove duplicates
    
    def get_list_articles(self, list_url: str) -> List[str]:
        """Extract article links from Wikipedia list pages."""
        article_links = []
        
        try:
            response = self.session.get(list_url)
            response.raise_for_status()
            soup = BeautifulSoup(response.text, 'html.parser')
            
            # Find the main content area
            content_div = soup.find('div', {'class': 'mw-parser-output'})
            if not content_div:
                return article_links
            
            # Look for links in lists, tables, and paragraphs
            for element in content_div.find_all(['ul', 'ol', 'table', 'p']):
                for link in element.find_all('a'):
                    href = link.get('href')
                    if href and href.startswith('/wiki/') and ':' not in href:
                        full_url = urljoin(self.base_url, href)
                        article_links.append(full_url)
                        
        except Exception as e:
            logger.error(f"Error scraping list {list_url}: {e}")
            
        return list(set(article_links))
    
    def scrape_article_content(self, url: str) -> Optional[Dict]:
        """Scrape detailed content from a Wikipedia article."""
        try:
            response = self.session.get(url)
            response.raise_for_status()
            soup = BeautifulSoup(response.text, 'html.parser')
            
            # Extract title
            title_element = soup.find('h1', {'id': 'firstHeading'})
            title = title_element.text.strip() if title_element else "Unknown"
            
            # Extract main content
            content_div = soup.find('div', {'class': 'mw-parser-output'})
            if not content_div:
                return None
            
            # Extract paragraphs
            paragraphs = []
            for p in content_div.find_all('p'):
                text = p.get_text().strip()
                if text and len(text) > 50:  # Filter out very short paragraphs
                    paragraphs.append(text)
            
            # Extract infobox data
            infobox = {}
            infobox_element = soup.find('table', {'class': 'infobox'})
            if infobox_element:
                for row in infobox_element.find_all('tr'):
                    cells = row.find_all(['th', 'td'])
                    if len(cells) == 2:
                        key = cells[0].get_text().strip()
                        value = cells[1].get_text().strip()
                        infobox[key] = value
            
            # Extract categories
            categories = []
            category_links = soup.find('div', {'id': 'mw-normal-catlinks'})
            if category_links:
                for link in category_links.find_all('a'):
                    if '/wiki/Category:' in link.get('href', ''):
                        categories.append(link.text.strip())
            
            # Extract images
            images = []
            for img in content_div.find_all('img'):
                src = img.get('src')
                if src and ('upload.wikimedia.org' in src or src.startswith('//')):
                    if src.startswith('//'):
                        src = 'https:' + src
                    images.append({
                        'url': src,
                        'alt': img.get('alt', ''),
                        'caption': self._extract_image_caption(img)
                    })
            
            return {
                'title': title,
                'url': url,
                'content': '\n\n'.join(paragraphs),
                'infobox': infobox,
                'categories': categories,
                'images': images[:5],  # Limit to first 5 images
                'word_count': len(' '.join(paragraphs).split()),
                'scraped_at': time.strftime('%Y-%m-%d %H:%M:%S')
            }
            
        except Exception as e:
            logger.error(f"Error scraping article {url}: {e}")
            return None
    
    def _extract_image_caption(self, img_element) -> str:
        """Extract caption for an image."""
        # Look for caption in parent elements
        parent = img_element.parent
        while parent and parent.name != 'div':
            caption_elem = parent.find('div', {'class': 'thumbcaption'})
            if caption_elem:
                return caption_elem.get_text().strip()
            parent = parent.parent
        return ""
    
    def scrape_comprehensive_data(self) -> Dict:
        """Main method to scrape all traditional medicine data."""
        logger.info("Starting comprehensive traditional medicine data scraping...")
        
        # Define target URLs with their types
        target_urls = {
            'categories': [
                "https://en.wikipedia.org/wiki/Category:Traditional_medicine",
                "https://en.wikipedia.org/wiki/Category:Herbalism",
                "https://en.wikipedia.org/wiki/Category:Traditional_Chinese_medicine",
                "https://en.wikipedia.org/wiki/Category:Ayurveda",
                "https://en.wikipedia.org/wiki/Category:Alternative_medicine",
                "https://en.wikipedia.org/wiki/Category:Medicinal_plants",
                "https://en.wikipedia.org/wiki/Category:African_traditional_medicine"
            ],
            'lists': [
                "https://en.wikipedia.org/wiki/List_of_plants_used_in_herbalism",
                "https://en.wikipedia.org/wiki/List_of_traditional_Chinese_medicines",
                "https://en.wikipedia.org/wiki/List_of_herbs_with_known_adverse_effects"
            ],
            'articles': [
                "https://en.wikipedia.org/wiki/Traditional_medicine",
                "https://en.wikipedia.org/wiki/Iranian_traditional_medicine",
                "https://en.wikipedia.org/wiki/Traditional_Chinese_medicine",
                "https://en.wikipedia.org/wiki/Ayurveda",
                "https://en.wikipedia.org/wiki/Unani_medicine",
                "https://en.wikipedia.org/wiki/Traditional_African_medicine",
                "https://en.wikipedia.org/wiki/Herbal_medicine"
            ]
        }
        
        all_article_urls = set()
        scraped_data = {
            'articles': [],
            'statistics': {},
            'metadata': {
                'scraping_date': time.strftime('%Y-%m-%d %H:%M:%S'),
                'total_sources': 0,
                'categories_scraped': len(target_urls['categories']),
                'lists_scraped': len(target_urls['lists'])
            }
        }
        
        # Scrape category pages
        logger.info("Scraping category pages...")
        for category_url in target_urls['categories']:
            logger.info(f"Processing category: {category_url}")
            category_articles = self.get_category_articles(category_url)
            all_article_urls.update(category_articles)
            logger.info(f"Found {len(category_articles)} articles in category")
            time.sleep(self.delay)
        
        # Scrape list pages
        logger.info("Scraping list pages...")
        for list_url in target_urls['lists']:
            logger.info(f"Processing list: {list_url}")
            list_articles = self.get_list_articles(list_url)
            all_article_urls.update(list_articles)
            logger.info(f"Found {len(list_articles)} articles in list")
            time.sleep(self.delay)
        
        # Add direct articles
        all_article_urls.update(target_urls['articles'])
        
        logger.info(f"Total unique articles to scrape: {len(all_article_urls)}")
        
        # Scrape individual articles
        successful_scrapes = 0
        for i, article_url in enumerate(all_article_urls, 1):
            logger.info(f"Scraping article {i}/{len(all_article_urls)}: {article_url}")
            
            article_data = self.scrape_article_content(article_url)
            if article_data:
                scraped_data['articles'].append(article_data)
                successful_scrapes += 1
            
            # Progress update every 10 articles
            if i % 10 == 0:
                logger.info(f"Progress: {i}/{len(all_article_urls)} articles processed")
            
            time.sleep(self.delay)
        
        # Update statistics
        scraped_data['statistics'] = {
            'total_articles_found': len(all_article_urls),
            'successful_scrapes': successful_scrapes,
            'failed_scrapes': len(all_article_urls) - successful_scrapes,
            'success_rate': f"{(successful_scrapes/len(all_article_urls)*100):.1f}%"
        }
        scraped_data['metadata']['total_sources'] = successful_scrapes
        
        logger.info(f"Scraping completed. Successfully scraped {successful_scrapes} articles.")
        return scraped_data

def main():
    """Main execution function."""
    # Ensure output directory exists
    os.makedirs('data/raw/wikipedia', exist_ok=True)
    
    # Initialize scraper
    scraper = WikipediaTraditionalMedicineScraper(delay=1.0)
    
    # Scrape data
    scraped_data = scraper.scrape_comprehensive_data()
    
    # Save to JSON file
    output_file = 'data/raw/wikipedia/traditional_medicine_comprehensive.json'
    with open(output_file, 'w', encoding='utf-8') as f:
        json.dump(scraped_data, f, ensure_ascii=False, indent=2)
    
    print(f"\nScraping completed!")
    print(f"Data saved to: {output_file}")
    print(f"Total articles scraped: {scraped_data['statistics']['successful_scrapes']}")
    print(f"Success rate: {scraped_data['statistics']['success_rate']}")

if __name__ == '__main__':
    main()
