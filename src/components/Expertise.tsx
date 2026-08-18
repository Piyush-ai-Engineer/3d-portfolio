import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { portfolioData } from '../data/portfolio';
import { Sparkles, Plus, Minus, ArrowRight } from 'lucide-react';

export const Expertise: React.FC = () => {
  const [activeItem, setActiveItem] = useState<string | null>(portfolioData.expertise[0].id);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.12,
      },
    },
  };

  const rowVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] },
    },
  };

  return (
    <section
      id="expertise"
      className="relative z-20 w-full py-28 sm:py-36 bg-[#FFFFFF] text-[#0F172A] rounded-t-[2.5rem] sm:rounded-t-[4rem] shadow-2xl transition-colors duration-400"
    >
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
        {/* Section Header */}
        <div className="mb-16 sm:mb-24 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <div className="flex items-center space-x-2.5 mb-3 text-xs sm:text-sm font-bold uppercase tracking-widest text-[#7621B0]">
              <Sparkles className="w-4 h-4" />
              <span>SERVICES & CORE CAPABILITIES</span>
            </div>
            <h2 className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-black uppercase tracking-tightest leading-none text-[#0F172A]">
              EXPERTISE
            </h2>
          </div>
          <p className="max-w-md text-sm sm:text-base font-normal text-slate-600 uppercase tracking-wide leading-relaxed">
            What I do — from concept, motion direction, and design systems to high-performance production code.
          </p>
        </div>

        {/* Numbered Rows List */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-80px' }}
          className="divide-y divide-slate-200"
        >
          {portfolioData.expertise.map((item) => {
            const isOpen = activeItem === item.id;

            return (
              <motion.div
                key={item.id}
                variants={rowVariants}
                className={`group py-8 sm:py-12 transition-all duration-300 cursor-pointer ${
                  isOpen ? 'bg-slate-50/80' : 'hover:bg-slate-50/40'
                } px-4 sm:px-6 rounded-2xl`}
                onClick={() => setActiveItem(isOpen ? null : item.id)}
              >
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
                  {/* Left: Large Number + Title */}
                  <div className="flex items-start space-x-6 sm:space-x-12">
                    <span className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight text-slate-300 group-hover:text-[#7621B0] transition-colors duration-300 select-none">
                      {item.number}
                    </span>
                    <div>
                      <h3 className="text-2xl sm:text-4xl lg:text-5xl font-black uppercase tracking-tight text-[#0F172A] group-hover:text-[#7621B0] transition-colors duration-300">
                        {item.title}
                      </h3>
                      <p className="mt-2 text-sm sm:text-base text-slate-600 font-medium max-w-xl">
                        {item.shortDesc}
                      </p>
                    </div>
                  </div>

                  {/* Right: Expand Toggle Icon */}
                  <div className="flex items-center space-x-4 self-end lg:self-center">
                    <div
                      className={`w-10 h-10 rounded-full border border-slate-300 flex items-center justify-center transition-all duration-300 ${
                        isOpen ? 'bg-[#7621B0] text-white border-[#7621B0] rotate-180' : 'group-hover:border-slate-800'
                      }`}
                    >
                      {isOpen ? <Minus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                    </div>
                  </div>
                </div>

                {/* Expanded Details */}
                {isOpen && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.35, ease: 'easeOut' }}
                    className="pt-6 sm:pt-8 pl-12 sm:pl-24"
                  >
                    <p className="text-base sm:text-lg text-slate-700 max-w-3xl leading-relaxed mb-6">
                      {item.fullDesc}
                    </p>

                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-400 mr-2">
                        Technologies:
                      </span>
                      {item.tags.map((tag) => (
                        <span
                          key={tag}
                          className="px-3.5 py-1 rounded-full text-xs font-semibold bg-slate-200/80 text-slate-800 border border-slate-300"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </motion.div>
                )}
              </motion.div>
            );
          })}
        </motion.div>

        {/* Bottom Callout */}
        <div className="mt-16 sm:mt-24 p-8 sm:p-12 rounded-3xl bg-slate-900 text-white flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-xl">
          <div>
            <h4 className="text-xl sm:text-2xl font-bold uppercase tracking-tight">
              Have a custom project or architectural challenge?
            </h4>
            <p className="text-sm text-slate-300 mt-1 max-w-xl">
              From creative frontend prototypes to full-scale web platforms, let's explore how we can bring your vision to life.
            </p>
          </div>
          <a
            href="#contact"
            className="inline-flex items-center space-x-2 px-6 py-3.5 rounded-full bg-white text-slate-950 font-bold uppercase tracking-wider text-xs hover:bg-[#B600A8] hover:text-white transition-all duration-300 shrink-0"
          >
            <span>GET IN TOUCH</span>
            <ArrowRight className="w-4 h-4" />
          </a>
        </div>
      </div>
    </section>
  );
};
