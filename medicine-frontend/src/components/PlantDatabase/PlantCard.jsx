import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  BookOpenIcon,
  ShieldCheckIcon,
  MapIcon,
  BeakerIcon,
  EyeIcon,
  HeartIcon,
  ExclamationTriangleIcon,
  GlobeAltIcon,
  SparklesIcon
} from '@heroicons/react/24/outline';
import PlantSpotlight from './PlantSpotlight';

const PlantCard = ({ plant, index }) => {
  const [isSpotlightOpen, setIsSpotlightOpen] = useState(false);
  const [imageError, setImageError] = useState(false);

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

  const truncateText = (text, maxLength = 150) => {
    if (!text) return '';
    return text.length > maxLength ? text.substring(0, maxLength) + '...' : text;
  };

  const formatConservationStatus = (status) => {
    if (!status) return '';
    return status.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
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
              {plant.common_name}
            </h3>
            {plant.scientific_name && (
              <p className="text-white/60 italic text-sm mb-2">
                {plant.scientific_name}
              </p>
            )}
            {plant.family && (
              <p className="text-white/50 text-xs">
                Family: {plant.family}
              </p>
            )}
          </div>
          
          {/* Conservation Status */}
          {plant.conservation_status && (
            <div className={`text-xs px-2 py-1 rounded-full bg-white/10 ${getConservationColor(plant.conservation_status)}`}>
              {formatConservationStatus(plant.conservation_status)}
            </div>
          )}
        </div>

        {/* Image */}
        {plant.images && plant.images.length > 0 && !imageError && (
          <div className="mb-4 rounded-lg overflow-hidden relative">
            <img
              src={plant.images[0].url}
              alt={plant.images[0].alt || plant.common_name}
              className="w-full h-32 object-cover group-hover:scale-105 transition-transform duration-300"
              onError={() => setImageError(true)}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
            <div className="absolute bottom-2 left-2 flex items-center space-x-2">
              <SparklesIcon className="w-4 h-4 text-white" />
              <span className="text-white text-xs font-medium">Botanical</span>
            </div>
          </div>
        )}

        {/* Description */}
        <p className="text-white/80 text-sm leading-relaxed mb-4">
          {truncateText(plant.description)}
        </p>

        {/* Tags */}
        <div className="flex flex-wrap gap-2 mb-4">
          {/* Family */}
          {plant.family && (
            <span className="glass-button px-3 py-1 rounded-full text-xs text-white flex items-center space-x-1">
              <GlobeAltIcon className="w-3 h-3" />
              <span>{plant.family}</span>
            </span>
          )}

          {/* Toxicity Level */}
          {plant.toxicity_level && (
            <span className={`px-3 py-1 rounded-full text-xs flex items-center space-x-1 ${getToxicityColor(plant.toxicity_level)} bg-white/10`}>
              <ShieldCheckIcon className="w-3 h-3" />
              <span className="capitalize">{plant.toxicity_level} toxicity</span>
            </span>
          )}

          {/* Medicinal Uses */}
          {plant.medicinal_uses && plant.medicinal_uses.length > 0 && (
            <span className="px-3 py-1 rounded-full text-xs text-blue-400 bg-blue-400/10 flex items-center space-x-1">
              <HeartIcon className="w-3 h-3" />
              <span>Medicinal</span>
            </span>
          )}
        </div>

        {/* Medicinal Uses Preview */}
        {plant.medicinal_uses && plant.medicinal_uses.length > 0 && (
          <div className="mb-4">
            <h4 className="text-white/80 text-sm font-medium mb-2 flex items-center">
              <SparklesIcon className="w-4 h-4 mr-1" />
              Medicinal Uses:
            </h4>
            <div className="flex flex-wrap gap-1">
              {plant.medicinal_uses.slice(0, 3).map((use, idx) => (
                <span key={idx} className="text-white/70 text-xs bg-white/10 px-2 py-1 rounded">
                  {use.length > 25 ? use.substring(0, 25) + '...' : use}
                </span>
              ))}
              {plant.medicinal_uses.length > 3 && (
                <span className="text-white/50 text-xs">
                  +{plant.medicinal_uses.length - 3} more
                </span>
              )}
            </div>
          </div>
        )}

        {/* Parts Used */}
        {plant.parts_used && plant.parts_used.length > 0 && (
          <div className="mb-4">
            <h4 className="text-white/80 text-sm font-medium mb-2">Parts Used:</h4>
            <div className="flex flex-wrap gap-1">
              {plant.parts_used.slice(0, 4).map((part, idx) => (
                <span key={idx} className="text-white/70 text-xs bg-green-400/20 px-2 py-1 rounded">
                  {part}
                </span>
              ))}
              {plant.parts_used.length > 4 && (
                <span className="text-white/50 text-xs">+{plant.parts_used.length - 4}</span>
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
      <PlantSpotlight
        plant={plant}
        isOpen={isSpotlightOpen}
        onClose={() => setIsSpotlightOpen(false)}
      />
    </>
  );
};

export default PlantCard;
