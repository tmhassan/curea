import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ChevronDownIcon } from '@heroicons/react/24/outline';

const CulturalSystemSelector = ({ value, onChange }) => {
  const [isOpen, setIsOpen] = useState(false);

  const culturalSystems = [
    { 
      id: 'traditional chinese medicine', 
      name: 'Traditional Chinese Medicine', 
      description: 'Ancient Chinese healing practices including herbs, acupuncture, and qi concepts',
      flag: '🇨🇳'
    },
    { 
      id: 'ayurveda', 
      name: 'Ayurveda', 
      description: 'Traditional Indian medicine focusing on doshas and natural balance',
      flag: '🇮🇳'
    },
    { 
      id: 'african traditional medicine', 
      name: 'African Traditional Medicine', 
      description: 'Indigenous African healing practices and herbal remedies',
      flag: '🌍'
    },
    { 
      id: 'native american medicine', 
      name: 'Native American Medicine', 
      description: 'Indigenous healing traditions of North American tribes',
      flag: '🦅'
    },
    { 
      id: 'european herbalism', 
      name: 'European Herbalism', 
      description: 'Traditional European herbal medicine and folk remedies',
      flag: '🇪🇺'
    },
    { 
      id: 'unani medicine', 
      name: 'Unani Medicine', 
      description: 'Greco-Arabic traditional medicine system',
      flag: '☪️'
    },
    { 
      id: 'kampo', 
      name: 'Kampo (Japanese Medicine)', 
      description: 'Traditional Japanese adaptation of Chinese medicine',
      flag: '🇯🇵'
    },
    { 
      id: 'korean traditional medicine', 
      name: 'Korean Traditional Medicine', 
      description: 'Traditional Korean healing practices and herbal medicine',
      flag: '🇰🇷'
    }
  ];

  const selectedSystem = culturalSystems.find(system => system.id === value);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (!event.target.closest('.cultural-selector')) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSystemSelect = (system) => {
    console.log('Selected system:', system.id); // Debug log
    onChange(system.id);
    setIsOpen(false);
  };

  const handleClearSelection = () => {
    console.log('Clearing selection'); // Debug log
    onChange('');
    setIsOpen(false);
  };

  return (
    <div className="cultural-selector relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="glass-input w-full px-4 py-4 rounded-xl flex items-center justify-between text-left"
      >
        <div className="flex items-center space-x-3">
          {selectedSystem ? (
            <>
              <span className="text-2xl">{selectedSystem.flag}</span>
              <div>
                <div className="text-white font-medium">{selectedSystem.name}</div>
                <div className="text-white/60 text-sm">{selectedSystem.description}</div>
              </div>
            </>
          ) : (
            <span className="text-white/70">Select a traditional medicine system (optional)</span>
          )}
        </div>
        <motion.div
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.2 }}
        >
          <ChevronDownIcon className="w-5 h-5 text-white/60" />
        </motion.div>
      </button>

      {isOpen && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className="absolute z-50 w-full mt-2 glass-card rounded-xl border border-white/20 max-h-80 overflow-y-auto"
        >
          <button
            onClick={handleClearSelection}
            className="w-full px-4 py-3 text-left hover:bg-white/10 transition-colors border-b border-white/10"
          >
            <span className="text-white/70">No preference (use all systems)</span>
          </button>
          
          {culturalSystems.map((system, index) => (
            <motion.button
              key={system.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: index * 0.05 }}
              onClick={() => handleSystemSelect(system)}
              className={`w-full px-4 py-3 text-left hover:bg-white/10 transition-colors flex items-center space-x-3 ${
                value === system.id ? 'bg-white/10' : ''
              }`}
            >
              <span className="text-2xl">{system.flag}</span>
              <div>
                <div className="text-white font-medium">{system.name}</div>
                <div className="text-white/60 text-sm">{system.description}</div>
              </div>
            </motion.button>
          ))}
        </motion.div>
      )}
    </div>
  );
};

export default CulturalSystemSelector;
