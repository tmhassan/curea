#!/usr/bin/env python3
"""
Import American Dragon herbs from JSON to database
"""
import sys
import os
import json
from pathlib import Path
import re

# Add backend to path
sys.path.append(str(Path(__file__).parent.parent / 'backend'))

from dotenv import load_dotenv
load_dotenv()

import logging
from app.database.connection import get_db_session
from app.database.models import Medicine, Plant, CulturalSystem
import hashlib

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

def clean_concatenated_text(text):
    """Clean up concatenated text fields"""
    if not text:
        return text
    
    # Add spaces before capital letters (except at start)
    text = re.sub(r'(?<!^)(?=[A-Z])', ' ', text)
    # Clean up multiple spaces
    text = re.sub(r'\s+', ' ', text)
    # Remove parentheses content and clean
    text = re.sub(r'\([^)]*\)', '', text)
    text = text.strip()
    
    return text

def clean_list_items(items):
    """Clean up list items that are concatenated"""
    if not items:
        return []
    
    cleaned_items = []
    for item in items:
        if isinstance(item, str):
            # Split concatenated items and clean each
            parts = re.split(r'(?=[A-Z][a-z])', item)
            for part in parts:
                cleaned_part = clean_concatenated_text(part)
                if cleaned_part and len(cleaned_part) > 1:
                    cleaned_items.append(cleaned_part)
        else:
            cleaned_items.append(item)
    
    return cleaned_items

def import_american_dragon_herbs(json_file_path):
    """Import herbs from American Dragon JSON file"""
    
    if not os.path.exists(json_file_path):
        logger.error(f"JSON file not found: {json_file_path}")
        return False
    
    logger.info(f"Loading herbs from {json_file_path}...")
    
    try:
        with open(json_file_path, 'r', encoding='utf-8') as f:
            herbs_data = json.load(f)
        
        logger.info(f"Found {len(herbs_data)} herbs to import")
        
        success_count = 0
        error_count = 0
        duplicate_count = 0
        
        with get_db_session() as db:
            # Get or create Traditional Chinese Medicine cultural system
            tcm_system = db.query(CulturalSystem).filter(
                CulturalSystem.name == "Traditional Chinese Medicine"
            ).first()
            
            if not tcm_system:
                tcm_system = CulturalSystem(
                    name="Traditional Chinese Medicine",
                    description="Ancient Chinese healing practices based on the concept of qi and the balance of yin and yang forces.",
                    origin_region="East Asia",
                    origin_country="China",
                    cultural_group="Chinese",
                    principles=[
                        "Yin-Yang Balance",
                        "Five Elements Theory", 
                        "Qi Energy Flow",
                        "Meridian System"
                    ],
                    practices=[
                        "Herbal Medicine",
                        "Acupuncture", 
                        "Cupping",
                        "Moxibustion"
                    ]
                )
                db.add(tcm_system)
                db.commit()
                db.refresh(tcm_system)
                logger.info("Created Traditional Chinese Medicine cultural system")
            
            for i, herb_data in enumerate(herbs_data):
                try:
                    if i % 50 == 0:
                        logger.info(f"Processing herb {i+1}/{len(herbs_data)}")
                    
                    # Create content hash for deduplication
                    content_str = f"{herb_data.get('name', '')}{herb_data.get('pharmaceutical_latin', '')}"
                    content_hash = hashlib.sha256(content_str.encode()).hexdigest()
                    
                    # Check if medicine already exists
                    existing_medicine = db.query(Medicine).filter(
                        Medicine.content_hash == content_hash
                    ).first()
                    
                    if existing_medicine:
                        duplicate_count += 1
                        continue
                    
                    # Clean up the data
                    name = herb_data.get('name', 'Unknown').strip()
                    pharmaceutical_latin = clean_concatenated_text(herb_data.get('pharmaceutical_latin', ''))
                    
                    # Clean common names
                    common_english = herb_data.get('common_english', [])
                    if common_english:
                        cleaned_common_names = clean_list_items(common_english)
                    else:
                        cleaned_common_names = []
                    
                    # Clean taste
                    taste = herb_data.get('taste', [])
                    if taste:
                        cleaned_taste = clean_list_items(taste)
                    else:
                        cleaned_taste = []
                    
                    # Clean entering meridians
                    meridians = herb_data.get('entering_meridians', [])
                    if meridians:
                        cleaned_meridians = clean_list_items(meridians)
                    else:
                        cleaned_meridians = []
                    
                    # Extract medicinal uses from actions_and_indications
                    medicinal_uses = []
                    if herb_data.get('actions_and_indications'):
                        for item in herb_data['actions_and_indications']:
                            if item.get('action'):
                                action = clean_concatenated_text(item['action'])
                                medicinal_uses.append(action)
                    
                    # Clean contraindications
                    contraindications = herb_data.get('contraindications', [])
                    cleaned_contraindications = [clean_concatenated_text(c) for c in contraindications if c]
                    
                    # Build enhanced description
                    description_parts = []
                    if herb_data.get('category'):
                        description_parts.append(f"Category: {herb_data['category']}")
                    if cleaned_taste:
                        description_parts.append(f"Taste: {', '.join(cleaned_taste)}")
                    if herb_data.get('temperature'):
                        description_parts.append(f"Temperature: {herb_data['temperature']}")
                    if cleaned_meridians:
                        description_parts.append(f"Entering Meridians: {', '.join(cleaned_meridians)}")
                    if herb_data.get('dosage'):
                        dosage_clean = clean_concatenated_text(herb_data['dosage'])
                        description_parts.append(f"Dosage: {dosage_clean}")
                    
                    description = '. '.join(description_parts)
                    
                    # Create Medicine record
                    medicine = Medicine(
                        name=name,
                        scientific_name=pharmaceutical_latin,
                        common_names=cleaned_common_names,
                        description=description,
                        source_url=herb_data.get('source_url', ''),
                        source_type='american_dragon',
                        source_reliability=0.85,  # High reliability for American Dragon
                        uses=medicinal_uses,
                        preparation_methods=[],  # Not provided in current data
                        parts_used=[],  # Not provided in current data
                        active_compounds=[],  # Not provided in current data
                        safety_warnings=cleaned_contraindications,
                        contraindications=cleaned_contraindications,
                        medicine_type='herb',
                        primary_system='traditional_chinese_medicine',
                        evidence_level='traditional',
                        content_hash=content_hash,
                        infobox_data={
                            'taste': cleaned_taste,
                            'temperature': herb_data.get('temperature', ''),
                            'entering_meridians': cleaned_meridians,
                            'dosage': clean_concatenated_text(herb_data.get('dosage', '')),
                            'category': herb_data.get('category', ''),
                            'actions_and_indications': herb_data.get('actions_and_indications', []),
                            'incompatibilities': herb_data.get('incompatibilities', []),
                            'herb_drug_interactions': herb_data.get('herb_drug_interactions', []),
                            'pharmaceutical_latin': pharmaceutical_latin,
                            'source': 'American Dragon'
                        }
                    )
                    
                    db.add(medicine)
                    db.flush()  # Get the ID
                    
                    # Associate with TCM cultural system
                    if tcm_system not in medicine.cultural_systems:
                        medicine.cultural_systems.append(tcm_system)
                    
                    # Create corresponding Plant record if we have botanical info
                    if pharmaceutical_latin:
                        # Check if plant already exists
                        existing_plant = db.query(Plant).filter(
                            Plant.scientific_name == pharmaceutical_latin
                        ).first()
                        
                        if not existing_plant:
                            plant = Plant(
                                common_name=name,
                                scientific_name=pharmaceutical_latin,
                                family='Unknown',  # Not provided in American Dragon data
                                description=description,
                                medicinal_uses=medicinal_uses,
                                parts_used=[],  # Not provided
                                active_compounds=[],  # Not provided
                                preparation_methods=[],  # Not provided
                                safety_warnings=cleaned_contraindications,
                                source_url=herb_data.get('source_url', ''),
                                content_hash=content_hash
                            )
                            db.add(plant)
                            db.flush()
                            
                            # Associate plant with medicine
                            medicine.plants.append(plant)
                    
                    success_count += 1
                    
                    # Commit every 50 records
                    if success_count % 50 == 0:
                        db.commit()
                        logger.info(f"Committed {success_count} herbs so far...")
                    
                except Exception as e:
                    logger.error(f"Error importing herb {herb_data.get('name', 'Unknown')}: {e}")
                    error_count += 1
                    continue
            
            # Final commit
            db.commit()
        
        logger.info(f"Import completed!")
        logger.info(f"✓ Successfully imported: {success_count}")
        logger.info(f"⚠ Duplicates skipped: {duplicate_count}")
        logger.info(f"❌ Errors: {error_count}")
        
        return True
        
    except Exception as e:
        logger.error(f"Error importing herbs: {e}")
        return False

