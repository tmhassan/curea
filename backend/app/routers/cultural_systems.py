from fastapi import APIRouter, Depends, HTTPException, Query, Path
from sqlalchemy.orm import Session
from sqlalchemy import func, or_
from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field
from app.database.connection import get_db_session
from app.database.models import CulturalSystem, Medicine
from app.services.search_service import AdvancedSearchService
import logging

logger = logging.getLogger(__name__)

router = APIRouter()

# Pydantic models
class CulturalSystemResponse(BaseModel):
    id: int
    uuid: str
    name: str
    description: Optional[str] = None
    full_content: Optional[str] = None
    origin_region: Optional[str] = None
    origin_country: Optional[str] = None
    cultural_group: Optional[str] = None
    principles: Optional[List[str]] = None
    practices: Optional[List[str]] = None
    diagnostic_methods: Optional[List[str]] = None
    treatment_approaches: Optional[List[str]] = None
    historical_period: Optional[str] = None
    key_texts: Optional[List[str]] = None
    notable_practitioners: Optional[List[str]] = None
    source_url: Optional[str] = None
    images: Optional[List[Dict]] = None
    
    class Config:
        from_attributes = True

class SystemSearchFilters(BaseModel):
    origin_region: Optional[str] = None
    cultural_group: Optional[str] = None
    historical_period: Optional[str] = None

@router.get("/", response_model=Dict[str, Any])
async def get_cultural_systems(
    skip: int = Query(0, ge=0, description="Number of records to skip"),
    limit: int = Query(50, ge=1, le=100, description="Number of records to return"),
    search: Optional[str] = Query(None, description="Search systems by name or description"),
    origin_region: Optional[str] = Query(None, description="Filter by origin region"),
    cultural_group: Optional[str] = Query(None, description="Filter by cultural group"),
    sort_by: Optional[str] = Query("name", description="Sort by: name, origin_region"),
    db: Session = Depends(get_db_session)
):
    """Get all cultural systems with optional filtering and search."""
    try:
        query_builder = db.query(CulturalSystem)
        
        # Apply search
        if search:
            search_filter = or_(
                func.lower(CulturalSystem.name).contains(search.lower()),
                func.lower(CulturalSystem.description).contains(search.lower()),
                func.lower(CulturalSystem.origin_region).contains(search.lower())
            )
            query_builder = query_builder.filter(search_filter)
        
        # Apply filters
        if origin_region:
            query_builder = query_builder.filter(
                func.lower(CulturalSystem.origin_region).contains(origin_region.lower())
            )
        
        if cultural_group:
            query_builder = query_builder.filter(
                func.lower(CulturalSystem.cultural_group).contains(cultural_group.lower())
            )
        
        # Apply sorting
        if sort_by == "origin_region":
            query_builder = query_builder.order_by(CulturalSystem.origin_region, CulturalSystem.name)
        else:
            query_builder = query_builder.order_by(CulturalSystem.name)
        
        total_count = query_builder.count()
        systems = query_builder.offset(skip).limit(limit).all()
        
        return {
            "cultural_systems": [
                {
                    "id": system.id,
                    "uuid": system.uuid,
                    "name": system.name,
                    "description": system.description[:400] + "..." if len(system.description or "") > 400 else system.description,
                    "origin_region": system.origin_region,
                    "origin_country": system.origin_country,
                    "cultural_group": system.cultural_group,
                    "principles": system.principles[:5] if system.principles else [],  # Limit for list view
                    "practices": system.practices[:5] if system.practices else [],
                    "historical_period": system.historical_period,
                    "images": system.images[:2] if system.images else []
                }
                for system in systems
            ],
            "total_count": total_count,
            "returned_count": len(systems),
            "skip": skip,
            "limit": limit,
            "filters": {
                "search": search,
                "origin_region": origin_region,
                "cultural_group": cultural_group
            },
            "sort_by": sort_by
        }
        
    except Exception as e:
        logger.error(f"Error in get_cultural_systems: {e}")
        raise HTTPException(status_code=500, detail="Error retrieving cultural systems")

@router.get("/{system_id}", response_model=CulturalSystemResponse)
async def get_cultural_system(
    system_id: int = Path(..., description="Cultural system ID"),
    db: Session = Depends(get_db_session)
):
    """Get detailed information about a specific cultural system."""
    try:
        system = db.query(CulturalSystem).filter(CulturalSystem.id == system_id).first()
        
        if not system:
            raise HTTPException(status_code=404, detail="Cultural system not found")
        
        return system
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error getting cultural system {system_id}: {e}")
        raise HTTPException(status_code=500, detail="Error retrieving cultural system")

@router.get("/regions/list")
async def get_origin_regions(db: Session = Depends(get_db_session)):
    """Get all origin regions with system counts."""
    try:
        regions = db.query(
            CulturalSystem.origin_region,
            func.count(CulturalSystem.id).label('system_count')
        ).filter(
            CulturalSystem.origin_region.isnot(None)
        ).group_by(
            CulturalSystem.origin_region
        ).order_by(
            func.count(CulturalSystem.id).desc()
        ).all()
        
        return {
            "regions": [
                {
                    "region_name": region,
                    "system_count": count,
                    "description": get_region_description(region)
                }
                for region, count in regions
            ],
            "total_regions": len(regions)
        }
        
    except Exception as e:
        logger.error(f"Error getting origin regions: {e}")
        raise HTTPException(status_code=500, detail="Error retrieving origin regions")

