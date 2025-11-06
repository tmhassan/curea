import React from 'react';
import { motion } from 'framer-motion';
import { 
  XMarkIcon,
  FunnelIcon,
  GlobeAltIcon,
  BeakerIcon,
  ShieldCheckIcon
} from '@heroicons/react/24/outline';

const MedicineFilters = ({ filters, onFilterChange, culturalSystems, onClose }) => {
  const evidenceLevels = [
    { value: 'traditional', label: 'Traditional Knowledge' },
    { value: 'clinical', label: 'Clinical Studies' },
    { value: 'scientific', label: 'Scientific Research' }
  ];

  const handleFilterChange = (key, value) => {
    onFilterChange({ [key]: value });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="glass-card rounded-2xl p-6"
    >
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center">
          <FunnelIcon className="w-6 h-6 text-blue-400 mr-3" />
          <h3 className="text-xl font-semibold text-white">Filter Medicines</h3>
        </div>
        <button
          onClick={onClose}
          className="text-white/60 hover:text-white transition-colors"
        >
          <XMarkIcon className="w-6 h-6" />
        </button>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Cultural System Filter */}
        <div>
          <label className="flex items-center text-white/80 font-medium mb-3">
            <GlobeAltIcon className="w-4 h-4 mr-2" />
            Cultural System
          </label>
          <select
            value={filters.cultural_system}
            onChange={(e) => handleFilterChange('cultural_system', e.target.value)}
            className="glass-input w-full px-3 py-2 rounded-lg"
          >
            <option value="">All Systems</option>
            <option value="traditional chinese medicine">Traditional Chinese Medicine</option>
            <option value="ayurveda">Ayurveda</option>
            <option value="african traditional medicine">African Traditional Medicine</option>
            <option value="native american medicine">Native American Medicine</option>
            <option value="european herbalism">European Herbalism</option>
            <option value="unani medicine">Unani Medicine</option>
            <option value="japanese medicine">Japanese Medicine (Kampo)</option>
            <option value="korean traditional medicine">Korean Traditional Medicine</option>
          </select>
        </div>

        {/* Evidence Level Filter */}
        <div>
          <label className="flex items-center text-white/80 font-medium mb-3">
            <BeakerIcon className="w-4 h-4 mr-2" />
            Evidence Level
          </label>
          <select
            value={filters.evidence_level}
            onChange={(e) => handleFilterChange('evidence_level', e.target.value)}
            className="glass-input w-full px-3 py-2 rounded-lg"
          >
            <option value="">All Levels</option>
            {evidenceLevels.map((level) => (
              <option key={level.value} value={level.value}>
                {level.label}
              </option>
            ))}
          </select>
        </div>

        {/* Safety Warnings Filter */}
        <div>
          <label className="flex items-center text-white/80 font-medium mb-3">
            <ShieldCheckIcon className="w-4 h-4 mr-2" />
            Safety Information
          </label>
          <select
            value={filters.has_safety_warnings === null ? '' : filters.has_safety_warnings.toString()}
            onChange={(e) => {
              const value = e.target.value === '' ? null : e.target.value === 'true';
              handleFilterChange('has_safety_warnings', value);
            }}
            className="glass-input w-full px-3 py-2 rounded-lg"
          >
            <option value="">All Medicines</option>
            <option value="true">With Safety Warnings</option>
            <option value="false">Without Safety Warnings</option>
          </select>
        </div>

        {/* Sort By Filter */}
        <div>
          <label className="flex items-center text-white/80 font-medium mb-3">
            Sort By
          </label>
          <select
            value={filters.sort_by}
            onChange={(e) => handleFilterChange('sort_by', e.target.value)}
            className="glass-input w-full px-3 py-2 rounded-lg"
          >
            <option value="name">Name (A-Z)</option>
            <option value="cultural_system">Cultural System</option>
            <option value="evidence_level">Evidence Level</option>
            <option value="created_at">Recently Added</option>
          </select>
        </div>
      </div>

      {/* Quick Filter Buttons */}
      <div className="mt-6 pt-6 border-t border-white/10">
        <h4 className="text-white/80 font-medium mb-3">Quick Filters:</h4>
        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => handleFilterChange('cultural_system', 'traditional chinese medicine')}
            className="glass-button px-4 py-2 rounded-lg text-sm text-white hover:bg-white/20 transition-colors"
          >
            🇨🇳 TCM
          </button>
          <button
            onClick={() => handleFilterChange('cultural_system', 'ayurveda')}
            className="glass-button px-4 py-2 rounded-lg text-sm text-white hover:bg-white/20 transition-colors"
          >
            🇮🇳 Ayurveda
          </button>
          <button
            onClick={() => handleFilterChange('cultural_system', 'african traditional medicine')}
            className="glass-button px-4 py-2 rounded-lg text-sm text-white hover:bg-white/20 transition-colors"
          >
            🌍 African
          </button>
          <button
            onClick={() => handleFilterChange('evidence_level', 'scientific')}
            className="glass-button px-4 py-2 rounded-lg text-sm text-white hover:bg-white/20 transition-colors"
          >
            🔬 Scientific
          </button>
          <button
            onClick={() => handleFilterChange('has_safety_warnings', true)}
            className="glass-button px-4 py-2 rounded-lg text-sm text-white hover:bg-white/20 transition-colors"
          >
            ⚠️ With Warnings
          </button>
        </div>
      </div>
    </motion.div>
  );
};

export default MedicineFilters;
