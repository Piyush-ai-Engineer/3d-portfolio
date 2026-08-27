import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, ArrowUpRight } from 'lucide-react';
import { Magnetic } from './Magnetic';
import { portfolioData } from '../data/portfolio';

export const Navbar: React.FC = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('home');

  const sectionOffsets = useRef<{ id: string; offset: number }[]>([]);

  useEffect(() => {
    // ⚡ Bolt: Cache section offsets to prevent synchronous DOM layout calculations
    // (like reading `offsetTop`) inside the high-frequency scroll event listener.
    const calculateOffsets = () => {
      const sections = ['home', 'about', 'expertise', 'work', 'contact'];
      const offsets: { id: string; offset: number }[] = [];
      sections.forEach((id) => {
        const el = document.getElementById(id);
        if (el) {
          offsets.push({ id, offset: el.offsetTop });
        }
      });
      sectionOffsets.current = offsets;
    };

    // Calculate immediately and on layout changes
    calculateOffsets();
    window.addEventListener('resize', calculateOffsets, { passive: true });

    // Also use ResizeObserver to catch any DOM size changes after initial render
    const resizeObserver = new ResizeObserver(() => {
      calculateOffsets();
    });
    if (document.body) {
      resizeObserver.observe(document.body);
    }

    let ticking = false;
    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          setIsScrolled(window.scrollY > 30);

          // Detect active section based on cached scroll offset
          const scrollPos = window.scrollY + 250;
          for (let i = sectionOffsets.current.length - 1; i >= 0; i--) {
            if (sectionOffsets.current[i].offset <= scrollPos) {
              setActiveSection(sectionOffsets.current[i].id);
              break;
            }
          }
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => {
      window.removeEventListener('resize', calculateOffsets);
      window.removeEventListener('scroll', handleScroll);
      resizeObserver.disconnect();
    };
  }, []);

  const navLinks = [
    { label: 'HOME', href: '#home', id: 'home' },
    { label: 'ABOUT', href: '#about', id: 'about' },
    { label: 'EXPERTISE', href: '#expertise', id: 'expertise' },
    { label: 'PROJECTS', href: '#work', id: 'work' },
    { label: 'CONTACT', href: '#contact', id: 'contact' },
  ];

  const handleScrollTo = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    const target = document.querySelector(href);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <>
      <motion.header
        initial={{ y: -40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
          isScrolled
            ? 'py-3 bg-[#0C0C0C]/85 backdrop-blur-md border-b border-white/10 shadow-lg'
            : 'py-5 sm:py-6 bg-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 lg:px-12 flex items-center justify-between">
          {/* Brand Logo */}
          <Magnetic strength={0.2}>
            <a
              href="#home"
              onClick={(e) => handleScrollTo(e, '#home')}
              className="group flex items-center space-x-2 text-lg sm:text-xl md:text-2xl font-black tracking-tighter uppercase text-[#D7E2EA] focus:outline-none"
            >
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-white via-[#BBCCD7] to-[#7621B0] transition-all duration-300 group-hover:tracking-wider">
                {portfolioData.personal.name}
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-[#B600A8] animate-pulse" />
            </a>
          </Magnetic>

          {/* Desktop Navigation with Active Section Glow Indicator */}
          <nav className="hidden md:flex items-center space-x-6 lg:space-x-10">
            {navLinks.map((link) => {
              const isActive = activeSection === link.id;
              return (
                <Magnetic key={link.label} strength={0.25}>
                  <a
                    href={link.href}
                    onClick={(e) => handleScrollTo(e, link.href)}
                    className={`relative text-xs lg:text-sm font-medium tracking-widest uppercase py-1 interactive-link group focus:outline-none transition-colors duration-200 ${
                      isActive
                        ? 'text-white font-bold'
                        : 'text-[#D7E2EA]/75 hover:text-white'
                    }`}
                  >
                    <span className="relative z-10 flex items-center space-x-1.5">
                      {isActive && (
                        <motion.span
                          layoutId="activeDot"
                          className="w-1.5 h-1.5 rounded-full bg-[#B600A8] shadow-[0_0_8px_#B600A8]"
                          transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                        />
                      )}
                      <span>{link.label}</span>
                    </span>

                    {/* Underline bar */}
                    <span
                      className={`absolute bottom-0 left-0 h-[2px] bg-gradient-to-r from-[#B600A8] to-[#38bdf8] transition-all duration-300 ease-out ${
                        isActive ? 'w-full' : 'w-0 group-hover:w-full'
                      }`}
                    />
                  </a>
                </Magnetic>
              );
            })}
          </nav>

          {/* Right Action: Quick CTA & Mobile Menu */}
          <div className="flex items-center space-x-3 sm:space-x-4">
            <Magnetic strength={0.3} className="hidden sm:inline-block">
              <a
                href="#contact"
                onClick={(e) => handleScrollTo(e, '#contact')}
                className="relative inline-flex items-center space-x-1.5 px-5 py-2.5 rounded-full text-xs font-semibold uppercase tracking-wider text-white cta-gradient-btn hover:opacity-90 transition-all duration-200 shadow-[0_0_15px_rgba(182,0,168,0.35)] focus:outline-none"
              >
                <span>LET'S TALK</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </Magnetic>

            {/* Mobile Hamburger Toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle mobile menu"
              className="md:hidden p-2 rounded-lg text-[#D7E2EA] hover:bg-white/10 transition-colors focus:outline-none"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </motion.header>

      {/* Mobile Drawer Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className="fixed inset-0 z-30 pt-24 px-6 bg-[#0C0C0C]/98 backdrop-blur-xl md:hidden flex flex-col justify-between pb-10"
          >
            <div className="flex flex-col space-y-5">
              {navLinks.map((link, idx) => (
                <motion.a
                  key={link.label}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  href={link.href}
                  onClick={(e) => handleScrollTo(e, link.href)}
                  className={`text-2xl font-black uppercase tracking-tight py-2 border-b border-white/10 ${
                    activeSection === link.id ? 'text-[#B600A8]' : 'text-[#D7E2EA]'
                  }`}
                >
                  {link.label}
                </motion.a>
              ))}
            </div>

            <div className="space-y-4">
              <a
                href="#contact"
                onClick={(e) => handleScrollTo(e, '#contact')}
                className="w-full inline-flex items-center justify-center space-x-2 py-4 rounded-xl text-sm font-bold uppercase tracking-wider text-white cta-gradient-btn"
              >
                <span>LET'S TALK</span>
                <ArrowUpRight className="w-4 h-4" />
              </a>

              <p className="text-center text-xs text-slate-500 uppercase tracking-widest">
                {portfolioData.personal.location}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
