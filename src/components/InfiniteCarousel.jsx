import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

const InfiniteCarousel = ({ 
  items, 
  renderItem, 
  autoPlayInterval = 5000, 
  itemsPerSlideDesktop = 3, 
  itemsPerSlideTablet = 2,
  itemsPerSlideMobile = 1,
  className 
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [itemsPerSlide, setItemsPerSlide] = useState(itemsPerSlideDesktop);

  const updateItemsPerSlide = useCallback(() => {
    if (window.innerWidth < 640) {
      setItemsPerSlide(itemsPerSlideMobile);
    } else if (window.innerWidth < 1024) {
      setItemsPerSlide(itemsPerSlideTablet);
    } else {
      setItemsPerSlide(itemsPerSlideDesktop);
    }
  }, [itemsPerSlideDesktop, itemsPerSlideTablet, itemsPerSlideMobile]);

  useEffect(() => {
    updateItemsPerSlide();
    window.addEventListener('resize', updateItemsPerSlide);
    return () => window.removeEventListener('resize', updateItemsPerSlide);
  }, [updateItemsPerSlide]);

  const maxIndex = Math.max(0, items.length - itemsPerSlide);

  const nextSlide = useCallback(() => {
    setCurrentIndex((prev) => (prev >= maxIndex ? 0 : prev + 1));
  }, [maxIndex]);

  const prevSlide = useCallback(() => {
    setCurrentIndex((prev) => (prev <= 0 ? maxIndex : prev - 1));
  }, [maxIndex]);

  useEffect(() => {
    if (autoPlayInterval > 0 && !isHovered && items.length > itemsPerSlide) {
      const timer = setInterval(nextSlide, autoPlayInterval);
      return () => clearInterval(timer);
    }
  }, [nextSlide, autoPlayInterval, isHovered, items.length, itemsPerSlide]);

  if (!items || items.length === 0) return null;

  return (
    <div 
      className={cn("relative overflow-hidden w-full", className)}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div 
        className="flex transition-transform duration-500 ease-in-out"
        style={{ transform: `translateX(-${currentIndex * (100 / itemsPerSlide)}%)` }}
      >
        {items.map((item, index) => (
          <div 
            key={index} 
            className="flex-shrink-0 px-2"
            style={{ width: `${100 / itemsPerSlide}%` }}
          >
            {renderItem(item, index)}
          </div>
        ))}
      </div>

      {items.length > itemsPerSlide && (
        <>
          <button 
            onClick={prevSlide}
            className="absolute left-2 top-1/2 -translate-y-1/2 w-10 h-10 md:w-12 md:h-12 bg-white/80 hover:bg-white text-gray-800 rounded-full shadow-lg flex items-center justify-center backdrop-blur-sm transition-all z-10 opacity-0 group-hover:opacity-100 hover:scale-110"
            style={{ opacity: isHovered ? 1 : 0.7 }}
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <button 
            onClick={nextSlide}
            className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 md:w-12 md:h-12 bg-white/80 hover:bg-white text-gray-800 rounded-full shadow-lg flex items-center justify-center backdrop-blur-sm transition-all z-10 opacity-0 group-hover:opacity-100 hover:scale-110"
            style={{ opacity: isHovered ? 1 : 0.7 }}
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </>
      )}
    </div>
  );
};

export default InfiniteCarousel;