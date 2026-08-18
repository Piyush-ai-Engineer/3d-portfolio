import React, { useEffect, useState } from 'react';
import { motion, useSpring, useMotionValue } from 'framer-motion';
import { useReducedMotion } from '../hooks/useReducedMotion';

export const CustomCursor: React.FC = () => {
  const reducedMotion = useReducedMotion();
  const [isVisible, setIsVisible] = useState(false);
  const [cursorType, setCursorType] = useState<'default' | 'link' | 'button' | 'project' | 'canvas'>('default');
  const [isTouch, setIsTouch] = useState(false);

  const mouseX = useMotionValue(-100);
  const mouseY = useMotionValue(-100);

  // Smooth springs for cursor follower
  const springConfig = { damping: 28, stiffness: 350, mass: 0.5 };
  const smoothX = useSpring(mouseX, springConfig);
  const smoothY = useSpring(mouseY, springConfig);

  useEffect(() => {
    // Check if device has touch primary
    if (window.matchMedia('(hover: none) and (pointer: coarse)').matches) {
      setIsTouch(true);
      return;
    }

    const handleMouseMove = (e: MouseEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
      if (!isVisible) setIsVisible(true);
    };

    const handleMouseLeave = () => {
      setIsVisible(false);
    };

    const handleMouseEnter = () => {
      setIsVisible(true);
    };

    const handleElementHover = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;

      if (target.closest('[data-cursor="canvas"]')) {
        setCursorType('canvas');
      } else if (target.closest('[data-cursor="project"]') || target.closest('.project-card')) {
        setCursorType('project');
      } else if (target.closest('button') || target.closest('[role="button"]') || target.closest('.cta-gradient-btn')) {
        setCursorType('button');
      } else if (target.closest('a') || target.closest('.interactive-link')) {
        setCursorType('link');
      } else {
        setCursorType('default');
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mousemove', handleElementHover);
    document.body.addEventListener('mouseleave', handleMouseLeave);
    document.body.addEventListener('mouseenter', handleMouseEnter);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mousemove', handleElementHover);
      document.body.removeEventListener('mouseleave', handleMouseLeave);
      document.body.removeEventListener('mouseenter', handleMouseEnter);
    };
  }, [isVisible, mouseX, mouseY]);

  if (isTouch || reducedMotion || !isVisible) {
    return null;
  }

  const getVariant = () => {
    switch (cursorType) {
      case 'button':
        return {
          scale: 1.8,
          borderColor: '#B600A8',
          backgroundColor: 'rgba(182, 0, 168, 0.15)',
        };
      case 'link':
        return {
          scale: 1.5,
          borderColor: '#38bdf8',
          backgroundColor: 'rgba(56, 189, 248, 0.12)',
        };
      case 'project':
        return {
          scale: 2.2,
          borderColor: '#7621B0',
          backgroundColor: 'rgba(118, 33, 176, 0.2)',
        };
      case 'canvas':
        return {
          scale: 1.6,
          borderColor: '#BBCCD7',
          backgroundColor: 'rgba(187, 204, 215, 0.1)',
        };
      default:
        return {
          scale: 1,
          borderColor: 'rgba(215, 226, 234, 0.45)',
          backgroundColor: 'transparent',
        };
    }
  };

  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
      {/* Inner precise dot */}
      <motion.div
        className="fixed top-0 left-0 w-2 h-2 -ml-1 -mt-1 rounded-full bg-[#D7E2EA] dark:bg-white shadow-[0_0_8px_rgba(255,255,255,0.8)]"
        style={{
          x: mouseX,
          y: mouseY,
        }}
      />

      {/* Smooth outer follower ring */}
      <motion.div
        className="fixed top-0 left-0 w-9 h-9 -ml-[18px] -mt-[18px] rounded-full border border-[#D7E2EA]/50 transition-colors duration-200"
        style={{
          x: smoothX,
          y: smoothY,
        }}
        animate={getVariant()}
        transition={{ duration: 0.15, ease: 'easeOut' }}
      >
        {cursorType === 'project' && (
          <span className="absolute inset-0 flex items-center justify-center text-[8px] uppercase tracking-widest font-bold text-white">
            View
          </span>
        )}
      </motion.div>
    </div>
  );
};
