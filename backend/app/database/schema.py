from sqlalchemy import Column, Integer, String, Text, DateTime, Float, Boolean, ForeignKey, Table
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import relationship
from sqlalchemy.dialects.postgresql import ARRAY, JSONB
import datetime

Base = declarative_base()

# Association tables for many-to-many relationships
medicine_symptom_association = Table(
    'medicine_symptom_association',
    Base.metadata,
    Column('medicine_id', Integer, ForeignKey('medicines.id')),
    Column('symptom_id', Integer, ForeignKey('symptoms.id'))
)

medicine_system_association = Table(
    'medicine_system_association', 
    Base.metadata,
    Column('medicine_id', Integer, ForeignKey('medicines.id')),
    Column('system_id', Integer, ForeignKey('cultural_systems.id'))
)

class Medicine(Base):
    __tablename__ = 'medicines'
    
    id = Column(Integer, primary_key=True)
    name = Column(String(255), nullable=False, index=True)
    scientific_name = Column(String(255))
    description = Column(Text)
    full_content = Column(Text)
    source_url = Column(String(500))
    
    # Medical information
    uses = Column(ARRAY(String))
    preparation_methods = Column(ARRAY(String))
    parts_used = Column(ARRAY(String))
    active_compounds = Column(ARRAY(String))
    safety_warnings = Column(ARRAY(String))
    contraindications = Column(ARRAY(String))
    
    # Metadata
    infobox_data = Column(JSONB)
    images = Column(JSONB)
    categories = Column(ARRAY(String))
    
    # Timestamps
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow)
    
    # Relationships
    symptoms = relationship("Symptom", secondary=medicine_symptom_association, back_populates="medicines")
    cultural_systems = relationship("CulturalSystem", secondary=medicine_system_association, back_populates="medicines")

class Symptom(Base):
    __tablename__ = 'symptoms'
    
    id = Column(Integer, primary_key=True)
    name = Column(String(255), nullable=False, unique=True, index=True)
    description = Column(Text)
    category = Column(String(100))  # respiratory, digestive, etc.
    severity_level = Column(String(50))  # mild, moderate, severe
    
    # Relationships
    medicines = relationship("Medicine", secondary=medicine_symptom_association, back_populates="symptoms")

class CulturalSystem(Base):
    __tablename__ = 'cultural_systems'
    
    id = Column(Integer, primary_key=True)
    name = Column(String(255), nullable=False, unique=True)
    description = Column(Text)
    origin_region = Column(String(100))
    principles = Column(ARRAY(String))
    practices = Column(ARRAY(String))
    source_url = Column(String(500))
    
    # Relationships  
    medicines = relationship("Medicine", secondary=medicine_system_association, back_populates="cultural_systems")

class Plant(Base):
    __tablename__ = 'plants'
    
    id = Column(Integer, primary_key=True)
    common_name = Column(String(255), nullable=False, index=True)
    scientific_name = Column(String(255), unique=True, index=True)
    family = Column(String(100))
    description = Column(Text)
    habitat = Column(String(255))
    distribution = Column(ARRAY(String))
    
    # Medicinal properties
    medicinal_uses = Column(ARRAY(String))
    parts_used = Column(ARRAY(String))
    active_compounds = Column(ARRAY(String))
    preparation_methods = Column(ARRAY(String))
    
    # Safety
    toxicity_level = Column(String(50))
    safety_warnings = Column(ARRAY(String))
    
    # Metadata
    images = Column(JSONB)
    source_url = Column(String(500))
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
