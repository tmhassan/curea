import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ChevronRightIcon,
  MagnifyingGlassIcon,
  ChartBarIcon,
  GlobeAltIcon,
  BookOpenIcon
} from '@heroicons/react/24/outline';

const PlantFamilyExplorer = ({ families, onFamilySelect, selectedFamily }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'list'

  // Filter families based on search term
  const filteredFamilies = families.filter(family =>
    family.family_name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Sort families by plant count (descending)
  const sortedFamilies = filteredFamilies.sort((a, b) => b.plant_count - a.plant_count);

  // Get family description based on common families
  const getFamilyDescription = (familyName) => {
    const descriptions = {
      'Asteraceae': 'Daisy family - includes sunflowers, daisies, and many medicinal herbs',
      'Lamiaceae': 'Mint family - aromatic herbs including mint, basil, and oregano',
      'Rosaceae': 'Rose family - includes roses, apples, and many fruit trees',
      'Fabaceae': 'Legume family - beans, peas, and nitrogen-fixing plants',
      'Apiaceae': 'Carrot family - includes carrots, parsley, and many umbellifers',
      'Solanaceae': 'Nightshade family - includes tomatoes, potatoes, and peppers',
      'Brassicaceae': 'Mustard family - includes cabbage, broccoli, and mustard',
      'Malvaceae': 'Mallow family - includes hibiscus, cotton, and okra',
      'Euphorbiaceae': 'Spurge family - diverse family with many succulent species',
      'Rubiaceae': 'Coffee family - includes coffee, gardenia, and many tropical plants'
    };
    return descriptions[familyName] || 'A diverse plant family with various species';
  };

  // Get family color based on plant count
  const getFamilyColor = (count) => {
    if (count >= 10) return 'from-green-500 to-emerald-600';
    if (count >= 5) return 'from-blue-500 to-cyan-600';
    if (count >= 3) return 'from-yellow-500 to-orange-600';
    return 'from-purple-500 to-pink-600';
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.05
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.3
      }
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: 'auto' }}
      exit={{ opacity: 0, height: 0 }}
      className="space-y-6"
    >
      {/* Search and Controls */}
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <MagnifyingGlassIcon className="w-4 h-4 text-white/60" />
          </div>
          <input
            type="text"
            placeholder="Search plant families..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="glass-input w-full pl-10 pr-4 py-2 rounded-lg text-sm"
          />
        </div>

        <div className="flex items-center space-x-4">
          <div className="text-white/70 text-sm">
            {filteredFamilies.length} families found
          </div>
          <div className="flex glass-button rounded-lg p-1">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-1 rounded transition-colors ${
                viewMode === 'grid' 
                  ? 'bg-white/20 text-white' 
                  : 'text-white/60 hover:text-white'
              }`}
            >
              <ChartBarIcon className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-1 rounded transition-colors ${
                viewMode === 'list' 
                  ? 'bg-white/20 text-white' 
                  : 'text-white/60 hover:text-white'
              }`}
            >
              <BookOpenIcon className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Family Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="glass-button p-4 rounded-lg text-center">
          <div className="text-2xl font-bold text-white mb-1">
            {families.length}
          </div>
          <div className="text-white/70 text-sm">Total Families</div>
        </div>
        <div className="glass-button p-4 rounded-lg text-center">
          <div className="text-2xl font-bold text-white mb-1">
            {families.reduce((sum, f) => sum + f.plant_count, 0)}
          </div>
          <div className="text-white/70 text-sm">Total Plants</div>
        </div>
        <div className="glass-button p-4 rounded-lg text-center">
          <div className="text-2xl font-bold text-white mb-1">
            {Math.max(...families.map(f => f.plant_count))}
          </div>
          <div className="text-white/70 text-sm">Largest Family</div>
        </div>
        <div className="glass-button p-4 rounded-lg text-center">
          <div className="text-2xl font-bold text-white mb-1">
            {Math.round(families.reduce((sum, f) => sum + f.plant_count, 0) / families.length)}
          </div>
          <div className="text-white/70 text-sm">Avg per Family</div>
        </div>
      </div>

      {/* Family Grid/List */}
      <AnimatePresence mode="wait">
        {viewMode === 'grid' ? (
          <motion.div
            key="grid"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
          >
            {sortedFamilies.map((family, index) => (
              <motion.button
                key={family.family_name}
                variants={itemVariants}
                onClick={() => onFamilySelect(family)}
                whileHover={{ scale: 1.02, y: -2 }}
                whileTap={{ scale: 0.98 }}
                className={`glass-card rounded-xl p-6 text-left transition-all duration-200 group ${
                  selectedFamily?.family_name === family.family_name
                    ? 'ring-2 ring-green-400 bg-white/20'
                    : 'hover:bg-white/10'
                }`}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${getFamilyColor(family.plant_count)} flex items-center justify-center`}>
                    <BookOpenIcon className="w-6 h-6 text-white" />
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-white">
                      {family.plant_count}
                    </div>
                    <div className="text-white/60 text-xs">plants</div>
                  </div>
                </div>

                <h3 className="text-lg font-semibold text-white mb-2 group-hover:text-green-400 transition-colors">
                  {family.family_name}
                </h3>
                
                <p className="text-white/70 text-sm mb-4 leading-relaxed">
                  {getFamilyDescription(family.family_name)}
                </p>

                <div className="flex items-center justify-between">
                  <div className="flex items-center text-white/60 text-xs">
                    <GlobeAltIcon className="w-3 h-3 mr-1" />
                    <span>Botanical Family</span>
                  </div>
                  <ChevronRightIcon className="w-4 h-4 text-white/40 group-hover:text-white/80 transition-colors" />
                </div>
              </motion.button>
            ))}
          </motion.div>
        ) : (
          <motion.div
            key="list"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="space-y-3"
          >
            {sortedFamilies.map((family, index) => (
              <motion.button
                key={family.family_name}
                variants={itemVariants}
                onClick={() => onFamilySelect(family)}
                whileHover={{ x: 4 }}
                whileTap={{ scale: 0.98 }}
                className={`w-full glass-card rounded-lg p-4 text-left transition-all duration-200 group ${
                  selectedFamily?.family_name === family.family_name
                    ? 'ring-2 ring-green-400 bg-white/20'
                    : 'hover:bg-white/10'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className={`w-8 h-8 rounded bg-gradient-to-br ${getFamilyColor(family.plant_count)} flex items-center justify-center`}>
                      <BookOpenIcon className="w-4 h-4 text-white" />
                    </div>
                    <div>
                      <h3 className="text-white font-semibold group-hover:text-green-400 transition-colors">
                        {family.family_name}
                      </h3>
                      <p className="text-white/60 text-sm">
                        {getFamilyDescription(family.family_name)}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-3">
                    <div className="text-right">
                      <div className="text-lg font-bold text-white">
                        {family.plant_count}
                      </div>
                      <div className="text-white/60 text-xs">plants</div>
                    </div>
                    <ChevronRightIcon className="w-4 h-4 text-white/40 group-hover:text-white/80 transition-colors" />
                  </div>
                </div>
              </motion.button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* No Results */}
      {filteredFamilies.length === 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-8"
        >
          <BookOpenIcon className="w-12 h-12 text-white/40 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-white mb-2">No families found</h3>
          <p className="text-white/60">
            Try adjusting your search term to find plant families.
          </p>
        </motion.div>
      )}
    </motion.div>
  );
};

export default PlantFamilyExplorer;
