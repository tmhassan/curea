from fastapi import APIRouter, Depends, HTTPException, Query, Path
from sqlalchemy.orm import Session
from sqlalchemy import func, or_
from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field
from app.database.connection import get_db_session
from app.database.models import Plant
from app.services.search_service import AdvancedSearchService
import logging

logger = logging.getLogger(__name__)

router = APIRouter()

# Pydantic models for request/response
class PlantResponse(BaseModel):
    id: int
    uuid: str
    common_name: str
    scientific_name: Optional[str] = None
    family: Optional[str] = None
    genus: Optional[str] = None
    species: Optional[str] = None
    description: Optional[str] = None
    synonyms: Optional[List[str]] = None
    local_names: Optional[List[str]] = None
    habitat: Optional[str] = None
    distribution: Optional[List[str]] = None
    medicinal_uses: Optional[List[str]] = None
    parts_used: Optional[List[str]] = None
    active_compounds: Optional[List[str]] = None
    preparation_methods: Optional[List[str]] = None
    toxicity_level: Optional[str] = None
    safety_warnings: Optional[List[str]] = None
    conservation_status: Optional[str] = None
    images: Optional[List[Dict]] = None
    
    class Config:
        from_attributes = True

class PlantSearchFilters(BaseModel):
    family: Optional[str] = None
    toxicity_level: Optional[str] = None
    has_medicinal_uses: Optional[bool] = None
    conservation_status: Optional[str] = None

@router.get("/", response_model=Dict[str, Any])
async def get_plants(
    skip: int = Query(0, ge=0, description="Number of records to skip"),
    limit: int = Query(20, ge=1, le=100, description="Number of records to return"),
    search: Optional[str] = Query(None, description="Search query for plant names or descriptions"),
    family: Optional[str] = Query(None, description="Filter by plant family"),
    toxicity_level: Optional[str] = Query(None, description="Filter by toxicity level"),
    has_medicinal_uses: Optional[bool] = Query(None, description="Filter plants with medicinal uses"),
    conservation_status: Optional[str] = Query(None, description="Filter by conservation status"),
    sort_by: Optional[str] = Query("common_name", description="Sort by: common_name, scientific_name, family"),
    db: Session = Depends(get_db_session)
):
    """Get plants with optional search and filtering."""
    try:
        # Build filters dictionary
        filters = {}
        if family:
            filters['family'] = family
        if toxicity_level:
            filters['toxicity_level'] = toxicity_level
        if has_medicinal_uses is not None:
            filters['has_medicinal_uses'] = has_medicinal_uses
        if conservation_status:
            filters['conservation_status'] = conservation_status
        
        if search:
            # Use advanced search service
            search_service = AdvancedSearchService(db)
            result = search_service.search_plants(search, filters, limit)
            return {
                "plants": result['results'],
                "total_count": result['total_count'],
                "returned_count": result['returned_count'],
                "skip": skip,
                "limit": limit,
                "search_query": search,
                "filters": filters
            }
        else:
            # Get plants without search
            query = db.query(Plant)
            
            # Apply filters
            if family:
                query = query.filter(func.lower(Plant.family).contains(family.lower()))
            if toxicity_level:
                query = query.filter(Plant.toxicity_level == toxicity_level)
            if has_medicinal_uses is not None:
                if has_medicinal_uses:
                    query = query.filter(Plant.medicinal_uses.isnot(None))
                else:
                    query = query.filter(Plant.medicinal_uses.is_(None))
            if conservation_status:
                query = query.filter(Plant.conservation_status == conservation_status)
            
            # Apply sorting
            if sort_by == "scientific_name":
                query = query.order_by(Plant.scientific_name)
            elif sort_by == "family":
                query = query.order_by(Plant.family)
            else:
                query = query.order_by(Plant.common_name)
            
            total_count = query.count()
            plants = query.offset(skip).limit(limit).all()
            
            return {
                "plants": [
                    {
                        "id": plant.id,
                        "uuid": plant.uuid,
                        "common_name": plant.common_name,
                        "scientific_name": plant.scientific_name,
                        "family": plant.family,
                        "description": plant.description[:300] + "..." if len(plant.description or "") > 300 else plant.description,
                        "medicinal_uses": plant.medicinal_uses[:5] if plant.medicinal_uses else [],  # Limit for list view
                        "parts_used": plant.parts_used,
                        "toxicity_level": plant.toxicity_level,
                        "conservation_status": plant.conservation_status,
                        "images": plant.images[:2] if plant.images else []  # Limit images for list view
                    }
                    for plant in plants
                ],
                "total_count": total_count,
                "returned_count": len(plants),
                "skip": skip,
                "limit": limit,
                "filters": filters,
                "sort_by": sort_by
            }
            
    except Exception as e:
        logger.error(f"Error in get_plants: {e}")
        raise HTTPException(status_code=500, detail="Error retrieving plants")

@router.get("/{plant_id}", response_model=PlantResponse)
async def get_plant(
    plant_id: int = Path(..., description="Plant ID"),
    db: Session = Depends(get_db_session)
):
    """Get detailed information about a specific plant."""
    try:
        plant = db.query(Plant).filter(Plant.id == plant_id).first()
        
        if not plant:
            raise HTTPException(status_code=404, detail="Plant not found")
        
        return plant
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error getting plant {plant_id}: {e}")
        raise HTTPException(status_code=500, detail="Error retrieving plant")

