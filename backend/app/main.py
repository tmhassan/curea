from fastapi import FastAPI, Depends, HTTPException, Query, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.trustedhost import TrustedHostMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy.orm import Session
from typing import List, Optional, Dict, Any
import uvicorn
import logging
import time
import os
from contextlib import asynccontextmanager
from dotenv import load_dotenv

# Load environment variables FIRST
load_dotenv()

from app.database.connection import get_db_session, test_connection
from app.database.models import Medicine, Plant, Symptom, CulturalSystem
from app.routers import medicines, plants, symptoms, cultural_systems, ai_analysis, search
from app.middleware.rate_limiting import RateLimitMiddleware
from app.middleware.logging_middleware import LoggingMiddleware

# Ensure logs directory exists BEFORE setting up logging
os.makedirs("logs", exist_ok=True)

# Set up logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler('logs/api.log'),
        logging.StreamHandler()
    ]
)

logger = logging.getLogger(__name__)

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application lifespan events."""
    # Startup
    logger.info("Starting Traditional Medicine API...")
    
    # Log environment status
    deepseek_key = os.getenv("DEEPSEEK_API_KEY")
    if deepseek_key:
        logger.info(f"DeepSeek API key loaded: {deepseek_key[:10]}...")
    else:
        logger.warning("DeepSeek API key not found in environment variables")
    
    # Test database connection
    if not test_connection():
        logger.error("Database connection failed!")
        raise Exception("Database connection failed")
    
    logger.info("Database connection successful")
    logger.info("API startup complete")
    
    yield
    
    # Shutdown
    logger.info("Shutting down Traditional Medicine API...")

# Create FastAPI app
app = FastAPI(
    title="Traditional Medicine API",
    description="""
    ## AI-Powered Traditional Medicine Database
    
    This API provides comprehensive access to traditional medicine knowledge from around the world,
    including:
    
    * **Traditional Medicines** from various cultural systems
    * **Medicinal Plants** with detailed information
    * **Common Symptoms** and their traditional treatments
    * **Cultural Systems** including TCM, Ayurveda, African medicine, and more
    * **AI-Powered Symptom Analysis** using DeepSeek AI
    * **Advanced Search** with fuzzy matching and semantic search
    
    ### Features
    - Symptom-based medicine recommendations
    - Cultural system exploration
    - Plant identification and uses
    - Safety warnings and contraindications
    - Preparation methods and dosages
    - AI-powered health analysis
    
    ### Safety Notice
    This API is for educational purposes only. Always consult healthcare professionals
    for medical advice and treatment.
    """,
    version="1.0.0",
    contact={
        "name": "Traditional Medicine API",
        "email": "support@traditionalmedicine.app",
    },
    license_info={
        "name": "MIT License",
        "url": "https://opensource.org/licenses/MIT",
    },
    lifespan=lifespan
)

# Security and CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",  # React dev server
        "http://localhost:5173",  # Vite dev server
        "http://127.0.0.1:3000",
        "http://127.0.0.1:5173",
        # Add your production domains here
    ],
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["*"],
)

app.add_middleware(
    TrustedHostMiddleware,
    allowed_hosts=["localhost", "127.0.0.1", "*.traditionalmedicine.app"]
)

# Custom middleware
app.add_middleware(RateLimitMiddleware)
app.add_middleware(LoggingMiddleware)

# Include API routers
app.include_router(
    medicines.router, 
    prefix="/api/v1/medicines", 
    tags=["Medicines"],
    responses={404: {"description": "Medicine not found"}}
)

app.include_router(
    plants.router, 
    prefix="/api/v1/plants", 
    tags=["Plants"],
    responses={404: {"description": "Plant not found"}}
)

app.include_router(
    symptoms.router, 
    prefix="/api/v1/symptoms", 
    tags=["Symptoms"],
    responses={404: {"description": "Symptom not found"}}
)

app.include_router(
    cultural_systems.router, 
    prefix="/api/v1/systems", 
    tags=["Cultural Systems"],
    responses={404: {"description": "Cultural system not found"}}
)

app.include_router(
    ai_analysis.router, 
    prefix="/api/v1/ai", 
    tags=["AI Analysis"],
    responses={429: {"description": "Rate limit exceeded"}}
)

app.include_router(
    search.router, 
    prefix="/api/v1/search", 
    tags=["Search"],
    responses={400: {"description": "Invalid search parameters"}}
)

# Root endpoints
@app.get("/", tags=["Root"])
async def root():
    """API root endpoint with basic information."""
    return {
        "message": "Traditional Medicine API",
        "version": "1.0.0",
        "status": "active",
        "description": "AI-powered traditional medicine database and symptom analysis",
        "documentation": "/docs",
        "endpoints": {
            "medicines": "/api/v1/medicines",
            "plants": "/api/v1/plants",
            "symptoms": "/api/v1/symptoms",
            "cultural_systems": "/api/v1/systems",
            "ai_analysis": "/api/v1/ai",
            "search": "/api/v1/search"
        },
        "features": [
            "Symptom-based medicine recommendations",
            "AI-powered health analysis",
            "Cultural system exploration",
            "Advanced search capabilities",
            "Safety warnings and contraindications"
        ],
        "environment": {
            "deepseek_api_configured": bool(os.getenv("DEEPSEEK_API_KEY")),
            "database_type": "SQLite"
        }
    }

@app.get("/api/v1/health", tags=["Health"])
async def health_check(db: Session = Depends(get_db_session)):
    """Health check endpoint for monitoring."""
    try:
        # Test database connection
        medicine_count = db.query(Medicine).count()
        
        return {
            "status": "healthy",
            "timestamp": time.time(),
            "database": "connected",
            "records": {
                "medicines": medicine_count,
                "plants": db.query(Plant).count(),
                "symptoms": db.query(Symptom).count(),
                "cultural_systems": db.query(CulturalSystem).count()
            },
            "ai_service": {
                "deepseek_configured": bool(os.getenv("DEEPSEEK_API_KEY"))
            }
        }
    except Exception as e:
        logger.error(f"Health check failed: {e}")
        raise HTTPException(status_code=503, detail="Service unavailable")

@app.get("/api/v1/stats", tags=["Statistics"])
async def get_database_stats(db: Session = Depends(get_db_session)):
    """Get comprehensive database statistics."""
    try:
        # Basic counts
        medicine_count = db.query(Medicine).count()
        plant_count = db.query(Plant).count()
        symptom_count = db.query(Symptom).count()
        system_count = db.query(CulturalSystem).count()
        
        # Top cultural systems
        from sqlalchemy import func
        top_systems = db.query(Medicine.primary_system, func.count(Medicine.id))\
            .group_by(Medicine.primary_system)\
            .order_by(func.count(Medicine.id).desc())\
            .limit(10).all()
        
        # Safety statistics
        medicines_with_warnings = db.query(Medicine)\
            .filter(Medicine.safety_warnings.isnot(None))\
            .count()
        
        return {
            "total_records": {
                "medicines": medicine_count,
                "plants": plant_count,
                "symptoms": symptom_count,
                "cultural_systems": system_count
            },
            "top_cultural_systems": [
                {"system": system, "medicine_count": count} 
                for system, count in top_systems
            ],
            "safety_info": {
                "medicines_with_warnings": medicines_with_warnings,
                "safety_coverage": round((medicines_with_warnings / medicine_count) * 100, 2) if medicine_count > 0 else 0
            },
            "data_quality": {
                "medicines_with_scientific_names": db.query(Medicine)\
                    .filter(Medicine.scientific_name.isnot(None))\
                    .count(),
                "plants_with_families": db.query(Plant)\
                    .filter(Plant.family.isnot(None))\
                    .count()
            }
        }
    except Exception as e:
        logger.error(f"Stats endpoint error: {e}")
        raise HTTPException(status_code=500, detail="Error retrieving statistics")

# Global exception handler
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    """Global exception handler for unhandled errors."""
    logger.error(f"Unhandled exception: {exc}", exc_info=True)
    return JSONResponse(
        status_code=500,
        content={
            "error": "Internal server error",
            "message": "An unexpected error occurred",
            "timestamp": time.time()
        }
    )

# Custom 404 handler
@app.exception_handler(404)
async def not_found_handler(request: Request, exc: HTTPException):
    """Custom 404 handler."""
    return JSONResponse(
        status_code=404,
        content={
            "error": "Not found",
            "message": f"The requested resource was not found",
            "path": str(request.url.path),
            "timestamp": time.time()
        }
    )

if __name__ == "__main__":
    # Run the application
    uvicorn.run(
        "app.main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
        log_level="info",
        access_log=True
    )
