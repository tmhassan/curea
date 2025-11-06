from fastapi import APIRouter, Depends, HTTPException, Query, Path
from sqlalchemy.orm import Session
from sqlalchemy import func, or_, and_
from typing import List, Optional, Dict, Any, Union
from pydantic import BaseModel, Field, validator
from app.database.connection import get_db_session
from app.database.models import Medicine, Plant, Symptom, CulturalSystem
from app.services.search_service import AdvancedSearchService
import logging
import time

logger = logging.getLogger(__name__)

router = APIRouter()

# Pydantic models
class GlobalSearchRequest(BaseModel):
    query: str = Field(..., min_length=2, max_length=200, description="Search query")
    search_types: Optional[List[str]] = Field(None, description="Types to search: medicines, plants, symptoms, systems")
    filters: Optional[Dict[str, Any]] = Field(None, description="Additional filters")
    limit_per_type: int = Field(10, ge=1, le=50, description="Results per content type")
    
    @validator('search_types')
    def validate_search_types(cls, v):
        if v is not None:
            valid_types = {'medicines', 'plants', 'symptoms', 'systems'}
            invalid_types = set(v) - valid_types
            if invalid_types:
                raise ValueError(f"Invalid search types: {invalid_types}")
        return v

class AdvancedSearchRequest(BaseModel):
    query: str = Field(..., min_length=2)
    content_type: str = Field(..., description="Content type: medicines, plants, symptoms, systems")
    filters: Optional[Dict[str, Any]] = None
    sort_by: Optional[str] = None
    limit: int = Field(20, ge=1, le=100)
    
    @validator('content_type')
    def validate_content_type(cls, v):
        valid_types = {'medicines', 'plants', 'symptoms', 'systems'}
        if v not in valid_types:
            raise ValueError(f"Invalid content type. Must be one of: {valid_types}")
        return v

class SearchSuggestionRequest(BaseModel):
    partial: str = Field(..., min_length=1, max_length=50)
    suggestion_types: Optional[List[str]] = Field(None, description="Types for suggestions")
    limit: int = Field(10, ge=1, le=20)

@router.get("/", response_model=Dict[str, Any])
async def global_search(
    q: str = Query(..., min_length=2, max_length=200, description="Search query"),
    types: Optional[str] = Query(None, description="Comma-separated content types to search"),
    limit: int = Query(10, ge=1, le=50, description="Results per content type"),
    include_stats: bool = Query(True, description="Include search statistics"),
    db: Session = Depends(get_db_session)
):
    """Global search across all content types."""
    start_time = time.time()
    
    try:
        # Parse search types
        search_types = []
        if types:
            search_types = [t.strip().lower() for t in types.split(',') if t.strip()]
        else:
            search_types = ['medicines', 'plants', 'symptoms', 'systems']
        
        # Validate search types
        valid_types = {'medicines', 'plants', 'symptoms', 'systems'}
        invalid_types = set(search_types) - valid_types
        if invalid_types:
            raise HTTPException(status_code=400, detail=f"Invalid search types: {invalid_types}")
        
        search_service = AdvancedSearchService(db)
        results = {}
        total_results = 0
        
        # Search medicines
        if 'medicines' in search_types:
            medicine_results = search_service.search_medicines(q, limit=limit)
            results['medicines'] = {
                'results': medicine_results['results'],
                'total_count': medicine_results['total_count'],
                'returned_count': medicine_results['returned_count']
            }
            total_results += medicine_results['returned_count']
        
        # Search plants
        if 'plants' in search_types:
            plant_results = search_service.search_plants(q, limit=limit)
            results['plants'] = {
                'results': plant_results['results'],
                'total_count': plant_results['total_count'],
                'returned_count': plant_results['returned_count']
            }
            total_results += plant_results['returned_count']
        
        # Search symptoms
        if 'symptoms' in search_types:
            symptoms = db.query(Symptom).filter(
                or_(
                    func.lower(Symptom.name).contains(q.lower()),
                    func.lower(Symptom.description).contains(q.lower())
                )
            ).limit(limit).all()
            
            results['symptoms'] = {
                'results': [
                    {
                        'id': symptom.id,
                        'name': symptom.name,
                        'description': symptom.description,
                        'category': symptom.category,
                        'urgency_level': symptom.urgency_level
                    }
                    for symptom in symptoms
                ],
                'total_count': len(symptoms),
                'returned_count': len(symptoms)
            }
            total_results += len(symptoms)
        
        # Search cultural systems
        if 'systems' in search_types:
            systems = db.query(CulturalSystem).filter(
                or_(
                    func.lower(CulturalSystem.name).contains(q.lower()),
                    func.lower(CulturalSystem.description).contains(q.lower()),
                    func.lower(CulturalSystem.origin_region).contains(q.lower())
                )
            ).limit(limit).all()
            
            results['systems'] = {
                'results': [
                    {
                        'id': system.id,
                        'name': system.name,
                        'description': system.description[:200] + "..." if len(system.description or "") > 200 else system.description,
                        'origin_region': system.origin_region,
                        'principles': system.principles[:3] if system.principles else []
                    }
                    for system in systems
                ],
                'total_count': len(systems),
                'returned_count': len(systems)
            }
            total_results += len(systems)
        
        # Calculate search time
        search_time = round((time.time() - start_time) * 1000, 2)  # milliseconds
        
        response = {
            'query': q,
            'search_types': search_types,
            'results': results,
            'summary': {
                'total_results': total_results,
                'search_time_ms': search_time,
                'types_searched': len(search_types)
            }
        }
        
        if include_stats:
            response['statistics'] = {
                'medicines_found': results.get('medicines', {}).get('returned_count', 0),
                'plants_found': results.get('plants', {}).get('returned_count', 0),
                'symptoms_found': results.get('symptoms', {}).get('returned_count', 0),
                'systems_found': results.get('systems', {}).get('returned_count', 0)
            }
        
        return response
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in global search for '{q}': {e}")
        raise HTTPException(status_code=500, detail="Error performing global search")

