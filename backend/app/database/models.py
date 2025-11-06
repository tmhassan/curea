from sqlalchemy import Column, Integer, String, Text, DateTime, Float, Boolean, ForeignKey, Table, Index, UniqueConstraint
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import relationship
from sqlalchemy.dialects.postgresql import ARRAY, JSONB, UUID
from sqlalchemy.dialects.sqlite import JSON
from sqlalchemy.sql import func
import datetime
import uuid
from typing import List, Optional

from .connection import Base

# Association tables for many-to-many relationships
medicine_symptom_association = Table(
    'medicine_symptom_association',
    Base.metadata,
    Column('medicine_id', Integer, ForeignKey('medicines.id', ondelete='CASCADE')),
    Column('symptom_id', Integer, ForeignKey('symptoms.id', ondelete='CASCADE')),
    Column('effectiveness_score', Float, default=0.0),
    Column('created_at', DateTime, default=datetime.datetime.utcnow),
    UniqueConstraint('medicine_id', 'symptom_id', name='unique_medicine_symptom')
)

medicine_system_association = Table(
    'medicine_system_association', 
    Base.metadata,
    Column('medicine_id', Integer, ForeignKey('medicines.id', ondelete='CASCADE')),
    Column('system_id', Integer, ForeignKey('cultural_systems.id', ondelete='CASCADE')),
    Column('created_at', DateTime, default=datetime.datetime.utcnow),
    UniqueConstraint('medicine_id', 'system_id', name='unique_medicine_system')
)

plant_medicine_association = Table(
    'plant_medicine_association',
    Base.metadata,
    Column('plant_id', Integer, ForeignKey('plants.id', ondelete='CASCADE')),
    Column('medicine_id', Integer, ForeignKey('medicines.id', ondelete='CASCADE')),
    Column('created_at', DateTime, default=datetime.datetime.utcnow),
    UniqueConstraint('plant_id', 'medicine_id', name='unique_plant_medicine')
)

class Medicine(Base):
    __tablename__ = 'medicines'
    
    id = Column(Integer, primary_key=True, index=True)
    uuid = Column(String(36), unique=True, default=lambda: str(uuid.uuid4()), index=True)
    
    # Basic information
    name = Column(String(500), nullable=False, index=True)
    scientific_name = Column(String(500), index=True)
    common_names = Column(JSONB().with_variant(JSON, "sqlite"))
    description = Column(Text)
    full_content = Column(Text)
    
    # Source information
    source_url = Column(String(1000))
    source_type = Column(String(100), default='wikipedia')  # wikipedia, academic, book, etc.
    source_reliability = Column(Float, default=0.5)  # 0-1 reliability score
    
    # Medical information
    uses = Column(JSONB().with_variant(JSON, "sqlite"))
    preparation_methods = Column(JSONB().with_variant(JSON, "sqlite"))
    parts_used = Column(JSONB().with_variant(JSON, "sqlite"))
    active_compounds = Column(JSONB().with_variant(JSON, "sqlite"))
    dosage_info = Column(JSONB().with_variant(JSON, "sqlite"))
    
    # Safety information
    safety_warnings = Column(JSONB().with_variant(JSON, "sqlite"))
    contraindications = Column(JSONB().with_variant(JSON, "sqlite"))
    side_effects = Column(JSONB().with_variant(JSON, "sqlite"))
    toxicity_level = Column(String(50))  # low, moderate, high, unknown
    
    # Classification
    medicine_type = Column(String(100))  # herb, mineral, animal, compound
    primary_system = Column(String(100))  # asian_systems, african_middle_eastern, etc.
    
    # Metadata
    infobox_data = Column(JSONB().with_variant(JSON, "sqlite"))
    images = Column(JSONB().with_variant(JSON, "sqlite"))
    categories = Column(JSONB().with_variant(JSON, "sqlite"))
    
    # Quality metrics
    evidence_level = Column(String(50))  # traditional, clinical, scientific
    popularity_score = Column(Float, default=0.0)
    user_rating = Column(Float, default=0.0)
    review_count = Column(Integer, default=0)
    
    # Deduplication fields
    content_hash = Column(String(64), index=True)  # SHA-256 hash for deduplication
    duplicate_of = Column(Integer, ForeignKey('medicines.id'), nullable=True)
    
    # Timestamps
    created_at = Column(DateTime, default=datetime.datetime.utcnow, index=True)
    updated_at = Column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow)
    
    # Relationships
    symptoms = relationship("Symptom", secondary=medicine_symptom_association, back_populates="medicines")
    cultural_systems = relationship("CulturalSystem", secondary=medicine_system_association, back_populates="medicines")
    plants = relationship("Plant", secondary=plant_medicine_association, back_populates="medicines")
    reviews = relationship("MedicineReview", back_populates="medicine", cascade="all, delete-orphan")
    
    # Self-referential relationship for duplicates
    duplicates = relationship("Medicine", remote_side=[id])
    
    __table_args__ = (
        Index('idx_medicine_name_lower', func.lower(name)),
        Index('idx_medicine_scientific_lower', func.lower(scientific_name)),
        Index('idx_medicine_content_hash', content_hash),
        Index('idx_medicine_primary_system', primary_system),
    )

