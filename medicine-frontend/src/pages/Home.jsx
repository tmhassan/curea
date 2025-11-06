import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  HeartIcon, 
  BeakerIcon, 
  BookOpenIcon, 
  GlobeAltIcon,
  ChartBarIcon,
  ShieldCheckIcon,
  SparklesIcon,
  ArrowRightIcon
} from '@heroicons/react/24/outline';
import { apiService } from '../services/api';

const Home = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await apiService.getStats();
        setStats(response.data);
      } catch (error) {
        console.error('Error fetching stats:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const features = [
    {
      icon: HeartIcon,
      title: 'AI-Powered Symptom Analysis',
      description: 'Get personalized traditional medicine recommendations based on your symptoms using advanced AI.',
      link: '/symptom-checker',
      color: 'text-red-400'
    },
    {
      icon: BeakerIcon,
      title: 'Comprehensive Medicine Database',
      description: 'Explore thousands of traditional medicines from cultures around the world.',
      link: '/medicines',
      color: 'text-blue-400'
    },
    {
      icon: BookOpenIcon,
      title: 'Medicinal Plant Library',
      description: 'Discover the healing properties of plants used in traditional medicine.',
      link: '/plants',
      color: 'text-green-400'
    },
    {
      icon: GlobeAltIcon,
      title: 'Cultural Medicine Systems',
      description: 'Learn about traditional healing practices from different cultures.',
      link: '/systems',
      color: 'text-purple-400'
    }
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2
      }
    }
  };

  const itemVariants = {
    hidden: { y: 50, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        duration: 0.6,
        ease: "easeOut"
      }
    }
  };

  return (
    <div className="min-h-screen pt-16">
      {/* Hero Section */}
      <motion.section
        initial="hidden"
        animate="visible"
        variants={containerVariants}
        className="relative py-20 px-4 sm:px-6 lg:px-8"
      >
        <div className="max-w-7xl mx-auto text-center">
          <motion.div variants={itemVariants} className="mb-8">
            <h1 className="text-5xl md:text-7xl font-display font-bold text-white mb-6 leading-tight">
              Traditional Medicine
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-blue-500">
                Meets Modern AI
              </span>
            </h1>
            <p className="text-xl md:text-2xl text-white/80 max-w-3xl mx-auto leading-relaxed">
              Discover ancient healing wisdom powered by cutting-edge artificial intelligence. 
              Explore traditional remedies, medicinal plants, and cultural healing practices from around the world.
            </p>
          </motion.div>

          <motion.div variants={itemVariants} className="mb-12">
            <Link
              to="/symptom-checker"
              className="inline-flex items-center space-x-3 glass-button px-8 py-4 rounded-full text-white font-semibold text-lg hover:scale-105 transition-transform duration-200"
            >
              <SparklesIcon className="w-6 h-6" />
              <span>Start Symptom Analysis</span>
              <ArrowRightIcon className="w-5 h-5" />
            </Link>
          </motion.div>

          {/* Stats Section */}
          {!loading && stats && (
            <motion.div variants={itemVariants} className="glass-card rounded-2xl p-8 max-w-4xl mx-auto">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                <div className="text-center">
                  <div className="text-3xl font-bold text-white mb-2">
                    {stats.total_records.medicines.toLocaleString()}
                  </div>
                  <div className="text-white/70">Traditional Medicines</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-white mb-2">
                    {stats.total_records.plants}
                  </div>
                  <div className="text-white/70">Medicinal Plants</div>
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
              </div>
            </motion.div>
          )}
        </div>
      </motion.section>

      {/* Features Section */}
      <motion.section
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        variants={containerVariants}
        className="py-20 px-4 sm:px-6 lg:px-8"
      >
        <div className="max-w-7xl mx-auto">
          <motion.div variants={itemVariants} className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-display font-bold text-white mb-6">
              Explore Traditional Healing
            </h2>
            <p className="text-xl text-white/80 max-w-2xl mx-auto">
              Discover the power of traditional medicine through our comprehensive platform
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <motion.div
                  key={feature.title}
                  variants={itemVariants}
                  whileHover={{ scale: 1.05, y: -10 }}
                  className="glass-card rounded-2xl p-8 text-center hover:shadow-2xl transition-all duration-300"
                >
                  <div className={`w-16 h-16 ${feature.color} mx-auto mb-6 glass-card rounded-full flex items-center justify-center`}>
                    <Icon className="w-8 h-8" />
                  </div>
                  <h3 className="text-xl font-semibold text-white mb-4">
                    {feature.title}
                  </h3>
                  <p className="text-white/70 mb-6 leading-relaxed">
                    {feature.description}
                  </p>
                  <Link
                    to={feature.link}
                    className="inline-flex items-center space-x-2 text-white hover:text-green-400 transition-colors duration-200"
                  >
                    <span>Explore</span>
                    <ArrowRightIcon className="w-4 h-4" />
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </div>
      </motion.section>

      {/* Safety Notice */}
      <motion.section
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        variants={containerVariants}
        className="py-16 px-4 sm:px-6 lg:px-8"
      >
        <motion.div variants={itemVariants} className="max-w-4xl mx-auto">
          <div className="glass-card rounded-2xl p-8 text-center border-l-4 border-yellow-400">
            <ShieldCheckIcon className="w-12 h-12 text-yellow-400 mx-auto mb-4" />
            <h3 className="text-2xl font-semibold text-white mb-4">
              Important Safety Notice
            </h3>
            <p className="text-white/80 leading-relaxed">
              This platform provides educational information about traditional medicine practices. 
              Always consult with qualified healthcare professionals before using any traditional remedies, 
              especially if you have existing health conditions or are taking medications. 
              Traditional medicine should complement, not replace, professional medical care.
            </p>
          </div>
        </motion.div>
      </motion.section>
    </div>
  );
};

export default Home;
