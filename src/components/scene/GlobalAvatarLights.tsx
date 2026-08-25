import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { useTheme } from '../../context/ThemeContext';
import { useReducedMotion } from '../../hooks/useReducedMotion';

interface GlobalAvatarLightsProps {
  mouse: React.MutableRefObject<{ x: number; y: number }>;
  scrollProgress: React.MutableRefObject<number>;
}

export const GlobalAvatarLights: React.FC<GlobalAvatarLightsProps> = ({
  mouse,
  scrollProgress,
}) => {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const reducedMotion = useReducedMotion();

  const keyLightRef = useRef<THREE.DirectionalLight>(null);
  const particleGroupRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const time = clock.getElapsedTime();

    if (keyLightRef.current && !reducedMotion) {
      keyLightRef.current.position.x = THREE.MathUtils.lerp(
        keyLightRef.current.position.x,
        2.5 + mouse.current.x * 1.5,
        0.05
      );
      keyLightRef.current.position.y = THREE.MathUtils.lerp(
        keyLightRef.current.position.y,
        3.5 - mouse.current.y * 1.0,
        0.05
      );
    }

    if (particleGroupRef.current && !reducedMotion) {
      particleGroupRef.current.position.x = THREE.MathUtils.lerp(
        particleGroupRef.current.position.x,
        mouse.current.x * 0.15,
        0.04
      );
      particleGroupRef.current.position.y = THREE.MathUtils.lerp(
        particleGroupRef.current.position.y,
        -mouse.current.y * 0.1 - scrollProgress.current * 0.6,
        0.04
      );
      particleGroupRef.current.rotation.y = time * 0.02;
    }
  });

  return (
    <>
      {/* Studio Ambient Light */}
      <ambientLight intensity={isDark ? 0.9 : 1.2} />

      {/* Main Studio Key Light (Character Illumination Only) */}
      <directionalLight
        ref={keyLightRef}
        position={[2.5, 3.5, 3.0]}
        intensity={isDark ? 1.9 : 2.2}
        color="#FFFBF5"
      />

      {/* Soft Cool Fill Light */}
      <directionalLight
        position={[-2.5, 1.5, 2.0]}
        intensity={isDark ? 0.8 : 1.1}
        color="#F0F4F8"
      />

      {/* Subtle Contour Rim */}
      <directionalLight
        position={[0, 4.0, -1.5]}
        intensity={isDark ? 0.5 : 0.3}
        color="#E2E8F0"
      />

      {/* Distant Ambient Dust in Black Space */}
      <group ref={particleGroupRef} position={[0, 0, -1.0]}>
        <Sparkles
          count={reducedMotion ? 12 : 28}
          scale={6.5}
          size={isDark ? 1.6 : 1.2}
          speed={0.2}
          opacity={isDark ? 0.25 : 0.15}
          color={isDark ? '#CBD5E1' : '#64748B'}
        />
      </group>
    </>
  );
};
