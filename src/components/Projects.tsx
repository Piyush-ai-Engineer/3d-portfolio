import React, { useState } from 'react';
import { portfolioData } from '../data/portfolio';
import { ProjectCard } from './ProjectCard';
import { ProjectModal } from './ProjectModal';
import { Project } from '../types/portfolio';
import { Sparkles, ArrowRight } from 'lucide-react';

export const Projects: React.FC = () => {
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  const handleOpenModal = (project: Project) => {
    setSelectedProject(project);
  };

  const handleCloseModal = () => {
    setSelectedProject(null);
  };

  const handleSelectNext = () => {
    if (!selectedProject) return;
    const currentIndex = portfolioData.projects.findIndex((p) => p.id === selectedProject.id);
    const nextIndex = (currentIndex + 1) % portfolioData.projects.length;
    setSelectedProject(portfolioData.projects[nextIndex]);
  };

  return (
    <section
      id="work"
      className="relative z-10 w-full py-24 sm:py-32 md:py-36 bg-[#0C0C0C]/70 dark:bg-[#0C0C0C]/70 light:bg-[#FAFAFA]/75 text-[#D7E2EA] dark:text-[#D7E2EA] light:text-slate-900 overflow-visible transition-colors duration-500 backdrop-blur-sm"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 lg:px-12">
        {/* Section Title Header */}
        <div className="mb-14 sm:mb-24 flex flex-col md:flex-row md:items-end justify-between gap-4 sm:gap-6">
          <div>
            <div className="flex items-center space-x-2.5 mb-2 sm:mb-3 text-xs sm:text-sm font-bold uppercase tracking-widest text-[#B600A8] dark:text-[#38bdf8]">
              <Sparkles className="w-4 h-4" />
              <span>PORTFOLIO & CASE STUDIES</span>
            </div>
            <h2 className="text-4xl sm:text-6xl md:text-8xl lg:text-9xl font-black uppercase tracking-tightest leading-none hero-gradient-text select-none">
              SELECTED<br />WORK
            </h2>
          </div>

          <p className="max-w-md text-xs sm:text-sm md:text-base font-medium text-slate-600 dark:text-[#BBCCD7]/70 uppercase tracking-wide leading-relaxed">
            A curated selection of case studies — interaction design, 3D on the web, design systems, and creative front-end engineering.
          </p>
        </div>

        {/* Sticky Stacking Project Cards */}
        <div className="relative space-y-6 sm:space-y-12">
          {portfolioData.projects.map((project, index) => (
            <ProjectCard
              key={project.id}
              project={project}
              index={index}
              total={portfolioData.projects.length}
              onOpenModal={handleOpenModal}
            />
          ))}
        </div>

        {/* Bottom GitHub Archive Link */}
        <div className="mt-14 sm:mt-24 text-center">
          <a
            href={portfolioData.socialLinks.github || 'https://github.com/piyush-anj'}
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex items-center space-x-2.5 sm:space-x-3 px-6 sm:px-8 py-3.5 sm:py-4 rounded-full bg-slate-200 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-xs sm:text-sm font-bold uppercase tracking-widest text-slate-900 dark:text-white hover:border-[#7621B0] hover:bg-[#7621B0]/10 transition-all duration-300 shadow-md"
          >
            <span>EXPLORE MORE REPOSITORIES ON GITHUB</span>
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </a>
        </div>
      </div>

      {/* Case Study Modal */}
      <ProjectModal
        project={selectedProject}
        onClose={handleCloseModal}
        onSelectNext={handleSelectNext}
      />
    </section>
  );
};
