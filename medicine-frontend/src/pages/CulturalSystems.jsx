import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  GlobeAltIcon,
  BookOpenIcon,
  HeartIcon,
  BeakerIcon,
  MagnifyingGlassIcon,
  FunnelIcon,
  MapIcon,
  SparklesIcon,
  ShieldCheckIcon,
  UserGroupIcon,
  ClockIcon,
  StarIcon
} from '@heroicons/react/24/outline';
import { apiService } from '../services/api';

const CulturalSystems = () => {
  const [systems, setSystems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSystem, setSelectedSystem] = useState(null);
  const [showSystemModal, setShowSystemModal] = useState(false);
  const [stats, setStats] = useState(null);

  // Comprehensive cultural systems data
  const culturalSystemsData = [
    {
      id: 'traditional_chinese_medicine',
      name: 'Traditional Chinese Medicine',
      flag: '🇨🇳',
      region: 'East Asia',
      description: 'Ancient Chinese healing practices based on the concept of qi (vital energy) and the balance of yin and yang forces.',
      principles: ['Yin-Yang Balance', 'Five Elements Theory', 'Qi Energy Flow', 'Meridian System'],
      keyPractices: ['Herbal Medicine', 'Acupuncture', 'Cupping', 'Moxibustion', 'Tuina Massage'],
      philosophy: 'Health is achieved through the harmonious balance of opposing forces (yin and yang) and the smooth flow of vital energy (qi) through meridians.',
      history: 'Developed over 3,000 years ago, TCM is one of the world\'s oldest medical systems, with documented practices dating back to the Shang Dynasty.',
      modernUse: 'Widely practiced globally, integrated into modern healthcare systems, and recognized by WHO.',
      color: 'from-red-500 to-yellow-500',
      medicines: 487,
      plants: 156,
      practitioners: '500,000+'
    },
    {
      id: 'ayurveda',
      name: 'Ayurveda',
      flag: '🇮🇳',
      region: 'South Asia',
      description: 'Traditional Indian system of medicine focusing on the balance of three doshas (body energies) for optimal health.',
      principles: ['Three Doshas (Vata, Pitta, Kapha)', 'Panchamahabhutas (Five Elements)', 'Mind-Body-Spirit Unity', 'Preventive Healthcare'],
      keyPractices: ['Herbal Remedies', 'Panchakarma Detox', 'Yoga', 'Meditation', 'Dietary Therapy'],
      philosophy: 'Health is maintained through the balance of three fundamental energies (doshas) and the harmony between mind, body, and consciousness.',
      history: 'Originating over 5,000 years ago in India, Ayurveda is considered the world\'s oldest healing system, documented in ancient texts like Charaka Samhita.',
      modernUse: 'Practiced worldwide, with growing integration in wellness centers and complementary medicine.',
      color: 'from-orange-500 to-red-500',
      medicines: 623,
      plants: 189,
      practitioners: '400,000+'
    },
    {
      id: 'african_traditional_medicine',
      name: 'African Traditional Medicine',
      flag: '🌍',
      region: 'Africa',
      description: 'Diverse healing traditions across Africa emphasizing spiritual, mental, and physical well-being through natural remedies.',
      principles: ['Holistic Healing', 'Spiritual Connection', 'Community Health', 'Ancestral Wisdom'],
      keyPractices: ['Herbal Medicine', 'Spiritual Healing', 'Divination', 'Ritual Cleansing', 'Community Ceremonies'],
      philosophy: 'Health is viewed as harmony between the individual, community, nature, and the spiritual world.',
      history: 'Ancient traditions passed down through generations, with evidence of sophisticated medical practices dating back thousands of years.',
      modernUse: 'WHO estimates 80% of Africans rely on traditional medicine, with increasing research into bioactive compounds.',
      color: 'from-green-500 to-yellow-500',
      medicines: 341,
      plants: 98,
      practitioners: '200,000+'
    },
    {
      id: 'native_american_medicine',
      name: 'Native American Medicine',
      flag: '🦅',
      region: 'North America',
      description: 'Indigenous healing traditions of North American tribes emphasizing the sacred relationship between humans and nature.',
      principles: ['Medicine Wheel', 'Four Directions', 'Sacred Plants', 'Ceremonial Healing'],
      keyPractices: ['Herbal Medicine', 'Sweat Lodge', 'Smudging', 'Vision Quests', 'Healing Circles'],
      philosophy: 'Health is achieved through balance and harmony with nature, community, and the spiritual realm.',
      history: 'Thousands of years of indigenous knowledge, with over 500 distinct tribal traditions across North America.',
      modernUse: 'Preserved through tribal communities, with growing recognition in integrative medicine and ethnobotany research.',
      color: 'from-blue-500 to-green-500',
      medicines: 198,
      plants: 76,
      practitioners: '50,000+'
    },
    {
      id: 'unani_medicine',
      name: 'Unani Medicine',
      flag: '☪️',
      region: 'Middle East & South Asia',
      description: 'Greco-Arabic traditional medicine system based on the theory of four humors and natural healing.',
      principles: ['Four Humors Theory', 'Temperament Balance', 'Natural Healing', 'Preventive Care'],
      keyPractices: ['Herbal Medicine', 'Cupping (Hijama)', 'Bloodletting', 'Dietary Therapy', 'Surgery'],
      philosophy: 'Health depends on the balance of four humors (blood, phlegm, yellow bile, black bile) and maintaining proper temperament.',
      history: 'Developed from Greek medicine, enhanced by Arab and Persian scholars, and flourished during the Islamic Golden Age.',
      modernUse: 'Officially recognized in India, Pakistan, and other countries, with dedicated universities and research institutions.',
      color: 'from-purple-500 to-blue-500',
      medicines: 287,
      plants: 67,
      practitioners: '100,000+'
    },
    {
      id: 'kampo',
      name: 'Kampo (Japanese Medicine)',
      flag: '🇯🇵',
      region: 'East Asia',
      description: 'Traditional Japanese adaptation of Chinese medicine, emphasizing herbal formulas and diagnostic techniques.',
      principles: ['Sho (Pattern Recognition)', 'Ki Energy', 'Herbal Formulations', 'Holistic Diagnosis'],
      keyPractices: ['Herbal Formulas', 'Abdominal Diagnosis', 'Pulse Reading', 'Shiatsu', 'Moxibustion'],
      philosophy: 'Health is maintained through pattern recognition and the use of standardized herbal formulations.',
      history: 'Introduced from China in the 6th century, adapted to Japanese culture and refined over 1,400 years.',
      modernUse: 'Integrated into Japan\'s healthcare system, with Kampo medicines covered by national health insurance.',
      color: 'from-pink-500 to-red-500',
      medicines: 156,
      plants: 45,
      practitioners: '80,000+'
    },
    {
      id: 'korean_traditional_medicine',
      name: 'Korean Traditional Medicine',
      flag: '🇰🇷',
      region: 'East Asia',
      description: 'Traditional Korean healing system combining Chinese medicine principles with unique Korean innovations.',
      principles: ['Sasang Constitutional Medicine', 'Qi and Blood Theory', 'Organ Systems', 'Constitutional Types'],
      keyPractices: ['Herbal Medicine', 'Acupuncture', 'Cupping', 'Hand Acupuncture', 'Constitutional Treatment'],
      philosophy: 'Health is achieved through understanding individual constitution and maintaining balance of qi and blood.',
      history: 'Developed from Chinese medicine with unique Korean innovations, documented in texts like Dongui Bogam (17th century).',
      modernUse: 'Dual medical system in South Korea, with KTM hospitals and integration with modern medicine.',
      color: 'from-blue-500 to-purple-500',
      medicines: 134,
      plants: 38,
      practitioners: '25,000+'
    },
    {
      id: 'european_herbalism',
      name: 'European Herbalism',
      flag: '🇪🇺',
      region: 'Europe',
      description: 'Traditional European herbal medicine combining ancient Greek, Roman, and folk healing traditions.',
      principles: ['Doctrine of Signatures', 'Humoral Theory', 'Plant Energetics', 'Holistic Healing'],
      keyPractices: ['Herbal Tinctures', 'Teas and Decoctions', 'Poultices', 'Essential Oils', 'Flower Essences'],
      philosophy: 'Health is maintained through the use of local plants and understanding their energetic properties.',
      history: 'Rooted in ancient Greek and Roman medicine, preserved through monasteries and folk traditions.',
      modernUse: 'Experiencing revival in Europe and worldwide, with growing research into phytotherapy.',
      color: 'from-green-500 to-blue-500',
      medicines: 201,
      plants: 89,
      practitioners: '150,000+'
    }
  ];

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Simulate API call for stats
        setStats({
          totalSystems: culturalSystemsData.length,
          totalMedicines: culturalSystemsData.reduce((sum, system) => sum + system.medicines, 0),
          totalPlants: culturalSystemsData.reduce((sum, system) => sum + system.plants, 0),
          totalPractitioners: '1.5M+'
        });
        setSystems(culturalSystemsData);
      } catch (error) {
        console.error('Error fetching cultural systems:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const filteredSystems = systems.filter(system =>
    system.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    system.region.toLowerCase().includes(searchQuery.toLowerCase()) ||
    system.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const openSystemModal = (system) => {
    setSelectedSystem(system);
    setShowSystemModal(true);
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
              <GlobeAltIcon className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-4xl md:text-6xl font-display font-bold text-white">
              Cultural Systems
            </h1>
          </div>
          <p className="text-xl text-white/80 max-w-3xl mx-auto leading-relaxed">
            Explore traditional medicine systems from cultures around the world. Each system offers unique perspectives on health, healing, and the connection between mind, body, and spirit.
          </p>
        </motion.div>

        {/* Stats Overview */}
        {stats && (
          <motion.div variants={itemVariants} className="glass-card rounded-2xl p-8 mb-12">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <div className="text-center">
                <div className="text-3xl font-bold text-white mb-2">
                  {stats.totalSystems}
                </div>
                <div className="text-white/70">Cultural Systems</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-white mb-2">
                  {stats.totalMedicines.toLocaleString()}
                </div>
                <div className="text-white/70">Traditional Medicines</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-white mb-2">
                  {stats.totalPlants}
                </div>
                <div className="text-white/70">Medicinal Plants</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-white mb-2">
                  {stats.totalPractitioners}
                </div>
                <div className="text-white/70">Global Practitioners</div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Search Bar */}
        <motion.div variants={itemVariants} className="glass-card rounded-2xl p-6 mb-8">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <MagnifyingGlassIcon className="w-5 h-5 text-white/60" />
            </div>
            <input
              type="text"
              placeholder="Search cultural systems by name, region, or practices..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="glass-input w-full pl-12 pr-4 py-4 rounded-xl text-lg"
            />
          </div>
        </motion.div>

        {/* Cultural Systems Grid */}
        <motion.div variants={itemVariants} className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
          {filteredSystems.map((system, index) => (
            <motion.div
              key={system.id}
              variants={itemVariants}
              whileHover={{ scale: 1.02, y: -5 }}
              onClick={() => openSystemModal(system)}
              className="glass-card rounded-2xl p-8 group cursor-pointer hover:shadow-2xl transition-all duration-300"
            >
              <div className="flex items-start justify-between mb-6">
                <div className={`w-16 h-16 rounded-xl bg-gradient-to-br ${system.color} flex items-center justify-center text-2xl`}>
                  {system.flag}
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-white">{system.medicines}</div>
                  <div className="text-white/60 text-sm">medicines</div>
                </div>
              </div>

              <h3 className="text-2xl font-semibold text-white mb-3 group-hover:text-green-400 transition-colors">
                {system.name}
              </h3>
              
              <p className="text-white/80 mb-6 leading-relaxed">
                {system.description}
              </p>

              <div className="mb-6">
                <h4 className="text-white/90 font-medium mb-3 flex items-center">
                  <MapIcon className="w-4 h-4 mr-2" />
                  Region: {system.region}
                </h4>
                <div className="flex flex-wrap gap-2">
                  {system.principles.slice(0, 2).map((principle, idx) => (
                    <span key={idx} className="glass-button px-3 py-1 rounded-full text-sm text-white">
                      {principle}
                    </span>
                  ))}
                  {system.principles.length > 2 && (
                    <span className="text-white/60 text-sm">+{system.principles.length - 2} more</span>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center text-white/60 text-sm">
                  <UserGroupIcon className="w-4 h-4 mr-1" />
                  <span>{system.practitioners} practitioners</span>
                </div>
                <div className="text-white/40 group-hover:text-white/80 transition-colors">
                  Learn More →
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* Global Impact Section */}
        <motion.div variants={itemVariants} className="glass-card rounded-2xl p-8">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-white mb-4">Global Impact & Recognition</h2>
            <p className="text-white/80 max-w-2xl mx-auto">
              Traditional medicine systems continue to play a vital role in global healthcare, 
              with increasing recognition from modern medical institutions.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="w-16 h-16 glass-button rounded-full flex items-center justify-center mx-auto mb-4">
                <HeartIcon className="w-8 h-8 text-red-400" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">WHO Recognition</h3>
              <p className="text-white/70">
                World Health Organization officially recognizes traditional medicine as an integral part of healthcare.
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 glass-button rounded-full flex items-center justify-center mx-auto mb-4">
                <BeakerIcon className="w-8 h-8 text-blue-400" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">Scientific Research</h3>
              <p className="text-white/70">
                Thousands of studies validate traditional remedies, leading to new pharmaceutical discoveries.
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 glass-button rounded-full flex items-center justify-center mx-auto mb-4">
                <GlobeAltIcon className="w-8 h-8 text-green-400" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">Global Access</h3>
              <p className="text-white/70">
                80% of the world's population relies on traditional medicine for primary healthcare needs.
              </p>
            </div>
          </div>
        </motion.div>
      </motion.div>

      {/* System Detail Modal */}
      <AnimatePresence>
        {showSystemModal && selectedSystem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ backgroundColor: 'rgba(0, 0, 0, 0.8)' }}
            onClick={() => setShowSystemModal(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.8, y: 50 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.8, y: 50 }}
              onClick={(e) => e.stopPropagation()}
              className="glass-card rounded-3xl max-w-4xl w-full max-h-[90vh] overflow-y-auto relative"
            >
              {/* Close Button */}
              <div className="p-8 pb-6">
                <div className="flex justify-end mb-4">
                  <button
                    onClick={() => setShowSystemModal(false)}
                    className="glass-button p-3 rounded-full hover:bg-white/30 transition-colors"
                  >
                    <XMarkIcon className="w-6 h-6 text-white" />
                  </button>
                </div>

                {/* Header */}
                <div className="flex items-start justify-between mb-6">
                  <div className="flex items-center">
                    <div className={`w-20 h-20 rounded-xl bg-gradient-to-br ${selectedSystem.color} flex items-center justify-center text-3xl mr-6`}>
                      {selectedSystem.flag}
                    </div>
                    <div>
                      <h1 className="text-4xl font-bold text-white mb-2">
                        {selectedSystem.name}
                      </h1>
                      <p className="text-xl text-white/70">
                        {selectedSystem.region}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-3 gap-4 mb-8">
                  <div className="glass-button p-4 rounded-xl text-center">
                    <div className="text-2xl font-bold text-white">{selectedSystem.medicines}</div>
                    <div className="text-white/70 text-sm">Medicines</div>
                  </div>
                  <div className="glass-button p-4 rounded-xl text-center">
                    <div className="text-2xl font-bold text-white">{selectedSystem.plants}</div>
                    <div className="text-white/70 text-sm">Plants</div>
                  </div>
                  <div className="glass-button p-4 rounded-xl text-center">
                    <div className="text-2xl font-bold text-white">{selectedSystem.practitioners}</div>
                    <div className="text-white/70 text-sm">Practitioners</div>
                  </div>
                </div>

                {/* Content Grid */}
                <div className="grid lg:grid-cols-2 gap-8">
                  {/* Left Column */}
                  <div className="space-y-6">
                    <div>
                      <h2 className="text-2xl font-bold text-white mb-3">Philosophy</h2>
                      <p className="text-white/80 leading-relaxed">{selectedSystem.philosophy}</p>
                    </div>

                    <div>
                      <h2 className="text-2xl font-bold text-white mb-3">Core Principles</h2>
                      <ul className="space-y-2">
                        {selectedSystem.principles.map((principle, idx) => (
                          <li key={idx} className="flex items-start text-white/80">
                            <span className="w-2 h-2 bg-green-400 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                            <span>{principle}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <h2 className="text-2xl font-bold text-white mb-3">Key Practices</h2>
                      <div className="flex flex-wrap gap-2">
                        {selectedSystem.keyPractices.map((practice, idx) => (
                          <span key={idx} className="glass-button px-3 py-2 rounded-lg text-white text-sm">
                            {practice}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Right Column */}
                  <div className="space-y-6">
                    <div>
                      <h2 className="text-2xl font-bold text-white mb-3">Historical Background</h2>
                      <p className="text-white/80 leading-relaxed">{selectedSystem.history}</p>
                    </div>

                    <div>
                      <h2 className="text-2xl font-bold text-white mb-3">Modern Applications</h2>
                      <p className="text-white/80 leading-relaxed">{selectedSystem.modernUse}</p>
                    </div>

                    <div className="glass-button p-6 rounded-xl">
                      <h2 className="text-xl font-semibold text-white mb-4">Quick Facts</h2>
                      <div className="space-y-3 text-white/80">
                        <div className="flex justify-between">
                          <span>Region:</span>
                          <span className="text-white">{selectedSystem.region}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Medicines in Database:</span>
                          <span className="text-white">{selectedSystem.medicines}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Medicinal Plants:</span>
                          <span className="text-white">{selectedSystem.plants}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Global Practitioners:</span>
                          <span className="text-white">{selectedSystem.practitioners}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default CulturalSystems;
