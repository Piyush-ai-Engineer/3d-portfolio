import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { portfolioData } from '../data/portfolio';
import { Sparkles, ArrowUpRight } from 'lucide-react';
import { useReducedMotion } from '../hooks/useReducedMotion';

export const Marquee: React.FC = () => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });

  // Transform scroll progress to horizontal displacement
  const x1 = useTransform(scrollYProgress, [0, 1], [0, -350]);
  const x2 = useTransform(scrollYProgress, [0, 1], [-350, 0]);

  const items = portfolioData.marqueeItems;
  const row1 = [...items, ...items];
  const row2 = [...items.slice().reverse(), ...items.slice().reverse()];

  return (
    <section
      ref={sectionRef}
      className="relative py-16 sm:py-24 md:py-28 overflow-hidden bg-[#0C0C0C] dark:bg-[#0C0C0C] light:bg-[#F1F5F9] border-y border-white/5 dark:border-white/5 light:border-slate-200 transition-colors duration-500"
    >
      {/* Header Caption */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 mb-8 sm:mb-12 flex flex-col sm:flex-row sm:items-end justify-between gap-3 sm:gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-widest text-[#B600A8] dark:text-[#38bdf8] flex items-center gap-1.5 mb-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            CREATIVE SHOWCASE
          </span>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-black uppercase tracking-tight text-slate-900 dark:text-white">
            Interactive Work & Spatial Experiments
          </h2>
        </div>
        <p className="text-xs sm:text-sm uppercase tracking-wider text-slate-600 dark:text-[#D7E2EA]/60 max-w-xs">
          Interactive previews • Kinetic visual compositions
        </p>
      </div>

      {/* Row 1 - Leftward Motion */}
      <div className="flex overflow-hidden select-none mb-4 sm:mb-6 md:mb-8">
        <motion.div
          style={{ x: reducedMotion ? 0 : x1 }}
          className="flex space-x-4 sm:space-x-6 md:space-x-8 shrink-0 py-2 pl-4 sm:pl-6"
        >
          {row1.map((item, idx) => (
            <div
              key={`row1-${item.id}-${idx}`}
              className="group relative w-56 sm:w-72 md:w-88 lg:w-96 h-40 sm:h-52 md:h-60 rounded-2xl sm:rounded-3xl overflow-hidden bg-slate-900 dark:bg-[#141414] border border-slate-300 dark:border-white/10 shadow-lg transition-all duration-500 hover:scale-105 hover:border-[#B600A8]/80 shrink-0 cursor-pointer"
            >
              <img
                src={item.image}
                alt={item.title}
                loading="lazy"
                className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-110 opacity-85 group-hover:opacity-100"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent transition-opacity duration-300 group-hover:from-black/95" />
              <div className="absolute top-3 sm:top-4 left-3 sm:left-4">
                <span className="inline-block px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-full text-[9px] sm:text-[10px] font-bold uppercase tracking-widest bg-black/60 backdrop-blur-md text-white border border-white/10">
                  {item.tag}
                </span>
              </div>
              <div className="absolute bottom-3 sm:bottom-4 left-3 sm:left-4 right-3 sm:right-4 flex items-end justify-between">
                <div>
                  <p className="text-[10px] sm:text-[11px] uppercase tracking-wider text-[#BBCCD7]/70 font-medium">
                    {item.category}
                  </p>
                  <h3 className="text-sm sm:text-base md:text-lg font-bold text-white uppercase tracking-tight">
                    {item.title}
                  </h3>
                </div>
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center text-white transition-all duration-300 group-hover:bg-[#B600A8] group-hover:rotate-45">
                  <ArrowUpRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </div>
              </div>
            </div>
          ))}
        </motion.div>
      </div>

      {/* Row 2 - Rightward Motion */}
      <div className="flex overflow-hidden select-none">
        <motion.div
          style={{ x: reducedMotion ? 0 : x2 }}
          className="flex space-x-4 sm:space-x-6 md:space-x-8 shrink-0 py-2 pl-4 sm:pl-6"
        >
          {row2.map((item, idx) => (
            <div
              key={`row2-${item.id}-${idx}`}
              className="group relative w-56 sm:w-72 md:w-88 lg:w-96 h-40 sm:h-52 md:h-60 rounded-2xl sm:rounded-3xl overflow-hidden bg-slate-900 dark:bg-[#141414] border border-slate-300 dark:border-white/10 shadow-lg transition-all duration-500 hover:scale-105 hover:border-[#38bdf8]/80 shrink-0 cursor-pointer"
            >
              <img
                src={item.image}
                alt={item.title}
                loading="lazy"
                className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-110 opacity-85 group-hover:opacity-100"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent transition-opacity duration-300 group-hover:from-black/95" />
              <div className="absolute top-3 sm:top-4 left-3 sm:left-4">
                <span className="inline-block px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-full text-[9px] sm:text-[10px] font-bold uppercase tracking-widest bg-black/60 backdrop-blur-md text-white border border-white/10">
                  {item.tag}
                </span>
              </div>
              <div className="absolute bottom-3 sm:bottom-4 left-3 sm:left-4 right-3 sm:right-4 flex items-end justify-between">
                <div>
                  <p className="text-[10px] sm:text-[11px] uppercase tracking-wider text-[#BBCCD7]/70 font-medium">
                    {item.category}
                  </p>
                  <h3 className="text-sm sm:text-base md:text-lg font-bold text-white uppercase tracking-tight">
                    {item.title}
                  </h3>
                </div>
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center text-white transition-all duration-300 group-hover:bg-[#7621B0] group-hover:rotate-45">
                  <ArrowUpRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </div>
              </div>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};
