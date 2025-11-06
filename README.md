# 🌿 Curea - AI-Powered Traditional Medicine Platform

A comprehensive full-stack platform that bridges ancient healing wisdom with modern artificial intelligence. Curea (from Latin "cura" - meaning care/healing) aggregates traditional medicine knowledge from cultures worldwide, powered by DeepSeek AI for intelligent symptom analysis and personalized remedy recommendations. The platform features 2,187+ traditional medicines, 64+ medicinal plants, and 61+ cultural healing systems.

## ✨ Key Features

### 🤖 **AI-Powered Symptom Analysis**
- **DeepSeek AI Integration**: Advanced natural language understanding for symptom interpretation
- **Personalized Recommendations**: AI-generated traditional medicine suggestions based on symptoms
- **Multi-Cultural Analysis**: Cross-references remedies from multiple traditional systems
- **Safety-First Approach**: Automated contraindication warnings and safety checks

### 📚 **Comprehensive Medicine Database**
- **2,187+ Traditional Medicines**: Extensively documented remedies from global traditions
- **64+ Medicinal Plants**: Detailed botanical and therapeutic information
- **61+ Cultural Systems**: TCM, Ayurveda, Unani, African, Native American, and more
- **100% Safety Coverage**: Every medicine includes safety warnings and contraindications

### 🌍 **Multicultural Healing Knowledge**
- **Traditional Chinese Medicine (TCM)**: Herbs, acupuncture points, diagnosis patterns
- **Ayurveda**: Doshas, rasayanas, herbal formulations
- **Unani Medicine**: Greco-Arabic healing traditions
- **African Traditional Medicine**: Indigenous healing practices
- **Native American Herbalism**: First Nations plant knowledge
- **Kampo (Japanese)**: Traditional Japanese herbal medicine
- **Korean Traditional Medicine**: Hanbang and herbal remedies

### 🔍 **Advanced Search & Discovery**
- **Fuzzy Search**: Find medicines even with approximate spelling
- **Semantic Search**: AI-powered contextual search
- **Symptom-Based Filtering**: Browse by specific health conditions
- **Cultural System Filtering**: Explore traditions by region
- **Plant Family Search**: Discover related medicinal plants

### 💎 **Beautiful Modern Interface**
- **Animated Branding**: Curea logo displayed in 8 cultural languages/scripts
- **Glassmorphism Design**: Modern, translucent UI with depth
- **Responsive Layout**: Seamless experience across all devices
- **Dark Theme**: Eye-friendly interface with gradient backgrounds
- **Smooth Animations**: Framer Motion-powered transitions

## 🏗️ Architecture

```
curea/
├── backend/
│   └── app/
│       ├── main.py                        # FastAPI application
│       ├── database/
│       │   ├── models.py                  # SQLAlchemy ORM models
│       │   └── connection.py              # Database connection
│       ├── routers/
│       │   ├── medicines.py               # Medicine endpoints
│       │   ├── plants.py                  # Plant database endpoints
│       │   ├── symptoms.py                # Symptom lookup
│       │   ├── cultural_systems.py        # Traditional systems
│       │   ├── ai_analysis.py             # DeepSeek AI integration
│       │   └── search.py                  # Advanced search
│       ├── scrapers/
│       │   ├── wikipedia_scraper.py       # Wikipedia data collection
│       │   ├── american_dragon_scraper.py # Herbal database scraper
│       │   └── data_cleaner.py            # Data cleaning/structuring
│       └── middleware/
│           ├── rate_limiting.py           # API rate limits
│           └── logging_middleware.py      # Request logging
│
├── medicine-frontend/
│   ├── src/
│   │   ├── App.jsx                        # Main React app
│   │   ├── components/
│   │   │   ├── Layout/
│   │   │   │   ├── Navbar.jsx            # Navigation bar
│   │   │   │   └── Footer.jsx            # Footer component
│   │   │   └── UI/
│   │   │       └── FloatingElements.jsx  # Animated backgrounds
│   │   ├── pages/
│   │   │   ├── Home.jsx                   # Landing page
│   │   │   ├── SymptomChecker.jsx         # AI symptom analysis
│   │   │   ├── MedicineLibrary.jsx        # Browse medicines
│   │   │   ├── PlantDatabase.jsx          # Medicinal plants
│   │   │   ├── CulturalSystems.jsx        # Traditional systems
│   │   │   └── Search.jsx                 # Advanced search
│   │   └── index.css                      # Tailwind styles
│   ├── package.json
│   └── vite.config.js
│
├── scripts/
│   ├── data_collection.py                 # Wikipedia scraper runner
│   ├── run_herb_scraper.py                # American Dragon scraper
│   ├── setup_database.py                  # Database initialization
│   └── import_american_dragon_herbs.py    # Data import
│
├── data/
│   ├── raw/                                # Raw scraped data
│   │   └── wikipedia/
│   └── processed/                          # Cleaned structured data
│       ├── traditional_medicine_cleaned.json
│       └── expanded_traditional_medicine_cleaned.json
│
└── traditional_medicine.db                 # SQLite database
```

