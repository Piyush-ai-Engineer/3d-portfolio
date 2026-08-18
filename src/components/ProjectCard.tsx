import React, { useRef, useState } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { Project } from '../types/portfolio';
import { ArrowUpRight } from 'lucide-react';
import { useReducedMotion } from '../hooks/useReducedMotion';

interface ProjectCardProps {
  project: Project;
  index: number;
  total: number;
  onOpenModal: (project: Project) => void;
}

export const ProjectCard: React.FC<ProjectCardProps> = ({
  project,
  index,
  total,
  onOpenModal,
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [isHovered, setIsHovered] = useState(false);
  const reducedMotion = useReducedMotion();

  // Mouse tilt values
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const springConfig = { damping: 20, stiffness: 200 };
  const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [6, -6]), springConfig);
  const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-6, 6]), springConfig);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reducedMotion || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const mouseX = (e.clientX - rect.left) / rect.width - 0.5;
    const mouseY = (e.clientY - rect.top) / rect.height - 0.5;
    x.set(mouseX);
    y.set(mouseY);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    x.set(0);
    y.set(0);
  };

  return (
    <div
      className="sticky top-20 sm:top-28 pb-10 sm:pb-20 w-full"
      style={{
        zIndex: index + 10,
      }}
    >
      <motion.div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={handleMouseLeave}
        onClick={() => onOpenModal(project)}
        style={{
          rotateX: reducedMotion ? 0 : rotateX,
          rotateY: reducedMotion ? 0 : rotateY,
          transformStyle: 'preserve-3d',
        }}
        className="project-card group relative w-full rounded-2xl sm:rounded-3xl md:rounded-[2.5rem] bg-white dark:bg-[#141416] text-slate-900 dark:text-[#D7E2EA] border border-slate-200 dark:border-white/10 p-5 sm:p-8 md:p-12 shadow-xl dark:shadow-[0_20px_60px_rgba(0,0,0,0.6)] cursor-pointer overflow-hidden transition-all duration-300"
      >
        {/* Accent Glow in background */}
        <div
          className="absolute -right-20 -bottom-20 w-80 h-80 rounded-full blur-[100px] pointer-events-none opacity-20 group-hover:opacity-40 transition-opacity duration-500"
          style={{ backgroundColor: project.accentColor || '#7621B0' }}
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-center">
          {/* Left Column: Project Info (5 cols) */}
          <div className="lg:col-span-5 space-y-4 sm:space-y-6 flex flex-col justify-between h-full">
            <div>
              {/* Number and Category Header */}
              <div className="flex items-center justify-between text-xs uppercase tracking-widest text-slate-500 dark:text-[#BBCCD7]/70 mb-3 sm:mb-4">
                <span className="font-mono font-bold text-sm sm:text-base text-slate-900 dark:text-white">
                  {project.number} / 0{total}
                </span>
                <span className="px-3 py-1 rounded-full bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 font-semibold text-[10px] sm:text-xs">
                  {project.category}
                </span>
              </div>

              {/* Title & Year */}
              <div className="space-y-1 sm:space-y-2">
                <h3 className="text-2xl sm:text-3xl md:text-5xl font-black uppercase tracking-tight text-slate-900 dark:text-white group-hover:text-[#B600A8] dark:group-hover:text-[#38bdf8] transition-colors">
                  {project.title}
                </h3>
                <p className="text-[11px] sm:text-xs uppercase tracking-wider text-[#7621B0] dark:text-[#38bdf8] font-semibold">
                  {project.role} • {project.year}
                </p>
              </div>

              {/* Description */}
              <p className="mt-3 sm:mt-4 text-xs sm:text-sm md:text-base text-slate-600 dark:text-[#BBCCD7]/90 leading-relaxed">
                {project.description}
              </p>
            </div>

            {/* Technologies & CTA */}
            <div className="space-y-4 sm:space-y-6 pt-2 sm:pt-4">
              <div className="flex flex-wrap gap-1.5 sm:gap-2">
                {project.technologies.slice(0, 4).map((tech) => (
                  <span
                    key={tech}
                    className="px-2.5 sm:px-3 py-1 rounded-full text-[10px] sm:text-xs font-medium bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-700 dark:text-[#D7E2EA]"
                  >
                    {tech}
                  </span>
                ))}
                {project.technologies.length > 4 && (
                  <span className="px-2 py-1 rounded-full text-[10px] sm:text-xs font-semibold text-slate-500 dark:text-white/50">
                    +{project.technologies.length - 4} more
                  </span>
                )}
              </div>

              <div className="pt-2">
                <div className="inline-flex items-center space-x-2 text-xs font-bold uppercase tracking-widest text-slate-900 dark:text-white group-hover:text-[#B600A8] dark:group-hover:text-[#38bdf8] transition-colors">
                  <span>VIEW CASE STUDY</span>
                  <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-slate-200 dark:bg-white/10 flex items-center justify-center group-hover:bg-[#B600A8] group-hover:text-white transition-all duration-300 group-hover:rotate-45">
                    <ArrowUpRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Asymmetric Visual Composition (7 cols) */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-12 gap-2.5 sm:gap-4 h-[200px] sm:h-[300px] md:h-[380px]">
            {/* Small top/bottom images (Hidden on mobile < 640px to showcase main hero artwork clearly) */}
            <div className="hidden sm:flex col-span-5 h-full flex-col gap-2.5 sm:gap-4">
              <div className="h-1/2 rounded-xl sm:rounded-2xl overflow-hidden border border-slate-200 dark:border-white/10 relative">
                <img
                  src={project.images.gallery[0] || project.images.hero}
                  alt={`${project.title} detail preview 1`}
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </div>
              <div className="h-1/2 rounded-xl sm:rounded-2xl overflow-hidden border border-slate-200 dark:border-white/10 relative">
                <img
                  src={project.images.gallery[1] || project.images.hero}
                  alt={`${project.title} detail preview 2`}
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </div>
            </div>

            {/* Large main hero image */}
            <div className="col-span-1 sm:col-span-7 h-full rounded-xl sm:rounded-2xl overflow-hidden border border-slate-200 dark:border-white/10 relative shadow-md">
              <img
                src={project.images.hero}
                alt={`${project.title} main showcase`}
                loading="lazy"
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
