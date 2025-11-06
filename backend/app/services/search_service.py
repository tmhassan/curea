from sqlalchemy.orm import Session
from sqlalchemy import func, or_, and_, text
from typing import List, Dict, Optional, Tuple
from app.database.models import Medicine, Plant, Symptom, CulturalSystem
from fuzzywuzzy import fuzz, process
import re
import logging

logger = logging.getLogger(__name__)

class AdvancedSearchService:
    def __init__(self, db: Session):
        self.db = db
        self.similarity_threshold = 70
        self.max_results = 50
    
    def search_medicines_by_symptoms(
        self, 
        symptoms: List[str], 
        cultural_system: Optional[str] = None,
        limit: int = 20
    ) -> List[Dict]:
        """Advanced symptom-based medicine search with scoring."""
        results = []
        
        # Get all medicines
        query = self.db.query(Medicine)
        
        # Filter by cultural system if specified
        if cultural_system:
            query = query.filter(
                func.lower(Medicine.primary_system).contains(cultural_system.lower())
            )
        
        medicines = query.all()
        
        for medicine in medicines:
            medicine_score = 0
            matched_symptoms = []
            matched_uses = []
            
            # Check uses field
            uses = medicine.uses or []
            for use in uses:
                if isinstance(use, str):
                    for symptom in symptoms:
                        similarity = fuzz.partial_ratio(symptom.lower(), use.lower())
                        if similarity > self.similarity_threshold:
                            medicine_score += similarity
                            matched_symptoms.append(symptom)
                            matched_uses.append(use)
            
            # Check description for symptom mentions
            if medicine.description:
                for symptom in symptoms:
                    if symptom.lower() in medicine.description.lower():
                        medicine_score += 50
                        if symptom not in matched_symptoms:
                            matched_symptoms.append(symptom)
            
            # If medicine matches any symptoms, add to results
            if medicine_score > 0:
                results.append({
                    'medicine': {
                        'id': medicine.id,
                        'uuid': medicine.uuid,
                        'name': medicine.name,
                        'scientific_name': medicine.scientific_name,
                        'description': medicine.description[:500] + "..." if len(medicine.description or "") > 500 else medicine.description,
                        'uses': medicine.uses,
                        'preparation_methods': medicine.preparation_methods,
                        'parts_used': medicine.parts_used,
                        'safety_warnings': medicine.safety_warnings,
                        'contraindications': medicine.contraindications,
                        'primary_system': medicine.primary_system,
                        'evidence_level': medicine.evidence_level,
                        'source_reliability': medicine.source_reliability,
                        'images': medicine.images[:3] if medicine.images else []  # Limit images
                    },
                    'match_info': {
                        'matched_symptoms': list(set(matched_symptoms)),
                        'matched_uses': list(set(matched_uses)),
                        'total_score': medicine_score,
                        'relevance_score': min(100, medicine_score / len(symptoms))
                    }
                })
        
        # Sort by total score and return top results
        results.sort(key=lambda x: x['match_info']['total_score'], reverse=True)
        return results[:limit]
    
    def search_medicines(
        self, 
        query: str, 
        filters: Optional[Dict] = None,
        limit: int = 20
    ) -> Dict:
        """Comprehensive medicine search with filters."""
        
        # Base query
        db_query = self.db.query(Medicine)
        
        # Apply filters
        if filters:
            if filters.get('cultural_system'):
                db_query = db_query.filter(
                    func.lower(Medicine.primary_system).contains(filters['cultural_system'].lower())
                )
            
            if filters.get('evidence_level'):
                db_query = db_query.filter(Medicine.evidence_level == filters['evidence_level'])
            
            if filters.get('has_safety_warnings'):
                if filters['has_safety_warnings']:
                    db_query = db_query.filter(Medicine.safety_warnings.isnot(None))
                else:
                    db_query = db_query.filter(Medicine.safety_warnings.is_(None))
        
        # Text search
        if query:
            search_filter = or_(
                func.lower(Medicine.name).contains(query.lower()),
                func.lower(Medicine.scientific_name).contains(query.lower()),
                func.lower(Medicine.description).contains(query.lower())
            )
            db_query = db_query.filter(search_filter)
        
        # Get total count before limiting
        total_count = db_query.count()
        
        # Apply limit and get results
        medicines = db_query.limit(limit).all()
        
        # Format results
        formatted_results = []
        for medicine in medicines:
            formatted_results.append({
                'id': medicine.id,
                'uuid': medicine.uuid,
                'name': medicine.name,
                'scientific_name': medicine.scientific_name,
                'description': medicine.description[:300] + "..." if len(medicine.description or "") > 300 else medicine.description,
                'uses': medicine.uses,
                'preparation_methods': medicine.preparation_methods,
                'safety_warnings': medicine.safety_warnings,
                'primary_system': medicine.primary_system,
                'evidence_level': medicine.evidence_level,
                'source_reliability': medicine.source_reliability,
                'images': medicine.images[:2] if medicine.images else []
            })
        
        return {
            'results': formatted_results,
            'total_count': total_count,
            'returned_count': len(formatted_results),
            'query': query,
            'filters': filters
        }
    
    def search_plants(
        self, 
        query: str, 
        filters: Optional[Dict] = None,
        limit: int = 20
    ) -> Dict:
        """Advanced plant search with botanical information."""
        
        db_query = self.db.query(Plant)
        
        # Apply filters
        if filters:
            if filters.get('family'):
                db_query = db_query.filter(
                    func.lower(Plant.family).contains(filters['family'].lower())
                )
            
            if filters.get('has_medicinal_uses'):
                db_query = db_query.filter(Plant.medicinal_uses.isnot(None))
            
            if filters.get('toxicity_level'):
                db_query = db_query.filter(Plant.toxicity_level == filters['toxicity_level'])
        
        # Text search
        if query:
            search_filter = or_(
                func.lower(Plant.common_name).contains(query.lower()),
                func.lower(Plant.scientific_name).contains(query.lower()),
                func.lower(Plant.description).contains(query.lower()),
                func.lower(Plant.family).contains(query.lower())
            )
            db_query = db_query.filter(search_filter)
        
        total_count = db_query.count()
        plants = db_query.limit(limit).all()
        
        formatted_results = []
        for plant in plants:
            formatted_results.append({
                'id': plant.id,
                'uuid': plant.uuid,
                'common_name': plant.common_name,
                'scientific_name': plant.scientific_name,
                'family': plant.family,
                'description': plant.description[:300] + "..." if len(plant.description or "") > 300 else plant.description,
                'medicinal_uses': plant.medicinal_uses,
                'parts_used': plant.parts_used,
                'active_compounds': plant.active_compounds,
                'safety_warnings': plant.safety_warnings,
                'toxicity_level': plant.toxicity_level,
                'habitat': plant.habitat,
                'images': plant.images[:2] if plant.images else []
            })
        
        return {
            'results': formatted_results,
            'total_count': total_count,
            'returned_count': len(formatted_results),
            'query': query,
            'filters': filters
        }
    
    def get_medicines_by_system(self, system_name: str, limit: int = 50) -> List[Dict]:
        """Get medicines from a specific traditional medicine system."""
        medicines = self.db.query(Medicine).filter(
            func.lower(Medicine.primary_system).contains(system_name.lower())
        ).limit(limit).all()
        
        return [
            {
                'id': medicine.id,
                'name': medicine.name,
                'scientific_name': medicine.scientific_name,
                'description': medicine.description[:200] + "..." if len(medicine.description or "") > 200 else medicine.description,
                'uses': medicine.uses,
                'primary_system': medicine.primary_system,
                'evidence_level': medicine.evidence_level
            }
            for medicine in medicines
        ]
    
    def fuzzy_search_symptoms(self, query: str, limit: int = 10) -> List[Dict]:
        """Fuzzy search for symptoms with suggestions."""
        symptoms = self.db.query(Symptom).all()
        symptom_names = [symptom.name for symptom in symptoms]
        
        # Use fuzzy matching to find similar symptoms
        matches = process.extract(query, symptom_names, limit=limit, scorer=fuzz.partial_ratio)
        
        results = []
        for match_name, score in matches:
            if score > 60:  # Only include good matches
                symptom = next(s for s in symptoms if s.name == match_name)
                results.append({
                    'symptom': {
                        'id': symptom.id,
                        'name': symptom.name,
                        'description': symptom.description,
                        'category': symptom.category
                    },
                    'similarity_score': score
                })
        
        return results
    
    def get_related_medicines(self, medicine_id: int, limit: int = 10) -> List[Dict]:
        """Find medicines related to a given medicine based on uses and cultural system."""
        
        # Get the reference medicine
        reference = self.db.query(Medicine).filter(Medicine.id == medicine_id).first()
        if not reference:
            return []
        
        # Find medicines with similar uses or from same cultural system
        related_medicines = self.db.query(Medicine).filter(
            and_(
                Medicine.id != medicine_id,
                or_(
                    Medicine.primary_system == reference.primary_system,
                    # You could add more sophisticated similarity matching here
                )
            )
        ).limit(limit).all()
        
        return [
            {
                'id': medicine.id,
                'name': medicine.name,
                'scientific_name': medicine.scientific_name,
                'primary_system': medicine.primary_system,
                'uses': medicine.uses[:3] if medicine.uses else [],  # Limit uses shown
                'relation_reason': 'Same cultural system' if medicine.primary_system == reference.primary_system else 'Similar uses'
            }
            for medicine in related_medicines
        ]
