import React from 'react';
import { motion } from 'framer-motion';

const FloatingElements = () => {
  const elements = [
    { size: 60, top: '10%', left: '10%', delay: 0 },
    { size: 80, top: '20%', right: '15%', delay: 1 },
    { size: 40, top: '60%', left: '5%', delay: 2 },
    { size: 100, bottom: '20%', right: '10%', delay: 0.5 },
    { size: 50, bottom: '40%', left: '20%', delay: 1.5 },
    { size: 70, top: '40%', right: '30%', delay: 2.5 },
  ];

  return (
    <div className="fixed inset-0 pointer-events-none">
      {elements.map((element, index) => (
        <motion.div
          key={index}
          className="absolute floating-element"
          style={{
            width: element.size,
            height: element.size,
            top: element.top,
            bottom: element.bottom,
            left: element.left,
            right: element.right,
          }}
          animate={{
            y: [0, -20, 0],
            x: [0, 10, 0],
            rotate: [0, 180, 360],
          }}
          transition={{
            duration: 8 + index,
            repeat: Infinity,
            delay: element.delay,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  );
};

export default FloatingElements;
