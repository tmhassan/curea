import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  XMarkIcon,
  BookOpenIcon,
  ShieldCheckIcon,
  MapIcon,
  BeakerIcon,
  HeartIcon,
  ExclamationTriangleIcon,
  GlobeAltIcon,
  SparklesIcon
} from '@heroicons/react/24/outline';

const PlantSpotlight = ({ plant, isOpen, onClose }) => {
  if (!plant) return null;

  const getToxicityColor = (level) => {
    switch (level?.toLowerCase()) {
      case 'low': return 'text-green-400';
      case 'moderate': return 'text-yellow-400';
      case 'high': return 'text-red-400';
      default: return 'text-gray-400';
    }
  };

  const getConservationColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'least_concern': return 'text-green-400';
      case 'near_threatened': return 'text-yellow-400';
      case 'vulnerable': return 'text-orange-400';
      case 'endangered': return 'text-red-400';
      case 'critically_endangered': return 'text-red-600';
      default: return 'text-gray-400';
    }
  };

  const formatConservationStatus = (status) => {
    if (!status) return '';
    return status.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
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
            className="glass-card rounded-3xl max-w-5xl w-full max-h-[90vh] overflow-y-auto relative"
          >
            {/* Header Section */}
            <div className="p-8 pb-6">
              {/* Close Button */}
              <div className="flex justify-end mb-4">
                <button
                  onClick={onClose}
                  className="glass-button p-3 rounded-full hover:bg-white/30 transition-colors z-10"
                >
                  <XMarkIcon className="w-6 h-6 text-white" />
                </button>
              </div>

              {/* Title and Conservation Status */}
              <div className="flex items-start justify-between mb-6">
                <div className="flex-1 pr-4">
                  <h1 className="text-4xl font-bold text-white mb-3 leading-tight">
                    {plant.common_name}
                  </h1>
                  {plant.scientific_name && (
                    <p className="text-xl text-white/70 italic mb-2">
                      {plant.scientific_name}
                    </p>
                  )}
                  {plant.family && (
                    <p className="text-lg text-white/60">
                      Family: <span className="text-white/80">{plant.family}</span>
                    </p>
                  )}
                </div>
                
                {/* Conservation Status */}
                {plant.conservation_status && (
                  <div className={`flex items-center space-x-2 ${getConservationColor(plant.conservation_status)} glass-button px-4 py-2 rounded-full flex-shrink-0`}>
                    <ShieldCheckIcon className="w-5 h-5" />
                    <span className="font-semibold whitespace-nowrap">
                      {formatConservationStatus(plant.conservation_status)}
                    </span>
                  </div>
                )}
              </div>

              {/* Tags */}
              <div className="flex flex-wrap gap-3 mb-6">
                {plant.family && (
                  <span className="glass-button px-4 py-2 rounded-full text-white flex items-center space-x-2">
                    <GlobeAltIcon className="w-4 h-4" />
                    <span>{plant.family}</span>
                  </span>
                )}

                {plant.toxicity_level && (
                  <span className={`px-4 py-2 rounded-full flex items-center space-x-2 ${getToxicityColor(plant.toxicity_level)} bg-white/10`}>
                    <ShieldCheckIcon className="w-4 h-4" />
                    <span className="capitalize">{plant.toxicity_level} Toxicity</span>
                  </span>
                )}

                {plant.medicinal_uses && plant.medicinal_uses.length > 0 && (
                  <span className="px-4 py-2 rounded-full text-blue-400 bg-blue-400/10 flex items-center space-x-2">
                    <HeartIcon className="w-4 h-4" />
                    <span>Medicinal Plant</span>
                  </span>
                )}

                <span className="px-4 py-2 rounded-full text-green-400 bg-green-400/10 flex items-center space-x-2">
                  <BookOpenIcon className="w-4 h-4" />
                  <span>Botanical</span>
                </span>
              </div>
            </div>

            {/* Image Section */}
            {plant.images && plant.images.length > 0 && (
              <div className="px-8 mb-8">
                <h2 className="text-2xl font-bold text-white mb-4 flex items-center">
                  <SparklesIcon className="w-6 h-6 mr-3 text-green-400" />
                  Plant Images
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {plant.images.slice(0, 6).map((image, idx) => (
                    <div key={idx} className="rounded-xl overflow-hidden relative group">
                      <img
                        src={image.url}
                        alt={image.alt || plant.common_name}
                        className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                        onError={(e) => e.target.style.display = 'none'}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                      <div className="absolute bottom-2 left-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        <span className="text-white text-xs font-medium bg-black/50 px-2 py-1 rounded">
                          {image.alt || `${plant.common_name} - Image ${idx + 1}`}
                        </span>
                      </div>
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
                    {plant.description}
                  </p>
                </div>

                {/* Medicinal Uses */}
                {plant.medicinal_uses && plant.medicinal_uses.length > 0 && (
                  <div>
                    <h2 className="text-2xl font-bold text-white mb-4 flex items-center">
                      <HeartIcon className="w-6 h-6 mr-3 text-red-400" />
                      Medicinal Uses
                    </h2>
                    <ul className="space-y-3">
                      {plant.medicinal_uses.map((use, idx) => (
                        <li key={idx} className="flex items-start text-white/80">
                          <span className="w-2 h-2 bg-green-400 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                          <span className="leading-relaxed">{use}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Parts Used */}
                {plant.parts_used && plant.parts_used.length > 0 && (
                  <div>
                    <h2 className="text-xl font-semibold text-white mb-3">Parts Used</h2>
                    <div className="flex flex-wrap gap-2">
                      {plant.parts_used.map((part, idx) => (
                        <span key={idx} className="glass-button px-3 py-2 rounded-lg text-white text-sm">
                          {part}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Habitat & Distribution */}
                {plant.habitat && (
                  <div>
                    <h2 className="text-xl font-semibold text-white mb-3 flex items-center">
                      <MapIcon className="w-5 h-5 mr-2 text-green-400" />
                      Habitat
                    </h2>
                    <p className="text-white/80 leading-relaxed">{plant.habitat}</p>
                  </div>
                )}

                {plant.distribution && plant.distribution.length > 0 && (
                  <div>
                    <h2 className="text-xl font-semibold text-white mb-3">Distribution</h2>
                    <div className="flex flex-wrap gap-2">
                      {plant.distribution.map((location, idx) => (
                        <span key={idx} className="glass-button px-3 py-2 rounded-lg text-white text-sm">
                          {location}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Right Column */}
              <div className="space-y-8">
                {/* Preparation Methods */}
                {plant.preparation_methods && plant.preparation_methods.length > 0 && (
                  <div>
                    <h2 className="text-2xl font-bold text-white mb-4 flex items-center">
                      <BeakerIcon className="w-6 h-6 mr-3 text-purple-400" />
                      Preparation Methods
                    </h2>
                    <ul className="space-y-3">
                      {plant.preparation_methods.map((method, idx) => (
                        <li key={idx} className="flex items-start text-white/80">
                          <span className="w-2 h-2 bg-purple-400 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                          <span className="leading-relaxed">{method}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Active Compounds */}
                {plant.active_compounds && plant.active_compounds.length > 0 && (
                  <div>
                    <h2 className="text-xl font-semibold text-white mb-3">Active Compounds</h2>
                    <div className="flex flex-wrap gap-2">
                      {plant.active_compounds.map((compound, idx) => (
                        <span key={idx} className="glass-button px-3 py-2 rounded-lg text-white text-sm">
                          {compound}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Safety Warnings */}
                {plant.safety_warnings && plant.safety_warnings.length > 0 && (
                  <div className="border-l-4 border-yellow-400 pl-6 bg-yellow-400/5 rounded-r-xl p-6">
                    <h2 className="text-xl font-bold text-yellow-400 mb-4 flex items-center">
                      <ExclamationTriangleIcon className="w-6 h-6 mr-3" />
                      Safety Warnings
                    </h2>
                    <ul className="space-y-3">
                      {plant.safety_warnings.map((warning, idx) => (
                        <li key={idx} className="flex items-start text-white/90">
                          <ExclamationTriangleIcon className="w-4 h-4 text-yellow-400 mt-1 mr-3 flex-shrink-0" />
                          <span className="leading-relaxed">{warning}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Botanical Information */}
                <div className="glass-button p-6 rounded-xl">
                  <h2 className="text-xl font-semibold text-white mb-4 flex items-center">
                    <BookOpenIcon className="w-5 h-5 mr-2 text-green-400" />
                    Botanical Information
                  </h2>
                  <div className="space-y-2 text-white/80">
                    <div className="flex justify-between">
                      <span>Common Name:</span>
                      <span className="text-white">{plant.common_name}</span>
                    </div>
                    {plant.scientific_name && (
                      <div className="flex justify-between">
                        <span>Scientific Name:</span>
                        <span className="text-white italic">{plant.scientific_name}</span>
                      </div>
                    )}
                    {plant.family && (
                      <div className="flex justify-between">
                        <span>Family:</span>
                        <span className="text-white">{plant.family}</span>
                      </div>
                    )}
                    {plant.toxicity_level && (
                      <div className="flex justify-between">
                        <span>Toxicity Level:</span>
                        <span className={`capitalize ${getToxicityColor(plant.toxicity_level)}`}>
                          {plant.toxicity_level}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default PlantSpotlight;
