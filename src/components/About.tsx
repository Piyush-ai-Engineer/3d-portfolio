import React, { useRef } from 'react';
import { motion, useScroll, useTransform, MotionValue } from 'framer-motion';
import { FloatingShapes3D } from './FloatingShapes3D';
import { portfolioData } from '../data/portfolio';
import { Sparkles, Target, Flame, ArrowUpRight } from 'lucide-react';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { useTheme } from '../context/ThemeContext';

interface CharacterProps {
  children: string;
  progress: MotionValue<number>;
  range: [number, number];
}

const Character: React.FC<CharacterProps> = ({ children, progress, range }) => {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  // Readable baseline opacity (0.55) smoothly illuminating to 1.0 on scroll
  const opacity = useTransform(progress, range, [0.55, 1]);
  const color = useTransform(
    progress,
    range,
    isDark
      ? ['rgba(187, 204, 215, 0.7)', 'rgba(255, 255, 255, 1)']
      : ['rgba(71, 85, 105, 0.7)', 'rgba(15, 23, 42, 1)']
  );

  return (
    <motion.span style={{ opacity, color }} className="inline-block transition-colors duration-150">
      {children}
    </motion.span>
  );
};

const Word: React.FC<{ word: string; progress: MotionValue<number>; range: [number, number] }> = ({
  word,
  progress,
  range,
}) => {
  const characters = word.split('');
  const amount = range[1] - range[0];
  const step = amount / characters.length;

  return (
    <span className="inline-block mr-[0.28em] whitespace-nowrap">
      {characters.map((char, i) => {
        const start = range[0] + step * i;
        const end = range[0] + step * (i + 1);
        return (
          <Character key={`char-${i}`} progress={progress} range={[start, end]}>
            {char}
          </Character>
        );
      })}
    </span>
  );
};

const ScrollRevealParagraph: React.FC<{ text: string; scrollYProgress: MotionValue<number> }> = ({
  text,
  scrollYProgress,
}) => {
  const words = text.split(' ');
  const reducedMotion = useReducedMotion();

  if (reducedMotion) {
    return (
      <p className="text-lg sm:text-2xl md:text-3xl text-slate-900 dark:text-white font-medium leading-relaxed">
        {text}
      </p>
    );
  }

  return (
    <p className="text-lg sm:text-2xl md:text-3xl lg:text-4xl font-semibold leading-snug tracking-tight">
      {words.map((word, i) => {
        const start = i / words.length;
        const end = start + 1 / words.length;
        return (
          <Word
            key={`word-${i}`}
            word={word}
            progress={scrollYProgress}
            range={[start, end]}
          />
        );
      })}
    </p>
  );
};