## 🚀 Getting Started

### Prerequisites

**Backend:**
- Python 3.8+
- pip
- DeepSeek API key (for AI features)

**Frontend:**
- Node.js 16+
- npm or yarn

### Installation

#### 1. Clone Repository
```bash
git clone https://github.com/tmhassan/curea.git
cd curea
```

#### 2. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# On macOS/Linux:
source venv/bin/activate
# On Windows:
venv\Scripts\activate

# Install dependencies
pip install fastapi uvicorn sqlalchemy python-dotenv requests beautifulsoup4 lxml openai
```

#### 3. Configure Environment

Create a `.env` file in the `backend/` directory:

```env
# DeepSeek AI Configuration (for AI symptom analysis)
DEEPSEEK_API_KEY=your_deepseek_api_key_here

# Database Configuration
DATABASE_URL=sqlite:///./traditional_medicine.db

# API Configuration
API_HOST=0.0.0.0
API_PORT=8000

# CORS Origins (for frontend)
CORS_ORIGINS=["http://localhost:5173", "http://localhost:3000"]
```

#### 4. Initialize Database

```bash
# From project root
python scripts/setup_database.py
```

This will:
- Create the SQLite database schema
- Import initial medicine data
- Set up indexes for fast queries

#### 5. Run Backend Server

```bash
# From backend directory
cd backend
python app/main.py

# Or with uvicorn directly
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Backend will be available at:
- **API Base**: `http://localhost:8000`
- **Interactive Docs**: `http://localhost:8000/docs`
- **Health Check**: `http://localhost:8000/api/v1/health`

#### 6. Frontend Setup

```bash
# Navigate to frontend directory (from project root)
cd medicine-frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

Frontend will be available at `http://localhost:5173`

## 📖 Usage

### Web Interface

1. **Symptom Checker**: 
   - Describe your symptoms in natural language
   - AI analyzes and recommends traditional remedies
   - View multiple cultural perspectives

2. **Browse Medicines**:
   - Filter by cultural system (TCM, Ayurveda, etc.)
   - Search by name or ingredients
   - View preparation methods and dosages

3. **Explore Plants**:
   - Discover medicinal plants by family
   - Learn botanical names and properties
   - See traditional uses across cultures

4. **Cultural Systems**:
   - Learn about different healing traditions
   - Understand diagnostic approaches
   - Explore philosophy and principles

### API Usage

#### Get Medicine Information
```bash
curl http://localhost:8000/api/v1/medicines/1
```

Response:
```json
{
  "id": 1,
  "common_name": "Ginseng",
  "scientific_name": "Panax ginseng",
  "primary_system": "Traditional Chinese Medicine",
  "traditional_uses": ["Energy enhancement", "Immune support", "Stress relief"],
  "preparation_methods": ["Decoction", "Powder", "Tincture"],
  "dosage": "1-2g daily of root powder",
  "safety_warnings": ["Not for use during pregnancy", "May interact with blood thinners"],
  "contraindications": ["Hypertension", "Pregnancy"]
}
```

