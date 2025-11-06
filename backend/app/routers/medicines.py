from fastapi import APIRouter, Depends, HTTPException, Query, Path
from sqlalchemy.orm import Session
from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field
from app.database.connection import get_db_session
from app.database.models import Medicine
from app.services.search_service import AdvancedSearchService
import logging

logger = logging.getLogger(__name__)

router = APIRouter()

# Pydantic models for request/response
class MedicineResponse(BaseModel):
    id: int
    uuid: str
    name: str
    scientific_name: Optional[str] = None
    description: Optional[str] = None
    uses: Optional[List[str]] = None
    preparation_methods: Optional[List[str]] = None
    parts_used: Optional[List[str]] = None
    active_compounds: Optional[List[str]] = None
    safety_warnings: Optional[List[str]] = None
    contraindications: Optional[List[str]] = None
    primary_system: Optional[str] = None
    evidence_level: Optional[str] = None
    source_reliability: Optional[float] = None
    images: Optional[List[Dict]] = None
    
    class Config:
        from_attributes = True

class MedicineSearchFilters(BaseModel):
    cultural_system: Optional[str] = None
    evidence_level: Optional[str] = None
    has_safety_warnings: Optional[bool] = None

@router.get("/", response_model=Dict[str, Any])
async def get_medicines(
    skip: int = Query(0, ge=0, description="Number of records to skip"),
    limit: int = Query(20, ge=1, le=100, description="Number of records to return"),
    search: Optional[str] = Query(None, description="Search query"),
    cultural_system: Optional[str] = Query(None, description="Filter by cultural system"),
    evidence_level: Optional[str] = Query(None, description="Filter by evidence level"),
    has_safety_warnings: Optional[bool] = Query(None, description="Filter by safety warnings presence"),
    db: Session = Depends(get_db_session)
):
    """Get medicines with optional search and filtering."""
    try:
        search_service = AdvancedSearchService(db)
        
        filters = {}
        if cultural_system:
            filters['cultural_system'] = cultural_system
        if evidence_level:
            filters['evidence_level'] = evidence_level
        if has_safety_warnings is not None:
            filters['has_safety_warnings'] = has_safety_warnings
        
        if search:
            result = search_service.search_medicines(search, filters, limit)
            return {
                "medicines": result['results'],
                "total_count": result['total_count'],
                "returned_count": result['returned_count'],
                "skip": skip,
                "limit": limit,
                "search_query": search,
                "filters": filters
            }
        else:
            # Get medicines without search
            query = db.query(Medicine)
            
            # Apply filters
            if cultural_system:
                query = query.filter(Medicine.primary_system.ilike(f"%{cultural_system}%"))
            if evidence_level:
                query = query.filter(Medicine.evidence_level == evidence_level)
            if has_safety_warnings is not None:
                if has_safety_warnings:
                    query = query.filter(Medicine.safety_warnings.isnot(None))
                else:
                    query = query.filter(Medicine.safety_warnings.is_(None))
            
            total_count = query.count()
            medicines = query.offset(skip).limit(limit).all()
            
            return {
                "medicines": [
                    {
                        "id": med.id,
                        "uuid": med.uuid,
                        "name": med.name,
                        "scientific_name": med.scientific_name,
                        "description": med.description[:300] + "..." if len(med.description or "") > 300 else med.description,
                        "uses": med.uses,
                        "primary_system": med.primary_system,
                        "evidence_level": med.evidence_level,
                        "source_reliability": med.source_reliability
                    }
                    for med in medicines
                ],
                "total_count": total_count,
                "returned_count": len(medicines),
                "skip": skip,
                "limit": limit,
                "filters": filters
            }
            
    except Exception as e:
        logger.error(f"Error in get_medicines: {e}")
        raise HTTPException(status_code=500, detail="Error retrieving medicines")

@router.get("/{medicine_id}", response_model=MedicineResponse)
async def get_medicine(
    medicine_id: int = Path(..., description="Medicine ID"),
    db: Session = Depends(get_db_session)
):
    """Get detailed information about a specific medicine."""
    try:
        medicine = db.query(Medicine).filter(Medicine.id == medicine_id).first()
        
        if not medicine:
            raise HTTPException(status_code=404, detail="Medicine not found")
        
        return medicine
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error getting medicine {medicine_id}: {e}")
        raise HTTPException(status_code=500, detail="Error retrieving medicine")

@router.get("/{medicine_id}/related")
async def get_related_medicines(
    medicine_id: int = Path(..., description="Medicine ID"),
    limit: int = Query(10, ge=1, le=20, description="Number of related medicines to return"),
    db: Session = Depends(get_db_session)
):
    """Get medicines related to the specified medicine."""
    try:
        # Check if medicine exists
        medicine = db.query(Medicine).filter(Medicine.id == medicine_id).first()
        if not medicine:
            raise HTTPException(status_code=404, detail="Medicine not found")
        
        search_service = AdvancedSearchService(db)
        related = search_service.get_related_medicines(medicine_id, limit)
        
        return {
            "medicine_id": medicine_id,
            "medicine_name": medicine.name,
            "related_medicines": related,
            "count": len(related)
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error getting related medicines for {medicine_id}: {e}")
        raise HTTPException(status_code=500, detail="Error retrieving related medicines")

@router.get("/systems/{system_name}")
async def get_medicines_by_system(
    system_name: str = Path(..., description="Cultural system name"),
    limit: int = Query(50, ge=1, le=100, description="Number of medicines to return"),
    db: Session = Depends(get_db_session)
):
    """Get medicines from a specific traditional medicine system."""
    try:
        search_service = AdvancedSearchService(db)
        medicines = search_service.get_medicines_by_system(system_name, limit)
        
        return {
            "system_name": system_name,
            "medicines": medicines,
            "count": len(medicines)
        }
        
    except Exception as e:
        logger.error(f"Error getting medicines for system {system_name}: {e}")
        raise HTTPException(status_code=500, detail="Error retrieving medicines by system")

@router.get("/symptoms/search")
async def search_medicines_by_symptoms(
    symptoms: str = Query(..., description="Comma-separated list of symptoms"),
    cultural_system: Optional[str] = Query(None, description="Preferred cultural system"),
    limit: int = Query(20, ge=1, le=50, description="Number of results to return"),
    db: Session = Depends(get_db_session)
):
    """Search for medicines that treat specific symptoms."""
    try:
        # Parse symptoms
        symptom_list = [s.strip() for s in symptoms.split(',') if s.strip()]
        
        if not symptom_list:
            raise HTTPException(status_code=400, detail="At least one symptom must be provided")
        
        search_service = AdvancedSearchService(db)
        results = search_service.search_medicines_by_symptoms(
            symptom_list, 
            cultural_system, 
            limit
        )
        
        return {
            "symptoms": symptom_list,
            "cultural_system": cultural_system,
            "results": results,
            "count": len(results)
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error searching medicines by symptoms: {e}")
        raise HTTPException(status_code=500, detail="Error searching medicines by symptoms")
