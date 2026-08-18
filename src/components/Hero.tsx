import React, { useState, useEffect } from 'react';
import { motion, useSpring } from 'framer-motion';
import { ArrowDown, Sparkles, ArrowUpRight, MapPin } from 'lucide-react';
import { portfolioData } from '../data/portfolio';
import { useReducedMotion } from '../hooks/useReducedMotion';

export const Hero: React.FC = () => {
  const reducedMotion = useReducedMotion();
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const x = (e.clientX / window.innerWidth) * 2 - 1;
      const y = (e.clientY / window.innerHeight) * 2 - 1;
      setMousePos({ x, y });
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  // Micro Springs for Typography Parallax
  const springConfig = { damping: 25, stiffness: 120 };
  const headingX = useSpring(reducedMotion ? 0 : mousePos.x * 6, springConfig);
  const headingY = useSpring(reducedMotion ? 0 : mousePos.y * 4, springConfig);

  const subtitleX = useSpring(reducedMotion ? 0 : mousePos.x * 9, springConfig);
  const subtitleY = useSpring(reducedMotion ? 0 : mousePos.y * 6, springConfig);

  const buttonsX = useSpring(reducedMotion ? 0 : mousePos.x * 12, springConfig);
  const buttonsY = useSpring(reducedMotion ? 0 : mousePos.y * 8, springConfig);

  const handleScrollTo = (id: string) => {
    const el = document.querySelector(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      id="home"
      className="relative min-h-screen w-full flex flex-col justify-between pt-24 sm:pt-28 pb-12 overflow-hidden bg-transparent text-[#D7E2EA] dark:text-[#D7E2EA] light:text-[#0F172A] transition-colors duration-500"
    >
      {/* Background Star Coordinate Grid */}
      <div className="absolute inset-0 pointer-events-none opacity-15 dark:opacity-15 light:opacity-30 bg-[radial-gradient(#ffffff_1px,transparent_1px)] dark:bg-[radial-gradient(#ffffff_1px,transparent_1px)] light:bg-[radial-gradient(#0f172a_1px,transparent_1px)] [background-size:32px_32px] sm:[background-size:40px_40px]" />

      {/* Main Content Area - Split Left / Right Layout */}
      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 md:px-8 lg:px-12 flex-1 flex flex-col items-center justify-center relative z-20">
        {/* Top Tag Pill */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: 'easeOut' }}
          className="mb-3 sm:mb-5 pointer-events-auto"
        >
          <div className="inline-flex items-center space-x-2 px-3.5 sm:px-4 py-1.5 rounded-full bg-white/5 dark:bg-white/5 light:bg-slate-200/80 border border-white/10 dark:border-white/10 light:border-slate-300 text-[10px] sm:text-xs uppercase tracking-widest text-[#BBCCD7] dark:text-[#BBCCD7] light:text-slate-700 backdrop-blur-md shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-[#B600A8] animate-pulse" />
            <span>{portfolioData.personal.headline}</span>
          </div>
        </motion.div>

        {/* Hero Grid: Left Typography (6 Cols), Right Dedicated Framing Space for Persistent 3D Avatar (6 Cols) */}
        <div className="relative w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center my-2 sm:my-4">
          {/* LEFT SIDE: Name, Role, Bio, Badges, CTAs */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 text-center lg:text-left flex flex-col items-center lg:items-start z-20 pointer-events-auto"
          >
            {/* Subtitle / Role */}
            <motion.div style={{ x: subtitleX, y: subtitleY }}>
              <span className="text-xs sm:text-sm uppercase font-extrabold tracking-widest text-[#B600A8] block mb-1">
                Creative Developer & Software Engineer
              </span>
            </motion.div>

            {/* Giant Title */}
            <motion.div style={{ x: headingX, y: headingY }} className="w-full select-none">
              <h1 className="text-[12vw] sm:text-[10vw] md:text-[7.5vw] lg:text-[5.4vw] font-black uppercase tracking-tightest leading-none hero-gradient-text drop-shadow-[0_15px_30px_rgba(0,0,0,0.8)] dark:drop-shadow-[0_20px_40px_rgba(0,0,0,0.9)] light:drop-shadow-none">
                HI, I'M {portfolioData.personal.name}
              </h1>
            </motion.div>

            {/* Role & Bio */}
            <motion.div style={{ x: subtitleX, y: subtitleY }}>
              <p className="text-xs sm:text-sm md:text-base font-semibold tracking-wider uppercase text-slate-700 dark:text-[#D7E2EA]/90 leading-relaxed max-w-lg mt-3 sm:mt-4">
                {portfolioData.personal.bioShort}
              </p>
            </motion.div>

            {/* Location & Status Badges */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2.5 mt-4">
              <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-semibold uppercase bg-white/5 dark:bg-white/5 light:bg-slate-200/90 border border-white/10 dark:border-white/10 light:border-slate-300 text-[#38bdf8]">
                <MapPin className="w-3 h-3 text-[#38bdf8]" />
                <span>{portfolioData.personal.location}</span>
              </span>

              <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-semibold uppercase bg-white/5 dark:bg-white/5 light:bg-slate-200/90 border border-white/10 dark:border-white/10 light:border-slate-300 text-emerald-400">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                <span>Available for Projects</span>
              </span>
            </div>

            {/* CTA Buttons with Magnetic Hover (Scale 1 -> 1.04) */}
            <motion.div
              style={{ x: buttonsX, y: buttonsY }}
              className="mt-6 sm:mt-8 flex flex-col sm:flex-row items-center gap-3.5 sm:gap-4 w-full sm:w-auto"
            >
              <motion.a
                href="#contact"
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.98 }}
                onClick={(e) => {
                  e.preventDefault();
                  handleScrollTo('#contact');
                }}
                className="group relative inline-flex items-center space-x-3 px-8 sm:px-10 py-3.5 sm:py-4 rounded-full text-xs sm:text-sm font-bold uppercase tracking-widest text-white cta-gradient-btn transition-all duration-300 shadow-[0_0_35px_rgba(182,0,168,0.4)] hover:shadow-[0_0_50px_rgba(182,0,168,0.7)] border border-white/30 hover:border-white/60 focus:outline-none focus-visible:ring-4 focus-visible:ring-[#B600A8]"
              >
                <span>CONTACT ME</span>
                <span className="w-2 h-2 rounded-full bg-white shadow-[0_0_8px_#ffffff] group-hover:scale-125 transition-transform" />
              </motion.a>

              <motion.a
                href="#work"
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.98 }}
                onClick={(e) => {
                  e.preventDefault();
                  handleScrollTo('#work');
                }}
                className="inline-flex items-center space-x-2 px-6 py-3.5 rounded-full text-xs sm:text-sm font-semibold uppercase tracking-wider bg-white/5 dark:bg-white/5 light:bg-slate-200/90 hover:bg-white/10 dark:hover:bg-white/10 light:hover:bg-slate-300 border border-white/10 dark:border-white/10 light:border-slate-300 text-slate-900 dark:text-white transition-all duration-200"
              >
                <span>VIEW WORK</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </motion.a>
            </motion.div>
          </motion.div>

          {/* RIGHT SIDE: Dedicated framing space for the Persistent Global 3D Avatar */}
          <div className="lg:col-span-6 w-full h-[480px] sm:h-[580px] md:h-[660px] lg:h-[720px] relative z-20 flex items-center justify-center pointer-events-auto select-none cursor-grab active:cursor-grabbing">
            {/* 360 Drag Hint Badge */}
            <div className="absolute top-2 right-4 z-30 pointer-events-none opacity-65 hover:opacity-100 transition-opacity">
              <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-[10px] uppercase tracking-widest bg-black/50 dark:bg-black/50 light:bg-white/70 border border-white/10 dark:border-white/10 light:border-slate-300 text-[#D7E2EA] dark:text-[#D7E2EA] light:text-slate-800 backdrop-blur-md">
                <span>🔄 360° Drag Avatar</span>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Scroll Explore Indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.0, duration: 0.8 }}
        className="w-full flex justify-center mt-4 sm:mt-6 relative z-20"
      >
        <button
          onClick={() => handleScrollTo('#about')}
          aria-label="Scroll down to About section"
          className="group flex flex-col items-center space-y-1.5 text-[10px] sm:text-xs uppercase tracking-widest text-slate-500 dark:text-[#D7E2EA]/60 hover:text-slate-900 dark:hover:text-white transition-colors focus:outline-none"
        >
          <span>EXPLORE</span>
          <motion.div
            animate={{ y: [0, 5, 0] }}
            transition={{ repeat: Infinity, duration: 1.8, ease: 'easeInOut' }}
          >
            <ArrowDown className="w-3.5 h-3.5 text-[#B600A8]" />
          </motion.div>
        </button>
      </motion.div>
    </section>
  );
};
