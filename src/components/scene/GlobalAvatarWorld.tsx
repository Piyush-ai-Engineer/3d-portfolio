import React, { useRef, useState, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { GlobalAvatarCamera } from './GlobalAvatarCamera';
import { GlobalAvatar3D } from './GlobalAvatar3D';
import { GlobalAvatarLights } from './GlobalAvatarLights';

export const GlobalAvatarWorld: React.FC = () => {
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
  useEffect(() => {
    let animId: number;
    const loop = () => {
      if (!isDragging.current && dragRotationY.current !== 0) {
        const next = dragRotationY.current * 0.88;
        if (Math.abs(next) < 0.002) {
          dragRotationY.current = 0;
        } else {
          dragRotationY.current = next;
          animId = requestAnimationFrame(loop);
        }
      }
    };

    // We start the loop whenever the pointer is released
    // If it's not dragging and there's rotation to settle, it will animate.
    const startLoop = () => {
      if (!isDragging.current && dragRotationY.current !== 0) {
        animId = requestAnimationFrame(loop);
      }
    };

    window.addEventListener('mouseup', startLoop);
    window.addEventListener('touchend', startLoop);

    return () => {
      window.removeEventListener('mouseup', startLoop);
      window.removeEventListener('touchend', startLoop);
      cancelAnimationFrame(animId);
    };
  }, []);

  // Mouse Drag Handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    isDragging.current = true;
    dragStartX.current = e.clientX;
    startRotation.current = dragRotationY.current;
  };

  const handleMouseMoveEvent = (e: React.MouseEvent) => {
    if (!isDragging.current) return;
    const deltaX = (e.clientX - dragStartX.current) * 0.008;
    const newRot = Math.max(-0.85, Math.min(0.85, startRotation.current + deltaX));
    dragRotationY.current = newRot;
  };

  const handleMouseUp = () => {
    isDragging.current = false;
  };

  // Touch Drag Handlers (Mobile & Tablet)
  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 1) {
      isDragging.current = true;
      dragStartX.current = e.touches[0].clientX;
      startRotation.current = dragRotationY.current;
    }
  };

  const handleTouchMoveEvent = (e: React.TouchEvent) => {
    if (!isDragging.current || e.touches.length !== 1) return;
    const deltaX = (e.touches[0].clientX - dragStartX.current) * 0.008;
    const newRot = Math.max(-0.85, Math.min(0.85, startRotation.current + deltaX));
    dragRotationY.current = newRot;
  };

  const handleTouchEnd = () => {
    isDragging.current = false;
  };

  return (
    <div
      aria-hidden="true"
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMoveEvent}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMoveEvent}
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
