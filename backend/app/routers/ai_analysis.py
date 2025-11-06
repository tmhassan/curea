from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks
from sqlalchemy.orm import Session
from pydantic import BaseModel, Field, validator
from typing import List, Optional, Dict, Any
from app.database.connection import get_db_session
from app.services.ai_service import DeepSeekAIService
from app.services.search_service import AdvancedSearchService
import logging
import time

logger = logging.getLogger(__name__)

router = APIRouter()

# Request/Response models
class SymptomAnalysisRequest(BaseModel):
    symptoms: List[str] = Field(..., min_items=1, max_items=10, description="List of symptoms to analyze")
    user_context: Optional[Dict[str, Any]] = Field(None, description="User context information")
    cultural_preference: Optional[str] = Field(None, description="Preferred traditional medicine system")
    include_database_search: bool = Field(True, description="Include database search results")
    
    @validator('symptoms')
    def validate_symptoms(cls, v):
        if not v:
            raise ValueError('At least one symptom must be provided')
        
        # Clean and validate symptoms
        cleaned_symptoms = []
        for symptom in v:
            if isinstance(symptom, str) and len(symptom.strip()) > 2:
                cleaned_symptoms.append(symptom.strip().lower())
        
        if not cleaned_symptoms:
            raise ValueError('Valid symptoms must be provided')
        
        return cleaned_symptoms

class RemedyDetailsRequest(BaseModel):
    remedy_name: str = Field(..., min_length=2, description="Name of the remedy to get details for")

class SymptomAnalysisResponse(BaseModel):
    analysis_id: str
    symptoms_analyzed: List[str]
    ai_analysis: str
    structured_analysis: Dict[str, Any]
    suggested_remedies: List[Dict[str, Any]]
    lifestyle_recommendations: List[str]
    safety_warnings: List[str]
    cultural_insights: List[str]
    database_matches: Optional[List[Dict[str, Any]]] = None
    confidence_score: float
    analysis_timestamp: str
    processing_time_ms: int

@router.post("/analyze-symptoms", response_model=Dict[str, Any])
async def analyze_symptoms(
    request: SymptomAnalysisRequest,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db_session)
):
    """Comprehensive symptom analysis using AI and database search."""
    start_time = time.time()
    
    try:
        # Generate analysis ID
        analysis_id = f"analysis_{int(time.time())}_{hash(str(request.symptoms)) % 10000}"
        
        # Initialize services
        ai_service = DeepSeekAIService()
        search_service = AdvancedSearchService(db)
        
        # Perform AI analysis
        logger.info(f"Starting AI analysis for symptoms: {request.symptoms}")
        ai_result = await ai_service.analyze_symptoms(
            request.symptoms,
            request.user_context,
            request.cultural_preference
        )
        
        # Perform database search if requested
        database_matches = None
        if request.include_database_search:
            logger.info("Performing database search for symptom matches")
            database_matches = search_service.search_medicines_by_symptoms(
                request.symptoms,
                request.cultural_preference,
                limit=15
            )
        
        # Calculate processing time
        processing_time = int((time.time() - start_time) * 1000)
        
        # Prepare response
        response = {
            "analysis_id": analysis_id,
            "symptoms_analyzed": request.symptoms,
            "ai_analysis": ai_result.get("ai_analysis", ""),
            "structured_analysis": ai_result.get("structured_analysis", {}),
            "suggested_remedies": ai_result.get("suggested_remedies", []),
            "lifestyle_recommendations": ai_result.get("lifestyle_recommendations", []),
            "safety_warnings": ai_result.get("safety_warnings", []),
            "cultural_insights": ai_result.get("cultural_insights", []),
            "database_matches": database_matches,
            "confidence_score": ai_result.get("confidence_score", 0.5),
            "analysis_timestamp": ai_result.get("analysis_timestamp", ""),
            "processing_time_ms": processing_time,
            "cultural_preference": request.cultural_preference,
            "fallback_mode": ai_result.get("fallback_mode", False)
        }
        
        # Log analysis for monitoring (background task)
        background_tasks.add_task(
            log_analysis_usage,
            analysis_id,
            request.symptoms,
            processing_time,
            ai_result.get("confidence_score", 0.5)
        )
        
        logger.info(f"Analysis completed in {processing_time}ms with confidence {ai_result.get('confidence_score', 0.5)}")
        
        return response
        
    except Exception as e:
        logger.error(f"Error in symptom analysis: {e}")
        processing_time = int((time.time() - start_time) * 1000)
        
        # Return fallback response
        return {
            "analysis_id": f"fallback_{int(time.time())}",
            "symptoms_analyzed": request.symptoms,
            "ai_analysis": "Analysis temporarily unavailable. Please consult healthcare professionals for medical advice.",
            "structured_analysis": {},
            "suggested_remedies": [],
            "lifestyle_recommendations": [
                "Stay hydrated",
                "Get adequate rest",
                "Maintain a balanced diet",
                "Consider gentle exercise if appropriate"
            ],
            "safety_warnings": [
                "Consult healthcare professionals for persistent symptoms",
                "Seek immediate medical attention for severe symptoms",
                "This system provides educational information only"
            ],
            "cultural_insights": [],
            "database_matches": None,
            "confidence_score": 0.1,
            "analysis_timestamp": time.strftime('%Y-%m-%dT%H:%M:%S'),
            "processing_time_ms": processing_time,
            "error": "Analysis service temporarily unavailable",
            "fallback_mode": True
        }

