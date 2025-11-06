import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  BookOpenIcon,
  MagnifyingGlassIcon,
  FunnelIcon,
  ViewColumnsIcon,
  ListBulletIcon,
  MapIcon,
  ShieldCheckIcon,
  BeakerIcon,
  GlobeAltIcon
} from '@heroicons/react/24/outline';
import { apiService } from '../services/api';
import PlantCard from '../components/PlantDatabase/PlantCard';
import PlantFilters from '../components/PlantDatabase/PlantFilters';
import PlantGrid from '../components/PlantDatabase/PlantGrid';
import PlantList from '../components/PlantDatabase/PlantList';
import PlantSearchBar from '../components/PlantDatabase/PlantSearchBar';
import PlantFamilyExplorer from '../components/PlantDatabase/PlantFamilyExplorer';
import LoadingGrid from '../components/UI/LoadingGrid';
import Pagination from '../components/UI/Pagination';

const PlantDatabase = () => {
  const [plants, setPlants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState({
    family: '',
    toxicity_level: '',
    has_medicinal_uses: null,
    conservation_status: '',
    sort_by: 'common_name'
  });
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'list'
  const [showFilters, setShowFilters] = useState(false);
  const [showFamilyExplorer, setShowFamilyExplorer] = useState(false);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0
  });
  const [plantFamilies, setPlantFamilies] = useState([]);
  const [selectedFamily, setSelectedFamily] = useState(null);

  // Fetch plants with current filters and search
  const fetchPlants = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        skip: (pagination.page - 1) * pagination.limit,
        limit: pagination.limit,
        ...filters
      };

      if (searchQuery.trim()) {
        params.search = searchQuery.trim();
      }

      const response = await apiService.getPlants(params);
      setPlants(response.data.plants);
      setPagination(prev => ({
        ...prev,
        total: response.data.total_count
      }));
    } catch (error) {
      console.error('Error fetching plants:', error);
    } finally {
      setLoading(false);
    }
  }, [searchQuery, filters, pagination.page, pagination.limit]);

  // Fetch plant families
  useEffect(() => {
    const fetchFamilies = async () => {
      try {
        const response = await apiService.getPlantFamilies();
        setPlantFamilies(response.data.families);
      } catch (error) {
        console.error('Error fetching plant families:', error);
      }
    };
    fetchFamilies();
  }, []);

  // Fetch plants when dependencies change
  useEffect(() => {
    fetchPlants();
  }, [fetchPlants]);

  // Reset pagination when search or filters change
  useEffect(() => {
    setPagination(prev => ({ ...prev, page: 1 }));
  }, [searchQuery, filters]);

  const handleFilterChange = (newFilters) => {
    setFilters(prev => ({ ...prev, ...newFilters }));
  };

  const handleSearch = (query) => {
    setSearchQuery(query);
  };

  const handlePageChange = (page) => {
    setPagination(prev => ({ ...prev, page }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleFamilySelect = (family) => {
    setSelectedFamily(family);
    setFilters(prev => ({ ...prev, family: family.family_name }));
    setShowFamilyExplorer(false);
  };

  const clearFilters = () => {
    setFilters({
      family: '',
      toxicity_level: '',
      has_medicinal_uses: null,
      conservation_status: '',
      sort_by: 'common_name'
    });
    setSearchQuery('');
    setSelectedFamily(null);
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
        className="max-w-7xl mx-auto"
      >
        {/* Header */}
        <motion.div variants={itemVariants} className="text-center mb-12">
          <div className="flex items-center justify-center mb-6">
            <div className="w-16 h-16 glass-card rounded-full flex items-center justify-center mr-4">
              <BookOpenIcon className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-4xl md:text-6xl font-display font-bold text-white">
              Plant Database
            </h1>
          </div>
          <p className="text-xl text-white/80 max-w-3xl mx-auto leading-relaxed">
            Explore our comprehensive botanical database of medicinal plants. 
            Discover their healing properties, traditional uses, and safety information from nature's pharmacy.
          </p>
        </motion.div>

        {/* Plant Family Explorer */}
        <motion.div variants={itemVariants} className="glass-card rounded-2xl p-8 mb-8">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center">
              <BookOpenIcon className="w-6 h-6 text-green-400 mr-3" />
              <h2 className="text-2xl font-semibold text-white">Botanical Families</h2>
            </div>
            <button
              onClick={() => setShowFamilyExplorer(!showFamilyExplorer)}
              className="glass-button px-4 py-2 rounded-lg text-white hover:bg-white/20 transition-colors"
            >
              {showFamilyExplorer ? 'Hide' : 'Explore'} Families
            </button>
          </div>

          {/* Family Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-white mb-2">
                {plants.length}
              </div>
              <div className="text-white/70">Total Plants</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-white mb-2">
                {plantFamilies.length}
              </div>
              <div className="text-white/70">Plant Families</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-white mb-2">
                {plants.filter(p => p.medicinal_uses?.length > 0).length}
              </div>
              <div className="text-white/70">Medicinal Plants</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-white mb-2">
                {plants.filter(p => p.conservation_status).length}
              </div>
              <div className="text-white/70">Conservation Data</div>
            </div>
          </div>

          {/* Selected Family Display */}
          {selectedFamily && (
            <div className="glass-button p-4 rounded-xl mb-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-white">
                    {selectedFamily.family_name} Family
                  </h3>
                  <p className="text-white/70">
                    {selectedFamily.plant_count} plants in this family
                  </p>
                </div>
                <button
                  onClick={() => {
                    setSelectedFamily(null);
                    setFilters(prev => ({ ...prev, family: '' }));
                  }}
                  className="text-white/60 hover:text-white transition-colors"
                >
                  Clear
                </button>
              </div>
            </div>
          )}

          {/* Family Explorer */}
          <AnimatePresence>
            {showFamilyExplorer && (
              <PlantFamilyExplorer
                families={plantFamilies}
                onFamilySelect={handleFamilySelect}
                selectedFamily={selectedFamily}
              />
            )}
          </AnimatePresence>
        </motion.div>

        {/* Search and Controls */}
        <motion.div variants={itemVariants} className="glass-card rounded-2xl p-6 mb-8">
          <div className="flex flex-col lg:flex-row gap-4 items-center">
            {/* Search Bar */}
            <div className="flex-1 w-full">
              <PlantSearchBar
                value={searchQuery}
                onChange={handleSearch}
                placeholder="Search plants by name, family, or medicinal use..."
              />
            </div>

            {/* View Controls */}
            <div className="flex items-center space-x-4">
              {/* View Mode Toggle */}
              <div className="flex glass-button rounded-lg p-1">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-2 rounded transition-colors ${
                    viewMode === 'grid' 
                      ? 'bg-white/20 text-white' 
                      : 'text-white/60 hover:text-white'
                  }`}
                >
                  <ViewColumnsIcon className="w-5 h-5" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-2 rounded transition-colors ${
                    viewMode === 'list' 
                      ? 'bg-white/20 text-white' 
                      : 'text-white/60 hover:text-white'
                  }`}
                >
                  <ListBulletIcon className="w-5 h-5" />
                </button>
              </div>

              {/* Filter Toggle */}
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowFilters(!showFilters)}
                className={`glass-button px-4 py-2 rounded-lg flex items-center space-x-2 ${
                  showFilters ? 'bg-white/20' : ''
                }`}
              >
                <FunnelIcon className="w-5 h-5 text-white" />
                <span className="text-white">Filters</span>
              </motion.button>
            </div>
          </div>

          {/* Active Filters Display */}
          {(searchQuery || Object.values(filters).some(v => v !== '' && v !== null)) && (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="text-white/70 text-sm">Active filters:</span>
              
              {searchQuery && (
                <span className="glass-button px-3 py-1 rounded-full text-sm text-white">
                  Search: "{searchQuery}"
                </span>
              )}
              
              {filters.family && (
                <span className="glass-button px-3 py-1 rounded-full text-sm text-white">
                  Family: {filters.family}
                </span>
              )}
              
              {filters.toxicity_level && (
                <span className="glass-button px-3 py-1 rounded-full text-sm text-white">
                  Toxicity: {filters.toxicity_level}
                </span>
              )}
              
              {filters.has_medicinal_uses !== null && (
                <span className="glass-button px-3 py-1 rounded-full text-sm text-white">
                  {filters.has_medicinal_uses ? 'Medicinal' : 'Non-medicinal'} plants
                </span>
              )}
              
              {filters.conservation_status && (
                <span className="glass-button px-3 py-1 rounded-full text-sm text-white">
                  Status: {filters.conservation_status}
                </span>
              )}
              
              <button
                onClick={clearFilters}
                className="text-red-400 hover:text-red-300 text-sm underline"
              >
                Clear all
              </button>
            </div>
          )}
        </motion.div>

        {/* Filters Panel */}
        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-8"
            >
              <PlantFilters
                filters={filters}
                onFilterChange={handleFilterChange}
                plantFamilies={plantFamilies}
                onClose={() => setShowFilters(false)}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Results Count */}
        <motion.div variants={itemVariants} className="mb-6">
          <div className="flex items-center justify-between">
            <p className="text-white/80">
              {loading ? (
                'Loading plants...'
              ) : (
                <>
                  Showing {plants.length} of {pagination.total.toLocaleString()} plants
                  {searchQuery && ` for "${searchQuery}"`}
                </>
              )}
            </p>
            
            {!loading && plants.length > 0 && (
              <div className="flex items-center space-x-2 text-white/60 text-sm">
                <span>Sort by:</span>
                <select
                  value={filters.sort_by}
                  onChange={(e) => handleFilterChange({ sort_by: e.target.value })}
                  className="glass-input px-3 py-1 rounded text-sm"
                >
                  <option value="common_name">Common Name</option>
                  <option value="scientific_name">Scientific Name</option>
                  <option value="family">Family</option>
                  <option value="conservation_status">Conservation Status</option>
                </select>
              </div>
            )}
          </div>
        </motion.div>

        {/* Plant Grid/List */}
        <AnimatePresence mode="wait">
          {loading ? (
            <LoadingGrid count={pagination.limit} viewMode={viewMode} />
          ) : plants.length > 0 ? (
            <motion.div
              key={`${viewMode}-${pagination.page}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              {viewMode === 'grid' ? (
                <PlantGrid plants={plants} />
              ) : (
                <PlantList plants={plants} />
              )}
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center py-16"
            >
              <BookOpenIcon className="w-16 h-16 text-white/40 mx-auto mb-4" />
              <h3 className="text-2xl font-semibold text-white mb-2">No plants found</h3>
              <p className="text-white/70 mb-6">
                Try adjusting your search terms or filters to find what you're looking for.
              </p>
              <button
                onClick={clearFilters}
                className="glass-button px-6 py-3 rounded-lg text-white hover:bg-white/20 transition-colors"
              >
                Clear all filters
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Pagination */}
        {!loading && plants.length > 0 && pagination.total > pagination.limit && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-12"
          >
            <Pagination
              currentPage={pagination.page}
              totalPages={Math.ceil(pagination.total / pagination.limit)}
              onPageChange={handlePageChange}
            />
          </motion.div>
        )}
      </motion.div>
    </div>
  );
};

export default PlantDatabase;
