import React from 'react';
import { motion } from 'framer-motion';
import { 
  HeartIcon,
  ShieldCheckIcon,
  GlobeAltIcon,
  EnvelopeIcon
} from '@heroicons/react/24/outline';

const Footer = () => {
  return (
    <motion.footer
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="glass-card mt-16 mx-4 sm:mx-6 lg:mx-8 rounded-t-2xl"
    >
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="md:col-span-2">
            <div className="flex items-center space-x-2 mb-4">
              <span className="text-2xl font-bold text-white tracking-tight">
                curea.
              </span>
            </div>
            <p className="text-white/70 text-sm leading-relaxed mb-4">
              Bridging ancient wisdom with modern technology. Explore traditional healing 
              practices from cultures around the world with AI-powered insights.
            </p>
            <div className="flex items-center space-x-2 text-white/60 text-sm">
              <ShieldCheckIcon className="w-4 h-4" />
              <span>Educational purposes only</span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-white font-semibold mb-4">Explore</h3>
            <ul className="space-y-2 text-white/70 text-sm">
              <li><a href="/symptom-checker" className="hover:text-white transition-colors">Symptom Checker</a></li>
              <li><a href="/medicines" className="hover:text-white transition-colors">Medicine Library</a></li>
              <li><a href="/plants" className="hover:text-white transition-colors">Plant Database</a></li>
              <li><a href="/systems" className="hover:text-white transition-colors">Cultural Systems</a></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-white font-semibold mb-4">Connect</h3>
            <div className="space-y-2 text-white/70 text-sm">
              <div className="flex items-center space-x-2">
                <EnvelopeIcon className="w-4 h-4" />
                <span>support@curea.app</span>
              </div>
              <div className="flex items-center space-x-2">
                <GlobeAltIcon className="w-4 h-4" />
                <span>Global Traditional Medicine</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-white/10 mt-8 pt-8 flex flex-col sm:flex-row justify-between items-center">
          <p className="text-white/60 text-sm">
            © 2025 curea. Educational content only.
          </p>
          <p className="text-white/60 text-sm mt-2 sm:mt-0">
            Always consult healthcare professionals for medical advice.
          </p>
        </div>
      </div>
    </motion.footer>
  );
};

export default Footer;
