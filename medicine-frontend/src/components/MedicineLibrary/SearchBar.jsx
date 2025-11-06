import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  MagnifyingGlassIcon,
  XMarkIcon,
  ClockIcon
} from '@heroicons/react/24/outline';
import { apiService } from '../../services/api';

const SearchBar = ({ value, onChange, placeholder }) => {
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [recentSearches, setRecentSearches] = useState([]);
  const inputRef = useRef(null);
  const suggestionsRef = useRef(null);

  // Load recent searches from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('recentMedicineSearches');
    if (saved) {
      setRecentSearches(JSON.parse(saved));
    }
  }, []);

  // Get search suggestions
  useEffect(() => {
    if (value.length >= 2) {
      const fetchSuggestions = async () => {
        try {
          const response = await apiService.getSearchSuggestions(value);
          setSuggestions(response.data.suggestions.medicines || []);
        } catch (error) {
          console.error('Error fetching suggestions:', error);
        }
      };
      
      const timeoutId = setTimeout(fetchSuggestions, 300);
      return () => clearTimeout(timeoutId);
    } else {
      setSuggestions([]);
    }
  }, [value]);

  // Show suggestions when input is focused and has content
  useEffect(() => {
    setShowSuggestions(
      (value.length >= 2 && suggestions.length > 0) || 
      (value.length === 0 && recentSearches.length > 0)
    );
  }, [value, suggestions, recentSearches]);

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
      localStorage.setItem('recentMedicineSearches', JSON.stringify(updated));
    }
    
    setShowSuggestions(false);
  };

  const clearSearch = () => {
    onChange('');
    inputRef.current?.focus();
  };

  const clearRecentSearches = () => {
    setRecentSearches([]);
    localStorage.removeItem('recentMedicineSearches');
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
            {/* Recent Searches */}
            {value.length === 0 && recentSearches.length > 0 && (
              <div className="p-4 border-b border-white/10">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-white/80 font-medium flex items-center">
                    <ClockIcon className="w-4 h-4 mr-2" />
                    Recent Searches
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
                      className="w-full text-left px-3 py-2 text-white/80 hover:text-white hover:bg-white/10 rounded transition-colors"
                    >
                      {search}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Medicine Suggestions */}
            {suggestions.length > 0 && (
              <div className="p-2">
                {suggestions.map((suggestion, index) => (
                  <motion.button
                    key={suggestion.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: index * 0.05 }}
                    onClick={() => handleSearch(suggestion.name)}
                    className="w-full px-3 py-3 text-left hover:bg-white/10 transition-colors rounded flex items-center justify-between"
                  >
                    <div>
                      <div className="text-white font-medium">
                        {suggestion.name}
                      </div>
                      {suggestion.scientific_name && (
                        <div className="text-white/60 text-sm italic">
                          {suggestion.scientific_name}
                        </div>
                      )}
                      {suggestion.primary_system && (
                        <div className="text-white/50 text-xs capitalize">
                          {suggestion.primary_system.replace('_', ' ')}
                        </div>
                      )}
                    </div>
                    <MagnifyingGlassIcon className="w-4 h-4 text-white/40" />
                  </motion.button>
                ))}
              </div>
            )}

            {/* No Results */}
            {value.length >= 2 && suggestions.length === 0 && (
              <div className="p-4 text-center text-white/60">
                No medicines found for "{value}"
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default SearchBar;
