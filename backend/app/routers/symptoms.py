from fastapi import APIRouter, Depends, HTTPException, Query, Path
from sqlalchemy.orm import Session
from sqlalchemy import func, or_
from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field
from app.database.connection import get_db_session
from app.database.models import Symptom, Medicine
from app.services.search_service import AdvancedSearchService
import logging

logger = logging.getLogger(__name__)

router = APIRouter()

# Pydantic models
class SymptomResponse(BaseModel):
    id: int
    uuid: str
    name: str
    description: Optional[str] = None
    category: Optional[str] = None
    subcategory: Optional[str] = None
    severity_levels: Optional[List[str]] = None
    synonyms: Optional[List[str]] = None
    related_terms: Optional[List[str]] = None
    body_systems: Optional[List[str]] = None
    frequency: Optional[float] = None
    urgency_level: Optional[str] = None
    
    class Config:
        from_attributes = True

class SymptomSearchRequest(BaseModel):
    query: str = Field(..., min_length=2, description="Search query")
    category: Optional[str] = None
    urgency_level: Optional[str] = None

@router.get("/", response_model=Dict[str, Any])
async def get_symptoms(
    skip: int = Query(0, ge=0, description="Number of records to skip"),
    limit: int = Query(50, ge=1, le=100, description="Number of records to return"),
    category: Optional[str] = Query(None, description="Filter by symptom category"),
    urgency_level: Optional[str] = Query(None, description="Filter by urgency level"),
    search: Optional[str] = Query(None, description="Search symptoms by name or description"),
    sort_by: Optional[str] = Query("name", description="Sort by: name, category, frequency"),
    db: Session = Depends(get_db_session)
):
    """Get all symptoms with optional filtering and search."""
    try:
        query_builder = db.query(Symptom)
        
        # Apply filters
        if category:
            query_builder = query_builder.filter(func.lower(Symptom.category) == category.lower())
        
        if urgency_level:
            query_builder = query_builder.filter(Symptom.urgency_level == urgency_level)
        
        if search:
            search_filter = or_(
                func.lower(Symptom.name).contains(search.lower()),
                func.lower(Symptom.description).contains(search.lower())
            )
            query_builder = query_builder.filter(search_filter)
        
        # Apply sorting
        if sort_by == "category":
            query_builder = query_builder.order_by(Symptom.category, Symptom.name)
        elif sort_by == "frequency":
            query_builder = query_builder.order_by(Symptom.frequency.desc().nullslast())
        else:
            query_builder = query_builder.order_by(Symptom.name)
        
        total_count = query_builder.count()
        symptoms = query_builder.offset(skip).limit(limit).all()
        
        return {
            "symptoms": [
                {
                    "id": symptom.id,
                    "uuid": symptom.uuid,
                    "name": symptom.name,
                    "description": symptom.description,
                    "category": symptom.category,
                    "subcategory": symptom.subcategory,
                    "urgency_level": symptom.urgency_level,
                    "frequency": symptom.frequency,
                    "synonyms": symptom.synonyms,
                    "body_systems": symptom.body_systems
                }
                for symptom in symptoms
            ],
            "total_count": total_count,
            "returned_count": len(symptoms),
            "skip": skip,
            "limit": limit,
            "filters": {
                "category": category,
                "urgency_level": urgency_level,
                "search": search
            },
            "sort_by": sort_by
        }
        
    except Exception as e:
        logger.error(f"Error in get_symptoms: {e}")
        raise HTTPException(status_code=500, detail="Error retrieving symptoms")

@router.get("/{symptom_id}", response_model=SymptomResponse)
async def get_symptom(
    symptom_id: int = Path(..., description="Symptom ID"),
    db: Session = Depends(get_db_session)
):
    """Get detailed information about a specific symptom."""
    try:
        symptom = db.query(Symptom).filter(Symptom.id == symptom_id).first()
        
        if not symptom:
            raise HTTPException(status_code=404, detail="Symptom not found")
        
        return symptom
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error getting symptom {symptom_id}: {e}")
        raise HTTPException(status_code=500, detail="Error retrieving symptom")

@router.get("/categories/list")
async def get_symptom_categories(db: Session = Depends(get_db_session)):
    """Get all symptom categories with counts."""
    try:
        categories = db.query(
            Symptom.category,
            func.count(Symptom.id).label('symptom_count')
        ).filter(
            Symptom.category.isnot(None)
        ).group_by(
            Symptom.category
        ).order_by(
            func.count(Symptom.id).desc()
        ).all()
        
        return {
            "categories": [
                {
                    "category_name": category,
                    "symptom_count": count,
                    "description": get_category_description(category)
                }
                for category, count in categories
            ],
            "total_categories": len(categories)
        }
        
    except Exception as e:
        logger.error(f"Error getting symptom categories: {e}")
        raise HTTPException(status_code=500, detail="Error retrieving symptom categories")

@router.get("/urgency/levels")
async def get_urgency_levels(db: Session = Depends(get_db_session)):
    """Get all urgency levels with symptom counts."""
    try:
        levels = db.query(
            Symptom.urgency_level,
            func.count(Symptom.id).label('symptom_count')
        ).filter(
            Symptom.urgency_level.isnot(None)
        ).group_by(
            Symptom.urgency_level
        ).order_by(
            func.count(Symptom.id).desc()
        ).all()
        
        return {
            "urgency_levels": [
                {
                    "level": level,
                    "symptom_count": count,
                    "description": get_urgency_description(level)
                }
                for level, count in levels
            ]
        }
        
    except Exception as e:
        logger.error(f"Error getting urgency levels: {e}")
        raise HTTPException(status_code=500, detail="Error retrieving urgency levels")

