import React from 'react';
import { motion } from 'framer-motion';
import { 
  HeartIcon,
  ShieldCheckIcon,
  GlobeAltIcon,
  BeakerIcon,
  BookOpenIcon,
  SparklesIcon
} from '@heroicons/react/24/outline';

const About = () => {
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
          <h1 className="text-4xl md:text-6xl font-display font-bold text-white mb-6">
            About Our Platform
          </h1>
          <p className="text-xl text-white/80 max-w-3xl mx-auto leading-relaxed">
            Bridging ancient wisdom with modern technology to make traditional medicine knowledge accessible to everyone.
          </p>
        </motion.div>

        {/* Mission */}
        <motion.div variants={itemVariants} className="glass-card rounded-2xl p-8 mb-8">
          <div className="flex items-center mb-6">
            <HeartIcon className="w-8 h-8 text-red-400 mr-4" />
            <h2 className="text-3xl font-bold text-white">Our Mission</h2>
          </div>
          <p className="text-white/80 text-lg leading-relaxed">
            We believe that traditional medicine knowledge from cultures around the world holds immense value for modern healthcare. 
            Our platform combines comprehensive databases with AI-powered analysis to help people explore traditional remedies safely and effectively.
          </p>
        </motion.div>

        {/* Features */}
        <motion.div variants={itemVariants} className="grid md:grid-cols-2 gap-8 mb-8">
          <div className="glass-card rounded-2xl p-6">
            <SparklesIcon className="w-8 h-8 text-blue-400 mb-4" />
            <h3 className="text-xl font-semibold text-white mb-3">AI-Powered Analysis</h3>
            <p className="text-white/70">
              Advanced artificial intelligence helps analyze symptoms and recommend traditional remedies based on cultural medicine systems.
            </p>
          </div>
          
          <div className="glass-card rounded-2xl p-6">
            <BookOpenIcon className="w-8 h-8 text-green-400 mb-4" />
            <h3 className="text-xl font-semibold text-white mb-3">Comprehensive Database</h3>
            <p className="text-white/70">
              Over 2,000 traditional medicines, 60+ medicinal plants, and knowledge from 60+ cultural systems worldwide.
            </p>
          </div>
          
          <div className="glass-card rounded-2xl p-6">
            <ShieldCheckIcon className="w-8 h-8 text-yellow-400 mb-4" />
            <h3 className="text-xl font-semibold text-white mb-3">Safety First</h3>
            <p className="text-white/70">
              Detailed safety information, contraindications, and warnings to ensure responsible use of traditional remedies.
            </p>
          </div>
          
          <div className="glass-card rounded-2xl p-6">
            <GlobeAltIcon className="w-8 h-8 text-purple-400 mb-4" />
            <h3 className="text-xl font-semibold text-white mb-3">Global Knowledge</h3>
            <p className="text-white/70">
              Traditional medicine systems from TCM, Ayurveda, African medicine, Native American healing, and many more cultures.
            </p>
          </div>
        </motion.div>

        {/* Disclaimer */}
        <motion.div variants={itemVariants} className="glass-card rounded-2xl p-8 border-l-4 border-yellow-400">
          <div className="flex items-center mb-4">
            <ShieldCheckIcon className="w-6 h-6 text-yellow-400 mr-3" />
            <h3 className="text-xl font-semibold text-white">Important Disclaimer</h3>
          </div>
          <p className="text-white/80 leading-relaxed">
            This platform is for educational purposes only. The information provided should not replace professional medical advice, 
            diagnosis, or treatment. Always consult with qualified healthcare professionals before using any traditional remedies, 
            especially if you have existing health conditions or are taking medications.
          </p>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default About;
