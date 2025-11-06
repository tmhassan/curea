import React from 'react';
import { motion } from 'framer-motion';
import { 
  ClockIcon,
  StarIcon,
  ArrowRightIcon
} from '@heroicons/react/24/outline';

const RecentAnalyses = ({ analyses, onSelectAnalysis }) => {
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now - date) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return `${diffInHours}h ago`;
    return date.toLocaleDateString();
  };

  const getConfidenceColor = (score) => {
    if (score >= 0.8) return 'text-green-400';
    if (score >= 0.6) return 'text-yellow-400';
    return 'text-red-400';
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card rounded-2xl p-6"
    >
      <div className="flex items-center mb-4">
        <ClockIcon className="w-6 h-6 text-blue-400 mr-3" />
        <h3 className="text-lg font-semibold text-white">Recent Analyses</h3>
      </div>
      
      <div className="space-y-3">
        {analyses.map((analysis, index) => (
          <motion.button
            key={analysis.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            onClick={() => onSelectAnalysis(analysis)}
            className="w-full glass-button p-4 rounded-xl text-left hover:bg-white/10 transition-all duration-200 group"
          >
            <div className="flex items-center justify-between mb-2">
              <div className="text-white/60 text-sm">
                {formatDate(analysis.timestamp)}
              </div>
              <div className={`flex items-center space-x-1 ${getConfidenceColor(analysis.confidence)}`}>
                <StarIcon className="w-3 h-3" />
                <span className="text-xs">{Math.round(analysis.confidence * 100)}%</span>
              </div>
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <div className="text-white font-medium mb-1">
                  {analysis.symptoms.slice(0, 2).join(', ')}
                  {analysis.symptoms.length > 2 && ` +${analysis.symptoms.length - 2} more`}
                </div>
                {analysis.culturalPreference && (
                  <div className="text-white/60 text-sm capitalize">
                    {analysis.culturalPreference}
                  </div>
                )}
              </div>
              <ArrowRightIcon className="w-4 h-4 text-white/40 group-hover:text-white/80 transition-colors" />
            </div>
          </motion.button>
        ))}
      </div>
    </motion.div>
  );
};

export default RecentAnalyses;