@router.post("/advanced")
async def advanced_search(
    request: AdvancedSearchRequest,
    db: Session = Depends(get_db_session)
):
    """Advanced search with filters and sorting for specific content type."""
    try:
        search_service = AdvancedSearchService(db)
        
        if request.content_type == 'medicines':
            results = search_service.search_medicines(
                request.query,
                request.filters,
                request.limit
            )
        elif request.content_type == 'plants':
            results = search_service.search_plants(
                request.query,
                request.filters,
                request.limit
            )
        elif request.content_type == 'symptoms':
            # Custom symptom search
            query_builder = db.query(Symptom).filter(
                or_(
                    func.lower(Symptom.name).contains(request.query.lower()),
                    func.lower(Symptom.description).contains(request.query.lower())
                )
            )
            
            # Apply filters
            if request.filters:
                if request.filters.get('category'):
                    query_builder = query_builder.filter(
                        Symptom.category == request.filters['category']
                    )
                if request.filters.get('urgency_level'):
                    query_builder = query_builder.filter(
                        Symptom.urgency_level == request.filters['urgency_level']
                    )
            
            symptoms = query_builder.limit(request.limit).all()
            results = {
                'results': [
                    {
                        'id': s.id,
                        'name': s.name,
                        'description': s.description,
                        'category': s.category,
                        'urgency_level': s.urgency_level
                    }
                    for s in symptoms
                ],
                'total_count': len(symptoms),
                'returned_count': len(symptoms)
            }
        
        elif request.content_type == 'systems':
            # Custom system search
            query_builder = db.query(CulturalSystem).filter(
                or_(
                    func.lower(CulturalSystem.name).contains(request.query.lower()),
                    func.lower(CulturalSystem.description).contains(request.query.lower())
                )
            )
            
            # Apply filters
            if request.filters:
                if request.filters.get('origin_region'):
                    query_builder = query_builder.filter(
                        func.lower(CulturalSystem.origin_region).contains(
                            request.filters['origin_region'].lower()
                        )
                    )
            
            systems = query_builder.limit(request.limit).all()
            results = {
                'results': [
                    {
                        'id': s.id,
                        'name': s.name,
                        'description': s.description[:300] + "..." if len(s.description or "") > 300 else s.description,
                        'origin_region': s.origin_region,
                        'principles': s.principles[:3] if s.principles else []
                    }
                    for s in systems
                ],
                'total_count': len(systems),
                'returned_count': len(systems)
            }
        
        return {
            'search_request': request.dict(),
            'results': results,
            'timestamp': time.strftime('%Y-%m-%dT%H:%M:%S')
        }
        
    except Exception as e:
        logger.error(f"Error in advanced search: {e}")
        raise HTTPException(status_code=500, detail="Error performing advanced search")