@router.get("/{symptom_id}/medicines")
async def get_medicines_for_symptom(
    symptom_id: int = Path(..., description="Symptom ID"),
    limit: int = Query(20, ge=1, le=50, description="Number of medicines to return"),
    cultural_system: Optional[str] = Query(None, description="Filter by cultural system"),
    db: Session = Depends(get_db_session)
):
    """Get medicines that treat a specific symptom."""
    try:
        # Check if symptom exists
        symptom = db.query(Symptom).filter(Symptom.id == symptom_id).first()
        if not symptom:
            raise HTTPException(status_code=404, detail="Symptom not found")
        
        # Use search service to find medicines for this symptom
        search_service = AdvancedSearchService(db)
        medicines = search_service.search_medicines_by_symptoms(
            [symptom.name],
            cultural_system,
            limit
        )
        
        return {
            "symptom": {
                "id": symptom.id,
                "name": symptom.name,
                "category": symptom.category
            },
            "medicines": medicines,
            "count": len(medicines),
            "cultural_system_filter": cultural_system
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error getting medicines for symptom {symptom_id}: {e}")
        raise HTTPException(status_code=500, detail="Error retrieving medicines for symptom")

@router.get("/search/suggest/{partial}")
async def suggest_symptoms(
    partial: str = Path(..., min_length=2, description="Partial symptom name"),
    limit: int = Query(10, ge=1, le=20, description="Number of suggestions to return"),
    db: Session = Depends(get_db_session)
):
    """Get symptom suggestions based on partial input."""
    try:
        search_service = AdvancedSearchService(db)
        suggestions = search_service.fuzzy_search_symptoms(partial, limit)
        
        return {
            "partial_input": partial,
            "suggestions": suggestions,
            "count": len(suggestions)
        }
        
    except Exception as e:
        logger.error(f"Error getting symptom suggestions for '{partial}': {e}")
        raise HTTPException(status_code=500, detail="Error getting symptom suggestions")

@router.get("/category/{category_name}")
async def get_symptoms_by_category(
    category_name: str = Path(..., description="Category name"),
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=50),
    db: Session = Depends(get_db_session)
):
    """Get all symptoms in a specific category."""
    try:
        symptoms = db.query(Symptom).filter(
            func.lower(Symptom.category) == category_name.lower()
        ).offset(skip).limit(limit).all()
        
        total_count = db.query(Symptom).filter(
            func.lower(Symptom.category) == category_name.lower()
        ).count()
        
        if not symptoms:
            raise HTTPException(status_code=404, detail=f"No symptoms found in category '{category_name}'")
        
        return {
            "category": category_name,
            "symptoms": [
                {
                    "id": symptom.id,
                    "name": symptom.name,
                    "description": symptom.description,
                    "subcategory": symptom.subcategory,
                    "urgency_level": symptom.urgency_level,
                    "frequency": symptom.frequency
                }
                for symptom in symptoms
            ],
            "total_count": total_count,
            "returned_count": len(symptoms)
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error getting symptoms for category '{category_name}': {e}")
        raise HTTPException(status_code=500, detail="Error retrieving symptoms by category")

@router.post("/search")
async def search_symptoms(
    request: SymptomSearchRequest,
    limit: int = Query(20, ge=1, le=50),
    db: Session = Depends(get_db_session)
):
    """Advanced symptom search with filters."""
    try:
        query_builder = db.query(Symptom)
        
        # Text search
        search_filter = or_(
            func.lower(Symptom.name).contains(request.query.lower()),
            func.lower(Symptom.description).contains(request.query.lower())
        )
        query_builder = query_builder.filter(search_filter)
        
        # Apply filters
        if request.category:
            query_builder = query_builder.filter(
                func.lower(Symptom.category) == request.category.lower()
            )
        
        if request.urgency_level:
            query_builder = query_builder.filter(Symptom.urgency_level == request.urgency_level)
        
        symptoms = query_builder.limit(limit).all()
        total_count = query_builder.count()
        
        return {
            "search_query": request.query,
            "filters": {
                "category": request.category,
                "urgency_level": request.urgency_level
            },
            "symptoms": [
                {
                    "id": symptom.id,
                    "name": symptom.name,
                    "description": symptom.description,
                    "category": symptom.category,
                    "urgency_level": symptom.urgency_level,
                    "synonyms": symptom.synonyms
                }
                for symptom in symptoms
            ],
            "total_count": total_count,
            "returned_count": len(symptoms)
        }
        
    except Exception as e:
        logger.error(f"Error in symptom search: {e}")
        raise HTTPException(status_code=500, detail="Error performing symptom search")

# Helper functions
def get_category_description(category: str) -> str:
    """Get description for symptom category."""
    descriptions = {
        "respiratory": "Symptoms affecting the respiratory system (lungs, airways)",
        "digestive": "Symptoms affecting the digestive system (stomach, intestines)",
        "pain": "Various types of pain and discomfort",
        "skin": "Symptoms affecting the skin and external tissues",
        "cardiovascular": "Symptoms affecting the heart and blood vessels",
        "neurological": "Symptoms affecting the nervous system",
        "immune": "Symptoms related to immune system responses",
        "general": "General symptoms not specific to one body system"
    }
    return descriptions.get(category.lower() if category else "", "No description available")

def get_urgency_description(level: str) -> str:
    """Get description for urgency level."""
    descriptions = {
        "low": "Generally not urgent, can be managed with home care",
        "medium": "May require medical attention if persistent",
        "high": "Should seek medical attention promptly",
        "emergency": "Requires immediate medical attention"
    }
    return descriptions.get(level.lower() if level else "", "No description available")