@router.post("/remedy-details")
async def get_remedy_details(
    request: RemedyDetailsRequest,
    db: Session = Depends(get_db_session)
):
    """Get detailed information about a specific traditional remedy."""
    try:
        ai_service = DeepSeekAIService()
        
        # Get AI-powered remedy details
        ai_details = await ai_service.get_remedy_details(request.remedy_name)
        
        # Search for related medicines in database
        search_service = AdvancedSearchService(db)
        related_medicines = search_service.search_medicines(request.remedy_name, limit=5)
        
        return {
            "remedy_name": request.remedy_name,
            "ai_details": ai_details,
            "related_database_entries": related_medicines.get('results', []),
            "timestamp": time.strftime('%Y-%m-%dT%H:%M:%S')
        }
        
    except Exception as e:
        logger.error(f"Error getting remedy details for {request.remedy_name}: {e}")
        raise HTTPException(status_code=500, detail="Error retrieving remedy details")

@router.get("/quick-search/{symptom}")
async def quick_symptom_search(
    symptom: str,
    limit: int = 10,
    cultural_system: Optional[str] = None,
    db: Session = Depends(get_db_session)
):
    """Quick search for medicines treating a specific symptom."""
    try:
        if len(symptom.strip()) < 2:
            raise HTTPException(status_code=400, detail="Symptom must be at least 2 characters long")
        
        search_service = AdvancedSearchService(db)
        results = search_service.search_medicines_by_symptoms(
            [symptom.strip()], 
            cultural_system, 
            limit
        )
        
        return {
            "symptom": symptom,
            "cultural_system": cultural_system,
            "matches_found": len(results),
            "medicines": results,
            "timestamp": time.strftime('%Y-%m-%dT%H:%M:%S')
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in quick symptom search for '{symptom}': {e}")
        raise HTTPException(status_code=500, detail="Error performing symptom search")

@router.get("/suggest-symptoms/{partial}")
async def suggest_symptoms(
    partial: str,
    limit: int = 10,
    db: Session = Depends(get_db_session)
):
    """Get symptom suggestions based on partial input."""
    try:
        if len(partial.strip()) < 2:
            return {"suggestions": []}
        
        search_service = AdvancedSearchService(db)
        suggestions = search_service.fuzzy_search_symptoms(partial, limit)
        
        return {
            "partial_input": partial,
            "suggestions": suggestions,
            "count": len(suggestions)
        }
        
    except Exception as e:
        logger.error(f"Error getting symptom suggestions for '{partial}': {e}")
        return {"suggestions": [], "error": "Error getting suggestions"}

@router.get("/analysis-history/{analysis_id}")
async def get_analysis_history(analysis_id: str):
    """Get details of a previous analysis (placeholder for future implementation)."""
    # This would typically involve storing analysis results in a database
    # For now, return a placeholder response
    return {
        "analysis_id": analysis_id,
        "message": "Analysis history feature coming soon",
        "status": "not_implemented"
    }

# Background task functions
async def log_analysis_usage(
    analysis_id: str, 
    symptoms: List[str], 
    processing_time: int, 
    confidence_score: float
):
    """Log analysis usage for monitoring and analytics."""
    try:
        # This would typically log to a database or analytics service
        logger.info(f"Analysis logged: {analysis_id}, symptoms: {len(symptoms)}, "
                   f"time: {processing_time}ms, confidence: {confidence_score}")
        
        # You could implement database logging here
        # analytics_db.log_analysis(analysis_id, symptoms, processing_time, confidence_score)
        
    except Exception as e:
        logger.error(f"Error logging analysis usage: {e}")