@router.get("/suggestions/{partial}")
async def get_search_suggestions(
    partial: str = Path(..., min_length=1, description="Partial search term"),
    types: Optional[str] = Query(None, description="Comma-separated suggestion types"),
    limit: int = Query(10, ge=1, le=20, description="Number of suggestions per type"),
    db: Session = Depends(get_db_session)
):
    """Get search suggestions based on partial input."""
    try:
        if len(partial.strip()) < 2:
            return {'suggestions': []}
        
        # Parse suggestion types
        suggestion_types = []
        if types:
            suggestion_types = [t.strip().lower() for t in types.split(',') if t.strip()]
        else:
            suggestion_types = ['medicines', 'plants', 'symptoms']
        
        suggestions = {}
        
        # Medicine suggestions
        if 'medicines' in suggestion_types:
            medicines = db.query(Medicine).filter(
                func.lower(Medicine.name).contains(partial.lower())
            ).limit(limit).all()
            
            suggestions['medicines'] = [
                {
                    'id': med.id,
                    'name': med.name,
                    'type': 'medicine',
                    'scientific_name': med.scientific_name,
                    'primary_system': med.primary_system
                }
                for med in medicines
            ]
        
        # Plant suggestions
        if 'plants' in suggestion_types:
            plants = db.query(Plant).filter(
                or_(
                    func.lower(Plant.common_name).contains(partial.lower()),
                    func.lower(Plant.scientific_name).contains(partial.lower())
                )
            ).limit(limit).all()
            
            suggestions['plants'] = [
                {
                    'id': plant.id,
                    'name': plant.common_name,
                    'type': 'plant',
                    'scientific_name': plant.scientific_name,
                    'family': plant.family
                }
                for plant in plants
            ]
        
        # Symptom suggestions
        if 'symptoms' in suggestion_types:
            search_service = AdvancedSearchService(db)
            symptom_suggestions = search_service.fuzzy_search_symptoms(partial, limit)
            suggestions['symptoms'] = [
                {
                    'id': sugg['symptom']['id'],
                    'name': sugg['symptom']['name'],
                    'type': 'symptom',
                    'category': sugg['symptom']['category'],
                    'similarity_score': sugg['similarity_score']
                }
                for sugg in symptom_suggestions
            ]
        
        return {
            'partial_input': partial,
            'suggestion_types': suggestion_types,
            'suggestions': suggestions,
            'total_suggestions': sum(len(suggs) for suggs in suggestions.values())
        }
        
    except Exception as e:
        logger.error(f"Error getting suggestions for '{partial}': {e}")
        raise HTTPException(status_code=500, detail="Error getting search suggestions")

