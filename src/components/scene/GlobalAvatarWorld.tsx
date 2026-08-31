import React, { useRef, useState, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { GlobalAvatarCamera } from './GlobalAvatarCamera';
import { GlobalAvatar3D } from './GlobalAvatar3D';
import { GlobalAvatarLights } from './GlobalAvatarLights';

export const GlobalAvatarWorld: React.FC = () => {
  // Optimization: Use refs for high-frequency events to avoid React re-renders in the r3f tree
  const mouse = useRef({ x: 0, y: 0 });
  const scrollProgress = useRef(0);
  const dragRotationY = useRef(0);
  const isDragging = useRef(false);

  const [isMobile, setIsMobile] = useState(false);
  const dragStartX = useRef(0);
  const startRotation = useRef(0);

  // Detect mobile device
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile, { passive: true });
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Global Page Scroll Tracker (0.0 to 1.0)
  useEffect(() => {
    const handleScroll = () => {
      const totalScroll = document.documentElement.scrollHeight - window.innerHeight;
      if (totalScroll > 0) {
        scrollProgress.current = window.scrollY / totalScroll;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Global Mouse Coordinate Tracker (Fine pointer devices only)
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const x = (e.clientX / window.innerWidth) * 2 - 1;
      const y = (e.clientY / window.innerHeight) * 2 - 1;
      mouse.current = { x, y };
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  // Smooth Spring Return on Drag Release
  const triggerSpringBack = () => {
    let animId: number;
    const springBack = () => {
      if (!isDragging.current && Math.abs(dragRotationY.current) > 0.002) {
        dragRotationY.current = dragRotationY.current * 0.88;
        animId = requestAnimationFrame(springBack);
      } else if (!isDragging.current) {
        dragRotationY.current = 0;
      }
    };
    animId = requestAnimationFrame(springBack);
  };

  // Mouse Drag Handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    isDragging.current = true;
    dragStartX.current = e.clientX;
    startRotation.current = dragRotationY.current;
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging.current) return;
    const deltaX = (e.clientX - dragStartX.current) * 0.008;
    const newRot = Math.max(-0.85, Math.min(0.85, startRotation.current + deltaX));
    dragRotationY.current = newRot;
  };

  const handleMouseUp = () => {
    if (isDragging.current) {
      isDragging.current = false;
      triggerSpringBack();
    }
  };

  // Touch Drag Handlers (Mobile & Tablet)
  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 1) {
      isDragging.current = true;
      dragStartX.current = e.touches[0].clientX;
      startRotation.current = dragRotationY.current;
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging.current || e.touches.length !== 1) return;
    const deltaX = (e.touches[0].clientX - dragStartX.current) * 0.008;
    const newRot = Math.max(-0.85, Math.min(0.85, startRotation.current + deltaX));
    dragRotationY.current = newRot;
  };

  const handleTouchEnd = () => {
    if (isDragging.current) {
      isDragging.current = false;
      triggerSpringBack();
    }
  };

  return (
    <div
      aria-hidden="true"
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      className="fixed inset-0 w-full h-full pointer-events-none z-10 overflow-hidden"
    >
      <Canvas
        camera={{ position: [0.0, 0.0, isMobile ? 5.2 : 4.2], fov: isMobile ? 50 : 46 }}
        dpr={isMobile ? [1, 1.25] : [1, 1.5]}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance',
        }}
        className="w-full h-full"
      >
        {/* Continuous Multi-Section Camera Controller */}
        <GlobalAvatarCamera scrollProgress={scrollProgress} mouse={mouse} />

        {/* Studio Lighting & Ambient Dust */}
        <GlobalAvatarLights mouse={mouse} scrollProgress={scrollProgress} />

        <React.Suspense fallback={null}>
          {/* Single Persistent 3D Avatar Character */}
          <GlobalAvatar3D
            mouse={mouse}
            scrollProgress={scrollProgress}
            dragRotationY={dragRotationY}
          />
        </React.Suspense>
      </Canvas>
    </div>
  );
};
