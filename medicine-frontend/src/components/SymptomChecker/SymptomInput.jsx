import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  MagnifyingGlassIcon,
  PlusIcon,
  ClockIcon
} from '@heroicons/react/24/outline';

const SymptomInput = ({ 
  currentSymptom, 
  setCurrentSymptom, 
  suggestions, 
  onAddSymptom 
}) => {
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const inputRef = useRef(null);
  const suggestionsRef = useRef(null);

  useEffect(() => {
    setShowSuggestions(suggestions.length > 0 && currentSymptom.length >= 2);
    setSelectedIndex(-1);
  }, [suggestions, currentSymptom]);

  const handleKeyDown = (e) => {
    if (!showSuggestions) {
      if (e.key === 'Enter') {
        e.preventDefault();
        handleAddSymptom();
      }
      return;
    }

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex(prev => 
          prev < suggestions.length - 1 ? prev + 1 : 0
        );
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex(prev => 
          prev > 0 ? prev - 1 : suggestions.length - 1
        );
        break;
      case 'Enter':
        e.preventDefault();
        if (selectedIndex >= 0) {
          selectSuggestion(suggestions[selectedIndex]);
        } else {
          handleAddSymptom();
        }
        break;
      case 'Escape':
        setShowSuggestions(false);
        setSelectedIndex(-1);
        break;
    }
  };

  const handleAddSymptom = () => {
    if (currentSymptom.trim()) {
      onAddSymptom(currentSymptom.trim());
    }
  };

  const selectSuggestion = (suggestion) => {
    onAddSymptom(suggestion.name);
    setShowSuggestions(false);
  };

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

  return (
    <div className="relative">
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
          <MagnifyingGlassIcon className="w-5 h-5 text-white/60" />
        </div>
        <input
          ref={inputRef}
          type="text"
          placeholder="Type a symptom (e.g., headache, nausea, fatigue)..."
          value={currentSymptom}
          onChange={(e) => setCurrentSymptom(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
          className="glass-input w-full pl-12 pr-16 py-4 rounded-xl text-lg"
        />
        <button
          onClick={handleAddSymptom}
          disabled={!currentSymptom.trim()}
          className={`absolute inset-y-0 right-0 pr-4 flex items-center transition-colors ${
            currentSymptom.trim() 
              ? 'text-green-400 hover:text-green-300' 
              : 'text-white/40 cursor-not-allowed'
          }`}
        >
          <PlusIcon className="w-6 h-6" />
        </button>
      </div>

      {/* Suggestions Dropdown */}
      <AnimatePresence>
        {showSuggestions && (
          <motion.div
            ref={suggestionsRef}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute z-50 w-full mt-2 glass-card rounded-xl border border-white/20 max-h-60 overflow-y-auto"
          >
            {suggestions.map((suggestion, index) => (
              <motion.button
                key={suggestion.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: index * 0.05 }}
                onClick={() => selectSuggestion(suggestion)}
                className={`w-full px-4 py-3 text-left flex items-center justify-between hover:bg-white/10 transition-colors first:rounded-t-xl last:rounded-b-xl ${
                  index === selectedIndex ? 'bg-white/10' : ''
                }`}
              >
                <div>
                  <div className="text-white font-medium capitalize">
                    {suggestion.name}
                  </div>
                  {suggestion.category && (
                    <div className="text-white/60 text-sm capitalize">
                      {suggestion.category}
                    </div>
                  )}
                </div>
                {suggestion.similarity_score && (
                  <div className="text-xs text-white/50">
                    {Math.round(suggestion.similarity_score)}% match
                  </div>
                )}
              </motion.button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default SymptomInput;
