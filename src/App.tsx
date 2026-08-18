import React from 'react';
import { ThemeProvider } from './context/ThemeContext';
import { CustomCursor } from './components/CustomCursor';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { Marquee } from './components/Marquee';
import { About } from './components/About';
import { Expertise } from './components/Expertise';
import { Projects } from './components/Projects';
import { Contact } from './components/Contact';
import { Footer } from './components/Footer';
import { Chatbot } from './components/Chatbot';
import { GlobalAvatarWorld } from './components/scene/GlobalAvatarWorld';
import { useSmoothScroll } from './hooks/useSmoothScroll';

const AppContent: React.FC = () => {
  // Smooth momentum scrolling (Lenis + GSAP ScrollTrigger)
  useSmoothScroll();

  return (
    <div className="relative min-h-screen bg-[#0C0C0C] dark:bg-[#0C0C0C] light:bg-[#FAFAFA] text-[#D7E2EA] dark:text-[#D7E2EA] light:text-[#0F172A] selection:bg-[#7621B0] selection:text-white transition-colors duration-500 overflow-x-clip">
      {/* Persistent Transparent 3D Avatar World (Never unmounts, travels across entire site) */}
      <GlobalAvatarWorld />

      {/* Interactive Smooth Follower Cursor (Desktop) */}
      <CustomCursor />

      {/* Global Floating Navigation */}
      <Navbar />

      {/* Main Content Sections */}
      <main className="relative w-full z-20 overflow-x-clip pointer-events-auto">
        <Hero />
        <Marquee />
        <About />
        <Expertise />
        <Projects />
        <Contact />
      </main>

      {/* Minimal Footer */}
      <Footer />

      {/* Interactive AI Assistant Chatbot */}
      <Chatbot />
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  );
};

export default App;
