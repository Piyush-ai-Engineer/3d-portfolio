import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useTheme } from '../../context/ThemeContext';
import { useReducedMotion } from '../../hooks/useReducedMotion';

interface HeroLightsProps {
  mouse: { x: number; y: number };
}

export const HeroLights: React.FC<HeroLightsProps> = ({ mouse }) => {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const reducedMotion = useReducedMotion();

  const keyLightRef = useRef<THREE.DirectionalLight>(null);

  useFrame(() => {
    if (keyLightRef.current && !reducedMotion) {
      keyLightRef.current.position.x = THREE.MathUtils.lerp(
        keyLightRef.current.position.x,
        2.5 + mouse.x * 1.5,
        0.05
      );
      keyLightRef.current.position.y = THREE.MathUtils.lerp(
        keyLightRef.current.position.y,
        3.5 - mouse.y * 1.0,
        0.05
      );
    }
  });

  return (
    <>
      {/* Soft Studio Ambient Light */}
      <ambientLight intensity={isDark ? 0.9 : 1.2} />

      {/* Main Studio Key Light (Illuminates Character Only) */}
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

      {/* Very Subtle Top Hair / Shoulder Contour Rim */}
      <directionalLight
        position={[0, 4.0, -1.5]}
        intensity={isDark ? 0.5 : 0.3}
        color="#E2E8F0"
      />
    </>
  );
};
