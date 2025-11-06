import React from 'react';
import { motion } from 'framer-motion';
import { 
  XMarkIcon,
  FunnelIcon,
  GlobeAltIcon,
  ShieldCheckIcon,
  HeartIcon,
  BookOpenIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline';

const PlantFilters = ({ filters, onFilterChange, plantFamilies, onClose }) => {
  const toxicityLevels = [
    { value: 'low', label: 'Low Toxicity', color: 'text-green-400' },
    { value: 'moderate', label: 'Moderate Toxicity', color: 'text-yellow-400' },
    { value: 'high', label: 'High Toxicity', color: 'text-red-400' },
    { value: 'unknown', label: 'Unknown Toxicity', color: 'text-gray-400' }
  ];

  const conservationStatuses = [
    { value: 'least_concern', label: 'Least Concern', color: 'text-green-400' },
    { value: 'near_threatened', label: 'Near Threatened', color: 'text-yellow-400' },
    { value: 'vulnerable', label: 'Vulnerable', color: 'text-orange-400' },
    { value: 'endangered', label: 'Endangered', color: 'text-red-400' },
    { value: 'critically_endangered', label: 'Critically Endangered', color: 'text-red-600' },
    { value: 'data_deficient', label: 'Data Deficient', color: 'text-gray-400' }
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
          <FunnelIcon className="w-6 h-6 text-green-400 mr-3" />
          <h3 className="text-xl font-semibold text-white">Filter Plants</h3>
        </div>
        <button
          onClick={onClose}
          className="text-white/60 hover:text-white transition-colors"
        >
          <XMarkIcon className="w-6 h-6" />
        </button>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Plant Family Filter */}
        <div>
          <label className="flex items-center text-white/80 font-medium mb-3">
            <GlobeAltIcon className="w-4 h-4 mr-2" />
            Plant Family
          </label>
          <select
            value={filters.family}
            onChange={(e) => handleFilterChange('family', e.target.value)}
            className="glass-input w-full px-3 py-2 rounded-lg text-sm"
          >
            <option value="">All Families</option>
            {plantFamilies.slice(0, 20).map((family) => (
              <option key={family.family_name} value={family.family_name}>
                {family.family_name} ({family.plant_count})
              </option>
            ))}
          </select>
        </div>

        {/* Toxicity Level Filter */}
        <div>
          <label className="flex items-center text-white/80 font-medium mb-3">
            <ShieldCheckIcon className="w-4 h-4 mr-2" />
            Toxicity Level
          </label>
          <select
            value={filters.toxicity_level}
            onChange={(e) => handleFilterChange('toxicity_level', e.target.value)}
            className="glass-input w-full px-3 py-2 rounded-lg text-sm"
          >
            <option value="">All Levels</option>
            {toxicityLevels.map((level) => (
              <option key={level.value} value={level.value}>
                {level.label}
              </option>
            ))}
          </select>
        </div>

        {/* Medicinal Uses Filter */}
        <div>
          <label className="flex items-center text-white/80 font-medium mb-3">
            <HeartIcon className="w-4 h-4 mr-2" />
            Medicinal Properties
          </label>
          <select
            value={filters.has_medicinal_uses === null ? '' : filters.has_medicinal_uses.toString()}
            onChange={(e) => {
              const value = e.target.value === '' ? null : e.target.value === 'true';
              handleFilterChange('has_medicinal_uses', value);
            }}
            className="glass-input w-full px-3 py-2 rounded-lg text-sm"
          >
            <option value="">All Plants</option>
            <option value="true">Medicinal Plants</option>
            <option value="false">Non-medicinal Plants</option>
          </select>
        </div>

        {/* Conservation Status Filter */}
        <div>
          <label className="flex items-center text-white/80 font-medium mb-3">
            <ExclamationTriangleIcon className="w-4 h-4 mr-2" />
            Conservation Status
          </label>
          <select
            value={filters.conservation_status}
            onChange={(e) => handleFilterChange('conservation_status', e.target.value)}
            className="glass-input w-full px-3 py-2 rounded-lg text-sm"
          >
            <option value="">All Statuses</option>
            {conservationStatuses.map((status) => (
              <option key={status.value} value={status.value}>
                {status.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Quick Filter Buttons */}
      <div className="mt-6 pt-6 border-t border-white/10">
        <h4 className="text-white/80 font-medium mb-3">Quick Filters:</h4>
        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => handleFilterChange('has_medicinal_uses', true)}
            className="glass-button px-4 py-2 rounded-lg text-sm text-white hover:bg-white/20 transition-colors flex items-center space-x-2"
          >
            <HeartIcon className="w-4 h-4" />
            <span>Medicinal Only</span>
          </button>
          
          <button
            onClick={() => handleFilterChange('toxicity_level', 'low')}
            className="glass-button px-4 py-2 rounded-lg text-sm text-white hover:bg-white/20 transition-colors flex items-center space-x-2"
          >
            <ShieldCheckIcon className="w-4 h-4 text-green-400" />
            <span>Low Toxicity</span>
          </button>
          
          <button
            onClick={() => handleFilterChange('conservation_status', 'endangered')}
            className="glass-button px-4 py-2 rounded-lg text-sm text-white hover:bg-white/20 transition-colors flex items-center space-x-2"
          >
            <ExclamationTriangleIcon className="w-4 h-4 text-red-400" />
            <span>Endangered</span>
          </button>
          
          <button
            onClick={() => handleFilterChange('family', 'Asteraceae')}
            className="glass-button px-4 py-2 rounded-lg text-sm text-white hover:bg-white/20 transition-colors flex items-center space-x-2"
          >
            <BookOpenIcon className="w-4 h-4" />
            <span>Asteraceae</span>
          </button>
          
          <button
            onClick={() => handleFilterChange('family', 'Lamiaceae')}
            className="glass-button px-4 py-2 rounded-lg text-sm text-white hover:bg-white/20 transition-colors flex items-center space-x-2"
          >
            <BookOpenIcon className="w-4 h-4" />
            <span>Lamiaceae</span>
          </button>
        </div>
      </div>

      {/* Filter Summary */}
      <div className="mt-6 pt-6 border-t border-white/10">
        <div className="flex items-center justify-between">
          <div className="text-white/70 text-sm">
            Active filters: {Object.values(filters).filter(v => v !== '' && v !== null).length}
          </div>
          <button
            onClick={() => {
              onFilterChange({
                family: '',
                toxicity_level: '',
                has_medicinal_uses: null,
                conservation_status: '',
                sort_by: 'common_name'
              });
            }}
            className="text-red-400 hover:text-red-300 text-sm underline"
          >
            Clear all filters
          </button>
        </div>
      </div>
    </motion.div>
  );
};

export default PlantFilters;