def main():
    """Main function"""
    print("🌿 Importing American Dragon Herbs...")
    
    # Look for the JSON file
    json_file = 'american_dragon_herbs_complete.json'
    
    if not os.path.exists(json_file):
        print(f"❌ {json_file} not found!")
        return False
    
    # Check current database state
    with get_db_session() as db:
        medicine_count = db.query(Medicine).count()
        plant_count = db.query(Plant).count()
        system_count = db.query(CulturalSystem).count()
        
        print(f"📊 Current database state:")
        print(f"   Medicines: {medicine_count}")
        print(f"   Plants: {plant_count}")
        print(f"   Cultural Systems: {system_count}")
    
    # Import herbs
    success = import_american_dragon_herbs(json_file)
    
    if success:
        # Check final database state
        with get_db_session() as db:
            final_medicine_count = db.query(Medicine).count()
            final_plant_count = db.query(Plant).count()
            final_system_count = db.query(CulturalSystem).count()
            
            print(f"\n📊 Final database state:")
            print(f"   Medicines: {final_medicine_count} (+{final_medicine_count - medicine_count})")
            print(f"   Plants: {final_plant_count} (+{final_plant_count - plant_count})")
            print(f"   Cultural Systems: {final_system_count} (+{final_system_count - system_count})")
            
            # Show some examples
            tcm_medicines = db.query(Medicine).filter(
                Medicine.primary_system == 'traditional_chinese_medicine'
            ).limit(5).all()
            
            if tcm_medicines:
                print(f"\n🌿 Sample imported TCM herbs:")
                for med in tcm_medicines:
                    print(f"   • {med.name}")
                    if med.infobox_data and med.infobox_data.get('taste'):
                        print(f"     Taste: {', '.join(med.infobox_data['taste'])}")
        
        print("\n✅ Import completed successfully!")
        return True
    else:
        print("\n❌ Import failed!")
        return False

if __name__ == "__main__":
    main()
