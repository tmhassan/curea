import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  MagnifyingGlassIcon,
  XMarkIcon,
  ClockIcon,
  BookOpenIcon,
  BeakerIcon,
  HeartIcon
} from '@heroicons/react/24/outline';
import { apiService } from '../../services/api';

const PlantSearchBar = ({ value, onChange, placeholder }) => {
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [recentSearches, setRecentSearches] = useState([]);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef(null);
  const suggestionsRef = useRef(null);

  // Load recent searches from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('recentPlantSearches');
    if (saved) {
      setRecentSearches(JSON.parse(saved));
    }
  }, []);

  // Get search suggestions
  useEffect(() => {
    if (value.length >= 2) {
      const fetchSuggestions = async () => {
        setLoading(true);
        try {
          const response = await apiService.getSearchSuggestions(value);
          setSuggestions(response.data.suggestions.plants || []);
        } catch (error) {
          console.error('Error fetching plant suggestions:', error);
          setSuggestions([]);
        } finally {
          setLoading(false);
        }
      };
      
      const timeoutId = setTimeout(fetchSuggestions, 300);
      return () => clearTimeout(timeoutId);
    } else {
      setSuggestions([]);
      setLoading(false);
    }
  }, [value]);

  // Show suggestions when input is focused and has content
  useEffect(() => {
    setShowSuggestions(
      (value.length >= 2 && (suggestions.length > 0 || loading)) || 
      (value.length === 0 && recentSearches.length > 0)
    );
  }, [value, suggestions, recentSearches, loading]);

  // Close suggestions when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        suggestionsRef.current && 
        !suggestionsRef.current.contains(event.target) &&
        !inputRef.current.contains(event.target)
      ) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearch = (searchTerm) => {
    onChange(searchTerm);
    
    // Add to recent searches
    if (searchTerm.trim()) {
      const updated = [
        searchTerm.trim(),
        ...recentSearches.filter(s => s !== searchTerm.trim())
      ].slice(0, 5);
      
      setRecentSearches(updated);
      localStorage.setItem('recentPlantSearches', JSON.stringify(updated));
    }
    
    setShowSuggestions(false);
  };

  const clearSearch = () => {
    onChange('');
    inputRef.current?.focus();
  };

  const clearRecentSearches = () => {
    setRecentSearches([]);
    localStorage.removeItem('recentPlantSearches');
  };

  const getSearchIcon = (suggestion) => {
    if (suggestion.family) return BookOpenIcon;
    if (suggestion.medicinal_uses?.length > 0) return HeartIcon;
    return BeakerIcon;
  };

  return (
    <div className="relative">
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
          <MagnifyingGlassIcon className="w-5 h-5 text-white/60" />
        </div>
        <input
          ref={inputRef}
          type="text"
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setShowSuggestions(true)}
          className="glass-input w-full pl-12 pr-12 py-4 rounded-xl text-lg"
        />
        {value && (
          <button
            onClick={clearSearch}
            className="absolute inset-y-0 right-0 pr-4 flex items-center text-white/60 hover:text-white transition-colors"
          >
            <XMarkIcon className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Suggestions Dropdown */}
      <AnimatePresence>
        {showSuggestions && (
          <motion.div
            ref={suggestionsRef}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute z-50 w-full mt-2 glass-card rounded-xl border border-white/20 max-h-80 overflow-y-auto"
          >
            {/* Loading State */}
            {loading && (
              <div className="p-4 text-center">
                <div className="spinner mx-auto mb-2" />
                <div className="text-white/60 text-sm">Searching plants...</div>
              </div>
            )}

            {/* Recent Searches */}
            {value.length === 0 && recentSearches.length > 0 && !loading && (
              <div className="p-4 border-b border-white/10">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-white/80 font-medium flex items-center">
                    <ClockIcon className="w-4 h-4 mr-2" />
                    Recent Plant Searches
                  </h4>
                  <button
                    onClick={clearRecentSearches}
                    className="text-white/60 hover:text-white text-sm"
                  >
                    Clear
                  </button>
                </div>
                <div className="space-y-1">
                  {recentSearches.map((search, index) => (
                    <button
                      key={index}
                      onClick={() => handleSearch(search)}
                      className="w-full text-left px-3 py-2 text-white/80 hover:text-white hover:bg-white/10 rounded transition-colors flex items-center"
                    >
                      <ClockIcon className="w-4 h-4 mr-3 text-white/40" />
                      <span>{search}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Plant Suggestions */}
            {suggestions.length > 0 && !loading && (
              <div className="p-2">
                <div className="px-2 py-2 text-white/60 text-xs font-medium uppercase tracking-wide">
                  Plant Suggestions
                </div>
                {suggestions.map((suggestion, index) => {
                  const IconComponent = getSearchIcon(suggestion);
                  return (
                    <motion.button
                      key={suggestion.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: index * 0.05 }}
                      onClick={() => handleSearch(suggestion.name)}
                      className="w-full px-3 py-3 text-left hover:bg-white/10 transition-colors rounded flex items-center justify-between group"
                    >
                      <div className="flex items-center space-x-3">
                        <IconComponent className="w-4 h-4 text-green-400" />
                        <div>
                          <div className="text-white font-medium">
                            {suggestion.name}
                          </div>
                          {suggestion.scientific_name && (
                            <div className="text-white/60 text-sm italic">
                              {suggestion.scientific_name}
                            </div>
                          )}
                          <div className="flex items-center space-x-2 text-xs text-white/50">
                            {suggestion.family && (
                              <span>Family: {suggestion.family}</span>
                            )}
                            {suggestion.medicinal_uses?.length > 0 && (
                              <span className="text-blue-400">• Medicinal</span>
                            )}
                          </div>
                        </div>
                      </div>
                      <MagnifyingGlassIcon className="w-4 h-4 text-white/40 group-hover:text-white/80 transition-colors" />
                    </motion.button>
                  );
                })}
              </div>
            )}

            {/* No Results */}
            {value.length >= 2 && suggestions.length === 0 && !loading && (
              <div className="p-4 text-center text-white/60">
                <BookOpenIcon className="w-8 h-8 mx-auto mb-2 text-white/40" />
                <div>No plants found for "{value}"</div>
                <div className="text-sm text-white/40 mt-1">
                  Try searching by common name, scientific name, or family
                </div>
              </div>
            )}

            {/* Search Tips */}
            {value.length === 0 && recentSearches.length === 0 && !loading && (
              <div className="p-4 text-center text-white/60">
                <BookOpenIcon className="w-8 h-8 mx-auto mb-2 text-white/40" />
                <div className="font-medium mb-2">Search Tips</div>
                <div className="text-sm text-white/40 space-y-1">
                  <div>• Try "Echinacea" or "Purple Coneflower"</div>
                  <div>• Search by family like "Asteraceae"</div>
                  <div>• Look for uses like "immune support"</div>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default PlantSearchBar;
