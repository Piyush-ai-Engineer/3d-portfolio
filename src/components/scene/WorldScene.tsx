import React, { useRef, useState, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { CinematicCamera } from './CinematicCamera';
import { Avatar3DScene } from './Avatar3DScene';
import { Atmosphere3D } from './Atmosphere3D';

export const WorldScene: React.FC = () => {
  const [mouse, setMouse] = useState({ x: 0, y: 0 });
  const [scrollProgress, setScrollProgress] = useState(0);

  // Global Scroll Tracker
  useEffect(() => {
    const handleScroll = () => {
      const totalScroll = document.documentElement.scrollHeight - window.innerHeight;
      if (totalScroll > 0) {
        setScrollProgress(window.scrollY / totalScroll);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Global Mouse Tracker
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const x = (e.clientX / window.innerWidth) * 2 - 1;
      const y = (e.clientY / window.innerHeight) * 2 - 1;
      setMouse({ x, y });
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 w-full h-full pointer-events-none z-0 overflow-hidden"
    >
      <Canvas
        camera={{ position: [0.5, 0.0, 4.2], fov: 46 }}
        dpr={[1, 1.5]}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance',
        }}
        className="w-full h-full"
      >
        {/* Continuous Cinematic 3D Camera Rig */}
        <CinematicCamera scrollProgress={scrollProgress} mouse={mouse} />

        {/* Dynamic Studio Lighting & Atmosphere */}
        <Atmosphere3D scrollProgress={scrollProgress} mouse={mouse} />

        <React.Suspense fallback={null}>
          {/* Main 3D Avatar Character */}
          <Avatar3DScene mouse={mouse} scrollProgress={scrollProgress} />
        </React.Suspense>
      </Canvas>
    </div>
  );
};
