import os
from sqlalchemy import create_engine, text
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker, Session
from sqlalchemy.pool import StaticPool
import logging
from contextlib import contextmanager
from typing import Generator
from pathlib import Path

logger = logging.getLogger(__name__)

# Get the project root directory (go up from backend/app/database/)
PROJECT_ROOT = Path(__file__).parent.parent.parent.parent
DATABASE_PATH = PROJECT_ROOT / "traditional_medicine.db"

# Database configuration
DATABASE_URL = os.getenv(
    "DATABASE_URL", 
    "postgresql://username:password@localhost:5432/traditional_medicine"
)

# For development, use SQLite with absolute path
SQLITE_URL = f"sqlite:///{DATABASE_PATH}"

# Choose database based on environment
DB_URL = DATABASE_URL if os.getenv("ENVIRONMENT") == "production" else SQLITE_URL

logger.info(f"Using database URL: {DB_URL}")
logger.info(f"Database file path: {DATABASE_PATH}")

# Create engine with optimized settings
if "sqlite" in DB_URL:
    engine = create_engine(
        DB_URL,
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
        echo=False  # Set to True for SQL debugging
    )
else:
    engine = create_engine(
        DB_URL,
        pool_size=20,
        max_overflow=30,
        pool_pre_ping=True,
        echo=False
    )

# Create session factory
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Base class for models
Base = declarative_base()

def get_db_session() -> Session:
    """Get database session."""
    return SessionLocal()

@contextmanager
def get_db_context() -> Generator[Session, None, None]:
    """Database session context manager."""
    db = SessionLocal()
    try:
        yield db
        db.commit()
    except Exception as e:
        db.rollback()
        logger.error(f"Database error: {e}")
        raise
    finally:
        db.close()

def init_database():
    """Initialize database with all tables."""
    try:
        # Import all models to ensure they're registered
        from app.database.models import Medicine, Symptom, CulturalSystem, Plant, User, MedicineReview
        
        # Ensure database directory exists
        DATABASE_PATH.parent.mkdir(parents=True, exist_ok=True)
        
        # Create all tables
        Base.metadata.create_all(bind=engine)
        logger.info("Database initialized successfully")
        logger.info(f"Database created at: {DATABASE_PATH}")
        
        # Create indexes for better performance
        with engine.connect() as conn:
            # Full-text search indexes
            if "postgresql" in str(engine.url):
                conn.execute(text("""
                    CREATE INDEX IF NOT EXISTS idx_medicine_name_gin 
                    ON medicines USING gin(to_tsvector('english', name));
                """))
                conn.execute(text("""
                    CREATE INDEX IF NOT EXISTS idx_medicine_content_gin 
                    ON medicines USING gin(to_tsvector('english', description));
                """))
                conn.execute(text("""
                    CREATE INDEX IF NOT EXISTS idx_plant_name_gin 
                    ON plants USING gin(to_tsvector('english', common_name));
                """))
            
            conn.commit()
            logger.info("Database indexes created successfully")
            
    except Exception as e:
        logger.error(f"Error initializing database: {e}")
        raise

def test_connection():
    """Test database connection."""
    try:
        with engine.connect() as conn:
            result = conn.execute(text("SELECT 1"))
            logger.info("Database connection successful")
            logger.info(f"Connected to database at: {DATABASE_PATH}")
            return True
    except Exception as e:
        logger.error(f"Database connection failed: {e}")
        return False
