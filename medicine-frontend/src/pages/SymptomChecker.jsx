import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  MagnifyingGlassIcon,
  SparklesIcon,
  HeartIcon,
  ExclamationTriangleIcon,
  ClockIcon,
  CheckCircleIcon,
  XMarkIcon,
  PlusIcon,
  LightBulbIcon,
  GlobeAltIcon,
  ShieldCheckIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  StarIcon,
  BeakerIcon,
  ShareIcon,
  BookmarkIcon
} from '@heroicons/react/24/outline';
import { apiService } from '../services/api';
import SymptomInput from '../components/SymptomChecker/SymptomInput';
import CulturalSystemSelector from '../components/SymptomChecker/CulturalSystemSelector';
import LoadingAnalysis from '../components/SymptomChecker/LoadingAnalysis';
import RecentAnalyses from '../components/SymptomChecker/RecentAnalyses';

// Markdown renderer for AI analysis
const MarkdownRenderer = ({ content }) => {
  if (!content) return null;

  const renderMarkdown = (text) => {
    const lines = text.split('\n');
    const elements = [];
    let currentList = [];

    lines.forEach((line, index) => {
      const trimmedLine = line.trim();
      
      if (!trimmedLine) {
        if (currentList.length > 0) {
          elements.push(
            <ul key={`list-${index}`} className="list-disc list-inside space-y-1 mb-4 text-white/80">
              {currentList.map((item, i) => (
                <li key={i} className="leading-relaxed">{item}</li>
              ))}
            </ul>
          );
          currentList = [];
        }
        return;
      }

      if (trimmedLine.startsWith('###')) {
        const headerText = trimmedLine.replace(/^###\s*/, '').replace(/\*\*/g, '');
        elements.push(
          <h3 key={index} className="text-xl font-semibold text-white mb-3 mt-6 first:mt-0">
            {headerText}
          </h3>
        );
      } else if (trimmedLine.startsWith('##')) {
        const headerText = trimmedLine.replace(/^##\s*/, '').replace(/\*\*/g, '');
        elements.push(
          <h2 key={index} className="text-2xl font-bold text-white mb-4 mt-6 first:mt-0">
            {headerText}
          </h2>
        );
      } else if (trimmedLine.match(/^[\d]+\.\s/) || trimmedLine.startsWith('- ') || trimmedLine.startsWith('* ')) {
        const listItem = trimmedLine.replace(/^[\d]+\.\s|^[-*]\s/, '').replace(/\*\*/g, '');
        currentList.push(listItem);
      } else if (trimmedLine.includes('**')) {
        const processedLine = trimmedLine.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
        elements.push(
          <p key={index} className="text-white/80 mb-3 leading-relaxed" 
             dangerouslySetInnerHTML={{ __html: processedLine }} />
        );
      } else {
        elements.push(
          <p key={index} className="text-white/80 mb-3 leading-relaxed">
            {trimmedLine}
          </p>
        );
      }
    });

    if (currentList.length > 0) {
      elements.push(
        <ul key="final-list" className="list-disc list-inside space-y-1 mb-4 text-white/80">
          {currentList.map((item, i) => (
            <li key={i} className="leading-relaxed">{item}</li>
          ))}
        </ul>
      );
    }

    return elements;
  };

  return (
    <div className="prose prose-invert max-w-none">
      {renderMarkdown(content)}
    </div>
  );
};

// Analysis Results Component
const AnalysisResults = ({ result }) => {
  const [expandedSections, setExpandedSections] = useState({
    remedies: true,
    lifestyle: false,
    cultural: false,
    database: false
  });

  const toggleSection = (section) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  const getConfidenceColor = (score) => {
    if (score >= 0.8) return 'text-green-400';
    if (score >= 0.6) return 'text-yellow-400';
    return 'text-red-400';
  };

  const getConfidenceText = (score) => {
    if (score >= 0.8) return 'High Confidence';
    if (score >= 0.6) return 'Moderate Confidence';
    return 'Low Confidence';
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      {/* Analysis Header */}
      <div className="glass-card rounded-2xl p-8">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <SparklesIcon className="w-8 h-8 text-green-400" />
            <h2 className="text-3xl font-bold text-white">Analysis Complete</h2>
          </div>
          <div className="flex items-center space-x-4">
            <div className={`flex items-center space-x-2 ${getConfidenceColor(result.confidence_score)}`}>
              <StarIcon className="w-5 h-5" />
              <span className="font-medium">{getConfidenceText(result.confidence_score)}</span>
            </div>
            <div className="flex items-center space-x-2 text-white/60">
              <ClockIcon className="w-5 h-5" />
              <span>{(result.processing_time_ms / 1000).toFixed(1)}s</span>
            </div>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-6">
          <div className="text-center">
            <div className="text-2xl font-bold text-white mb-1">
              {result.symptoms_analyzed.length}
            </div>
            <div className="text-white/70">Symptoms Analyzed</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-white mb-1">
              {Math.round(result.confidence_score * 100)}%
            </div>
            <div className="text-white/70">Confidence Score</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-white mb-1">
              {result.database_matches?.length || 0}
            </div>
            <div className="text-white/70">Database Matches</div>
          </div>
        </div>

        {result.cultural_preference && (
          <div className="glass-button px-4 py-2 rounded-full inline-block">
            <span className="text-white/80">Focus: </span>
            <span className="text-white font-medium capitalize">{result.cultural_preference}</span>
          </div>
        )}
      </div>

      {/* AI Analysis */}
      <div className="glass-card rounded-2xl p-8">
        <div className="flex items-center mb-6">
          <SparklesIcon className="w-6 h-6 text-blue-400 mr-3" />
          <h3 className="text-2xl font-semibold text-white">AI Analysis</h3>
        </div>
        <MarkdownRenderer content={result.ai_analysis} />
      </div>

      {/* Safety Warnings */}
      {result.safety_warnings?.length > 0 && (
        <div className="glass-card rounded-2xl p-8 border-l-4 border-yellow-400">
          <div className="flex items-center mb-4">
            <ExclamationTriangleIcon className="w-6 h-6 text-yellow-400 mr-3" />
            <h3 className="text-xl font-semibold text-white">Important Safety Information</h3>
          </div>
          <div className="space-y-3">
            {result.safety_warnings.map((warning, index) => (
              <div key={index} className="flex items-start text-white/90">
                <ExclamationTriangleIcon className="w-4 h-4 text-yellow-400 mr-2 mt-1 flex-shrink-0" />
                <MarkdownRenderer content={warning} />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Lifestyle Recommendations */}
      {result.lifestyle_recommendations?.length > 0 && (
        <div className="glass-card rounded-2xl p-8">
          <button
            onClick={() => toggleSection('lifestyle')}
            className="flex items-center justify-between w-full mb-6"
          >
            <div className="flex items-center">
              <LightBulbIcon className="w-6 h-6 text-yellow-400 mr-3" />
              <h3 className="text-2xl font-semibold text-white">Lifestyle Recommendations</h3>
            </div>
            {expandedSections.lifestyle ? (
              <ChevronUpIcon className="w-6 h-6 text-white" />
            ) : (
              <ChevronDownIcon className="w-6 h-6 text-white" />
            )}
          </button>

          <AnimatePresence>
            {expandedSections.lifestyle && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="space-y-3"
              >
                {result.lifestyle_recommendations.map((recommendation, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="flex items-start text-white/90"
                  >
                    <LightBulbIcon className="w-4 h-4 text-yellow-400 mr-3 mt-1 flex-shrink-0" />
                    <MarkdownRenderer content={recommendation} />
                  </motion.div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Database Matches */}
      {result.database_matches?.length > 0 && (
        <div className="glass-card rounded-2xl p-8">
          <button
            onClick={() => toggleSection('database')}
            className="flex items-center justify-between w-full mb-6"
          >
            <div className="flex items-center">
              <HeartIcon className="w-6 h-6 text-red-400 mr-3" />
              <h3 className="text-2xl font-semibold text-white">
                Database Matches ({result.database_matches.length})
              </h3>
            </div>
            {expandedSections.database ? (
              <ChevronUpIcon className="w-6 h-6 text-white" />
            ) : (
              <ChevronDownIcon className="w-6 h-6 text-white" />
            )}
          </button>

          <AnimatePresence>
            {expandedSections.database && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="space-y-4"
              >
                {result.database_matches.slice(0, 5).map((match, index) => (
                  <motion.div
                    key={match.medicine.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="glass-button p-6 rounded-xl"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <h4 className="text-lg font-semibold text-white">
                        {match.medicine.name}
                      </h4>
                      <div className="text-sm text-green-400 font-medium">
                        {Math.round(match.match_info.relevance_score)}% match
                      </div>
                    </div>
                    
                    {match.medicine.scientific_name && (
                      <p className="text-white/60 italic mb-2">
                        {match.medicine.scientific_name}
                      </p>
                    )}
                    
                    <p className="text-white/80 mb-3">
                      {match.medicine.description}
                    </p>
                    
                    {match.match_info.matched_uses?.length > 0 && (
                      <div>
                        <span className="text-white/70 font-medium">Matched uses: </span>
                        <span className="text-white">
                          {match.match_info.matched_uses.join(', ')}
                        </span>
                      </div>
                    )}
                  </motion.div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-4">
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="flex-1 glass-button px-6 py-3 rounded-xl flex items-center justify-center space-x-2 text-white"
        >
          <BookmarkIcon className="w-5 h-5" />
          <span>Save Analysis</span>
        </motion.button>
        
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="flex-1 glass-button px-6 py-3 rounded-xl flex items-center justify-center space-x-2 text-white"
        >
          <ShareIcon className="w-5 h-5" />
          <span>Share Results</span>
        </motion.button>
      </div>
    </motion.div>
  );
};

const SymptomChecker = () => {
  const [symptoms, setSymptoms] = useState([]);
  const [currentSymptom, setCurrentSymptom] = useState('');
  const [culturalPreference, setCulturalPreference] = useState('');
  const [userContext, setUserContext] = useState({});
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [suggestions, setSuggestions] = useState([]);
  const [recentAnalyses, setRecentAnalyses] = useState([]);
  const [showAdvancedOptions, setShowAdvancedOptions] = useState(false);

  // Load recent analyses from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('recentAnalyses');
    if (saved) {
      setRecentAnalyses(JSON.parse(saved));
    }
  }, []);

  // Get symptom suggestions as user types
  useEffect(() => {
    if (currentSymptom.length >= 2) {
      const fetchSuggestions = async () => {
        try {
          const response = await apiService.getSearchSuggestions(currentSymptom);
          setSuggestions(response.data.suggestions.symptoms || []);
        } catch (error) {
          console.error('Error fetching suggestions:', error);
        }
      };
      
      const timeoutId = setTimeout(fetchSuggestions, 300);
      return () => clearTimeout(timeoutId);
    } else {
      setSuggestions([]);
    }
  }, [currentSymptom]);

  const addSymptom = (symptom) => {
    const trimmedSymptom = symptom.trim().toLowerCase();
    if (trimmedSymptom && !symptoms.includes(trimmedSymptom)) {
      setSymptoms([...symptoms, trimmedSymptom]);
      setCurrentSymptom('');
      setSuggestions([]);
    }
  };

  const removeSymptom = (symptomToRemove) => {
    setSymptoms(symptoms.filter(symptom => symptom !== symptomToRemove));
  };

  const handleAnalyze = async () => {
    if (symptoms.length === 0) return;

    setIsAnalyzing(true);
    setAnalysisResult(null);

    try {
      const analysisData = {
        symptoms,
        cultural_preference: culturalPreference,
        user_context: userContext,
        include_database_search: true
      };

      const response = await apiService.analyzeSymptoms(analysisData);
      const result = response.data;
      
      setAnalysisResult(result);
      
      // Save to recent analyses
      const newAnalysis = {
        id: result.analysis_id,
        symptoms,
        culturalPreference,
        timestamp: new Date().toISOString(),
        confidence: result.confidence_score
      };
      
      const updatedRecent = [newAnalysis, ...recentAnalyses.slice(0, 4)];
      setRecentAnalyses(updatedRecent);
      localStorage.setItem('recentAnalyses', JSON.stringify(updatedRecent));
      
    } catch (error) {
      console.error('Error analyzing symptoms:', error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const resetAnalysis = () => {
    setSymptoms([]);
    setCurrentSymptom('');
    setCulturalPreference('');
    setUserContext({});
    setAnalysisResult(null);
    setShowAdvancedOptions(false);
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { y: 30, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        duration: 0.5,
        ease: "easeOut"
      }
    }
  };

  return (
    <div className="min-h-screen pt-20 pb-16 px-4 sm:px-6 lg:px-8 animated-bg">
      <motion.div
        initial="hidden"
        animate="visible"
        variants={containerVariants}
        className="max-w-7xl mx-auto"
      >
        {/* Header */}
        <motion.div variants={itemVariants} className="text-center mb-12">
          <div className="flex items-center justify-center mb-6">
            <div className="w-16 h-16 glass-card rounded-full flex items-center justify-center mr-4">
              <SparklesIcon className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-4xl md:text-6xl font-display font-bold text-white">
              AI Symptom Checker
            </h1>
          </div>
          <p className="text-xl text-white/80 max-w-3xl mx-auto leading-relaxed">
            Discover traditional medicine remedies powered by artificial intelligence. 
            Enter your symptoms and get personalized recommendations from ancient healing traditions.
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Analysis Panel */}
          <div className="lg:col-span-2 space-y-8">
            {/* Symptom Input Section */}
            <motion.div variants={itemVariants} className="glass-card rounded-2xl p-8">
              <div className="flex items-center mb-6">
                <HeartIcon className="w-6 h-6 text-red-400 mr-3" />
                <h2 className="text-2xl font-semibold text-white">Enter Your Symptoms</h2>
              </div>

              <SymptomInput
                currentSymptom={currentSymptom}
                setCurrentSymptom={setCurrentSymptom}
                suggestions={suggestions}
                onAddSymptom={addSymptom}
              />

              {/* Selected Symptoms */}
              <AnimatePresence>
                {symptoms.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mt-6"
                  >
                    <h3 className="text-lg font-medium text-white mb-4">Selected Symptoms:</h3>
                    <div className="flex flex-wrap gap-3">
                      {symptoms.map((symptom, index) => (
                        <motion.div
                          key={symptom}
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          exit={{ scale: 0 }}
                          className="glass-button px-4 py-2 rounded-full flex items-center space-x-2 text-white"
                        >
                          <span className="capitalize">{symptom}</span>
                          <button
                            onClick={() => removeSymptom(symptom)}
                            className="hover:text-red-400 transition-colors"
                          >
                            <XMarkIcon className="w-4 h-4" />
                          </button>
                        </motion.div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>

            {/* Cultural System Selection - FIXED z-index and spacing */}
            <motion.div variants={itemVariants} className="glass-card rounded-2xl p-8 relative z-40">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center">
                  <GlobeAltIcon className="w-6 h-6 text-blue-400 mr-3" />
                  <h2 className="text-2xl font-semibold text-white">Cultural Preference</h2>
                </div>
                <span className="text-sm text-white/60">(Optional)</span>
              </div>

              <div className="relative z-50">
                <CulturalSystemSelector
                  value={culturalPreference}
                  onChange={setCulturalPreference}
                />
              </div>
            </motion.div>

            {/* Advanced Options - FIXED positioning and z-index */}
            <motion.div variants={itemVariants} className="glass-card rounded-2xl p-8 relative z-30">
              <button
                onClick={() => setShowAdvancedOptions(!showAdvancedOptions)}
                className="flex items-center justify-between w-full text-left"
              >
                <div className="flex items-center">
                  <LightBulbIcon className="w-6 h-6 text-yellow-400 mr-3" />
                  <h2 className="text-2xl font-semibold text-white">Advanced Options</h2>
                </div>
                <motion.div
                  animate={{ rotate: showAdvancedOptions ? 180 : 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <PlusIcon className="w-6 h-6 text-white" />
                </motion.div>
              </button>

              <AnimatePresence>
                {showAdvancedOptions && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mt-6 space-y-4"
                  >
                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-white/80 mb-2">Age (Optional)</label>
                        <input
                          type="number"
                          placeholder="Enter your age"
                          className="glass-input w-full px-4 py-3 rounded-lg"
                          value={userContext.age || ''}
                          onChange={(e) => setUserContext({...userContext, age: e.target.value})}
                        />
                      </div>
                      <div>
                        <label className="block text-white/80 mb-2">Location (Optional)</label>
                        <input
                          type="text"
                          placeholder="Your location"
                          className="glass-input w-full px-4 py-3 rounded-lg"
                          value={userContext.location || ''}
                          onChange={(e) => setUserContext({...userContext, location: e.target.value})}
                        />
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>

            {/* Action Buttons - FIXED spacing and positioning */}
            <motion.div variants={itemVariants} className="flex flex-col sm:flex-row gap-4 relative z-20">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleAnalyze}
                disabled={symptoms.length === 0 || isAnalyzing}
                className={`flex-1 flex items-center justify-center space-x-3 px-8 py-4 rounded-xl font-semibold text-lg transition-all duration-200 ${
                  symptoms.length === 0 || isAnalyzing
                    ? 'bg-gray-500/50 text-gray-300 cursor-not-allowed'
                    : 'bg-gradient-to-r from-green-500 to-blue-500 text-white hover:from-green-600 hover:to-blue-600 shadow-lg hover:shadow-xl'
                }`}
              >
                {isAnalyzing ? (
                  <>
                    <div className="spinner" />
                    <span>Analyzing...</span>
                  </>
                ) : (
                  <>
                    <SparklesIcon className="w-6 h-6" />
                    <span>Analyze Symptoms</span>
                  </>
                )}
              </motion.button>

              {(symptoms.length > 0 || analysisResult) && (
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={resetAnalysis}
                  className="glass-button px-8 py-4 rounded-xl font-semibold text-lg text-white"
                >
                  Reset
                </motion.button>
              )}
            </motion.div>

            {/* Loading Animation */}
            <AnimatePresence>
              {isAnalyzing && (
                <LoadingAnalysis symptoms={symptoms} />
              )}
            </AnimatePresence>

            {/* Analysis Results */}
            <AnimatePresence>
              {analysisResult && !isAnalyzing && (
                <AnalysisResults result={analysisResult} />
              )}
            </AnimatePresence>
          </div>

          {/* Sidebar */}
          <div className="space-y-8 relative z-10">
            {/* Safety Notice */}
            <motion.div variants={itemVariants} className="glass-card rounded-2xl p-6">
              <div className="flex items-center mb-4">
                <ShieldCheckIcon className="w-6 h-6 text-yellow-400 mr-3" />
                <h3 className="text-lg font-semibold text-white">Safety First</h3>
              </div>
              <p className="text-white/80 text-sm leading-relaxed">
                This tool provides educational information about traditional medicine. 
                Always consult healthcare professionals for medical advice, especially for serious symptoms.
              </p>
            </motion.div>

            {/* Recent Analyses */}
            {recentAnalyses.length > 0 && (
              <RecentAnalyses 
                analyses={recentAnalyses}
                onSelectAnalysis={(analysis) => {
                  setSymptoms(analysis.symptoms);
                  setCulturalPreference(analysis.culturalPreference);
                }}
              />
            )}

            {/* Quick Tips */}
            <motion.div variants={itemVariants} className="glass-card rounded-2xl p-6">
              <div className="flex items-center mb-4">
                <LightBulbIcon className="w-6 h-6 text-blue-400 mr-3" />
                <h3 className="text-lg font-semibold text-white">Quick Tips</h3>
              </div>
              <ul className="space-y-3 text-white/80 text-sm">
                <li className="flex items-start">
                  <CheckCircleIcon className="w-4 h-4 text-green-400 mr-2 mt-0.5 flex-shrink-0" />
                  <span>Be specific about your symptoms (e.g., "throbbing headache" vs "headache")</span>
                </li>
                <li className="flex items-start">
                  <CheckCircleIcon className="w-4 h-4 text-green-400 mr-2 mt-0.5 flex-shrink-0" />
                  <span>Select a cultural preference for more targeted recommendations</span>
                </li>
                <li className="flex items-start">
                  <CheckCircleIcon className="w-4 h-4 text-green-400 mr-2 mt-0.5 flex-shrink-0" />
                  <span>Add multiple symptoms for more comprehensive analysis</span>
                </li>
                <li className="flex items-start">
                  <ExclamationTriangleIcon className="w-4 h-4 text-yellow-400 mr-2 mt-0.5 flex-shrink-0" />
                  <span>Seek immediate medical attention for severe or emergency symptoms</span>
                </li>
              </ul>
            </motion.div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default SymptomChecker;
