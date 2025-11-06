import json
import re
from typing import Dict, List, Set
import logging
from collections import Counter

logger = logging.getLogger(__name__)

class TraditionalMedicineDataCleaner:
    def __init__(self):
        self.medicine_keywords = {
            'herbs', 'herbal', 'plant', 'botanical', 'remedy', 'treatment', 
            'medicine', 'therapeutic', 'healing', 'cure', 'traditional',
            'ayurveda', 'tcm', 'chinese medicine', 'acupuncture', 'homeopathy'
        }
        
        self.symptom_keywords = {
            'pain', 'fever', 'headache', 'nausea', 'inflammation', 'infection',
            'digestive', 'respiratory', 'cardiovascular', 'neurological',
            'skin condition', 'allergy', 'anxiety', 'depression', 'insomnia'
        }
    
    def clean_and_structure_data(self, raw_data: Dict) -> Dict:
        """Clean and structure the scraped Wikipedia data."""
        logger.info("Starting data cleaning and structuring...")
        
        cleaned_data = {
            'medicines': [],
            'plants': [],
            'symptoms': [],
            'cultural_systems': [],
            'metadata': raw_data.get('metadata', {}),
            'statistics': {}
        }
        
        articles = raw_data.get('articles', [])
        
        for article in articles:
            # Categorize articles based on content
            category = self._categorize_article(article)
            
            if category == 'medicine':
                cleaned_data['medicines'].append(self._process_medicine_article(article))
            elif category == 'plant':
                cleaned_data['plants'].append(self._process_plant_article(article))
            elif category == 'system':
                cleaned_data['cultural_systems'].append(self._process_system_article(article))
            
            # Extract symptoms from all articles
            symptoms = self._extract_symptoms(article)
            cleaned_data['symptoms'].extend(symptoms)
        
        # Remove duplicates and clean symptoms
        cleaned_data['symptoms'] = self._deduplicate_symptoms(cleaned_data['symptoms'])
        
        # Generate statistics
        cleaned_data['statistics'] = self._generate_statistics(cleaned_data)
        
        logger.info("Data cleaning completed.")
        return cleaned_data
    
    def _categorize_article(self, article: Dict) -> str:
        """Categorize article based on title and content."""
        title = article.get('title', '').lower()
        content = article.get('content', '').lower()
        categories = [cat.lower() for cat in article.get('categories', [])]
        
        # Check for plant-related content
        plant_indicators = ['plant', 'herb', 'botanical', 'flora', 'leaf', 'root', 'flower']
        if any(indicator in title for indicator in plant_indicators):
            return 'plant'
        
        # Check for traditional medicine systems
        system_indicators = ['traditional', 'ayurveda', 'chinese medicine', 'unani', 'siddha']
        if any(indicator in title for indicator in system_indicators):
            return 'system'
        
        # Default to medicine
        return 'medicine'
    
    def _process_medicine_article(self, article: Dict) -> Dict:
        """Process and structure medicine-related articles."""
        return {
            'name': article.get('title', ''),
            'description': self._extract_summary(article.get('content', '')),
            'full_content': article.get('content', ''),
            'source_url': article.get('url', ''),
            'infobox': article.get('infobox', {}),
            'images': article.get('images', []),
            'categories': article.get('categories', []),
            'uses': self._extract_medical_uses(article.get('content', '')),
            'preparation': self._extract_preparation_methods(article.get('content', '')),
            'safety': self._extract_safety_info(article.get('content', ''))
        }
    
    def _process_plant_article(self, article: Dict) -> Dict:
        """Process and structure plant-related articles."""
        return {
            'name': article.get('title', ''),
            'scientific_name': self._extract_scientific_name(article),
            'description': self._extract_summary(article.get('content', '')),
            'full_content': article.get('content', ''),
            'source_url': article.get('url', ''),
            'infobox': article.get('infobox', {}),
            'images': article.get('images', []),
            'medicinal_uses': self._extract_medical_uses(article.get('content', '')),
            'parts_used': self._extract_plant_parts(article.get('content', '')),
            'preparation': self._extract_preparation_methods(article.get('content', '')),
            'active_compounds': self._extract_compounds(article.get('content', ''))
        }
    
    def _process_system_article(self, article: Dict) -> Dict:
        """Process traditional medicine system articles."""
        return {
            'name': article.get('title', ''),
            'description': self._extract_summary(article.get('content', '')),
            'full_content': article.get('content', ''),
            'source_url': article.get('url', ''),
            'origin': self._extract_origin(article.get('content', '')),
            'principles': self._extract_principles(article.get('content', '')),
            'practices': self._extract_practices(article.get('content', '')),
            'images': article.get('images', [])
        }
    
    def _extract_summary(self, content: str) -> str:
        """Extract the first meaningful paragraph as summary."""
        paragraphs = content.split('\n\n')
        for paragraph in paragraphs:
            if len(paragraph.strip()) > 100:
                return paragraph.strip()[:500] + "..."
        return content[:500] + "..." if len(content) > 500 else content
    
    def _extract_medical_uses(self, content: str) -> List[str]:
        """Extract medical uses from content."""
        uses = []
        content_lower = content.lower()
        
        # Look for common patterns
        use_patterns = [
            r'used for (\w+(?:\s+\w+)*)',
            r'treats? (\w+(?:\s+\w+)*)',
            r'effective against (\w+(?:\s+\w+)*)',
            r'remedy for (\w+(?:\s+\w+)*)'
        ]
        
        for pattern in use_patterns:
            matches = re.findall(pattern, content_lower)
            uses.extend(matches)
        
        return list(set(uses))[:10]  # Limit to 10 uses
    
    def _extract_preparation_methods(self, content: str) -> List[str]:
        """Extract preparation methods from content."""
        methods = []
        content_lower = content.lower()
        
        method_keywords = ['tea', 'decoction', 'tincture', 'powder', 'extract', 'oil', 'paste', 'poultice']
        
        for keyword in method_keywords:
            if keyword in content_lower:
                methods.append(keyword)
        
        return methods
    
    def _extract_safety_info(self, content: str) -> List[str]:
        """Extract safety and contraindication information."""
        safety_info = []
        content_lower = content.lower()
        
        safety_patterns = [
            r'contraindicated? (?:in|for) (\w+(?:\s+\w+)*)',
            r'side effects? (?:include|are) (\w+(?:\s+\w+)*)',
            r'toxic (?:to|for) (\w+(?:\s+\w+)*)',
            r'avoid (?:in|during) (\w+(?:\s+\w+)*)'
        ]
        
        for pattern in safety_patterns:
            matches = re.findall(pattern, content_lower)
            safety_info.extend(matches)
        
        return list(set(safety_info))
    
    def _extract_scientific_name(self, article: Dict) -> str:
        """Extract scientific name from article."""
        infobox = article.get('infobox', {})
        
        # Check infobox first
        for key in infobox:
            if 'scientific' in key.lower() or 'binomial' in key.lower():
                return infobox[key]
        
        # Look in content for italic text (often scientific names)
        content = article.get('content', '')
        italic_pattern = r'\(([A-Z][a-z]+ [a-z]+)\)'
        matches = re.findall(italic_pattern, content)
        
        return matches[0] if matches else ""
    
    def _extract_symptoms(self, article: Dict) -> List[str]:
        """Extract symptoms mentioned in the article."""
        content = article.get('content', '').lower()
        symptoms = []
        
        for keyword in self.symptom_keywords:
            if keyword in content:
                symptoms.append(keyword)
        
        return symptoms
    
    def _extract_plant_parts(self, content: str) -> List[str]:
        """Extract plant parts used medicinally."""
        parts = []
        content_lower = content.lower()
        
        plant_parts = ['root', 'leaf', 'flower', 'bark', 'seed', 'fruit', 'stem', 'rhizome']
        
        for part in plant_parts:
            if part in content_lower:
                parts.append(part)
        
        return parts
    
    def _extract_compounds(self, content: str) -> List[str]:
        """Extract active compounds mentioned."""
        compounds = []
        content_lower = content.lower()
        
        # Look for chemical compound patterns
        compound_patterns = [
            r'(\w+acid)',
            r'(\w+ine)',
            r'(\w+ol)',
            r'(\w+ide)'
        ]
        
        for pattern in compound_patterns:
            matches = re.findall(pattern, content_lower)
            compounds.extend(matches)
        
        return list(set(compounds))[:5]  # Limit to 5 compounds
    
    def _extract_origin(self, content: str) -> str:
        """Extract origin/geographical information."""
        # Look for country/region mentions
        regions = ['india', 'china', 'africa', 'europe', 'america', 'asia']
        content_lower = content.lower()
        
        for region in regions:
            if region in content_lower:
                return region.title()
        
        return "Unknown"
    
    def _extract_principles(self, content: str) -> List[str]:
        """Extract key principles of traditional medicine systems."""
        principles = []
        content_lower = content.lower()
        
        principle_keywords = ['balance', 'energy', 'qi', 'prana', 'dosha', 'harmony', 'holistic']
        
        for keyword in principle_keywords:
            if keyword in content_lower:
                principles.append(keyword)
        
        return principles
    
    def _extract_practices(self, content: str) -> List[str]:
        """Extract practices associated with traditional medicine systems."""
        practices = []
        content_lower = content.lower()
        
        practice_keywords = ['acupuncture', 'massage', 'meditation', 'yoga', 'herbal', 'diet']
        
        for keyword in practice_keywords:
            if keyword in content_lower:
                practices.append(keyword)
        
        return practices
    
    def _deduplicate_symptoms(self, symptoms: List[str]) -> List[str]:
        """Remove duplicate symptoms and return unique list."""
        return list(set(symptoms))
    
    def _generate_statistics(self, cleaned_data: Dict) -> Dict:
        """Generate statistics about the cleaned data."""
        return {
            'total_medicines': len(cleaned_data['medicines']),
            'total_plants': len(cleaned_data['plants']),
            'total_symptoms': len(cleaned_data['symptoms']),
            'total_systems': len(cleaned_data['cultural_systems']),
            'most_common_symptoms': Counter([s for article in cleaned_data['medicines'] 
                                           for s in article.get('uses', [])]).most_common(10)
        }

def main():
    """Main function to clean scraped data."""
    # Load raw data
    with open('data/raw/wikipedia/traditional_medicine_comprehensive.json', 'r', encoding='utf-8') as f:
        raw_data = json.load(f)
    
    # Clean data
    cleaner = TraditionalMedicineDataCleaner()
    cleaned_data = cleaner.clean_and_structure_data(raw_data)
    
    # Save cleaned data
    os.makedirs('data/processed', exist_ok=True)
    with open('data/processed/traditional_medicine_cleaned.json', 'w', encoding='utf-8') as f:
        json.dump(cleaned_data, f, ensure_ascii=False, indent=2)
    
    print("Data cleaning completed!")
    print(f"Processed {cleaned_data['statistics']['total_medicines']} medicines")
    print(f"Processed {cleaned_data['statistics']['total_plants']} plants")
    print(f"Identified {cleaned_data['statistics']['total_symptoms']} unique symptoms")

if __name__ == '__main__':
    main()