export const About: React.FC = () => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLDivElement>(null);

  // Smooth responsive scroll offset aligned with natural reading speed
  const { scrollYProgress } = useScroll({
    target: textRef,
    offset: ['start 0.95', 'center 0.45'],
  });

  return (
    <section
      id="about"
      ref={sectionRef}
      className="relative min-h-screen w-full py-24 sm:py-32 md:py-36 bg-transparent text-[#D7E2EA] dark:text-[#D7E2EA] light:text-slate-900 overflow-hidden transition-colors duration-500"
    >
      {/* 3D Floating Geometry Canvas */}
      <FloatingShapes3D />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 lg:px-12 relative z-10">
        {/* Section Header */}
        <div className="flex items-center space-x-2.5 mb-3 sm:mb-4">
          <Sparkles className="w-4 h-4 text-[#B600A8]" />
          <span className="text-xs sm:text-sm font-bold uppercase tracking-widest text-[#B600A8] dark:text-[#38bdf8]">
            BIOGRAPHY & PHILOSOPHY
          </span>
        </div>

        {/* Oversized Section Title: ABOUT ME */}
        <h2 className="text-4xl sm:text-6xl md:text-8xl lg:text-9xl font-black uppercase tracking-tightest leading-none mb-12 sm:mb-20 hero-gradient-text select-none">
          ABOUT<br />ME
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16 items-start">
          {/* Main Kinetic Reveal Bio Area (Left 8 Cols) */}
          <div ref={textRef} className="lg:col-span-8 space-y-8 sm:space-y-12">
            <div className="p-6 sm:p-8 md:p-10 rounded-3xl bg-white/[0.04] dark:bg-white/[0.04] light:bg-white border border-white/10 dark:border-white/10 light:border-slate-300 backdrop-blur-xl shadow-xl">
              <ScrollRevealParagraph
                text={portfolioData.personal.bioParagraph1}
                scrollYProgress={scrollYProgress}
              />
            </div>

            <div className="p-6 sm:p-8 md:p-10 rounded-3xl bg-white/[0.02] dark:bg-white/[0.02] light:bg-slate-100/80 border border-white/5 dark:border-white/5 light:border-slate-200 backdrop-blur-lg">
              <p className="text-sm sm:text-base md:text-xl text-[#BBCCD7] dark:text-[#BBCCD7] light:text-slate-700 leading-relaxed font-normal">
                {portfolioData.personal.bioParagraph2}
              </p>
            </div>

            {/* Skills Badges Grid */}
            <div className="space-y-4 sm:space-y-6">
              <h3 className="text-xs sm:text-sm font-bold uppercase tracking-widest text-[#D7E2EA]/70 dark:text-[#D7E2EA]/70 light:text-slate-700">
                Core Stack & Methodologies
              </h3>
              <div className="flex flex-wrap gap-2 sm:gap-2.5">
                {portfolioData.allTechStack.map((tech) => (
                  <span
                    key={tech}
                    className="px-3.5 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider bg-white/5 dark:bg-white/5 light:bg-slate-200 text-[#D7E2EA] dark:text-[#D7E2EA] light:text-slate-800 border border-white/10 dark:border-white/10 light:border-slate-300 hover:border-[#B600A8] transition-colors"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Sticky Quick Bio Info Card (Right 4 Cols) */}
          <div className="lg:col-span-4 space-y-6 sticky top-28">
            <div className="p-6 sm:p-8 rounded-3xl bg-white/[0.03] dark:bg-white/[0.03] light:bg-white border border-white/10 dark:border-white/10 light:border-slate-300 backdrop-blur-xl shadow-xl space-y-6">
              <div>
                <div className="flex items-center space-x-2 text-[10px] sm:text-xs font-bold uppercase tracking-widest text-[#B600A8] mb-2">
                  <Target className="w-3.5 h-3.5" />
                  <span>FOCUS</span>
                </div>
                <p className="text-xs sm:text-sm font-medium text-[#BBCCD7] dark:text-[#BBCCD7] light:text-slate-700 leading-relaxed">
                  Interactive 3D Web, Creative Front-End Engineering & Modern Web Architecture
                </p>
              </div>

              <div className="border-t border-white/10 dark:border-white/10 light:border-slate-200 pt-6">
                <div className="flex items-center space-x-2 text-[10px] sm:text-xs font-bold uppercase tracking-widest text-[#38bdf8] mb-2">
                  <Flame className="w-3.5 h-3.5" />
                  <span>CURRENTLY</span>
                </div>
                <p className="text-xs sm:text-sm font-medium text-[#BBCCD7] dark:text-[#BBCCD7] light:text-slate-700 leading-relaxed">
                  Building immersive digital interfaces, interactive 3D web experiences, and scalable applications.
                </p>
              </div>

              <div className="border-t border-white/10 dark:border-white/10 light:border-slate-200 pt-6">
                <a
                  href="#contact"
                  className="w-full inline-flex items-center justify-between px-5 py-3 rounded-full text-xs font-bold uppercase tracking-wider bg-white/10 dark:bg-white/10 light:bg-slate-900 text-white hover:bg-white/20 dark:hover:bg-white/20 transition-all duration-200"
                >
                  <span>LET'S WORK TOGETHER</span>
                  <ArrowUpRight className="w-4 h-4" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
