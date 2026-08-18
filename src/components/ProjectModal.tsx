import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ExternalLink, ArrowRight, Layers, Target, CheckCircle2 } from 'lucide-react';
import { GitHubIcon } from './SocialIcons';
import { Project } from '../types/portfolio';

interface ProjectModalProps {
  project: Project | null;
  onClose: () => void;
  onSelectNext: () => void;
}

export const ProjectModal: React.FC<ProjectModalProps> = ({
  project,
  onClose,
  onSelectNext,
}) => {
  if (!project) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 sm:p-6 md:p-10">
        {/* Backdrop overlay */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/85 backdrop-blur-xl"
        />

        {/* Modal Container */}
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 30 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 30 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="relative w-full max-w-5xl bg-[#141416] text-[#D7E2EA] border border-white/10 rounded-3xl shadow-2xl overflow-hidden z-10 max-h-[90vh] flex flex-col"
        >
          {/* Top Bar Header */}
          <div className="p-6 sm:p-8 border-b border-white/10 flex items-center justify-between bg-[#141416]/90 backdrop-blur-md sticky top-0 z-20">
            <div className="flex items-center space-x-4">
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-white/10 border border-white/10 text-white">
                PROJECT {project.number}
              </span>
              <span className="text-xs uppercase tracking-widest text-[#BBCCD7]/60 font-medium hidden sm:inline">
                {project.category}
              </span>
            </div>

            <button
              onClick={onClose}
              aria-label="Close project modal"
              className="p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors focus:outline-none"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Scrollable Content Body */}
          <div className="overflow-y-auto p-6 sm:p-10 space-y-10">
            {/* Title & Metadata */}
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-3 text-xs uppercase tracking-wider text-[#38bdf8]">
                <span>{project.year}</span>
                <span>•</span>
                <span>{project.role}</span>
                {project.client && (
                  <>
                    <span>•</span>
                    <span>Client: {project.client}</span>
                  </>
                )}
              </div>
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-black uppercase tracking-tight text-white">
                {project.title}
              </h2>
              <p className="text-lg text-[#BBCCD7] leading-relaxed max-w-3xl">
                {project.overview}
              </p>
            </div>

            {/* Main Hero Visual Image */}
            <div className="w-full h-72 sm:h-96 rounded-2xl overflow-hidden border border-white/10 shadow-2xl">
              <img
                src={project.images.hero}
                alt={project.title}
                className="w-full h-full object-cover"
              />
            </div>

            {/* Deep Dive Grid: Challenge & Solution */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {project.challenge && (
                <div className="p-6 sm:p-8 rounded-2xl bg-white/[0.03] border border-white/10 space-y-3">
                  <div className="flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-rose-400">
                    <Target className="w-4 h-4" />
                    <span>The Challenge</span>
                  </div>
                  <p className="text-sm sm:text-base text-[#BBCCD7] leading-relaxed">
                    {project.challenge}
                  </p>
                </div>
              )}

              {project.solution && (
                <div className="p-6 sm:p-8 rounded-2xl bg-white/[0.03] border border-white/10 space-y-3">
                  <div className="flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-emerald-400">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>The Solution</span>
                  </div>
                  <p className="text-sm sm:text-base text-[#BBCCD7] leading-relaxed">
                    {project.solution}
                  </p>
                </div>
              )}
            </div>

            {/* Gallery Grid */}
            {project.images.gallery.length > 0 && (
              <div className="space-y-4">
                <div className="flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-[#D7E2EA]/70">
                  <Layers className="w-4 h-4 text-[#7621B0]" />
                  <span>Visual Showcase & Artifacts</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {project.images.gallery.map((img, i) => (
                    <div
                      key={`gallery-${i}`}
                      className="h-44 sm:h-52 rounded-xl overflow-hidden border border-white/10 bg-black/40"
                    >
                      <img
                        src={img}
                        alt={`${project.title} screenshot ${i + 1}`}
                        className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Tech Stack Pills */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-widest text-[#D7E2EA]/70">
                Technologies & Tools Applied
              </h4>
              <div className="flex flex-wrap gap-2">
                {project.technologies.map((tech) => (
                  <span
                    key={tech}
                    className="px-3.5 py-1.5 rounded-full text-xs font-medium bg-white/5 border border-white/10 text-white"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            {/* Action Links & Footer Navigation */}
            <div className="pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center space-x-4 w-full sm:w-auto">
                {project.githubUrl && (
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white text-xs font-bold uppercase tracking-wider transition-colors"
                  >
                    <GitHubIcon className="w-4 h-4" />
                    <span>View Code</span>
                  </a>
                )}
                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-full cta-gradient-btn text-white text-xs font-bold uppercase tracking-wider shadow-lg hover:opacity-90 transition-opacity"
                  >
                    <ExternalLink className="w-4 h-4" />
                    <span>Live Showcase</span>
                  </a>
                )}
              </div>

              <button
                onClick={onSelectNext}
                className="group inline-flex items-center space-x-2 text-xs font-bold uppercase tracking-widest text-[#38bdf8] hover:text-white transition-colors"
              >
                <span>NEXT PROJECT</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
