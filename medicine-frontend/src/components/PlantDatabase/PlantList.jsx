import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  BookOpenIcon,
  ShieldCheckIcon,
  MapIcon,
  BeakerIcon,
  HeartIcon,
  ExclamationTriangleIcon,
  EyeIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  GlobeAltIcon,
  SparklesIcon,
  BookmarkIcon,
  ShareIcon
} from '@heroicons/react/24/outline';

const PlantList = ({ plants }) => {
  const [expandedItems, setExpandedItems] = useState(new Set());

  const toggleExpanded = (plantId) => {
    const newExpanded = new Set(expandedItems);
    if (newExpanded.has(plantId)) {
      newExpanded.delete(plantId);
    } else {
      newExpanded.add(plantId);
    }
    setExpandedItems(newExpanded);
  };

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

  const truncateText = (text, maxLength = 200) => {
    if (!text) return '';
    return text.length > maxLength ? text.substring(0, maxLength) + '...' : text;
  };

  const formatConservationStatus = (status) => {
    if (!status) return '';
    return status.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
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
      {plants.map((plant, index) => {
        const isExpanded = expandedItems.has(plant.id);
        
        return (
          <motion.div
            key={plant.id}
            variants={itemVariants}
            className="glass-card rounded-2xl p-6 hover:shadow-2xl transition-all duration-300 group"
          >
            <div className="flex flex-col lg:flex-row gap-6">
              {/* Image */}
              {plant.images && plant.images.length > 0 && (
                <div className="lg:w-48 flex-shrink-0 relative">
                  <img
                    src={plant.images[0].url}
                    alt={plant.images[0].alt || plant.common_name}
                    className="w-full h-32 lg:h-40 object-cover rounded-lg"
                    onError={(e) => {
                      e.target.style.display = 'none';
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent rounded-lg" />
                  <div className="absolute bottom-2 left-2 flex items-center space-x-2">
                    <BookOpenIcon className="w-4 h-4 text-white" />
                    <span className="text-white text-xs font-medium">Botanical</span>
                  </div>
                </div>
              )}

              {/* Content */}
              <div className="flex-1">
                {/* Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h3 className="text-2xl font-semibold text-white mb-2 group-hover:text-green-400 transition-colors">
                      {plant.common_name}
                    </h3>
                    {plant.scientific_name && (
                      <p className="text-white/60 italic mb-2">
                        {plant.scientific_name}
                      </p>
                    )}
                    {plant.family && (
                      <p className="text-white/50 text-sm">
                        Family: {plant.family}
                      </p>
                    )}
                  </div>
                  
                  {/* Conservation Status */}
                  {plant.conservation_status && (
                    <div className={`text-sm px-3 py-1 rounded-full bg-white/10 ${getConservationColor(plant.conservation_status)}`}>
                      {formatConservationStatus(plant.conservation_status)}
                    </div>
                  )}
                </div>

                {/* Description */}
                <p className="text-white/80 leading-relaxed mb-4">
                  {isExpanded ? plant.description : truncateText(plant.description)}
                </p>

                {/* Tags and Info */}
                <div className="flex flex-wrap gap-3 mb-4">
                  {/* Family */}
                  {plant.family && (
                    <span className="glass-button px-3 py-1 rounded-full text-sm text-white flex items-center space-x-1">
                      <GlobeAltIcon className="w-4 h-4" />
                      <span>{plant.family}</span>
                    </span>
                  )}

                  {/* Toxicity Level */}
                  {plant.toxicity_level && (
                    <span className={`px-3 py-1 rounded-full text-sm flex items-center space-x-1 ${getToxicityColor(plant.toxicity_level)} bg-white/10`}>
                      <ShieldCheckIcon className="w-4 h-4" />
                      <span className="capitalize">{plant.toxicity_level} toxicity</span>
                    </span>
                  )}

                  {/* Medicinal Uses */}
                  {plant.medicinal_uses && plant.medicinal_uses.length > 0 && (
                    <span className="px-3 py-1 rounded-full text-sm text-blue-400 bg-blue-400/10 flex items-center space-x-1">
                      <HeartIcon className="w-4 h-4" />
                      <span>Medicinal Plant</span>
                    </span>
                  )}
                </div>

                {/* Medicinal Uses */}
                {plant.medicinal_uses && plant.medicinal_uses.length > 0 && (
                  <div className="mb-4">
                    <h4 className="text-white/80 font-medium mb-2 flex items-center">
                      <SparklesIcon className="w-4 h-4 mr-1" />
                      Medicinal Uses:
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {(isExpanded ? plant.medicinal_uses : plant.medicinal_uses.slice(0, 5)).map((use, idx) => (
                        <span key={idx} className="text-white/70 text-sm bg-white/10 px-3 py-1 rounded-full">
                          {use.length > 40 ? use.substring(0, 40) + '...' : use}
                        </span>
                      ))}
                      {!isExpanded && plant.medicinal_uses.length > 5 && (
                        <span className="text-white/50 text-sm px-3 py-1">
                          +{plant.medicinal_uses.length - 5} more uses
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {/* Parts Used */}
                {plant.parts_used && plant.parts_used.length > 0 && (
                  <div className="mb-4">
                    <h4 className="text-white/80 font-medium mb-2">Parts Used:</h4>
                    <div className="flex flex-wrap gap-2">
                      {plant.parts_used.map((part, idx) => (
                        <span key={idx} className="text-white/70 text-sm bg-green-400/20 px-3 py-1 rounded-full">
                          {part}
                        </span>
                      ))}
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
                      {/* Active Compounds */}
                      {plant.active_compounds && plant.active_compounds.length > 0 && (
                        <div>
                          <h4 className="text-white font-medium mb-2">Active Compounds:</h4>
                          <div className="flex flex-wrap gap-2">
                            {plant.active_compounds.map((compound, idx) => (
                              <span key={idx} className="glass-button px-2 py-1 rounded text-xs text-white">
                                {compound}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Preparation Methods */}
                      {plant.preparation_methods && plant.preparation_methods.length > 0 && (
                        <div>
                          <h4 className="text-white font-medium mb-2">Preparation Methods:</h4>
                          <ul className="text-white/80 text-sm space-y-1">
                            {plant.preparation_methods.map((method, idx) => (
                              <li key={idx} className="flex items-start">
                                <BeakerIcon className="w-3 h-3 text-blue-400 mt-1 mr-2 flex-shrink-0" />
                                <span>{method}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {/* Habitat & Distribution */}
                      {plant.habitat && (
                        <div>
                          <h4 className="text-white font-medium mb-2 flex items-center">
                            <MapIcon className="w-4 h-4 mr-1" />
                            Habitat:
                          </h4>
                          <p className="text-white/80 text-sm">{plant.habitat}</p>
                        </div>
                      )}

                      {/* Additional Images */}
                      {plant.images && plant.images.length > 1 && (
                        <div>
                          <h4 className="text-white font-medium mb-2">Additional Images:</h4>
                          <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                            {plant.images.slice(1, 4).map((image, idx) => (
                              <img
                                key={idx}
                                src={image.url}
                                alt={image.alt || plant.common_name}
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
                {plant.safety_warnings && plant.safety_warnings.length > 0 && (
                  <div className="border-l-4 border-yellow-400 pl-4 bg-yellow-400/5 rounded-r p-3 mb-4">
                    <h4 className="text-yellow-400 font-medium mb-1 flex items-center">
                      <ExclamationTriangleIcon className="w-4 h-4 mr-1" />
                      Safety Information
                    </h4>
                    {isExpanded ? (
                      <ul className="text-white/80 text-sm space-y-1">
                        {plant.safety_warnings.map((warning, idx) => (
                          <li key={idx} className="flex items-start">
                            <ExclamationTriangleIcon className="w-3 h-3 text-yellow-400 mt-1 mr-2 flex-shrink-0" />
                            <span>{warning}</span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-white/70 text-sm">
                        {plant.safety_warnings[0].length > 100 
                          ? plant.safety_warnings[0].substring(0, 100) + '...'
                          : plant.safety_warnings[0]
                        }
                        {plant.safety_warnings.length > 1 && (
                          <span className="text-yellow-400"> (+{plant.safety_warnings.length - 1} more warnings)</span>
                        )}
                      </p>
                    )}
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex items-center justify-between">
                  <button
                    onClick={() => toggleExpanded(plant.id)}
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
                      title="Save plant"
                    >
                      <BookmarkIcon className="w-4 h-4" />
                    </motion.button>
                    
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="glass-button p-2 rounded-lg text-white hover:bg-white/20 transition-colors"
                      title="Share plant"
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

export default PlantList;