@router.get("/families/list")
async def get_plant_families(
    limit: int = Query(50, ge=1, le=100, description="Number of families to return"),
    db: Session = Depends(get_db_session)
):
    """Get list of all plant families with plant counts."""
    try:
        families = db.query(
            Plant.family, 
            func.count(Plant.id).label('plant_count')
        ).filter(
            Plant.family.isnot(None)
        ).group_by(
            Plant.family
        ).order_by(
            func.count(Plant.id).desc()
        ).limit(limit).all()
        
        return {
            "families": [
                {
                    "family_name": family,
                    "plant_count": count
                }
                for family, count in families
            ],
            "total_families": len(families)
        }
        
    except Exception as e:
        logger.error(f"Error getting plant families: {e}")
        raise HTTPException(status_code=500, detail="Error retrieving plant families")

@router.get("/toxicity/levels")
async def get_toxicity_levels(db: Session = Depends(get_db_session)):
    """Get all toxicity levels with plant counts."""
    try:
        levels = db.query(
            Plant.toxicity_level,
            func.count(Plant.id).label('plant_count')
        ).filter(
            Plant.toxicity_level.isnot(None)
        ).group_by(
            Plant.toxicity_level
        ).order_by(
            func.count(Plant.id).desc()
        ).all()
        
        return {
            "toxicity_levels": [
                {
                    "level": level,
                    "plant_count": count,
                    "description": get_toxicity_description(level)
                }
                for level, count in levels
            ]
        }
        
    except Exception as e:
        logger.error(f"Error getting toxicity levels: {e}")
        raise HTTPException(status_code=500, detail="Error retrieving toxicity levels")

@router.get("/{plant_id}/medicinal-uses")
async def get_plant_medicinal_uses(
    plant_id: int = Path(..., description="Plant ID"),
    db: Session = Depends(get_db_session)
):
    """Get detailed medicinal uses for a specific plant."""
    try:
        plant = db.query(Plant).filter(Plant.id == plant_id).first()
        
        if not plant:
            raise HTTPException(status_code=404, detail="Plant not found")
        
        return {
            "plant_id": plant_id,
            "plant_name": plant.common_name,
            "scientific_name": plant.scientific_name,
            "medicinal_uses": plant.medicinal_uses or [],
            "parts_used": plant.parts_used or [],
            "active_compounds": plant.active_compounds or [],
            "preparation_methods": plant.preparation_methods or [],
            "safety_warnings": plant.safety_warnings or [],
            "toxicity_level": plant.toxicity_level
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error getting medicinal uses for plant {plant_id}: {e}")
        raise HTTPException(status_code=500, detail="Error retrieving medicinal uses")

@router.get("/search/by-use/{use}")
async def search_plants_by_use(
    use: str = Path(..., description="Medicinal use to search for"),
    limit: int = Query(20, ge=1, le=50, description="Number of results to return"),
    db: Session = Depends(get_db_session)
):
    """Search for plants by specific medicinal use."""
    try:
        if len(use.strip()) < 3:
            raise HTTPException(status_code=400, detail="Use query must be at least 3 characters long")
        
        # Search in medicinal_uses array field
        plants = db.query(Plant).all()  # Get all plants and filter in Python due to JSON field complexity
        
        matching_plants = []
        for plant in plants:
            if plant.medicinal_uses:
                for medicinal_use in plant.medicinal_uses:
                    if isinstance(medicinal_use, str) and use.lower() in medicinal_use.lower():
                        matching_plants.append({
                            "id": plant.id,
                            "common_name": plant.common_name,
                            "scientific_name": plant.scientific_name,
                            "family": plant.family,
                            "matched_use": medicinal_use,
                            "all_uses": plant.medicinal_uses,
                            "parts_used": plant.parts_used,
                            "safety_warnings": plant.safety_warnings
                        })
                        break  # Avoid duplicate entries for same plant
        
        # Sort by relevance (plants with more matching uses first)
        matching_plants = matching_plants[:limit]
        
        return {
            "search_use": use,
            "matching_plants": matching_plants,
            "count": len(matching_plants)
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error searching plants by use '{use}': {e}")
        raise HTTPException(status_code=500, detail="Error searching plants by use")

@router.get("/conservation/status")
async def get_conservation_status_summary(db: Session = Depends(get_db_session)):
    """Get conservation status summary for all plants."""
    try:
        status_summary = db.query(
            Plant.conservation_status,
            func.count(Plant.id).label('plant_count')
        ).filter(
            Plant.conservation_status.isnot(None)
        ).group_by(
            Plant.conservation_status
        ).order_by(
            func.count(Plant.id).desc()
        ).all()
        
        return {
            "conservation_summary": [
                {
                    "status": status,
                    "plant_count": count,
                    "description": get_conservation_description(status)
                }
                for status, count in status_summary
            ],
            "total_plants_with_status": sum(count for _, count in status_summary)
        }
        
    except Exception as e:
        logger.error(f"Error getting conservation status summary: {e}")
        raise HTTPException(status_code=500, detail="Error retrieving conservation status")

# Helper functions
def get_toxicity_description(level: str) -> str:
    """Get description for toxicity level."""
    descriptions = {
        "low": "Generally safe when used appropriately",
        "moderate": "Use with caution, potential for mild adverse effects",
        "high": "Potentially dangerous, requires expert guidance",
        "unknown": "Toxicity level not well established"
    }
    return descriptions.get(level.lower() if level else "", "No description available")

def get_conservation_description(status: str) -> str:
    """Get description for conservation status."""
    descriptions = {
        "least_concern": "Species is widespread and abundant",
        "near_threatened": "Species may become threatened in the near future",
        "vulnerable": "Species faces a high risk of extinction in the wild",
        "endangered": "Species faces a very high risk of extinction",
        "critically_endangered": "Species faces an extremely high risk of extinction",
        "extinct": "No known individuals remaining",
        "data_deficient": "Insufficient data to assess conservation status"
    }
    return descriptions.get(status.lower() if status else "", "No description available")
