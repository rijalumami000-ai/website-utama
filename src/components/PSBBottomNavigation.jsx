import React from 'react';
import PSBMobileBottomMenu from './PSBMobileBottomMenu';
import { motion, AnimatePresence } from 'framer-motion';

const PSBBottomNavigation = () => {
  return (
    <div className="md:hidden">
      <AnimatePresence>
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
          className="relative z-50"
        >
          <PSBMobileBottomMenu />
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

export default PSBBottomNavigation;