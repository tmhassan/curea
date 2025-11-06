import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  BeakerIcon,
  ShieldCheckIcon,
  GlobeAltIcon,
  StarIcon,
  HeartIcon,
  ExclamationTriangleIcon,
  EyeIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  BookmarkIcon,
  ShareIcon
} from '@heroicons/react/24/outline';

const MedicineList = ({ medicines }) => {
  const [expandedItems, setExpandedItems] = useState(new Set());

  const toggleExpanded = (medicineId) => {
    const newExpanded = new Set(expandedItems);
    if (newExpanded.has(medicineId)) {
      newExpanded.delete(medicineId);
    } else {
      newExpanded.add(medicineId);
    }
    setExpandedItems(newExpanded);
  };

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

  const truncateText = (text, maxLength = 200) => {
    if (!text) return '';
    return text.length > maxLength ? text.substring(0, maxLength) + '...' : text;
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
    hidden: { opacity: 0, x: -20 },
    visible: {
      opacity: 1,
      x: 0,
      transition: {
        duration: 0.5,
        ease: "easeOut"
      }
    }
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-6"
    >
      {medicines.map((medicine, index) => {
        const isExpanded = expandedItems.has(medicine.id);
        
        return (
          <motion.div
            key={medicine.id}
            variants={itemVariants}
            className="glass-card rounded-2xl p-6 hover:shadow-2xl transition-all duration-300 group"
          >
            <div className="flex flex-col lg:flex-row gap-6">
              {/* Image */}
              {medicine.images && medicine.images.length > 0 && (
                <div className="lg:w-48 flex-shrink-0">
                  <img
                    src={medicine.images[0].url}
                    alt={medicine.images[0].alt || medicine.name}
                    className="w-full h-32 lg:h-40 object-cover rounded-lg"
                    onError={(e) => {
                      e.target.style.display = 'none';
                    }}
                  />
                </div>
              )}

              {/* Content */}
              <div className="flex-1">
                {/* Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h3 className="text-2xl font-semibold text-white mb-2 group-hover:text-green-400 transition-colors">
                      {medicine.name}
                    </h3>
                    {medicine.scientific_name && (
                      <p className="text-white/60 italic mb-2">
                        {medicine.scientific_name}
                      </p>
                    )}
                  </div>
                  
                  {/* Reliability Score */}
                  {medicine.source_reliability && (
                    <div className={`flex items-center space-x-1 ${getReliabilityColor(medicine.source_reliability)}`}>
                      <StarIcon className="w-5 h-5" />
                      <span className="font-medium">
                        {Math.round(medicine.source_reliability * 100)}%
                      </span>
                    </div>
                  )}
                </div>

                {/* Description */}
                <p className="text-white/80 leading-relaxed mb-4">
                  {isExpanded ? medicine.description : truncateText(medicine.description)}
                </p>

                {/* Tags and Info */}
                <div className="flex flex-wrap gap-3 mb-4">
                  {/* Cultural System */}
                  {medicine.primary_system && medicine.primary_system !== 'unknown' && (
                    <span className="glass-button px-3 py-1 rounded-full text-sm text-white flex items-center space-x-1">
                      <GlobeAltIcon className="w-4 h-4" />
                      <span className="capitalize">{medicine.primary_system.replace('_', ' ')}</span>
                    </span>
                  )}

                  {/* Evidence Level */}
                  {medicine.evidence_level && (
                    <span className={`px-3 py-1 rounded-full text-sm flex items-center space-x-1 ${getEvidenceLevelColor(medicine.evidence_level)} bg-white/10`}>
                      <BeakerIcon className="w-4 h-4" />
                      <span className="capitalize">{medicine.evidence_level}</span>
                    </span>
                  )}

                  {/* Safety Warnings */}
                  {medicine.safety_warnings && medicine.safety_warnings.length > 0 && (
                    <span className="px-3 py-1 rounded-full text-sm text-yellow-400 bg-yellow-400/10 flex items-center space-x-1">
                      <ShieldCheckIcon className="w-4 h-4" />
                      <span>Safety Info Available</span>
                    </span>
                  )}
                </div>

                {/* Uses */}
                {medicine.uses && medicine.uses.length > 0 && (
                  <div className="mb-4">
                    <h4 className="text-white/80 font-medium mb-2 flex items-center">
                      <HeartIcon className="w-4 h-4 mr-1" />
                      Traditional Uses:
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {(isExpanded ? medicine.uses : medicine.uses.slice(0, 5)).map((use, idx) => (
                        <span key={idx} className="text-white/70 text-sm bg-white/10 px-3 py-1 rounded-full">
                          {use.length > 40 ? use.substring(0, 40) + '...' : use}
                        </span>
                      ))}
                      {!isExpanded && medicine.uses.length > 5 && (
                        <span className="text-white/50 text-sm px-3 py-1">
                          +{medicine.uses.length - 5} more uses
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {/* Expanded Content */}
                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="space-y-4 mb-4"
                    >
                      {/* Preparation Methods */}
                      {medicine.preparation_methods && medicine.preparation_methods.length > 0 && (
                        <div>
                          <h4 className="text-white font-medium mb-2">Preparation Methods:</h4>
                          <ul className="text-white/80 text-sm space-y-1">
                            {medicine.preparation_methods.map((method, idx) => (
                              <li key={idx} className="flex items-start">
                                <span className="w-1 h-1 bg-blue-400 rounded-full mt-2 mr-2 flex-shrink-0"></span>
                                <span>{method}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {/* Parts Used */}
                      {medicine.parts_used && medicine.parts_used.length > 0 && (
                        <div>
                          <h4 className="text-white font-medium mb-2">Parts Used:</h4>
                          <div className="flex flex-wrap gap-2">
                            {medicine.parts_used.map((part, idx) => (
                              <span key={idx} className="glass-button px-2 py-1 rounded text-xs text-white">
                                {part}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Active Compounds */}
                      {medicine.active_compounds && medicine.active_compounds.length > 0 && (
                        <div>
                          <h4 className="text-white font-medium mb-2">Active Compounds:</h4>
                          <div className="flex flex-wrap gap-2">
                            {medicine.active_compounds.map((compound, idx) => (
                              <span key={idx} className="glass-button px-2 py-1 rounded text-xs text-white">
                                {compound}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Additional Images */}
                      {medicine.images && medicine.images.length > 1 && (
                        <div>
                          <h4 className="text-white font-medium mb-2">Additional Images:</h4>
                          <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                            {medicine.images.slice(1, 4).map((image, idx) => (
                              <img
                                key={idx}
                                src={image.url}
                                alt={image.alt || medicine.name}
                                className="w-full h-20 object-cover rounded"
                                onError={(e) => e.target.style.display = 'none'}
                              />
                            ))}
                          </div>
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Safety Warning Preview */}
                {medicine.safety_warnings && medicine.safety_warnings.length > 0 && (
                  <div className="border-l-4 border-yellow-400 pl-4 bg-yellow-400/5 rounded-r p-3 mb-4">
                    <h4 className="text-yellow-400 font-medium mb-1 flex items-center">
                      <ExclamationTriangleIcon className="w-4 h-4 mr-1" />
                      Safety Information
                    </h4>
                    {isExpanded ? (
                      <ul className="text-white/80 text-sm space-y-1">
                        {medicine.safety_warnings.map((warning, idx) => (
                          <li key={idx} className="flex items-start">
                            <ExclamationTriangleIcon className="w-3 h-3 text-yellow-400 mt-1 mr-2 flex-shrink-0" />
                            <span>{warning}</span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-white/70 text-sm">
                        {medicine.safety_warnings[0].length > 100 
                          ? medicine.safety_warnings[0].substring(0, 100) + '...'
                          : medicine.safety_warnings[0]
                        }
                        {medicine.safety_warnings.length > 1 && (
                          <span className="text-yellow-400"> (+{medicine.safety_warnings.length - 1} more warnings)</span>
                        )}
                      </p>
                    )}
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex items-center justify-between">
                  <button
                    onClick={() => toggleExpanded(medicine.id)}
                    className="glass-button px-4 py-2 rounded-lg flex items-center space-x-2 text-white hover:bg-white/20 transition-colors"
                  >
                    <EyeIcon className="w-4 h-4" />
                    <span>{isExpanded ? 'Show Less' : 'View Details'}</span>
                    {isExpanded ? (
                      <ChevronUpIcon className="w-4 h-4" />
                    ) : (
                      <ChevronDownIcon className="w-4 h-4" />
                    )}
                  </button>

                  <div className="flex items-center space-x-2">
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="glass-button p-2 rounded-lg text-white hover:bg-white/20 transition-colors"
                      title="Save medicine"
                    >
                      <BookmarkIcon className="w-4 h-4" />
                    </motion.button>
                    
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="glass-button p-2 rounded-lg text-white hover:bg-white/20 transition-colors"
                      title="Share medicine"
                    >
                      <ShareIcon className="w-4 h-4" />
                    </motion.button>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        );
      })}
    </motion.div>
  );
};

export default MedicineList;