@router.get("/{system_id}/medicines")
async def get_medicines_by_system(
    system_id: int = Path(..., description="Cultural system ID"),
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100, description="Number of medicines to return"),
    db: Session = Depends(get_db_session)
):
    """Get medicines associated with a specific cultural system."""
    try:
        # Check if system exists
        system = db.query(CulturalSystem).filter(CulturalSystem.id == system_id).first()
        if not system:
            raise HTTPException(status_code=404, detail="Cultural system not found")
        
        # Get medicines from this system
        search_service = AdvancedSearchService(db)
        medicines = search_service.get_medicines_by_system(system.name, limit)
        
        return {
            "cultural_system": {
                "id": system.id,
                "name": system.name,
                "origin_region": system.origin_region
            },
            "medicines": medicines,
            "count": len(medicines),
            "skip": skip,
            "limit": limit
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error getting medicines for system {system_id}: {e}")
        raise HTTPException(status_code=500, detail="Error retrieving medicines for cultural system")

@router.get("/region/{region_name}")
async def get_systems_by_region(
    region_name: str = Path(..., description="Origin region name"),
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=50),
    db: Session = Depends(get_db_session)
):
    """Get all cultural systems from a specific region."""
    try:
        systems = db.query(CulturalSystem).filter(
            func.lower(CulturalSystem.origin_region).contains(region_name.lower())
        ).offset(skip).limit(limit).all()
        
        total_count = db.query(CulturalSystem).filter(
            func.lower(CulturalSystem.origin_region).contains(region_name.lower())
        ).count()
        
        if not systems:
            raise HTTPException(status_code=404, detail=f"No cultural systems found in region '{region_name}'")
        
        return {
            "region": region_name,
            "cultural_systems": [
                {
                    "id": system.id,
                    "name": system.name,
                    "description": system.description[:300] + "..." if len(system.description or "") > 300 else system.description,
                    "origin_country": system.origin_country,
                    "cultural_group": system.cultural_group,
                    "principles": system.principles[:3] if system.principles else [],
                    "practices": system.practices[:3] if system.practices else []
                }
                for system in systems
            ],
            "total_count": total_count,
            "returned_count": len(systems)
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error getting systems for region '{region_name}': {e}")
        raise HTTPException(status_code=500, detail="Error retrieving systems by region")

@router.get("/{system_id}/principles")
async def get_system_principles(
    system_id: int = Path(..., description="Cultural system ID"),
    db: Session = Depends(get_db_session)
):
    """Get detailed principles and practices of a cultural system."""
    try:
        system = db.query(CulturalSystem).filter(CulturalSystem.id == system_id).first()
        
        if not system:
            raise HTTPException(status_code=404, detail="Cultural system not found")
        
        return {
            "system": {
                "id": system.id,
                "name": system.name,
                "origin_region": system.origin_region
            },
            "principles": system.principles or [],
            "practices": system.practices or [],
            "diagnostic_methods": system.diagnostic_methods or [],
            "treatment_approaches": system.treatment_approaches or [],
            "key_texts": system.key_texts or [],
            "notable_practitioners": system.notable_practitioners or [],
            "historical_period": system.historical_period
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error getting principles for system {system_id}: {e}")
        raise HTTPException(status_code=500, detail="Error retrieving system principles")

@router.get("/search/compare")
async def compare_systems(
    system_ids: str = Query(..., description="Comma-separated list of system IDs to compare"),
    db: Session = Depends(get_db_session)
):
    """Compare multiple cultural systems side by side."""
    try:
        # Parse system IDs
        try:
            ids = [int(id.strip()) for id in system_ids.split(',') if id.strip()]
        except ValueError:
            raise HTTPException(status_code=400, detail="Invalid system IDs provided")
        
        if len(ids) < 2:
            raise HTTPException(status_code=400, detail="At least 2 systems required for comparison")
        
        if len(ids) > 5:
            raise HTTPException(status_code=400, detail="Maximum 5 systems can be compared")
        
        # Get systems
        systems = db.query(CulturalSystem).filter(CulturalSystem.id.in_(ids)).all()
        
        if len(systems) != len(ids):
            raise HTTPException(status_code=404, detail="One or more systems not found")
        
        # Format comparison data
        comparison = {
            "systems": [
                {
                    "id": system.id,
                    "name": system.name,
                    "origin_region": system.origin_region,
                    "origin_country": system.origin_country,
                    "principles": system.principles or [],
                    "practices": system.practices or [],
                    "diagnostic_methods": system.diagnostic_methods or [],
                    "treatment_approaches": system.treatment_approaches or [],
                    "historical_period": system.historical_period
                }
                for system in systems
            ],
            "comparison_summary": {
                "total_systems": len(systems),
                "regions_represented": list(set(s.origin_region for s in systems if s.origin_region)),
                "common_practices": find_common_elements([s.practices or [] for s in systems]),
                "common_principles": find_common_elements([s.principles or [] for s in systems])
            }
        }
        
        return comparison
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error comparing systems: {e}")
        raise HTTPException(status_code=500, detail="Error comparing cultural systems")

# Helper functions
def get_region_description(region: str) -> str:
    """Get description for origin region."""
    descriptions = {
        "asia": "Traditional medicine systems from Asian countries",
        "africa": "Traditional healing practices from African cultures",
        "europe": "European traditional medicine and herbalism",
        "americas": "Indigenous healing traditions from the Americas",
        "middle east": "Traditional medicine from Middle Eastern cultures",
        "india": "Traditional Indian medicine systems including Ayurveda",
        "china": "Traditional Chinese medicine and related practices"
    }
    return descriptions.get(region.lower() if region else "", "Traditional medicine from this region")

def find_common_elements(lists: List[List[str]]) -> List[str]:
    """Find common elements across multiple lists."""
    if not lists:
        return []
    
    # Convert all lists to sets and find intersection
    sets = [set(lst) for lst in lists if lst]
    if not sets:
        return []
    
    common = sets[0]
    for s in sets[1:]:
        common = common.intersection(s)
    
    return list(common)