class Symptom(Base):
    __tablename__ = 'symptoms'
    
    id = Column(Integer, primary_key=True, index=True)
    uuid = Column(String(36), unique=True, default=lambda: str(uuid.uuid4()), index=True)
    
    name = Column(String(255), nullable=False, unique=True, index=True)
    description = Column(Text)
    category = Column(String(100), index=True)  # respiratory, digestive, pain, etc.
    subcategory = Column(String(100))
    severity_levels = Column(JSONB().with_variant(JSON, "sqlite"))  # mild, moderate, severe
    
    # Alternative names and synonyms
    synonyms = Column(JSONB().with_variant(JSON, "sqlite"))
    related_terms = Column(JSONB().with_variant(JSON, "sqlite"))
    
    # Medical classification
    icd_codes = Column(JSONB().with_variant(JSON, "sqlite"))
    body_systems = Column(JSONB().with_variant(JSON, "sqlite"))
    
    # Metadata
    frequency = Column(Float, default=0.0)  # How common this symptom is
    urgency_level = Column(String(50))  # low, medium, high, emergency
    
    # Timestamps
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow)
    
    # Relationships
    medicines = relationship("Medicine", secondary=medicine_symptom_association, back_populates="symptoms")
    
    __table_args__ = (
        Index('idx_symptom_name_lower', func.lower(name)),
        Index('idx_symptom_category', category),
    )

class CulturalSystem(Base):
    __tablename__ = 'cultural_systems'
    
    id = Column(Integer, primary_key=True, index=True)
    uuid = Column(String(36), unique=True, default=lambda: str(uuid.uuid4()), index=True)
    
    name = Column(String(255), nullable=False, unique=True, index=True)
    description = Column(Text)
    full_content = Column(Text)
    
    # Geographic and cultural information
    origin_region = Column(String(100), index=True)
    origin_country = Column(String(100))
    cultural_group = Column(String(100))
    
    # System characteristics
    principles = Column(JSONB().with_variant(JSON, "sqlite"))
    practices = Column(JSONB().with_variant(JSON, "sqlite"))
    diagnostic_methods = Column(JSONB().with_variant(JSON, "sqlite"))
    treatment_approaches = Column(JSONB().with_variant(JSON, "sqlite"))
    
    # Historical information
    historical_period = Column(String(100))
    key_texts = Column(JSONB().with_variant(JSON, "sqlite"))
    notable_practitioners = Column(JSONB().with_variant(JSON, "sqlite"))
    
    # Metadata
    source_url = Column(String(1000))
    images = Column(JSONB().with_variant(JSON, "sqlite"))
    
    # Timestamps
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow)
    
    # Relationships
    medicines = relationship("Medicine", secondary=medicine_system_association, back_populates="cultural_systems")

