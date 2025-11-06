import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  BeakerIcon,
  ShieldCheckIcon,
  GlobeAltIcon,
  StarIcon,
  EyeIcon,
  HeartIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline';
import MedicineSpotlight from './MedicineSpotlight';

const MedicineCard = ({ medicine, index }) => {
  const [isSpotlightOpen, setIsSpotlightOpen] = useState(false);
  const [imageError, setImageError] = useState(false);

  const getEvidenceLevelColor = (level) => {
    switch (level?.toLowerCase()) {
      case 'scientific': return 'text-green-400';
      case 'clinical': return 'text-blue-400';
      case 'traditional': return 'text-yellow-400';
      default: return 'text-gray-400';
    }
  };

  const getReliabilityColor = (score) => {
    if (score >= 0.8) return 'text-green-400';
    if (score >= 0.6) return 'text-yellow-400';
    return 'text-red-400';
  };

  const truncateText = (text, maxLength = 150) => {
    if (!text) return '';
    return text.length > maxLength ? text.substring(0, maxLength) + '...' : text;
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.1 }}
        whileHover={{ y: -5, scale: 1.02 }}
        onClick={() => setIsSpotlightOpen(true)}
        className="glass-card rounded-2xl p-6 hover:shadow-2xl transition-all duration-300 group cursor-pointer"
      >
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <h3 className="text-xl font-semibold text-white mb-2 group-hover:text-green-400 transition-colors">
              {medicine.name}
            </h3>
            {medicine.scientific_name && (
              <p className="text-white/60 italic text-sm mb-2">
                {medicine.scientific_name}
              </p>
            )}
          </div>
          
          {/* Reliability Score */}
          {medicine.source_reliability && (
            <div className={`flex items-center space-x-1 ${getReliabilityColor(medicine.source_reliability)}`}>
              <StarIcon className="w-4 h-4" />
              <span className="text-sm font-medium">
                {Math.round(medicine.source_reliability * 100)}%
              </span>
            </div>
          )}
        </div>

        {/* Image */}
        {medicine.images && medicine.images.length > 0 && !imageError && (
          <div className="mb-4 rounded-lg overflow-hidden">
            <img
              src={medicine.images[0].url}
              alt={medicine.images[0].alt || medicine.name}
              className="w-full h-32 object-cover group-hover:scale-105 transition-transform duration-300"
              onError={() => setImageError(true)}
            />
          </div>
        )}

        {/* Description */}
        <p className="text-white/80 text-sm leading-relaxed mb-4">
          {truncateText(medicine.description)}
        </p>

        {/* Tags */}
        <div className="flex flex-wrap gap-2 mb-4">
          {medicine.primary_system && medicine.primary_system !== 'unknown' && (
            <span className="glass-button px-3 py-1 rounded-full text-xs text-white flex items-center space-x-1">
              <GlobeAltIcon className="w-3 h-3" />
              <span className="capitalize">{medicine.primary_system.replace('_', ' ')}</span>
            </span>
          )}

          {medicine.evidence_level && (
            <span className={`px-3 py-1 rounded-full text-xs flex items-center space-x-1 ${getEvidenceLevelColor(medicine.evidence_level)} bg-white/10`}>
              <BeakerIcon className="w-3 h-3" />
              <span className="capitalize">{medicine.evidence_level}</span>
            </span>
          )}

          {medicine.safety_warnings && medicine.safety_warnings.length > 0 && (
            <span className="px-3 py-1 rounded-full text-xs text-yellow-400 bg-yellow-400/10 flex items-center space-x-1">
              <ShieldCheckIcon className="w-3 h-3" />
              <span>Safety Info</span>
            </span>
          )}
        </div>

        {/* Uses Preview */}
        {medicine.uses && medicine.uses.length > 0 && (
          <div className="mb-4">
            <h4 className="text-white/80 text-sm font-medium mb-2 flex items-center">
              <HeartIcon className="w-4 h-4 mr-1" />
              Traditional Uses:
            </h4>
            <div className="flex flex-wrap gap-1">
              {medicine.uses.slice(0, 3).map((use, idx) => (
                <span key={idx} className="text-white/70 text-xs bg-white/10 px-2 py-1 rounded">
                  {use.length > 30 ? use.substring(0, 30) + '...' : use}
                </span>
              ))}
              {medicine.uses.length > 3 && (
                <span className="text-white/50 text-xs">
                  +{medicine.uses.length - 3} more
                </span>
              )}
            </div>
          </div>
        )}

        {/* View Details Button */}
        <div className="w-full glass-button px-4 py-2 rounded-lg flex items-center justify-center space-x-2 text-white hover:bg-white/20 transition-colors group-hover:bg-gradient-to-r group-hover:from-green-500/20 group-hover:to-blue-500/20">
          <EyeIcon className="w-4 h-4" />
          <span>View Full Details</span>
        </div>
      </motion.div>

      {/* Spotlight Modal */}
      <MedicineSpotlight
        medicine={medicine}
        isOpen={isSpotlightOpen}
        onClose={() => setIsSpotlightOpen(false)}
      />
    </>
  );
};

export default MedicineCard;
