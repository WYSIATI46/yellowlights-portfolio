import React, { useState } from 'react';
import { PeriodicTable } from './components/PeriodicTable';
import { ExperimentContainer } from './components/ExperimentContainer';
import { LandingPage } from './components/LandingPage';
import { BiasId } from './types';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [hasStarted, setHasStarted] = useState(false);
  const [selectedBias, setSelectedBias] = useState<BiasId | null>(null);

  return (
    <div className="min-h-screen">      <AnimatePresence mode="wait">
        {!hasStarted ? (
          <motion.div
            key="landing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            <LandingPage onBegin={() => setHasStarted(true)} />
          </motion.div>
        ) : !selectedBias ? (
          <motion.div
            key="table"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            <PeriodicTable onSelect={setSelectedBias} />
          </motion.div>
        ) : (
          <motion.div
            key="experiment"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <ExperimentContainer 
              biasId={selectedBias} 
              onBack={() => setSelectedBias(null)} 
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