class Plant(Base):
    __tablename__ = 'plants'
    
    id = Column(Integer, primary_key=True, index=True)
    uuid = Column(String(36), unique=True, default=lambda: str(uuid.uuid4()), index=True)
    
    # Basic botanical information
    common_name = Column(String(255), nullable=False, index=True)
    scientific_name = Column(String(255), unique=True, index=True)
    family = Column(String(100), index=True)
    genus = Column(String(100))
    species = Column(String(100))
    
    # Alternative names
    synonyms = Column(JSONB().with_variant(JSON, "sqlite"))
    local_names = Column(JSONB().with_variant(JSON, "sqlite"))
    
    # Physical description
    description = Column(Text)
    physical_characteristics = Column(JSONB().with_variant(JSON, "sqlite"))
    
    # Geographic information
    habitat = Column(String(500))
    distribution = Column(JSONB().with_variant(JSON, "sqlite"))
    growing_conditions = Column(JSONB().with_variant(JSON, "sqlite"))
    
    # Medicinal properties
    medicinal_uses = Column(JSONB().with_variant(JSON, "sqlite"))
    parts_used = Column(JSONB().with_variant(JSON, "sqlite"))
    active_compounds = Column(JSONB().with_variant(JSON, "sqlite"))
    preparation_methods = Column(JSONB().with_variant(JSON, "sqlite"))
    
    # Safety and cultivation
    toxicity_level = Column(String(50))
    safety_warnings = Column(JSONB().with_variant(JSON, "sqlite"))
    cultivation_info = Column(JSONB().with_variant(JSON, "sqlite"))
    conservation_status = Column(String(100))
    
    # Source and metadata
    source_url = Column(String(1000))
    images = Column(JSONB().with_variant(JSON, "sqlite"))
    
    # Deduplication
    content_hash = Column(String(64), index=True)
    duplicate_of = Column(Integer, ForeignKey('plants.id'), nullable=True)
    
    # Timestamps
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow)
    
    # Relationships
    medicines = relationship("Medicine", secondary=plant_medicine_association, back_populates="plants")
    duplicates = relationship("Plant", remote_side=[id])
    
    __table_args__ = (
        Index('idx_plant_common_name_lower', func.lower(common_name)),
        Index('idx_plant_scientific_lower', func.lower(scientific_name)),
        Index('idx_plant_family', family),
    )

class User(Base):
    __tablename__ = 'users'
    
    id = Column(Integer, primary_key=True, index=True)
    uuid = Column(String(36), unique=True, default=lambda: str(uuid.uuid4()), index=True)
    
    # User information
    username = Column(String(100), unique=True, nullable=False, index=True)
    email = Column(String(255), unique=True, nullable=False, index=True)
    hashed_password = Column(String(255), nullable=False)
    
    # Profile information
    full_name = Column(String(255))
    location = Column(String(255))
    preferred_systems = Column(JSONB().with_variant(JSON, "sqlite"))
    
    # User preferences
    favorite_medicines = Column(JSONB().with_variant(JSON, "sqlite"))
    search_history = Column(JSONB().with_variant(JSON, "sqlite"))
    
    # Account status
    is_active = Column(Boolean, default=True)
    is_verified = Column(Boolean, default=False)
    
    # Timestamps
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    last_login = Column(DateTime)
    
    # Relationships
    reviews = relationship("MedicineReview", back_populates="user", cascade="all, delete-orphan")

class MedicineReview(Base):
    __tablename__ = 'medicine_reviews'
    
    id = Column(Integer, primary_key=True, index=True)
    uuid = Column(String(36), unique=True, default=lambda: str(uuid.uuid4()), index=True)
    
    # Review content
    rating = Column(Float, nullable=False)  # 1-5 scale
    title = Column(String(255))
    content = Column(Text)
    
    # Usage information
    used_for_symptom = Column(String(255))
    effectiveness = Column(Float)  # 1-5 scale
    side_effects_experienced = Column(JSONB().with_variant(JSON, "sqlite"))
    
    # Metadata
    verified_purchase = Column(Boolean, default=False)
    helpful_votes = Column(Integer, default=0)
    
    # Timestamps
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow)
    
    # Foreign keys
    user_id = Column(Integer, ForeignKey('users.id', ondelete='CASCADE'), nullable=False)
    medicine_id = Column(Integer, ForeignKey('medicines.id', ondelete='CASCADE'), nullable=False)
    
    # Relationships
    user = relationship("User", back_populates="reviews")
    medicine = relationship("Medicine", back_populates="reviews")
    
    __table_args__ = (
        UniqueConstraint('user_id', 'medicine_id', name='unique_user_medicine_review'),
        Index('idx_review_rating', rating),
        Index('idx_review_created', created_at),
    )
