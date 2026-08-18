import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { portfolioData } from '../data/portfolio';

export const CinematicLoader: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const startTime = performance.now();
    const duration = 1400; // Fast and snappy 1.4s

    const updateProgress = (now: number) => {
      const elapsed = now - startTime;
      const p = Math.min(Math.round((elapsed / duration) * 100), 100);
      setProgress(p);

      if (p < 100) {
        requestAnimationFrame(updateProgress);
      } else {
        setTimeout(() => setLoading(false), 300);
      }
    };

    const animId = requestAnimationFrame(updateProgress);
    return () => cancelAnimationFrame(animId);
  }, []);

  return (
    <AnimatePresence>
      {loading && (
        <motion.div
          key="cinematic-loader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#0C0C0C] text-[#D7E2EA] select-none"
        >
          {/* Ambient Glow */}
          <div className="absolute w-72 sm:w-96 h-72 sm:h-96 rounded-full bg-gradient-to-tr from-[#7621B0]/30 via-[#B600A8]/20 to-[#38bdf8]/20 blur-[100px] pointer-events-none" />

          <div className="relative z-10 flex flex-col items-center text-center px-6">
            {/* Monogram / Name */}
            <motion.div
              initial={{ opacity: 0, y: -15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="flex items-center space-x-2 text-xs uppercase tracking-[0.3em] font-extrabold text-[#B600A8] mb-4"
            >
              <Sparkles className="w-4 h-4 text-[#B600A8] animate-pulse" />
              <span>{portfolioData.personal.name}</span>
            </motion.div>

            {/* Headline */}
            <motion.h1
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.7, delay: 0.1 }}
              className="text-2xl sm:text-3xl font-black uppercase tracking-tightest leading-none hero-gradient-text mb-6"
            >
              LOADING 3D EXPERIENCE
            </motion.h1>

            {/* Progress Bar Container */}
            <div className="w-56 sm:w-72 h-1 rounded-full bg-white/10 overflow-hidden relative">
              <motion.div
                className="h-full bg-gradient-to-r from-[#7621B0] via-[#B600A8] to-[#38bdf8]"
                style={{ width: `${progress}%` }}
                transition={{ ease: 'easeOut' }}
              />
            </div>

            {/* Percentage */}
            <span className="text-[11px] font-mono tracking-widest text-[#BBCCD7]/60 mt-3">
              {progress}%
            </span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
