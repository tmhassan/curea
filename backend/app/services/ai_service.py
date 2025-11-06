import httpx
import json
from typing import List, Dict, Optional, Tuple
import logging
import os
import asyncio
from datetime import datetime, timedelta

logger = logging.getLogger(__name__)

class DeepSeekAIService:
    def __init__(self):
        self.api_key = os.getenv("DEEPSEEK_API_KEY")
        if not self.api_key:
            logger.warning("DEEPSEEK_API_KEY not found in environment variables")
        
        self.base_url = "https://api.deepseek.com/v1"
        self.headers = {
            "Authorization": f"Bearer {self.api_key}",
            "Content-Type": "application/json"
        }
        self.timeout = 120.0  # Increased from 30 to 120 seconds
        self.max_retries = 2   # Reduced from 3 to 2 retries
    
    async def analyze_symptoms(
        self, 
        symptoms: List[str], 
        user_context: Optional[Dict] = None,
        cultural_preference: Optional[str] = None
    ) -> Dict:
        """Comprehensive symptom analysis using DeepSeek AI."""
        
        if not self.api_key:
            return self._get_fallback_analysis(symptoms)
        
        # Create comprehensive prompt
        prompt = self._create_comprehensive_prompt(symptoms, user_context, cultural_preference)
        
        try:
            async with httpx.AsyncClient(timeout=self.timeout) as client:
                for attempt in range(self.max_retries):
                    try:
                        response = await client.post(
                            f"{self.base_url}/chat/completions",
                            headers=self.headers,
                            json={
                                "model": "deepseek-chat",
                                "messages": [
                                    {
                                        "role": "system",
                                        "content": self._get_system_prompt()
                                    },
                                    {
                                        "role": "user", 
                                        "content": prompt
                                    }
                                ],
                                "temperature": 0.6,    # Reduced from 0.7
                                "max_tokens": 800,     # Reduced from 1500
                                "top_p": 0.8          # Reduced from 0.9
                            },
                            timeout=120.0  # Explicit timeout
                        )
                        
                        if response.status_code == 200:
                            result = response.json()
                            ai_analysis = result["choices"][0]["message"]["content"]
                            
                            return self._process_ai_response(ai_analysis, symptoms)
                        
                        elif response.status_code == 429:
                            # Rate limited, wait and retry
                            wait_time = 2 ** attempt
                            logger.warning(f"Rate limited, waiting {wait_time} seconds before retry {attempt + 1}")
                            await asyncio.sleep(wait_time)
                            continue
                        
                        else:
                            logger.error(f"DeepSeek API error: {response.status_code} - {response.text}")
                            if attempt == self.max_retries - 1:
                                return self._get_fallback_analysis(symptoms)
                            
                    except httpx.TimeoutException:
                        logger.warning(f"Request timeout on attempt {attempt + 1}")
                        if attempt == self.max_retries - 1:
                            return self._get_fallback_analysis(symptoms)
                        await asyncio.sleep(2)  # Increased wait time between retries
                        continue
                    except httpx.ConnectTimeout:
                        logger.warning(f"Connection timeout on attempt {attempt + 1}")
                        if attempt == self.max_retries - 1:
                            return self._get_fallback_analysis(symptoms)
                        await asyncio.sleep(2)
                        continue
                    except httpx.ReadTimeout:
                        logger.warning(f"Read timeout on attempt {attempt + 1}")
                        if attempt == self.max_retries - 1:
                            return self._get_fallback_analysis(symptoms)
                        await asyncio.sleep(2)
                        continue
                        
        except Exception as e:
            logger.error(f"Error calling DeepSeek API: {e}")
            return self._get_fallback_analysis(symptoms)
    
    def _get_system_prompt(self) -> str:
        """Get the system prompt for AI analysis."""
        return """You are a highly knowledgeable expert in traditional medicine systems from around the world, including:

- Traditional Chinese Medicine (TCM)
- Ayurveda (Indian traditional medicine)
- African traditional medicine systems
- Native American healing practices
- European herbalism
- Islamic/Unani medicine
- Traditional Japanese medicine (Kampo)
- Korean traditional medicine

Your expertise includes:
- Herbal remedies and plant-based medicines
- Traditional diagnostic methods
- Holistic treatment approaches
- Safety considerations and contraindications
- Cultural contexts of healing practices

Always prioritize safety and emphasize that traditional remedies should complement, not replace, professional medical care. Provide evidence-based information while respecting traditional knowledge systems.

Keep responses concise but comprehensive, focusing on the most relevant traditional approaches."""
    
    def _create_comprehensive_prompt(
        self, 
        symptoms: List[str], 
        user_context: Optional[Dict],
        cultural_preference: Optional[str]
    ) -> str:
        """Create a detailed, comprehensive prompt for symptom analysis."""
        
        symptoms_text = ", ".join(symptoms)
        
        # Shorter, more focused prompt to reduce token usage
        prompt = f"""Analyze these symptoms from a traditional medicine perspective: {symptoms_text}

Provide:

1. **Traditional Interpretations:**
   - How TCM, Ayurveda, or other systems view these symptoms
   - Possible underlying imbalances

2. **Natural Remedies:**
   - 3-5 specific herbs/remedies for these symptoms
   - Basic preparation methods

3. **Lifestyle Recommendations:**
   - Key dietary advice
   - Simple lifestyle changes

4. **Safety Notes:**
   - Important warnings
   - When to seek medical care"""
        
        # Add user context if provided
        if user_context:
            if user_context.get('age'):
                prompt += f"\nUser age: {user_context['age']}"
            if user_context.get('location'):
                prompt += f"\nLocation: {user_context['location']}"
        
        # Add cultural preference
        if cultural_preference:
            prompt += f"\nFocus on: {cultural_preference}"
        
        prompt += "\n\nBe concise but thorough. Include safety warnings."
        
        return prompt
    
    def _process_ai_response(self, ai_text: str, symptoms: List[str]) -> Dict:
        """Process and structure the AI response."""
        
        # Extract different sections from the response
        sections = self._extract_sections(ai_text)
        
        return {
            "ai_analysis": ai_text,
            "structured_analysis": sections,
            "suggested_remedies": self._extract_remedies(ai_text),
            "lifestyle_recommendations": self._extract_lifestyle_tips(ai_text),
            "safety_warnings": self._extract_safety_warnings(ai_text),
            "cultural_insights": self._extract_cultural_insights(ai_text),
            "confidence_score": self._calculate_confidence_score(ai_text, symptoms),
            "analysis_timestamp": datetime.utcnow().isoformat(),
            "symptoms_analyzed": symptoms
        }
    
    def _extract_sections(self, ai_text: str) -> Dict:
        """Extract structured sections from AI response."""
        sections = {}
        
        # Common section headers to look for
        section_patterns = {
            'interpretations': r'(?i)(traditional interpretations?|interpretations?):?\s*\n(.*?)(?=\n\d+\.|$)',
            'remedies': r'(?i)(natural remedies|herbs?|remedies):?\s*\n(.*?)(?=\n\d+\.|$)',
            'lifestyle': r'(?i)(lifestyle|dietary|diet):?\s*\n(.*?)(?=\n\d+\.|$)',
            'safety': r'(?i)(safety|warnings?):?\s*\n(.*?)(?=\n\d+\.|$)',
            'cultural': r'(?i)(cultural|context|principles?):?\s*\n(.*?)(?=\n\d+\.|$)'
        }
        
        import re
        for section_name, pattern in section_patterns.items():
            match = re.search(pattern, ai_text, re.DOTALL)
            if match:
                sections[section_name] = match.group(2).strip()
        
        return sections
    
    def _extract_remedies(self, ai_text: str) -> List[Dict]:
        """Extract specific remedy recommendations."""
        remedies = []
        lines = ai_text.split('\n')
        
        current_remedy = None
        for line in lines:
            line = line.strip()
            
            # Look for herb/remedy names (often in bold or with specific keywords)
            if any(keyword in line.lower() for keyword in ['herb:', 'remedy:', 'plant:', 'tea:', 'tincture:']):
                if current_remedy:
                    remedies.append(current_remedy)
                
                current_remedy = {
                    'name': line,
                    'description': '',
                    'preparation': '',
                    'dosage': ''
                }
            
            elif current_remedy and line:
                if 'preparation' in line.lower() or 'method' in line.lower():
                    current_remedy['preparation'] = line
                elif 'dosage' in line.lower() or 'amount' in line.lower():
                    current_remedy['dosage'] = line
                else:
                    current_remedy['description'] += ' ' + line
        
        if current_remedy:
            remedies.append(current_remedy)
        
        return remedies[:8]  # Reduced from 10 to 8 remedies
    
    def _extract_lifestyle_tips(self, ai_text: str) -> List[str]:
        """Extract lifestyle and dietary recommendations."""
        tips = []
        lines = ai_text.split('\n')
        
        for line in lines:
            line = line.strip()
            if any(keyword in line.lower() for keyword in ['avoid', 'eat', 'drink', 'exercise', 'sleep', 'stress']):
                if len(line) > 10 and line not in tips:
                    tips.append(line)
        
        return tips[:6]  # Reduced from 8 to 6 tips
    
    def _extract_safety_warnings(self, ai_text: str) -> List[str]:
        """Extract safety warnings and contraindications."""
        warnings = []
        lines = ai_text.split('\n')
        
        for line in lines:
            line = line.strip()
            if any(keyword in line.lower() for keyword in ['warning', 'caution', 'avoid', 'consult', 'doctor', 'medical', 'contraindication']):
                if len(line) > 15 and line not in warnings:
                    warnings.append(line)
        
        return warnings[:5]  # Reduced from 6 to 5 warnings
    
    def _extract_cultural_insights(self, ai_text: str) -> List[str]:
        """Extract cultural context and traditional medicine principles."""
        insights = []
        lines = ai_text.split('\n')
        
        for line in lines:
            line = line.strip()
            if any(keyword in line.lower() for keyword in ['traditional', 'culture', 'ancient', 'philosophy', 'principle', 'balance', 'energy']):
                if len(line) > 20 and line not in insights:
                    insights.append(line)
        
        return insights[:4]  # Reduced from 5 to 4 insights
    
    def _calculate_confidence_score(self, ai_text: str, symptoms: List[str]) -> float:
        """Calculate confidence score based on response quality."""
        score = 0.5  # Base score
        
        # Increase score based on response length and detail
        if len(ai_text) > 300:
            score += 0.1
        if len(ai_text) > 600:
            score += 0.1
        
        # Increase score if specific remedies are mentioned
        if any(keyword in ai_text.lower() for keyword in ['herb', 'tea', 'tincture', 'remedy']):
            score += 0.1
        
        # Increase score if safety warnings are included
        if any(keyword in ai_text.lower() for keyword in ['warning', 'caution', 'consult']):
            score += 0.1
        
        # Increase score if multiple traditional systems are mentioned
        systems_mentioned = sum(1 for system in ['tcm', 'ayurveda', 'chinese', 'indian', 'african'] 
                              if system in ai_text.lower())
        score += min(0.1, systems_mentioned * 0.02)
        
        return min(1.0, score)
    
    def _get_fallback_analysis(self, symptoms: List[str]) -> Dict:
        """Provide fallback analysis when AI service is unavailable."""
        return {
            "ai_analysis": f"AI analysis is temporarily unavailable. For the symptoms: {', '.join(symptoms)}, please consult traditional medicine resources or healthcare professionals for guidance.",
            "structured_analysis": {},
            "suggested_remedies": [],
            "lifestyle_recommendations": [
                "Stay hydrated with plenty of water",
                "Get adequate rest and sleep",
                "Maintain a balanced diet",
                "Consider gentle exercise if appropriate"
            ],
            "safety_warnings": [
                "Always consult healthcare professionals for persistent symptoms",
                "This system provides educational information only",
                "Seek immediate medical attention for severe symptoms"
            ],
            "cultural_insights": [],
            "confidence_score": 0.3,
            "analysis_timestamp": datetime.utcnow().isoformat(),
            "symptoms_analyzed": symptoms,
            "fallback_mode": True
        }

    async def get_remedy_details(self, remedy_name: str) -> Dict:
        """Get detailed information about a specific remedy."""
        if not self.api_key:
            return {"error": "AI service unavailable"}
        
        # Shorter, more focused prompt
        prompt = f"""Provide concise information about the traditional remedy: {remedy_name}

Include:
1. Main traditional uses
2. Basic preparation method
3. Key safety considerations
4. Cultural background

Be brief but informative."""
        
        try:
            async with httpx.AsyncClient(timeout=self.timeout) as client:
                response = await client.post(
                    f"{self.base_url}/chat/completions",
                    headers=self.headers,
                    json={
                        "model": "deepseek-chat",
                        "messages": [
                            {"role": "system", "content": self._get_system_prompt()},
                            {"role": "user", "content": prompt}
                        ],
                        "temperature": 0.6,
                        "max_tokens": 600  # Reduced from 1000
                    },
                    timeout=120.0
                )
                
                if response.status_code == 200:
                    result = response.json()
                    return {
                        "remedy_name": remedy_name,
                        "detailed_info": result["choices"][0]["message"]["content"],
                        "timestamp": datetime.utcnow().isoformat()
                    }
                else:
                    return {"error": f"AI service error: {response.status_code}"}
                    
        except Exception as e:
            logger.error(f"Error getting remedy details: {e}")
            return {"error": "Failed to retrieve remedy details"}
