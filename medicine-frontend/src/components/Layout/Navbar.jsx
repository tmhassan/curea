import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Bars3Icon, 
  XMarkIcon, 
  HeartIcon,
  MagnifyingGlassIcon,
  BeakerIcon,
  BookOpenIcon,
  GlobeAltIcon,
  HomeIcon
} from '@heroicons/react/24/outline';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navigation = [
    { name: 'Home', href: '/', icon: HomeIcon },
    { name: 'Symptom Checker', href: '/symptom-checker', icon: HeartIcon },
    { name: 'Medicines', href: '/medicines', icon: BeakerIcon },
    { name: 'Plants', href: '/plants', icon: BookOpenIcon },
    { name: 'Cultural Systems', href: '/systems', icon: GlobeAltIcon },
  ];

  return (
    <motion.nav
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled ? 'glass-card' : 'bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo - Left Side */}
          <motion.div
            whileHover={{ scale: 1.05 }}
            className="flex items-center"
          >
            <Link to="/" className="flex items-center">
              <span className="text-2xl font-bold text-white tracking-tight hover:text-green-400 transition-colors duration-200">
                curea.
              </span>
            </Link>
          </motion.div>

          {/* Desktop Navigation - Center Icons Only */}
          <div className="hidden md:flex items-center space-x-2">
            {navigation.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.href;
              
              return (
                <motion.div
                  key={item.name}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  className="relative group"
                >
                  <Link
                    to={item.href}
                    className={`p-3 rounded-lg transition-all duration-200 flex items-center justify-center ${
                      isActive
                        ? 'glass-card text-white shadow-lg'
                        : 'text-white/80 hover:text-white hover:glass-button'
                    }`}
                  >
                    <Icon className="w-6 h-6" />
                  </Link>
                  
                  {/* Glassmorphism Tooltip */}
                  <div className="absolute top-full left-1/2 transform -translate-x-1/2 mt-2 px-3 py-2 glass-card text-white text-sm rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-50 backdrop-blur-lg border border-white/20 shadow-xl">
                    {item.name}
                    {/* Glassmorphism Arrow */}
                    <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 border-l-4 border-r-4 border-b-4 border-transparent border-b-white/30"></div>
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Search - Right Side */}
          <div className="hidden md:flex items-center">
            <motion.div
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              className="relative group"
            >
              <Link
                to="/search"
                className={`p-3 rounded-lg transition-all duration-200 flex items-center justify-center ${
                  location.pathname === '/search'
                    ? 'glass-card text-white shadow-lg'
                    : 'text-white/80 hover:text-white hover:glass-button'
                }`}
              >
                <MagnifyingGlassIcon className="w-6 h-6" />
              </Link>
              
              {/* Glassmorphism Search Tooltip */}
              <div className="absolute top-full left-1/2 transform -translate-x-1/2 mt-2 px-3 py-2 glass-card text-white text-sm rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-50 backdrop-blur-lg border border-white/20 shadow-xl">
                Search
                {/* Glassmorphism Arrow */}
                <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 border-l-4 border-r-4 border-b-4 border-transparent border-b-white/30"></div>
              </div>
            </motion.div>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => setIsOpen(!isOpen)}
              className="glass-button p-2 rounded-lg text-white"
            >
              {isOpen ? (
                <XMarkIcon className="w-6 h-6" />
              ) : (
                <Bars3Icon className="w-6 h-6" />
              )}
            </motion.button>
          </div>
        </div>

        {/* Mobile Navigation */}
        <motion.div
          initial={false}
          animate={{ height: isOpen ? 'auto' : 0 }}
          className="md:hidden overflow-hidden"
        >
          <div className="glass-card rounded-lg mt-2 p-4 space-y-2">
            {navigation.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.href;
              
              return (
                <motion.div
                  key={item.name}
                  whileTap={{ scale: 0.95 }}
                >
                  <Link
                    to={item.href}
                    onClick={() => setIsOpen(false)}
                    className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                      isActive
                        ? 'bg-white/20 text-white'
                        : 'text-white/80 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span className="font-medium">{item.name}</span>
                  </Link>
                </motion.div>
              );
            })}
            
            {/* Mobile Search */}
            <motion.div whileTap={{ scale: 0.95 }}>
              <Link
                to="/search"
                onClick={() => setIsOpen(false)}
                className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                  location.pathname === '/search'
                    ? 'bg-white/20 text-white'
                    : 'text-white/80 hover:text-white hover:bg-white/10'
                }`}
              >
                <MagnifyingGlassIcon className="w-5 h-5" />
                <span className="font-medium">Search</span>
              </Link>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </motion.nav>
  );
};

export default Navbar;
