import React, { useRef, useState, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { HeroCinematicCamera } from './HeroCinematicCamera';
import { HeroAvatar3D } from './HeroAvatar3D';
import { HeroStudioLights } from './HeroStudioLights';
import { HeroDustParticles } from './HeroDustParticles';

interface Hero3DCanvasProps {
  scrollProgress: number;
  mouse: { x: number; y: number };
}

export const Hero3DCanvas: React.FC<Hero3DCanvasProps> = ({ scrollProgress, mouse }) => {
  const [dragRotationY, setDragRotationY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const dragStartX = useRef(0);
  const startRotation = useRef(0);

  // Smooth Spring Return on Drag Release
  useEffect(() => {
    if (!isDragging && dragRotationY !== 0) {
      let animId: number;
      const springBack = () => {
        setDragRotationY((prev) => {
          const next = prev * 0.88;
          if (Math.abs(next) < 0.002) return 0;
          animId = requestAnimationFrame(springBack);
          return next;
        });
      };
      animId = requestAnimationFrame(springBack);
      return () => cancelAnimationFrame(animId);
    }
  }, [isDragging]);

  // Horizontal Drag Handlers (360° Drag)
  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    dragStartX.current = e.clientX;
    startRotation.current = dragRotationY;
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    const deltaX = (e.clientX - dragStartX.current) * 0.008;
    const newRot = Math.max(-0.85, Math.min(0.85, startRotation.current + deltaX));
    setDragRotationY(newRot);
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  return (
    <div
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      data-cursor="canvas"
      className="absolute inset-0 w-full h-full select-none cursor-grab active:cursor-grabbing pointer-events-auto"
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
        {/* 6-Stage Scroll Timeline Camera Controller */}
        <HeroCinematicCamera scrollProgress={scrollProgress} mouse={mouse} />

        {/* Studio Lighting System */}
        <HeroStudioLights mouse={mouse} />

        <React.Suspense fallback={null}>
          {/* Main 3D Avatar Character */}
          <HeroAvatar3D
            mouse={mouse}
            scrollProgress={scrollProgress}
            dragRotationY={dragRotationY}
          />

          {/* Distant Ambient Dust in Black Space */}
          <HeroDustParticles mouse={mouse} scrollProgress={scrollProgress} />
        </React.Suspense>
      </Canvas>
    </div>
  );
};
