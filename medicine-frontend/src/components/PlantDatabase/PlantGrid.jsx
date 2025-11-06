import React from 'react';
import { motion } from 'framer-motion';
import PlantCard from './PlantCard';

const PlantGrid = ({ plants }) => {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
    >
      {plants.map((plant, index) => (
        <PlantCard
          key={plant.id}
          plant={plant}
          index={index}
        />
      ))}
    </motion.div>
  );
};

export default PlantGrid;
