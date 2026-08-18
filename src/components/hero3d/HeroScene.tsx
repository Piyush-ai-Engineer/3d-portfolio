import React, { useRef, useState, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { CameraRig } from './CameraRig';
import { HeroLights } from './HeroLights';
import { HeroParticles } from './HeroParticles';
import { AvatarModel } from './AvatarModel';

interface HeroSceneProps {
  scrollProgress: number;
}

export const HeroScene: React.FC<HeroSceneProps> = ({ scrollProgress }) => {
  const [mouse, setMouse] = useState({ x: 0, y: 0 });
  const [dragRotationY, setDragRotationY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const dragStartX = useRef(0);
  const startRotation = useRef(0);
  const containerRef = useRef<HTMLDivElement>(null);

  // Mouse coordinate tracking
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const x = (e.clientX / window.innerWidth) * 2 - 1;
      const y = (e.clientY / window.innerHeight) * 2 - 1;
      setMouse({ x, y });
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  // Spring Return on Drag Release
  useEffect(() => {
    if (!isDragging && dragRotationY !== 0) {
      let animId: number;
      const springBack = () => {
        setDragRotationY((prev) => {
          const next = prev * 0.90;
          if (Math.abs(next) < 0.002) return 0;
          animId = requestAnimationFrame(springBack);
          return next;
        });
      };
      animId = requestAnimationFrame(springBack);
      return () => cancelAnimationFrame(animId);
    }
  }, [isDragging]);

  // Drag Handlers (Horizontal 360 / ±45° turn with spring release)
  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    dragStartX.current = e.clientX;
    startRotation.current = dragRotationY;
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    const deltaX = (e.clientX - dragStartX.current) * 0.008;
    // Clamped drag rotation range (~±45 degrees = 0.785 rad, smoothly responsive)
    const newRot = THREE_CLAMP(startRotation.current + deltaX, -0.85, 0.85);
    setDragRotationY(newRot);
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  return (
    <div
      ref={containerRef}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      data-cursor="canvas"
      className="relative w-full h-full flex items-center justify-center select-none cursor-grab active:cursor-grabbing"
    >
      <Canvas
        camera={{ position: [0, 0, 4.0], fov: 46 }}
        dpr={[1, 1.5]}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        className="w-full h-full"
      >
        {/* Virtual Cinematographer Camera Rig */}
        <CameraRig scrollProgress={scrollProgress} mouse={mouse} />

        {/* Dynamic Studio Lighting System */}
        <HeroLights mouse={mouse} />

        <React.Suspense fallback={null}>
          {/* 3D Avatar with Biomechanics & 360 Drag Spring */}
          <AvatarModel
            mouse={mouse}
            scrollProgress={scrollProgress}
            dragRotationY={dragRotationY}
          />

          {/* Layered Floating 3D Ambient Dust Particles */}
          <HeroParticles mouse={mouse} scrollProgress={scrollProgress} />
        </React.Suspense>
      </Canvas>
    </div>
  );
};

function THREE_CLAMP(val: number, min: number, max: number) {
  return Math.max(min, Math.min(max, val));
}
