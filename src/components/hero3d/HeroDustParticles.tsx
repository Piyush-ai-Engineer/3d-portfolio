import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useTheme } from '../../context/ThemeContext';

interface HeroDustParticlesProps {
  mouse: { x: number; y: number };
  scrollProgress: number;
}

export const HeroDustParticles: React.FC<HeroDustParticlesProps> = ({ mouse, scrollProgress }) => {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const reducedMotion = useReducedMotion();

  const midLayerRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (reducedMotion) return;
    const time = clock.getElapsedTime();

    if (midLayerRef.current) {
      midLayerRef.current.position.x = THREE.MathUtils.lerp(
        midLayerRef.current.position.x,
        mouse.x * 0.15,
        0.04
      );
      midLayerRef.current.position.y = THREE.MathUtils.lerp(
        midLayerRef.current.position.y,
        -mouse.y * 0.1 - scrollProgress * 0.6,
        0.04
      );
      midLayerRef.current.rotation.y = time * 0.03;
    }
  });

  return (
    <group ref={midLayerRef} position={[0, 0, -1.0]}>
      {/* Distant Subtle Cosmic Dust in Black Space */}
      <Sparkles
        count={reducedMotion ? 12 : 28}
        scale={6.5}
        size={isDark ? 1.6 : 1.2}
        speed={0.2}
        opacity={isDark ? 0.28 : 0.16}
        color={isDark ? '#CBD5E1' : '#64748B'}
      />
    </group>
  );
};
