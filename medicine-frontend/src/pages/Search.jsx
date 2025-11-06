import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  MagnifyingGlassIcon,
  BeakerIcon,
  BookOpenIcon,
  HeartIcon,
  GlobeAltIcon
} from '@heroicons/react/24/outline';

const Search = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchType, setSearchType] = useState('all');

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
    hidden: { y: 30, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        duration: 0.5,
        ease: "easeOut"
      }
    }
  };

  return (
    <div className="min-h-screen pt-20 pb-16 px-4 sm:px-6 lg:px-8">
      <motion.div
        initial="hidden"
        animate="visible"
        variants={containerVariants}
        className="max-w-4xl mx-auto"
      >
        {/* Header */}
        <motion.div variants={itemVariants} className="text-center mb-12">
          <div className="flex items-center justify-center mb-6">
            <div className="w-16 h-16 glass-card rounded-full flex items-center justify-center mr-4">
              <MagnifyingGlassIcon className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-4xl md:text-6xl font-display font-bold text-white">
              Global Search
            </h1>
          </div>
          <p className="text-xl text-white/80 max-w-3xl mx-auto leading-relaxed">
            Search across our entire database of traditional medicines, plants, symptoms, and cultural systems.
          </p>
        </motion.div>

        {/* Search Interface */}
        <motion.div variants={itemVariants} className="glass-card rounded-2xl p-8 mb-8">
          <div className="relative mb-6">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <MagnifyingGlassIcon className="w-6 h-6 text-white/60" />
            </div>
            <input
              type="text"
              placeholder="Search medicines, plants, symptoms, or cultural systems..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="glass-input w-full pl-12 pr-4 py-4 rounded-xl text-lg"
            />
          </div>

          {/* Search Type Filters */}
          <div className="flex flex-wrap gap-3">
            {[
              { id: 'all', label: 'All', icon: MagnifyingGlassIcon },
              { id: 'medicines', label: 'Medicines', icon: BeakerIcon },
              { id: 'plants', label: 'Plants', icon: BookOpenIcon },
              { id: 'symptoms', label: 'Symptoms', icon: HeartIcon },
              { id: 'systems', label: 'Cultural Systems', icon: GlobeAltIcon }
            ].map((type) => {
              const Icon = type.icon;
              return (
                <button
                  key={type.id}
                  onClick={() => setSearchType(type.id)}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-all ${
                    searchType === type.id
                      ? 'bg-white/30 text-white'
                      : 'glass-button text-white/80 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{type.label}</span>
                </button>
              );
            })}
          </div>
        </motion.div>

        {/* Search Results Placeholder */}
        <motion.div variants={itemVariants} className="glass-card rounded-2xl p-8 text-center">
          <MagnifyingGlassIcon className="w-16 h-16 text-white/40 mx-auto mb-4" />
          <h3 className="text-2xl font-semibold text-white mb-2">Ready to Search</h3>
          <p className="text-white/70">
            Enter your search terms above to explore our comprehensive database of traditional medicine knowledge.
          </p>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default Search;
