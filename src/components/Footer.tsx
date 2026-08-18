import React from 'react';
import { portfolioData } from '../data/portfolio';
import { ArrowUp, Sparkles, MapPin, Phone, Mail } from 'lucide-react';
import { Magnetic } from './Magnetic';

export const Footer: React.FC = () => {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="relative z-10 w-full py-12 sm:py-16 bg-[#080808] dark:bg-[#080808] light:bg-slate-100 text-[#D7E2EA] dark:text-[#D7E2EA] light:text-slate-800 border-t border-white/5 dark:border-white/5 light:border-slate-200 transition-colors duration-500">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 lg:px-12">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 sm:gap-8 pb-8 sm:pb-12 border-b border-white/10 dark:border-white/10 light:border-slate-300">
          {/* Left Brand & Role */}
          <div className="text-center md:text-left space-y-1.5">
            <h3 className="text-2xl sm:text-3xl font-black uppercase tracking-tighter text-white dark:text-white light:text-slate-900">
              {portfolioData.personal.name}
            </h3>
            <p className="text-xs uppercase tracking-widest text-slate-400 dark:text-[#BBCCD7]/70">
              {portfolioData.personal.headline}
            </p>
            <p className="text-xs text-slate-500 dark:text-[#BBCCD7]/50 flex items-center justify-center md:justify-start gap-1">
              <MapPin className="w-3.5 h-3.5 text-[#38bdf8]" />
              {portfolioData.personal.location}
            </p>
          </div>

          {/* Social & Contact Links */}
          <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6 text-xs font-bold uppercase tracking-widest text-slate-400 dark:text-[#BBCCD7]/80">
            <a
              href={portfolioData.socialLinks.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#38bdf8] transition-colors"
            >
              LinkedIn
            </a>
            {portfolioData.socialLinks.github && (
              <a
                href={portfolioData.socialLinks.github}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-purple-400 transition-colors"
              >
                GitHub
              </a>
            )}
            <a
              href={`mailto:${portfolioData.socialLinks.email}`}
              className="hover:text-[#B600A8] transition-colors"
            >
              Email
            </a>
            <a
              href={`tel:${portfolioData.socialLinks.phone}`}
              className="hover:text-emerald-400 transition-colors"
            >
              Call
            </a>
            <a
              href="#about"
              className="hover:text-white dark:hover:text-white light:hover:text-black transition-colors"
            >
              About
            </a>
            <a
              href="#work"
              className="hover:text-white dark:hover:text-white light:hover:text-black transition-colors"
            >
              Projects
            </a>
          </div>

          {/* Back to top button */}
          <Magnetic strength={0.3}>
            <button
              onClick={scrollToTop}
              aria-label="Back to top"
              className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-slate-800 dark:bg-white/10 border border-slate-700 dark:border-white/10 flex items-center justify-center text-white hover:bg-[#7621B0] transition-all duration-300 focus:outline-none"
            >
              <ArrowUp className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
          </Magnetic>
        </div>

        {/* Bottom copyright */}
        <div className="pt-6 sm:pt-8 flex flex-col sm:flex-row items-center justify-between text-[11px] sm:text-xs text-slate-500 dark:text-[#BBCCD7]/50 gap-3 text-center sm:text-left">
          <p>© 2026 {portfolioData.personal.name}. All rights reserved.</p>
          <div className="flex items-center space-x-2">
            <span>Crafted with React, Three.js & Framer Motion</span>
            <Sparkles className="w-3.5 h-3.5 text-[#B600A8]" />
          </div>
        </div>
      </div>
    </footer>
  );
};
