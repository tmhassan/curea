import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  BeakerIcon,
  MagnifyingGlassIcon,
  FunnelIcon,
  ViewColumnsIcon,
  ListBulletIcon,
  ChevronDownIcon,
  StarIcon,
  ShieldCheckIcon,
  GlobeAltIcon,
  AdjustmentsHorizontalIcon
} from '@heroicons/react/24/outline';
import { apiService } from '../services/api';
import MedicineCard from '../components/MedicineLibrary/MedicineCard';
import MedicineFilters from '../components/MedicineLibrary/MedicineFilters';
import MedicineList from '../components/MedicineLibrary/MedicineList';
import SearchBar from '../components/MedicineLibrary/SearchBar';
import LoadingGrid from '../components/UI/LoadingGrid';
import Pagination from '../components/UI/Pagination';

const MedicineLibrary = () => {
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState({
    cultural_system: '',
    evidence_level: '',
    has_safety_warnings: null,
    sort_by: 'name'
  });
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'list'
  const [showFilters, setShowFilters] = useState(false);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0
  });
  const [stats, setStats] = useState(null);
  const [culturalSystems, setCulturalSystems] = useState([]);

  // Fetch medicines with current filters and search
  const fetchMedicines = useCallback(async () => {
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

      const response = await apiService.getMedicines(params);
      setMedicines(response.data.medicines);
      setPagination(prev => ({
        ...prev,
        total: response.data.total_count
      }));
    } catch (error) {
      console.error('Error fetching medicines:', error);
    } finally {
      setLoading(false);
    }
  }, [searchQuery, filters, pagination.page, pagination.limit]);

  // Fetch initial data
  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        const [statsResponse, systemsResponse] = await Promise.all([
          apiService.getStats(),
          apiService.getCulturalSystems({ limit: 100 })
        ]);
        
        setStats(statsResponse.data);
        setCulturalSystems(systemsResponse.data.cultural_systems);
      } catch (error) {
        console.error('Error fetching initial data:', error);
      }
    };

    fetchInitialData();
  }, []);

  // Fetch medicines when dependencies change
  useEffect(() => {
    fetchMedicines();
  }, [fetchMedicines]);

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

  const clearFilters = () => {
    setFilters({
      cultural_system: '',
      evidence_level: '',
      has_safety_warnings: null,
      sort_by: 'name'
    });
    setSearchQuery('');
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
    <div className="min-h-screen pt-20 pb-16 px-4 sm:px-6 lg:px-8 animated-bg">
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
              <BeakerIcon className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-4xl md:text-6xl font-display font-bold text-white">
              Medicine Library
            </h1>
          </div>
          <p className="text-xl text-white/80 max-w-3xl mx-auto leading-relaxed">
            Explore our comprehensive database of traditional medicines from cultures around the world. 
            Discover ancient remedies, their uses, and safety information.
          </p>
        </motion.div>

        {/* Stats Overview */}
        {stats && (
          <motion.div variants={itemVariants} className="glass-card rounded-2xl p-8 mb-8">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <div className="text-center">
                <div className="text-3xl font-bold text-white mb-2">
                  {stats.total_records.medicines.toLocaleString()}
                </div>
                <div className="text-white/70">Total Medicines</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-white mb-2">
                  {stats.total_records.cultural_systems}
                </div>
                <div className="text-white/70">Cultural Systems</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-white mb-2">
                  {stats.safety_info.safety_coverage}%
                </div>
                <div className="text-white/70">Safety Coverage</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-white mb-2">
                  {stats.data_quality.medicines_with_scientific_names}
                </div>
                <div className="text-white/70">With Scientific Names</div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Search and Controls */}
        <motion.div variants={itemVariants} className="glass-card rounded-2xl p-6 mb-8">
          <div className="flex flex-col lg:flex-row gap-4 items-center">
            {/* Search Bar */}
            <div className="flex-1 w-full">
              <SearchBar
                value={searchQuery}
                onChange={handleSearch}
                placeholder="Search medicines by name, use, or cultural system..."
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
              
              {filters.cultural_system && (
                <span className="glass-button px-3 py-1 rounded-full text-sm text-white">
                  System: {filters.cultural_system}
                </span>
              )}
              
              {filters.evidence_level && (
                <span className="glass-button px-3 py-1 rounded-full text-sm text-white">
                  Evidence: {filters.evidence_level}
                </span>
              )}
              
              {filters.has_safety_warnings !== null && (
                <span className="glass-button px-3 py-1 rounded-full text-sm text-white">
                  {filters.has_safety_warnings ? 'With' : 'Without'} safety warnings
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
              <MedicineFilters
                filters={filters}
                onFilterChange={handleFilterChange}
                culturalSystems={culturalSystems}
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
                'Loading medicines...'
              ) : (
                <>
                  Showing {medicines.length} of {pagination.total.toLocaleString()} medicines
                  {searchQuery && ` for "${searchQuery}"`}
                </>
              )}
            </p>
            
            {!loading && medicines.length > 0 && (
              <div className="flex items-center space-x-2 text-white/60 text-sm">
                <span>Sort by:</span>
                <select
                  value={filters.sort_by}
                  onChange={(e) => handleFilterChange({ sort_by: e.target.value })}
                  className="glass-input px-3 py-1 rounded text-sm"
                >
                  <option value="name">Name</option>
                  <option value="cultural_system">Cultural System</option>
                  <option value="evidence_level">Evidence Level</option>
                  <option value="created_at">Recently Added</option>
                </select>
              </div>
            )}
          </div>
        </motion.div>

        {/* Medicine Grid/List */}
        <AnimatePresence mode="wait">
          {loading ? (
            <LoadingGrid count={pagination.limit} viewMode={viewMode} />
          ) : medicines.length > 0 ? (
            <motion.div
              key={`${viewMode}-${pagination.page}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              {viewMode === 'grid' ? (
                <motion.div
                  variants={containerVariants}
                  initial="hidden"
                  animate="visible"
                  className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
                >
                  {medicines.map((medicine, index) => (
                    <MedicineCard
                      key={medicine.id}
                      medicine={medicine}
                      index={index}
                    />
                  ))}
                </motion.div>
              ) : (
                <MedicineList medicines={medicines} />
              )}
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center py-16"
            >
              <BeakerIcon className="w-16 h-16 text-white/40 mx-auto mb-4" />
              <h3 className="text-2xl font-semibold text-white mb-2">No medicines found</h3>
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
        {!loading && medicines.length > 0 && pagination.total > pagination.limit && (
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

export default MedicineLibrary;
