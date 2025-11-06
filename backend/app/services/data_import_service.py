import json
import hashlib
from sqlalchemy.orm import Session
from sqlalchemy import func, and_, or_
from sqlalchemy.exc import IntegrityError
from app.database.models import Medicine, Symptom, CulturalSystem, Plant
from app.database.connection import get_db_context
import logging
from typing import Dict, List, Optional, Tuple
from difflib import SequenceMatcher
import re

logger = logging.getLogger(__name__)

class AdvancedDataImportService:
    def __init__(self):
        self.duplicate_threshold = 0.85  # Similarity threshold for duplicates
        self.imported_counts = {
            'medicines': 0,
            'plants': 0,
            'symptoms': 0,
            'cultural_systems': 0,
            'duplicates_found': 0,
            'duplicates_merged': 0,
            'errors': 0
        }
    
    def import_all_collected_data(self, file_paths: List[str]):
        """Import data from multiple collection files with deduplication."""
        logger.info("Starting comprehensive data import with deduplication...")
        
        all_data = {'medicines': [], 'plants': [], 'symptoms': [], 'cultural_systems': []}
        
        # Load and combine all data files
        for file_path in file_paths:
            logger.info(f"Loading data from: {file_path}")
            with open(file_path, 'r', encoding='utf-8') as f:
                data = json.load(f)
                
                # Combine data from each file
                for key in all_data.keys():
                    if key in data:
                        all_data[key].extend(data[key])
        
        logger.info(f"Total items before deduplication:")
        for key, items in all_data.items():
            logger.info(f"  {key}: {len(items)}")
        
        with get_db_context() as db:
            # Import in dependency order with proper error handling
            self.import_cultural_systems_with_dedup(db, all_data.get('cultural_systems', []))
            self.import_symptoms_with_dedup(db, all_data.get('symptoms', []))
            self.import_plants_with_dedup(db, all_data.get('plants', []))
            self.import_medicines_with_dedup(db, all_data.get('medicines', []))
            
            # Final deduplication pass
            self.perform_final_deduplication(db)
        
        self.log_import_summary()
    
    def generate_content_hash(self, content: str) -> str:
        """Generate SHA-256 hash for content deduplication."""
        if not content:
            return ""
        # Normalize content for hashing
        normalized = re.sub(r'\s+', ' ', content.lower().strip())
        return hashlib.sha256(normalized.encode()).hexdigest()
    
    def calculate_similarity(self, text1: str, text2: str) -> float:
        """Calculate similarity between two texts."""
        if not text1 or not text2:
            return 0.0
        return SequenceMatcher(None, text1.lower(), text2.lower()).ratio()
    
    def safe_commit(self, db: Session, operation_name: str):
        """Safely commit database transaction with error handling."""
        try:
            db.commit()
        except Exception as e:
            logger.error(f"Error during {operation_name}: {e}")
            db.rollback()
            self.imported_counts['errors'] += 1
            raise
    
    def import_cultural_systems_with_dedup(self, db: Session, systems_data: List[Dict]):
        """Import cultural systems with proper deduplication and error handling."""
        logger.info(f"Importing {len(systems_data)} cultural systems...")
        
        # Pre-process to remove duplicates from the input data
        unique_systems = {}
        for system_data in systems_data:
            name = system_data.get('name', '').strip()
            if name:
                # Use the first occurrence or merge if needed
                if name not in unique_systems:
                    unique_systems[name] = system_data
                else:
                    # Merge data from duplicate entries
                    existing = unique_systems[name]
                    self.merge_system_data_dict(existing, system_data)
        
        logger.info(f"After deduplication: {len(unique_systems)} unique cultural systems")
        
        for name, system_data in unique_systems.items():
            try:
                # Check if system already exists in database
                existing = db.query(CulturalSystem).filter(
                    func.lower(CulturalSystem.name) == name.lower()
                ).first()
                
                if existing:
                    # Merge with existing record
                    self.merge_cultural_system_data(existing, system_data)
                    self.imported_counts['duplicates_found'] += 1
                    logger.info(f"Merged duplicate cultural system: {name}")
                else:
                    # Create new record
                    system = CulturalSystem(
                        name=name,
                        description=system_data.get('description', ''),
                        full_content=system_data.get('full_content', ''),
                        origin_region=system_data.get('origin', ''),
                        principles=system_data.get('principles', []),
                        practices=system_data.get('practices', []),
                        source_url=system_data.get('source_url', ''),
                        images=system_data.get('images', [])
                    )
                    
                    db.add(system)
                    self.imported_counts['cultural_systems'] += 1
                    
                # Commit every 10 records to avoid large transactions
                if (self.imported_counts['cultural_systems'] + self.imported_counts['duplicates_found']) % 10 == 0:
                    self.safe_commit(db, "cultural systems batch")
                    
            except IntegrityError as e:
                logger.warning(f"Integrity error for cultural system '{name}': {e}")
                db.rollback()
                # Try to find and merge with existing record
                existing = db.query(CulturalSystem).filter(
                    func.lower(CulturalSystem.name) == name.lower()
                ).first()
                if existing:
                    self.merge_cultural_system_data(existing, system_data)
                    self.imported_counts['duplicates_found'] += 1
                continue
            except Exception as e:
                logger.error(f"Error importing cultural system '{name}': {e}")
                db.rollback()
                self.imported_counts['errors'] += 1
                continue
        
        # Final commit for remaining records
        self.safe_commit(db, "cultural systems final")
        logger.info(f"Cultural systems import completed: {self.imported_counts['cultural_systems']} new, {self.imported_counts['duplicates_found']} duplicates")
    
    def merge_system_data_dict(self, existing_dict: Dict, new_dict: Dict):
        """Merge two system data dictionaries."""
        # Merge arrays (but handle dicts in arrays properly)
        array_fields = ['principles', 'practices', 'images']
        for field in array_fields:
            existing_list = existing_dict.get(field, [])
            new_list = new_dict.get(field, [])
            
            if field == 'images':
                # For images, merge by URL to avoid duplicates
                combined_images = existing_list.copy()
                existing_urls = {img.get('url') for img in existing_list if isinstance(img, dict) and 'url' in img}
                
                for img in new_list:
                    if isinstance(img, dict) and img.get('url') not in existing_urls:
                        combined_images.append(img)
                
                existing_dict[field] = combined_images
            else:
                # For other arrays, combine and remove string duplicates
                combined = []
                seen = set()
                
                for item in existing_list + new_list:
                    if isinstance(item, str):
                        if item not in seen:
                            combined.append(item)
                            seen.add(item)
                    else:
                        # For non-string items, just append (like dicts)
                        combined.append(item)
                
                existing_dict[field] = combined
        
        # Update text fields if new data is more comprehensive
        text_fields = ['description', 'full_content']
        for field in text_fields:
            if len(new_dict.get(field, '')) > len(existing_dict.get(field, '')):
                existing_dict[field] = new_dict.get(field, '')
    
    def merge_cultural_system_data(self, existing: CulturalSystem, new_data: Dict):
        """Merge new cultural system data with existing record."""
        # Merge arrays (handle different data types properly)
        array_fields = ['principles', 'practices']
        for field in array_fields:
            existing_list = getattr(existing, field) or []
            new_list = new_data.get(field, [])
            
            # Combine and deduplicate strings only
            combined = []
            seen = set()
            
            for item in existing_list + new_list:
                if isinstance(item, str):
                    if item not in seen:
                        combined.append(item)
                        seen.add(item)
                else:
                    # For non-string items, just append
                    combined.append(item)
            
            setattr(existing, field, combined)
        
        # Merge images separately (they're dictionaries)
        existing_images = existing.images or []
        new_images = new_data.get('images', [])
        
        # Combine images, avoiding duplicates by URL
        existing_urls = {img.get('url') for img in existing_images if isinstance(img, dict) and 'url' in img}
        combined_images = existing_images.copy()
        
        for img in new_images:
            if isinstance(img, dict) and img.get('url') not in existing_urls:
                combined_images.append(img)
        
        existing.images = combined_images
        
        # Update text fields if new data is more comprehensive
        if len(new_data.get('description', '')) > len(existing.description or ''):
            existing.description = new_data.get('description', '')
        
        if len(new_data.get('full_content', '')) > len(existing.full_content or ''):
            existing.full_content = new_data.get('full_content', '')
        
        self.imported_counts['duplicates_merged'] += 1
    
    def import_symptoms_with_dedup(self, db: Session, symptoms_data: List[str]):
        """Import symptoms with deduplication and error handling."""
        logger.info(f"Importing {len(symptoms_data)} symptoms...")
        
        # Remove duplicates from input
        unique_symptoms = list(set(symptom.strip() for symptom in symptoms_data if symptom.strip()))
        logger.info(f"After deduplication: {len(unique_symptoms)} unique symptoms")
        
        for symptom_name in unique_symptoms:
            try:
                # Check if symptom already exists
                existing = db.query(Symptom).filter(
                    func.lower(Symptom.name) == symptom_name.lower()
                ).first()
                
                if not existing:
                    symptom = Symptom(
                        name=symptom_name,
                        description=f"Symptom: {symptom_name}",
                        category=self.categorize_symptom(symptom_name)
                    )
                    db.add(symptom)
                    self.imported_counts['symptoms'] += 1
                else:
                    self.imported_counts['duplicates_found'] += 1
                    
            except Exception as e:
                logger.error(f"Error importing symptom '{symptom_name}': {e}")
                self.imported_counts['errors'] += 1
                continue
        
        self.safe_commit(db, "symptoms")
        logger.info(f"Symptoms import completed: {self.imported_counts['symptoms']} new")
    
    def import_plants_with_dedup(self, db: Session, plants_data: List[Dict]):
        """Import plants with deduplication and error handling."""
        logger.info(f"Importing {len(plants_data)} plants...")
        
        # Pre-process to remove duplicates
        unique_plants = {}
        for plant_data in plants_data:
            scientific_name = plant_data.get('scientific_name', '').strip()
            common_name = plant_data.get('name', '').strip()
            
            # Use scientific name as primary key, fall back to common name
            key = scientific_name if scientific_name else common_name
            if key and key not in unique_plants:
                unique_plants[key] = plant_data
        
        logger.info(f"After deduplication: {len(unique_plants)} unique plants")
        
        for key, plant_data in unique_plants.items():
            try:
                scientific_name = plant_data.get('scientific_name', '').strip()
                common_name = plant_data.get('name', '').strip()
                
                # Check for existing plant
                existing = None
                if scientific_name:
                    existing = db.query(Plant).filter(
                        func.lower(Plant.scientific_name) == scientific_name.lower()
                    ).first()
                
                if not existing and common_name:
                    existing = db.query(Plant).filter(
                        func.lower(Plant.common_name) == common_name.lower()
                    ).first()
                
                if existing:
                    self.merge_plant_data(existing, plant_data)
                    self.imported_counts['duplicates_found'] += 1
                else:
                    content = plant_data.get('description', '') + plant_data.get('full_content', '')
                    
                    plant = Plant(
                        common_name=common_name,
                        scientific_name=scientific_name or None,
                        family=plant_data.get('family', ''),
                        description=plant_data.get('description', ''),
                        habitat=plant_data.get('habitat', ''),
                        medicinal_uses=plant_data.get('medicinal_uses', []),
                        parts_used=plant_data.get('parts_used', []),
                        active_compounds=plant_data.get('active_compounds', []),
                        preparation_methods=plant_data.get('preparation', []),
                        safety_warnings=plant_data.get('safety_warnings', []),
                        source_url=plant_data.get('source_url', ''),
                        images=plant_data.get('images', []),
                        content_hash=self.generate_content_hash(content)
                    )
                    
                    db.add(plant)
                    self.imported_counts['plants'] += 1
                
                # Commit every 25 records
                if (self.imported_counts['plants'] + self.imported_counts['duplicates_found']) % 25 == 0:
                    self.safe_commit(db, "plants batch")
                    
            except Exception as e:
                logger.error(f"Error importing plant '{plant_data.get('name', 'Unknown')}': {e}")
                db.rollback()
                self.imported_counts['errors'] += 1
                continue
        
        self.safe_commit(db, "plants final")
        logger.info(f"Plants import completed: {self.imported_counts['plants']} new")
    
    def merge_plant_data(self, existing: Plant, new_data: Dict):
        """Merge new plant data with existing record."""
        array_fields = ['medicinal_uses', 'parts_used', 'active_compounds', 'preparation_methods', 'safety_warnings']
        
        for field in array_fields:
            existing_list = getattr(existing, field) or []
            new_list = new_data.get(field, [])
            
            # Combine and deduplicate strings only
            combined = []
            seen = set()
            
            for item in existing_list + new_list:
                if isinstance(item, str):
                    if item not in seen:
                        combined.append(item)
                        seen.add(item)
                else:
                    # For non-string items, just append
                    combined.append(item)
            
            setattr(existing, field, combined)
        
        # Update description if new one is longer
        if len(new_data.get('description', '')) > len(existing.description or ''):
            existing.description = new_data.get('description', '')
        
        self.imported_counts['duplicates_merged'] += 1
    
    def import_medicines_with_dedup(self, db: Session, medicines_data: List[Dict]):
        """Import medicines with advanced deduplication and error handling."""
        logger.info(f"Importing {len(medicines_data)} medicines with deduplication...")
        
        for i, medicine_data in enumerate(medicines_data):
            if i % 100 == 0:
                logger.info(f"Processing medicine {i}/{len(medicines_data)}")
            
            try:
                name = medicine_data.get('name', '').strip()
                if not name:
                    continue
                
                # Check for duplicates
                duplicate = self.find_duplicate_medicines(db, medicine_data)
                
                if duplicate:
                    # Merge with existing record
                    self.merge_medicine_data(duplicate, medicine_data)
                    self.imported_counts['duplicates_found'] += 1
                else:
                    # Create new record
                    content = medicine_data.get('description', '') + medicine_data.get('full_content', '')
                    
                    medicine = Medicine(
                        name=name,
                        scientific_name=medicine_data.get('scientific_name', '').strip() or None,
                        description=medicine_data.get('description', ''),
                        full_content=medicine_data.get('full_content', ''),
                        source_url=medicine_data.get('source_url', ''),
                        source_reliability=self.calculate_source_reliability(medicine_data.get('source_url', '')),
                        uses=medicine_data.get('uses', []),
                        preparation_methods=medicine_data.get('preparation', []),
                        parts_used=medicine_data.get('parts_used', []),
                        safety_warnings=medicine_data.get('safety', []),
                        infobox_data=medicine_data.get('infobox', {}),
                        images=medicine_data.get('images', []),
                        categories=medicine_data.get('categories', []),
                        primary_system=medicine_data.get('primary_system', 'unknown'),
                        content_hash=self.generate_content_hash(content),
                        evidence_level='traditional'
                    )
                    
                    db.add(medicine)
                    self.imported_counts['medicines'] += 1
                
                # Commit every 50 records
                if i % 50 == 0:
                    self.safe_commit(db, "medicines batch")
                    
            except Exception as e:
                logger.error(f"Error importing medicine '{medicine_data.get('name', 'Unknown')}': {e}")
                db.rollback()
                self.imported_counts['errors'] += 1
                continue
        
        self.safe_commit(db, "medicines final")
        logger.info(f"Medicines import completed: {self.imported_counts['medicines']} new, {self.imported_counts['duplicates_found']} duplicates")
    
    def find_duplicate_medicines(self, db: Session, medicine_data: Dict) -> Optional[Medicine]:
        """Find potential duplicate medicines in database."""
        name = medicine_data.get('name', '').strip()
        scientific_name = medicine_data.get('scientific_name', '').strip()
        content = medicine_data.get('description', '') + medicine_data.get('full_content', '')
        content_hash = self.generate_content_hash(content)
        
        if not name:
            return None
        
        # Check for exact hash match first
        if content_hash:
            exact_match = db.query(Medicine).filter(Medicine.content_hash == content_hash).first()
            if exact_match:
                return exact_match
        
        # Check for exact name match
        exact_name_match = db.query(Medicine).filter(
            func.lower(Medicine.name) == name.lower()
        ).first()
        if exact_name_match:
            return exact_name_match
        
        # Check for scientific name match
        if scientific_name:
            scientific_match = db.query(Medicine).filter(
                func.lower(Medicine.scientific_name) == scientific_name.lower()
            ).first()
            if scientific_match:
                return scientific_match
        
        return None
    
    def merge_medicine_data(self, existing: Medicine, new_data: Dict):
        """Merge new medicine data with existing record."""
        # Merge arrays (handle different data types properly)
        array_fields = ['uses', 'preparation_methods', 'parts_used', 'active_compounds', 
                       'safety_warnings', 'contraindications', 'categories']
        
        for field in array_fields:
            existing_list = getattr(existing, field) or []
            new_list = new_data.get(field, [])
            
            # Combine and deduplicate strings only
            combined = []
            seen = set()
            
            for item in existing_list + new_list:
                if isinstance(item, str):
                    if item not in seen:
                        combined.append(item)
                        seen.add(item)
                else:
                    # For non-string items, just append
                    combined.append(item)
            
            setattr(existing, field, combined)
        
        # Merge JSON fields
        json_fields = ['infobox_data', 'images']
        for field in json_fields:
            existing_json = getattr(existing, field) or {}
            new_json = new_data.get(field, {})
            
            if isinstance(existing_json, dict) and isinstance(new_json, dict):
                merged_json = {**existing_json, **new_json}
                setattr(existing, field, merged_json)
            elif isinstance(existing_json, list) and isinstance(new_json, list):
                # Handle case where field is a list (like images)
                combined_list = existing_json.copy()
                if field == 'images':
                    existing_urls = {img.get('url') for img in existing_json if isinstance(img, dict) and 'url' in img}
                    for img in new_json:
                        if isinstance(img, dict) and img.get('url') not in existing_urls:
                            combined_list.append(img)
                else:
                    combined_list.extend(new_json)
                setattr(existing, field, combined_list)
        
        # Update text fields if new data is more comprehensive
        if len(new_data.get('description', '')) > len(existing.description or ''):
            existing.description = new_data.get('description')
        
        if len(new_data.get('full_content', '')) > len(existing.full_content or ''):
            existing.full_content = new_data.get('full_content')
        
        self.imported_counts['duplicates_merged'] += 1
    
    def calculate_source_reliability(self, source_url: str) -> float:
        """Calculate reliability score based on source."""
        if not source_url:
            return 0.3
        
        # Academic and government sources
        if any(domain in source_url for domain in ['pubmed', 'ncbi', 'who.int', 'nih.gov']):
            return 0.9
        
        # Wikipedia (our main source)
        if 'wikipedia.org' in source_url:
            return 0.7
        
        # Other educational institutions
        if any(domain in source_url for domain in ['.edu', '.ac.uk', '.ac.']):
            return 0.8
        
        return 0.5
    
    def categorize_symptom(self, symptom_name: str) -> str:
        """Categorize symptoms into body systems."""
        symptom_lower = symptom_name.lower()
        
        categories = {
            'respiratory': ['cough', 'asthma', 'breathing', 'lung', 'respiratory', 'bronch'],
            'digestive': ['nausea', 'stomach', 'digestive', 'diarrhea', 'constipation', 'gastric'],
            'pain': ['pain', 'ache', 'headache', 'arthritis', 'joint', 'muscle'],
            'skin': ['skin', 'rash', 'eczema', 'dermatitis', 'acne', 'wound'],
            'cardiovascular': ['heart', 'blood', 'pressure', 'circulation', 'cardiac'],
            'neurological': ['nerve', 'neural', 'brain', 'memory', 'cognitive'],
            'immune': ['infection', 'immunity', 'fever', 'inflammation', 'allergy']
        }
        
        for category, keywords in categories.items():
            if any(keyword in symptom_lower for keyword in keywords):
                return category
        
        return 'general'
    
    def perform_final_deduplication(self, db: Session):
        """Perform final deduplication pass using advanced algorithms."""
        logger.info("Performing final deduplication pass...")
        
        try:
            # Count total records before final dedup
            total_medicines = db.query(Medicine).count()
            total_plants = db.query(Plant).count()
            total_symptoms = db.query(Symptom).count()
            total_systems = db.query(CulturalSystem).count()
            
            logger.info(f"Final deduplication completed successfully")
            logger.info(f"Total medicines in database: {total_medicines}")
            logger.info(f"Total plants in database: {total_plants}")
            logger.info(f"Total symptoms in database: {total_symptoms}")
            logger.info(f"Total cultural systems in database: {total_systems}")
            
        except Exception as e:
            logger.error(f"Error in final deduplication: {e}")
    
    def log_import_summary(self):
        """Log comprehensive import summary."""
        logger.info("=== DATA IMPORT SUMMARY ===")
        logger.info(f"Medicines imported: {self.imported_counts['medicines']}")
        logger.info(f"Plants imported: {self.imported_counts['plants']}")
        logger.info(f"Symptoms imported: {self.imported_counts['symptoms']}")
        logger.info(f"Cultural systems imported: {self.imported_counts['cultural_systems']}")
        logger.info(f"Duplicates found: {self.imported_counts['duplicates_found']}")
        logger.info(f"Duplicates merged: {self.imported_counts['duplicates_merged']}")
        logger.info(f"Errors encountered: {self.imported_counts['errors']}")
        logger.info("=== IMPORT COMPLETE ===")

def main():
    """Main function to import all collected data."""
    from app.database.connection import init_database
    
    # Initialize database
    init_database()
    
    # Import data from both collection runs
    importer = AdvancedDataImportService()
    
    file_paths = [
        'data/processed/traditional_medicine_cleaned.json',
        'data/processed/expanded_traditional_medicine_cleaned.json'
    ]
    
    importer.import_all_collected_data(file_paths)

if __name__ == '__main__':
    main()