#### AI Symptom Analysis
```bash
curl -X POST http://localhost:8000/api/v1/ai/analyze-symptoms \
  -H "Content-Type: application/json" \
  -d '{
    "symptoms": "headache and fatigue",
    "duration": "3 days",
    "severity": "moderate"
  }'
```

Response:
```json
{
  "analysis": {
    "interpreted_symptoms": ["Headache", "Fatigue"],
    "possible_causes": ["Stress", "Dehydration", "Sleep deprivation"],
    "severity_assessment": "Moderate",
    "urgency": "Non-urgent"
  },
  "recommendations": [
    {
      "medicine": "Lavender Tea",
      "system": "European Herbalism",
      "rationale": "Traditionally used for tension headaches and relaxation",
      "preparation": "Steep 1-2 tsp dried flowers in hot water for 10 minutes",
      "confidence": 0.85
    },
    {
      "medicine": "Ginseng",
      "system": "Traditional Chinese Medicine",
      "rationale": "Adaptogen for fatigue and energy restoration",
      "preparation": "1g root powder twice daily",
      "confidence": 0.78
    }
  ],
  "safety_note": "Consult healthcare provider if symptoms persist beyond 7 days",
  "ai_powered": true
}
```

#### Search Medicines
```bash
curl "http://localhost:8000/api/v1/search?q=ginger&system=Ayurveda"
```

#### Get Database Statistics
```bash
curl http://localhost:8000/api/v1/stats
```

## 🗄️ Database Schema

### Core Tables

#### Medicines
```sql
CREATE TABLE medicines (
    id INTEGER PRIMARY KEY,
    common_name VARCHAR(255) NOT NULL,
    scientific_name VARCHAR(255),
    primary_system VARCHAR(100),
    traditional_uses TEXT[],
    preparation_methods TEXT[],
    dosage TEXT,
    safety_warnings TEXT[],
    contraindications TEXT[],
    drug_interactions TEXT[],
    plant_parts_used TEXT[],
    active_compounds TEXT[],
    evidence_level VARCHAR(20),
    created_at DATETIME,
    updated_at DATETIME
);
```

#### Plants
```sql
CREATE TABLE plants (
    id INTEGER PRIMARY KEY,
    common_name VARCHAR(255) NOT NULL,
    scientific_name VARCHAR(255) UNIQUE,
    family VARCHAR(100),
    genus VARCHAR(100),
    indigenous_names JSON,
    habitat TEXT,
    growing_conditions TEXT,
    harvesting_notes TEXT,
    conservation_status VARCHAR(50),
    created_at DATETIME
);
```

#### Cultural Systems
```sql
CREATE TABLE cultural_systems (
    id INTEGER PRIMARY KEY,
    name VARCHAR(100) UNIQUE NOT NULL,
    region VARCHAR(100),
    philosophy TEXT,
    diagnostic_methods TEXT[],
    treatment_principles TEXT[],
    notable_practitioners TEXT[],
    historical_period VARCHAR(100),
    modern_status VARCHAR(100)
);
```

#### Symptoms
```sql
CREATE TABLE symptoms (
    id INTEGER PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    category VARCHAR(100),
    severity_indicators TEXT[],
    red_flags TEXT[],
    related_symptoms TEXT[]
);
```

## 🧬 Data Collection Pipeline

Curea aggregates data from multiple authoritative sources:

### 1. Wikipedia Traditional Medicine Scraper
```bash
python scripts/data_collection.py
```

Collects from:
- Traditional medicine practice articles
- Herbal medicine entries
- Cultural healing system pages
- Medicinal plant databases

### 2. American Dragon Herbs Database
```bash
python scripts/run_herb_scraper.py
```

Scrapes comprehensive herbal information:
- 650+ Chinese herbs with detailed profiles
- Traditional indications and combinations
- Preparation methods and dosages
- Safety information and contraindications

### 3. Data Cleaning & Structuring
Automated pipeline:
- Deduplication and normalization
- Scientific name validation
- Safety warning extraction
- Cross-cultural mapping

## 🌐 Supported Cultural Systems

