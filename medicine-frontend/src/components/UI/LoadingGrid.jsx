import React from 'react';
import { motion } from 'framer-motion';

const LoadingGrid = ({ count = 20, viewMode = 'grid' }) => {
  const skeletonItems = Array.from({ length: count }, (_, i) => i);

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
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.5
      }
    }
  };

  if (viewMode === 'list') {
    return (
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="space-y-6"
      >
        {skeletonItems.map((item) => (
          <motion.div
            key={item}
            variants={itemVariants}
            className="glass-card rounded-2xl p-6"
          >
            <div className="flex flex-col lg:flex-row gap-6">
              {/* Image Skeleton */}
              <div className="lg:w-48 flex-shrink-0">
                <div className="w-full h-32 lg:h-full bg-white/10 rounded-lg animate-pulse" />
              </div>

              {/* Content Skeleton */}
              <div className="flex-1 space-y-4">
                {/* Title */}
                <div className="space-y-2">
                  <div className="h-6 bg-white/10 rounded animate-pulse w-3/4" />
                  <div className="h-4 bg-white/10 rounded animate-pulse w-1/2" />
                </div>

                {/* Description */}
                <div className="space-y-2">
                  <div className="h-4 bg-white/10 rounded animate-pulse w-full" />
                  <div className="h-4 bg-white/10 rounded animate-pulse w-5/6" />
                  <div className="h-4 bg-white/10 rounded animate-pulse w-4/6" />
                </div>

                {/* Tags */}
                <div className="flex gap-2">
                  <div className="h-6 bg-white/10 rounded-full animate-pulse w-20" />
                  <div className="h-6 bg-white/10 rounded-full animate-pulse w-16" />
                  <div className="h-6 bg-white/10 rounded-full animate-pulse w-24" />
                </div>

                {/* Uses */}
                <div className="space-y-2">
                  <div className="h-4 bg-white/10 rounded animate-pulse w-32" />
                  <div className="flex gap-2">
                    <div className="h-6 bg-white/10 rounded-full animate-pulse w-24" />
                    <div className="h-6 bg-white/10 rounded-full animate-pulse w-20" />
                    <div className="h-6 bg-white/10 rounded-full animate-pulse w-28" />
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </motion.div>
    );
  }

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
    >
      {skeletonItems.map((item) => (
        <motion.div
          key={item}
          variants={itemVariants}
          className="glass-card rounded-2xl p-6"
        >
          {/* Header Skeleton */}
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1 space-y-2">
              <div className="h-6 bg-white/10 rounded animate-pulse w-3/4" />
              <div className="h-4 bg-white/10 rounded animate-pulse w-1/2" />
            </div>
            <div className="h-6 bg-white/10 rounded animate-pulse w-12" />
          </div>

          {/* Image Skeleton */}
          <div className="w-full h-32 bg-white/10 rounded-lg animate-pulse mb-4" />

          {/* Description Skeleton */}
          <div className="space-y-2 mb-4">
            <div className="h-4 bg-white/10 rounded animate-pulse w-full" />
            <div className="h-4 bg-white/10 rounded animate-pulse w-5/6" />
            <div className="h-4 bg-white/10 rounded animate-pulse w-4/6" />
          </div>

          {/* Tags Skeleton */}
          <div className="flex flex-wrap gap-2 mb-4">
            <div className="h-6 bg-white/10 rounded-full animate-pulse w-20" />
            <div className="h-6 bg-white/10 rounded-full animate-pulse w-16" />
            <div className="h-6 bg-white/10 rounded-full animate-pulse w-24" />
          </div>

          {/* Uses Skeleton */}
          <div className="space-y-2 mb-4">
            <div className="h-4 bg-white/10 rounded animate-pulse w-32" />
            <div className="flex flex-wrap gap-1">
              <div className="h-6 bg-white/10 rounded animate-pulse w-24" />
              <div className="h-6 bg-white/10 rounded animate-pulse w-20" />
              <div className="h-6 bg-white/10 rounded animate-pulse w-28" />
            </div>
          </div>

          {/* Button Skeleton */}
          <div className="h-10 bg-white/10 rounded-lg animate-pulse w-full" />
        </motion.div>
      ))}
    </motion.div>
  );
};

export default LoadingGrid;
