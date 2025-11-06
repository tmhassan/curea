import React from 'react';
import { motion } from 'framer-motion';
import { 
  ChevronLeftIcon, 
  ChevronRightIcon,
  ChevronDoubleLeftIcon,
  ChevronDoubleRightIcon,
  EllipsisHorizontalIcon
} from '@heroicons/react/24/outline';

const Pagination = ({ currentPage, totalPages, onPageChange, maxVisible = 7 }) => {
  if (totalPages <= 1) return null;

  const getVisiblePages = () => {
    const pages = [];
    const halfVisible = Math.floor(maxVisible / 2);
    
    let startPage = Math.max(1, currentPage - halfVisible);
    let endPage = Math.min(totalPages, currentPage + halfVisible);
    
    // Adjust if we're near the beginning or end
    if (endPage - startPage + 1 < maxVisible) {
      if (startPage === 1) {
        endPage = Math.min(totalPages, startPage + maxVisible - 1);
      } else if (endPage === totalPages) {
        startPage = Math.max(1, endPage - maxVisible + 1);
      }
    }
    
    // Add first page and ellipsis if needed
    if (startPage > 1) {
      pages.push(1);
      if (startPage > 2) {
        pages.push('ellipsis-start');
      }
    }
    
    // Add visible pages
    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }
    
    // Add ellipsis and last page if needed
    if (endPage < totalPages) {
      if (endPage < totalPages - 1) {
        pages.push('ellipsis-end');
      }
      pages.push(totalPages);
    }
    
    return pages;
  };

  const visiblePages = getVisiblePages();

  const buttonVariants = {
    hover: { scale: 1.05 },
    tap: { scale: 0.95 }
  };

  const PageButton = ({ page, isActive, onClick, disabled, children }) => (
    <motion.button
      variants={buttonVariants}
      whileHover={!disabled ? "hover" : undefined}
      whileTap={!disabled ? "tap" : undefined}
      onClick={onClick}
      disabled={disabled}
      className={`
        w-10 h-10 rounded-lg flex items-center justify-center font-medium transition-all duration-200
        ${isActive 
          ? 'bg-gradient-to-r from-green-500 to-blue-500 text-white shadow-lg' 
          : disabled
            ? 'text-white/40 cursor-not-allowed'
            : 'glass-button text-white hover:bg-white/20'
        }
      `}
    >
      {children || page}
    </motion.button>
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card rounded-2xl p-6"
    >
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Page Info */}
        <div className="text-white/80 text-sm">
          Page <span className="font-medium text-white">{currentPage}</span> of{' '}
          <span className="font-medium text-white">{totalPages}</span>
        </div>

        {/* Pagination Controls */}
        <div className="flex items-center space-x-2">
          {/* First Page */}
          <PageButton
            onClick={() => onPageChange(1)}
            disabled={currentPage === 1}
          >
            <ChevronDoubleLeftIcon className="w-4 h-4" />
          </PageButton>

          {/* Previous Page */}
          <PageButton
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage === 1}
          >
            <ChevronLeftIcon className="w-4 h-4" />
          </PageButton>

          {/* Page Numbers */}
          <div className="flex items-center space-x-1">
            {visiblePages.map((page, index) => {
              if (typeof page === 'string') {
                return (
                  <div key={page} className="w-10 h-10 flex items-center justify-center">
                    <EllipsisHorizontalIcon className="w-5 h-5 text-white/40" />
                  </div>
                );
              }
              
              return (
                <PageButton
                  key={page}
                  page={page}
                  isActive={page === currentPage}
                  onClick={() => onPageChange(page)}
                />
              );
            })}
          </div>

          {/* Next Page */}
          <PageButton
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
          >
            <ChevronRightIcon className="w-4 h-4" />
          </PageButton>

          {/* Last Page */}
          <PageButton
            onClick={() => onPageChange(totalPages)}
            disabled={currentPage === totalPages}
          >
            <ChevronDoubleRightIcon className="w-4 h-4" />
          </PageButton>
        </div>

        {/* Quick Jump */}
        <div className="flex items-center space-x-2 text-sm">
          <span className="text-white/80">Go to:</span>
          <input
            type="number"
            min="1"
            max={totalPages}
            placeholder={currentPage.toString()}
            className="glass-input w-16 px-2 py-1 text-center text-sm rounded"
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                const page = parseInt(e.target.value);
                if (page >= 1 && page <= totalPages) {
                  onPageChange(page);
                  e.target.value = '';
                }
              }
            }}
          />
        </div>
      </div>

      {/* Mobile Pagination (Simplified) */}
      <div className="sm:hidden mt-4 flex items-center justify-between">
        <motion.button
          variants={buttonVariants}
          whileHover="hover"
          whileTap="tap"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
          className={`
            flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-all duration-200
            ${currentPage === 1
              ? 'text-white/40 cursor-not-allowed'
              : 'glass-button text-white hover:bg-white/20'
            }
          `}
        >
          <ChevronLeftIcon className="w-4 h-4" />
          <span>Previous</span>
        </motion.button>

        <div className="text-white/80 text-sm">
          {currentPage} / {totalPages}
        </div>

        <motion.button
          variants={buttonVariants}
          whileHover="hover"
          whileTap="tap"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          className={`
            flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-all duration-200
            ${currentPage === totalPages
              ? 'text-white/40 cursor-not-allowed'
              : 'glass-button text-white hover:bg-white/20'
            }
          `}
        >
          <span>Next</span>
          <ChevronRightIcon className="w-4 h-4" />
        </motion.button>
      </div>
    </motion.div>
  );
};

export default Pagination;