@router.get("/autocomplete/{field}")
async def get_autocomplete_values(
    field: str = Path(..., description="Field to get autocomplete values for"),
    partial: Optional[str] = Query(None, description="Partial value to filter by"),
    limit: int = Query(20, ge=1, le=50),
    db: Session = Depends(get_db_session)
):
    """Get autocomplete values for specific fields."""
    try:
        autocomplete_fields = {
            'cultural_systems': (CulturalSystem.name, CulturalSystem),
            'plant_families': (Plant.family, Plant),
            'symptom_categories': (Symptom.category, Symptom),
            'medicine_systems': (Medicine.primary_system, Medicine),
            'toxicity_levels': (Plant.toxicity_level, Plant),
            'urgency_levels': (Symptom.urgency_level, Symptom)
        }
        
        if field not in autocomplete_fields:
            raise HTTPException(
                status_code=400, 
                detail=f"Invalid field. Available fields: {list(autocomplete_fields.keys())}"
            )
        
        field_column, model = autocomplete_fields[field]
        
        query_builder = db.query(field_column).filter(field_column.isnot(None)).distinct()
        
        if partial:
            query_builder = query_builder.filter(
                func.lower(field_column).contains(partial.lower())
            )
        
        values = query_builder.order_by(field_column).limit(limit).all()
        
        return {
            'field': field,
            'partial_filter': partial,
            'values': [value[0] for value in values if value[0]],
            'count': len(values)
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error getting autocomplete values for field '{field}': {e}")
        raise HTTPException(status_code=500, detail="Error getting autocomplete values")

@router.get("/trending")
async def get_trending_searches(
    period: str = Query("week", description="Time period: day, week, month"),
    limit: int = Query(10, ge=1, le=20),
    db: Session = Depends(get_db_session)
):
    """Get trending search terms (placeholder for future analytics implementation)."""
    try:
        # This would typically be based on actual search analytics
        # For now, return popular medicine categories and symptoms
        
        trending_data = {
            'period': period,
            'trending_categories': [
                {'term': 'Traditional Chinese Medicine', 'searches': 245, 'trend': 'up'},
                {'term': 'Ayurveda', 'searches': 198, 'trend': 'up'},
                {'term': 'Herbal remedies', 'searches': 167, 'trend': 'stable'},
                {'term': 'Pain relief', 'searches': 134, 'trend': 'up'},
                {'term': 'Digestive health', 'searches': 112, 'trend': 'down'}
            ],
            'trending_symptoms': [
                {'term': 'headache', 'searches': 89, 'trend': 'up'},
                {'term': 'nausea', 'searches': 67, 'trend': 'stable'},
                {'term': 'inflammation', 'searches': 54, 'trend': 'up'},
                {'term': 'anxiety', 'searches': 43, 'trend': 'up'},
                {'term': 'insomnia', 'searches': 38, 'trend': 'stable'}
            ],
            'note': 'Trending data is simulated. Real implementation would use search analytics.'
        }
        
        return trending_data
        
    except Exception as e:
        logger.error(f"Error getting trending searches: {e}")
        raise HTTPException(status_code=500, detail="Error retrieving trending searches")

@router.get("/stats")
async def get_search_statistics(db: Session = Depends(get_db_session)):
    """Get search-related statistics."""
    try:
        # Get basic counts
        medicine_count = db.query(Medicine).count()
        plant_count = db.query(Plant).count()
        symptom_count = db.query(Symptom).count()
        system_count = db.query(CulturalSystem).count()
        
        # Get top medicine systems
        top_systems = db.query(
            Medicine.primary_system, 
            func.count(Medicine.id).label('count')
        ).group_by(
            Medicine.primary_system
        ).order_by(
            func.count(Medicine.id).desc()
        ).limit(10).all()
        
        # Get top plant families
        top_families = db.query(
            Plant.family,
            func.count(Plant.id).label('count')
        ).filter(
            Plant.family.isnot(None)
        ).group_by(
            Plant.family
        ).order_by(
            func.count(Plant.id).desc()
        ).limit(10).all()
        
        # Get symptom categories
        symptom_categories = db.query(
            Symptom.category,
            func.count(Symptom.id).label('count')
        ).filter(
            Symptom.category.isnot(None)
        ).group_by(
            Symptom.category
        ).order_by(
            func.count(Symptom.id).desc()
        ).all()
        
        stats = {
            'database_stats': {
                'total_medicines': medicine_count,
                'total_plants': plant_count,
                'total_symptoms': symptom_count,
                'total_cultural_systems': system_count
            },
            'content_distribution': {
                'medicines_by_system': [
                    {'system': system, 'count': count} 
                    for system, count in top_systems
                ],
                'plants_by_family': [
                    {'family': family, 'count': count}
                    for family, count in top_families
                ],
                'symptoms_by_category': [
                    {'category': category, 'count': count}
                    for category, count in symptom_categories
                ]
            },
            'search_capabilities': {
                'supports_fuzzy_search': True,
                'supports_autocomplete': True,
                'supports_filtering': True,
                'supports_sorting': True
            }
        }
        
        return stats
        
    except Exception as e:
        logger.error(f"Error getting search statistics: {e}")
        raise HTTPException(status_code=500, detail="Error retrieving search statistics")
