import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  SparklesIcon,
  HeartIcon,
  ExclamationTriangleIcon,
  LightBulbIcon,
  BeakerIcon,
  ClockIcon,
  StarIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  ShareIcon,
  BookmarkIcon
} from '@heroicons/react/24/outline';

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
        <div className="prose prose-invert max-w-none">
          <div className="text-white/90 leading-relaxed whitespace-pre-line">
            {result.ai_analysis}
          </div>
        </div>
      </div>

      {/* Safety Warnings */}
      {result.safety_warnings?.length > 0 && (
        <div className="glass-card rounded-2xl p-8 border-l-4 border-yellow-400">
          <div className="flex items-center mb-4">
            <ExclamationTriangleIcon className="w-6 h-6 text-yellow-400 mr-3" />
            <h3 className="text-xl font-semibold text-white">Important Safety Information</h3>
          </div>
          <ul className="space-y-2">
            {result.safety_warnings.map((warning, index) => (
              <li key={index} className="flex items-start text-white/90">
                <ExclamationTriangleIcon className="w-4 h-4 text-yellow-400 mr-2 mt-1 flex-shrink-0" />
                <span>{warning}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Suggested Remedies */}
      {result.suggested_remedies?.length > 0 && (
        <div className="glass-card rounded-2xl p-8">
          <button
            onClick={() => toggleSection('remedies')}
            className="flex items-center justify-between w-full mb-6"
          >
            <div className="flex items-center">
              <BeakerIcon className="w-6 h-6 text-green-400 mr-3" />
              <h3 className="text-2xl font-semibold text-white">Suggested Remedies</h3>
            </div>
            {expandedSections.remedies ? (
              <ChevronUpIcon className="w-6 h-6 text-white" />
            ) : (
              <ChevronDownIcon className="w-6 h-6 text-white" />
            )}
          </button>

          <AnimatePresence>
            {expandedSections.remedies && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="space-y-4"
              >
                {result.suggested_remedies.map((remedy, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="glass-button p-6 rounded-xl"
                  >
                    <h4 className="text-lg font-semibold text-white mb-2">
                      {remedy.name}
                    </h4>
                    {remedy.description && (
                      <p className="text-white/80 mb-3">{remedy.description}</p>
                    )}
                    {remedy.preparation && (
                      <div className="mb-2">
                        <span className="text-white/70 font-medium">Preparation: </span>
                        <span className="text-white">{remedy.preparation}</span>
                      </div>
                    )}
                    {remedy.dosage && (
                      <div>
                        <span className="text-white/70 font-medium">Dosage: </span>
                        <span className="text-white">{remedy.dosage}</span>
                      </div>
                    )}
                  </motion.div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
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
                    <span>{recommendation}</span>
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

export default AnalysisResults;
