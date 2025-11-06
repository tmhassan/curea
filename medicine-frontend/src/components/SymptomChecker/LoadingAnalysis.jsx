import React from 'react';
import { motion } from 'framer-motion';
import { 
  SparklesIcon,
  CpuChipIcon,
  BeakerIcon,
  BookOpenIcon
} from '@heroicons/react/24/outline';

const LoadingAnalysis = ({ symptoms }) => {
  const loadingSteps = [
    {
      icon: CpuChipIcon,
      title: 'Processing Symptoms',
      description: 'Analyzing your symptoms using AI...',
      duration: 2
    },
    {
      icon: BookOpenIcon,
      title: 'Consulting Traditional Medicine',
      description: 'Searching ancient healing wisdom...',
      duration: 3
    },
    {
      icon: BeakerIcon,
      title: 'Finding Remedies',
      description: 'Matching symptoms with traditional remedies...',
      duration: 4
    },
    {
      icon: SparklesIcon,
      title: 'Generating Recommendations',
      description: 'Preparing personalized analysis...',
      duration: 2
    }
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -30 }}
      className="glass-card rounded-2xl p-8"
    >
      <div className="text-center mb-8">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
          className="w-16 h-16 mx-auto mb-4 glass-card rounded-full flex items-center justify-center"
        >
          <SparklesIcon className="w-8 h-8 text-white" />
        </motion.div>
        <h3 className="text-2xl font-semibold text-white mb-2">
          Analyzing Your Symptoms
        </h3>
        <p className="text-white/70">
          Our AI is consulting traditional medicine knowledge for: {symptoms.join(', ')}
        </p>
      </div>

      <div className="space-y-6">
        {loadingSteps.map((step, index) => {
          const Icon = step.icon;
          return (
            <motion.div
              key={step.title}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.5 }}
              className="flex items-center space-x-4"
            >
              <motion.div
                animate={{ 
                  scale: [1, 1.1, 1],
                  opacity: [0.7, 1, 0.7]
                }}
                transition={{ 
                  duration: step.duration,
                  repeat: Infinity,
                  delay: index * 0.5
                }}
                className="w-12 h-12 glass-button rounded-full flex items-center justify-center"
              >
                <Icon className="w-6 h-6 text-white" />
              </motion.div>
              <div>
                <h4 className="text-white font-medium">{step.title}</h4>
                <p className="text-white/60 text-sm">{step.description}</p>
              </div>
            </motion.div>
          );
        })}
      </div>

      <div className="mt-8 text-center">
        <motion.div
          animate={{ width: ['0%', '100%'] }}
          transition={{ duration: 10, ease: "easeInOut" }}
          className="h-2 bg-gradient-to-r from-green-400 to-blue-500 rounded-full mx-auto"
          style={{ maxWidth: '300px' }}
        />
        <p className="text-white/60 text-sm mt-2">
          This may take up to 2 minutes for comprehensive analysis...
        </p>
      </div>
    </motion.div>
  );
};

export default LoadingAnalysis;
