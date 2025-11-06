import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  XMarkIcon,
  BeakerIcon,
  ShieldCheckIcon,
  GlobeAltIcon,
  StarIcon,
  HeartIcon,
  ExclamationTriangleIcon,
  ClockIcon,
  MapPinIcon,
  BookOpenIcon
} from '@heroicons/react/24/outline';

const MedicineSpotlight = ({ medicine, isOpen, onClose }) => {
  if (!medicine) return null;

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

  const overlayVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1,
      transition: { duration: 0.3 }
    },
    exit: { 
      opacity: 0,
      transition: { duration: 0.3 }
    }
  };

  const modalVariants = {
    hidden: { 
      opacity: 0,
      scale: 0.8,
      y: 50
    },
    visible: { 
      opacity: 1,
      scale: 1,
      y: 0,
      transition: { 
        duration: 0.4,
        ease: "easeOut"
      }
    },
    exit: { 
      opacity: 0,
      scale: 0.8,
      y: 50,
      transition: { duration: 0.3 }
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          variants={overlayVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.8)' }}
          onClick={onClose}
        >
          <motion.div
            variants={modalVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={(e) => e.stopPropagation()}
            className="glass-card rounded-3xl max-w-4xl w-full max-h-[90vh] overflow-y-auto relative"
          >
            {/* Header Section - FIXED: Better spacing for close button */}
            <div className="p-8 pb-6">
              {/* Close Button - FIXED: Positioned to not overlap content */}
              <div className="flex justify-end mb-4">
                <button
                  onClick={onClose}
                  className="glass-button p-3 rounded-full hover:bg-white/30 transition-colors z-10"
                >
                  <XMarkIcon className="w-6 h-6 text-white" />
                </button>
              </div>

              {/* Title and Reliability Section - FIXED: No overlap */}
              <div className="flex items-start justify-between mb-6">
                <div className="flex-1 pr-4">
                  <h1 className="text-4xl font-bold text-white mb-3 leading-tight">
                    {medicine.name}
                  </h1>
                  {medicine.scientific_name && (
                    <p className="text-xl text-white/70 italic mb-4">
                      {medicine.scientific_name}
                    </p>
                  )}
                </div>
                
                {/* Reliability Score - FIXED: Better positioning */}
                {medicine.source_reliability && (
                  <div className={`flex items-center space-x-2 ${getReliabilityColor(medicine.source_reliability)} glass-button px-4 py-2 rounded-full flex-shrink-0`}>
                    <StarIcon className="w-5 h-5" />
                    <span className="font-semibold whitespace-nowrap">
                      {Math.round(medicine.source_reliability * 100)}% Reliable
                    </span>
                  </div>
                )}
              </div>

              {/* Tags */}
              <div className="flex flex-wrap gap-3 mb-6">
                {medicine.primary_system && medicine.primary_system !== 'unknown' && (
                  <span className="glass-button px-4 py-2 rounded-full text-white flex items-center space-x-2">
                    <GlobeAltIcon className="w-4 h-4" />
                    <span className="capitalize">{medicine.primary_system.replace('_', ' ')}</span>
                  </span>
                )}

                {medicine.evidence_level && (
                  <span className={`px-4 py-2 rounded-full flex items-center space-x-2 ${getEvidenceLevelColor(medicine.evidence_level)} bg-white/10`}>
                    <BeakerIcon className="w-4 h-4" />
                    <span className="capitalize">{medicine.evidence_level} Evidence</span>
                  </span>
                )}

                {medicine.safety_warnings && medicine.safety_warnings.length > 0 && (
                  <span className="px-4 py-2 rounded-full text-yellow-400 bg-yellow-400/10 flex items-center space-x-2">
                    <ShieldCheckIcon className="w-4 h-4" />
                    <span>Safety Information Available</span>
                  </span>
                )}
              </div>
            </div>

            {/* Image Section */}
            {medicine.images && medicine.images.length > 0 && (
              <div className="px-8 mb-8">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {medicine.images.slice(0, 3).map((image, idx) => (
                    <div key={idx} className="rounded-xl overflow-hidden">
                      <img
                        src={image.url}
                        alt={image.alt || medicine.name}
                        className="w-full h-48 object-cover"
                        onError={(e) => e.target.style.display = 'none'}
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Content Grid */}
            <div className="px-8 pb-8 grid lg:grid-cols-2 gap-8">
              {/* Left Column */}
              <div className="space-y-8">
                {/* Description */}
                <div>
                  <h2 className="text-2xl font-bold text-white mb-4 flex items-center">
                    <BookOpenIcon className="w-6 h-6 mr-3 text-blue-400" />
                    Description
                  </h2>
                  <p className="text-white/80 leading-relaxed text-lg">
                    {medicine.description}
                  </p>
                </div>

                {/* Traditional Uses */}
                {medicine.uses && medicine.uses.length > 0 && (
                  <div>
                    <h2 className="text-2xl font-bold text-white mb-4 flex items-center">
                      <HeartIcon className="w-6 h-6 mr-3 text-red-400" />
                      Traditional Uses
                    </h2>
                    <ul className="space-y-3">
                      {medicine.uses.map((use, idx) => (
                        <li key={idx} className="flex items-start text-white/80">
                          <span className="w-2 h-2 bg-green-400 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                          <span className="leading-relaxed">{use}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Parts Used */}
                {medicine.parts_used && medicine.parts_used.length > 0 && (
                  <div>
                    <h2 className="text-xl font-semibold text-white mb-3">Parts Used</h2>
                    <div className="flex flex-wrap gap-2">
                      {medicine.parts_used.map((part, idx) => (
                        <span key={idx} className="glass-button px-3 py-2 rounded-lg text-white text-sm">
                          {part}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Right Column */}
              <div className="space-y-8">
                {/* Preparation Methods */}
                {medicine.preparation_methods && medicine.preparation_methods.length > 0 && (
                  <div>
                    <h2 className="text-2xl font-bold text-white mb-4 flex items-center">
                      <BeakerIcon className="w-6 h-6 mr-3 text-purple-400" />
                      Preparation Methods
                    </h2>
                    <ul className="space-y-3">
                      {medicine.preparation_methods.map((method, idx) => (
                        <li key={idx} className="flex items-start text-white/80">
                          <span className="w-2 h-2 bg-purple-400 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                          <span className="leading-relaxed">{method}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Active Compounds */}
                {medicine.active_compounds && medicine.active_compounds.length > 0 && (
                  <div>
                    <h2 className="text-xl font-semibold text-white mb-3">Active Compounds</h2>
                    <div className="flex flex-wrap gap-2">
                      {medicine.active_compounds.map((compound, idx) => (
                        <span key={idx} className="glass-button px-3 py-2 rounded-lg text-white text-sm">
                          {compound}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Safety Warnings */}
                {medicine.safety_warnings && medicine.safety_warnings.length > 0 && (
                  <div className="border-l-4 border-yellow-400 pl-6 bg-yellow-400/5 rounded-r-xl p-6">
                    <h2 className="text-xl font-bold text-yellow-400 mb-4 flex items-center">
                      <ExclamationTriangleIcon className="w-6 h-6 mr-3" />
                      Safety Warnings
                    </h2>
                    <ul className="space-y-3">
                      {medicine.safety_warnings.map((warning, idx) => (
                        <li key={idx} className="flex items-start text-white/90">
                          <ExclamationTriangleIcon className="w-4 h-4 text-yellow-400 mt-1 mr-3 flex-shrink-0" />
                          <span className="leading-relaxed">{warning}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default MedicineSpotlight;