1. **Traditional Chinese Medicine (TCM)** - 中医
2. **Ayurveda** - आयुर्वेद (India)
3. **Unani Medicine** - طب یونانی (Greco-Arabic)
4. **African Traditional Medicine** - Multiple traditions
5. **Native American Medicine** - Various tribal systems
6. **Kampo** - 漢方 (Japanese herbal medicine)
7. **Korean Traditional Medicine** - 한의학
8. **Tibetan Medicine** - སོ་བ་རིག་པ་
9. **Siddha Medicine** - சித்த மருத்துவம் (South India)
10. **European Herbalism** - Various traditions

## 🔧 Technology Stack

### Backend
- **FastAPI**: Modern async Python web framework
- **SQLAlchemy**: ORM for database operations
- **SQLite**: Embedded database (production-ready)
- **DeepSeek AI**: Advanced language model for symptom analysis
- **BeautifulSoup**: Web scraping library
- **Uvicorn**: ASGI server

### Frontend
- **React**: UI library
- **Vite**: Lightning-fast build tool
- **Tailwind CSS**: Utility-first CSS framework
- **Framer Motion**: Smooth animations
- **Heroicons**: Beautiful icon set
- **React Router**: Client-side routing

### Data Sources
- **Wikipedia**: Traditional medicine articles
- **American Dragon Herbs**: Comprehensive TCM database
- **PubMed** (planned): Scientific literature
- **Traditional Texts** (planned): Classical medical texts

## 🎯 Use Cases

1. **Personal Health Research**: Learn about traditional remedies for common ailments
2. **Healthcare Education**: Study traditional medicine systems
3. **Herbalist Reference**: Quick lookup for practitioners
4. **Cultural Preservation**: Document indigenous healing knowledge
5. **Academic Research**: Ethnobotany and medical anthropology
6. **Complementary Medicine**: Integrate with modern healthcare

## ⚠️ Important Disclaimers

### Medical Advice
- **Educational purposes only** - Not a substitute for medical advice
- **Consult healthcare providers** before using any remedies
- **Individual responses vary** - Traditional remedies affect people differently
- **Drug interactions** - Traditional medicines can interact with pharmaceuticals

### Cultural Sensitivity
- Traditional knowledge is sacred to many communities
- Proper attribution and respect for indigenous wisdom
- Not all practices are appropriate for commercialization
- Consult traditional practitioners when possible

### Legal Status
- Legal status of herbs varies by country
- Some plants may be restricted or endangered
- Verify local regulations before harvesting or purchasing
- Respect conservation efforts

## 🚀 Roadmap

### Phase 1: Core Platform ✅
- [x] Medicine database
- [x] Plant library
- [x] Cultural systems
- [x] Basic search
- [x] API endpoints

### Phase 2: AI Enhancement (In Progress)
- [x] DeepSeek AI integration
- [x] Symptom analysis
- [ ] Personalized recommendations
- [ ] Multi-symptom analysis
- [ ] Remedy interaction checker

### Phase 3: Advanced Features
- [ ] User accounts and saved remedies
- [ ] Community reviews and experiences
- [ ] Practitioner directory
- [ ] Preparation video tutorials
- [ ] Mobile apps (iOS/Android)

### Phase 4: Data Expansion
- [ ] PubMed scientific literature integration
- [ ] Classical text translations
- [ ] Indigenous practitioner contributions
- [ ] Photographic plant identification
- [ ] 10,000+ medicines

## 🤝 Contributing

Contributions welcome! Areas for improvement:

1. **Data Collection**: Add more traditional medicine sources
2. **Cultural Systems**: Document additional healing traditions
3. **Safety Information**: Expand contraindication data
4. **Translations**: Add more languages to the interface
5. **Testing**: Unit and integration tests

## 📄 License

MIT License - Free for educational and research purposes.

## 🙏 Acknowledgments

- Traditional healers and practitioners worldwide
- Wikipedia contributors documenting traditional medicine
- American Dragon Herbs for comprehensive TCM data
- Indigenous communities preserving ancestral knowledge

## 📧 Contact

Created by [@tmhassan](https://github.com/tmhassan)

---

**curea** - *where ancient wisdom meets modern intelligence* 🌿
