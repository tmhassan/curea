import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  HeartIcon,
  BeakerIcon,
  BookOpenIcon,
  GlobeAltIcon,
  MagnifyingGlassIcon,
  SparklesIcon,
  ShieldCheckIcon,
  ArrowRightIcon,
  ChartBarIcon
} from '@heroicons/react/24/outline';
import Navbar from './components/Layout/Navbar';
import Footer from './components/Layout/Footer';
import Home from './pages/Home';
import SymptomChecker from './pages/SymptomChecker';
import MedicineLibrary from './pages/MedicineLibrary';
import PlantDatabase from './pages/PlantDatabase';
import CulturalSystems from './pages/CulturalSystems';
import Search from './pages/Search';
import About from './pages/About';
import FloatingElements from './components/UI/FloatingElements';
import './index.css';

// Home Page Component with Animated Curea Branding
const HomePage = () => {
  // Proper phonetic translations of "curea" in different languages
  const words = [
    { text: 'curea.', language: 'English', duration: 5000 },
    { text: 'كوريا', language: 'Arabic (Unani)', duration: 1200 },
    { text: '큐레아', language: 'Korean', duration: 1200 },
    { text: 'キュレア', language: 'Japanese (Kampo)', duration: 1200 },
    { text: 'क्यूरिया', language: 'Hindi (Ayurveda)', duration: 1200 },
    { text: '库雷亚', language: 'Chinese (TCM)', duration: 1200 },
    { text: 'ukurea', language: 'Zulu (African)', duration: 1200 },
    { text: 'ᎫᎵᏯ', language: 'Cherokee (Native American)', duration: 1200 }
  ];

  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      setCurrentIndex((prevIndex) => (prevIndex + 1) % words.length);
    }, words[currentIndex].duration);

    return () => clearTimeout(timer);
  }, [currentIndex, words]);

  const features = [
    {
      icon: HeartIcon,
      title: 'AI Symptom Analysis',
      description: 'Get personalized traditional medicine recommendations using advanced AI technology.',
      color: 'text-red-400',
      bgColor: 'bg-red-400/20',
      link: '/symptom-checker'
    },
    {
      icon: BeakerIcon,
      title: 'Medicine Database',
      description: 'Explore thousands of traditional medicines from cultures worldwide.',
      color: 'text-blue-400',
      bgColor: 'bg-blue-400/20',
      link: '/medicines'
    },
    {
      icon: BookOpenIcon,
      title: 'Plant Library',
      description: 'Discover healing properties of plants used in traditional medicine.',
      color: 'text-green-400',
      bgColor: 'bg-green-400/20',
      link: '/plants'
    },
    {
      icon: GlobeAltIcon,
      title: 'Cultural Systems',
      description: 'Learn about traditional healing practices from different cultures.',
      color: 'text-purple-400',
      bgColor: 'bg-purple-400/20',
      link: '/systems'
    }
  ];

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
    <div className="min-h-screen animated-bg">
      {/* Floating Background Elements */}
      <FloatingElements />
      
      {/* Main Container */}
      <div className="container mx-auto px-4 pt-24 pb-12 relative z-10">
        
        {/* Hero Section with Animated Curea Branding */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={containerVariants}
          className="text-center mb-16"
        >
          <motion.div variants={itemVariants} className="glass-card rounded-3xl p-12 max-w-5xl mx-auto">
            {/* Animated Curea Logo - PERFECT FONT SIZE */}
            <div className="mb-8">
              <div className="relative h-20 flex items-center justify-center mb-4">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentIndex}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ 
                      opacity: 1, 
                      y: 0,
                      transition: { duration: 0.3, ease: "easeOut" }
                    }}
                    exit={{ 
                      opacity: 0, 
                      y: -10,
                      transition: { duration: 0.2 }
                    }}
                    className="absolute inset-0 flex items-center justify-center"
                  >
                    <h1 className="text-7xl md:text-8xl font-bold text-white leading-none tracking-tight">
                      {words[currentIndex].text}
                    </h1>
                  </motion.div>
                </AnimatePresence>
              </div>
              
              {/* Language Indicator */}
              <AnimatePresence mode="wait">
                <motion.p
                  key={`${currentIndex}-lang`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="text-lg text-white/60 font-medium tracking-wide"
                >
                  {words[currentIndex].language} • traditional medicine platform
                </motion.p>
              </AnimatePresence>
            </div>
            
            <p className="text-xl text-white/80 max-w-3xl mx-auto leading-relaxed mb-8">
              Discover ancient healing wisdom powered by cutting-edge AI. 
              Explore traditional remedies from cultures around the world.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="glass-button px-8 py-4 rounded-full text-white font-semibold text-lg inline-flex items-center space-x-2 bg-gradient-to-r from-green-500/20 to-emerald-500/20"
              >
                <SparklesIcon className="w-6 h-6" />
                <span>Start Your Journey</span>
                <ArrowRightIcon className="w-5 h-5" />
              </motion.button>
              
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="glass-button px-8 py-4 rounded-full text-white font-semibold text-lg inline-flex items-center space-x-2"
              >
                <MagnifyingGlassIcon className="w-6 h-6" />
                <span>Explore Database</span>
              </motion.button>
            </div>
          </motion.div>
        </motion.div>

        {/* Stats Section */}
        <motion.div variants={itemVariants} className="mb-16">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-semibold text-white/90 mb-2">
              Ancient Medicine. Modern Intelligence.
            </h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto">
            <div className="glass-card rounded-2xl p-6 text-center hover:scale-105 transition-transform duration-300">
              <div className="text-3xl font-bold text-white mb-2">2,187</div>
              <div className="text-white/70 text-sm">Traditional Medicines</div>
            </div>
            <div className="glass-card rounded-2xl p-6 text-center hover:scale-105 transition-transform duration-300">
              <div className="text-3xl font-bold text-white mb-2">64</div>
              <div className="text-white/70 text-sm">Medicinal Plants</div>
            </div>
            <div className="glass-card rounded-2xl p-6 text-center hover:scale-105 transition-transform duration-300">
              <div className="text-3xl font-bold text-white mb-2">61</div>
              <div className="text-white/70 text-sm">Cultural Systems</div>
            </div>
            <div className="glass-card rounded-2xl p-6 text-center hover:scale-105 transition-transform duration-300">
              <div className="text-3xl font-bold text-white mb-2">100%</div>
              <div className="text-white/70 text-sm">Safety Coverage</div>
            </div>
          </div>
        </motion.div>

        {/* Features Section */}
        <motion.div variants={itemVariants} className="mb-16">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-white mb-4">
              Explore with curea
            </h2>
            <p className="text-xl text-white/80 max-w-2xl mx-auto">
              Discover the power of traditional medicine through our AI-enhanced platform
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 max-w-6xl mx-auto">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <motion.div
                  key={feature.title}
                  variants={itemVariants}
                  whileHover={{ scale: 1.05, y: -5 }}
                  className="glass-card rounded-2xl p-8 text-center group cursor-pointer"
                  onClick={() => window.location.href = feature.link}
                >
                  <div className={`w-16 h-16 ${feature.bgColor} rounded-full flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300`}>
                    <Icon className={`w-8 h-8 ${feature.color}`} />
                  </div>
                  <h3 className="text-xl font-semibold text-white mb-4 group-hover:text-green-400 transition-colors">
                    {feature.title}
                  </h3>
                  <p className="text-white/70 leading-relaxed mb-6">
                    {feature.description}
                  </p>
                  <div className="flex items-center justify-center text-white/60 group-hover:text-white/80 transition-colors">
                    <span className="text-sm font-medium">Explore</span>
                    <ArrowRightIcon className="w-4 h-4 ml-1" />
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>

        {/* Safety Notice */}
        <motion.div variants={itemVariants} className="max-w-4xl mx-auto">
          <div className="glass-card rounded-2xl p-8 border-l-4 border-yellow-400">
            <div className="flex items-start space-x-4">
              <div className="w-8 h-8 bg-yellow-400 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                <ShieldCheckIcon className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="text-xl font-semibold text-white mb-3">
                  Important Safety Notice
                </h3>
                <p className="text-white/80 leading-relaxed">
                  curea provides educational information about traditional medicine practices. 
                  Always consult with qualified healthcare professionals before using any traditional remedies, 
                  especially if you have existing health conditions or are taking medications.
                </p>
              </div>
            </div>
          </div>
        </motion.div>

      </div>
    </div>
  );
};

function App() {
  // Set document title dynamically
  React.useEffect(() => {
    document.title = 'curea - traditional medicine platform';
  }, []);

  return (
    <Router>
      <div className="min-h-screen animated-bg relative overflow-hidden">
        {/* Main App Structure */}
        <div className="relative z-10">
          <Navbar />
          
          <main className="min-h-screen">
            <AnimatePresence mode="wait">
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/symptom-checker" element={<SymptomChecker />} />
                <Route path="/medicines" element={<MedicineLibrary />} />
                <Route path="/plants" element={<PlantDatabase />} />
                <Route path="/systems" element={<CulturalSystems />} />
                <Route path="/search" element={<Search />} />
                <Route path="/about" element={<About />} />
              </Routes>
            </AnimatePresence>
          </main>
          
          <Footer />
        </div>
      </div>
    </Router>
  );
}

export default App;
