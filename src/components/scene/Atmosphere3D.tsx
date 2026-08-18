import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useTheme } from '../../context/ThemeContext';

interface Atmosphere3DProps {
  scrollProgress: number;
  mouse: { x: number; y: number };
}

export const Atmosphere3D: React.FC<Atmosphere3DProps> = ({ scrollProgress, mouse }) => {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const reducedMotion = useReducedMotion();

  // Floating geometric wireframe elements for Section 3 (Expertise)
  const geom1Ref = useRef<THREE.Mesh>(null);
  const geom2Ref = useRef<THREE.Mesh>(null);
  const geom3Ref = useRef<THREE.Mesh>(null);

  // Dynamic Lighting Refs
  const keyLightRef = useRef<THREE.DirectionalLight>(null);

  useFrame(({ clock }) => {
    const time = clock.getElapsedTime();
    const p = THREE.MathUtils.clamp(scrollProgress, 0, 1);

    // Section 3 (Expertise: ~0.35 - 0.58) floating geometric shapes visibility
    const expertiseVisibility =
      THREE.MathUtils.smoothstep(p, 0.28, 0.42) * (1.0 - THREE.MathUtils.smoothstep(p, 0.55, 0.68));

    if (!reducedMotion) {
      if (geom1Ref.current) {
        geom1Ref.current.rotation.x = time * 0.35;
        geom1Ref.current.rotation.y = time * 0.45;
        geom1Ref.current.scale.setScalar(expertiseVisibility * 0.85);
        geom1Ref.current.position.y = 0.5 + Math.sin(time * 1.2) * 0.15;
      }

      if (geom2Ref.current) {
        geom2Ref.current.rotation.x = -time * 0.3;
        geom2Ref.current.rotation.z = time * 0.4;
        geom2Ref.current.scale.setScalar(expertiseVisibility * 0.7);
        geom2Ref.current.position.y = -0.5 + Math.cos(time * 1.0) * 0.12;
      }

      if (geom3Ref.current) {
        geom3Ref.current.rotation.y = time * 0.25;
        geom3Ref.current.rotation.z = -time * 0.35;
        geom3Ref.current.scale.setScalar(expertiseVisibility * 0.6);
        geom3Ref.current.position.y = 0.2 + Math.sin(time * 0.9) * 0.1;
      }

      if (keyLightRef.current) {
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
    }
  });

  return (
    <>
      {/* Studio Lighting - Character Illumination Only with Clean Black Void Falloff */}
      <ambientLight intensity={isDark ? 0.9 : 1.2} />

      <directionalLight
        ref={keyLightRef}
        position={[2.5, 3.5, 3.0]}
        intensity={isDark ? 1.9 : 2.2}
        color="#FFFBF5"
      />

      <directionalLight
        position={[-2.5, 1.5, 2.0]}
        intensity={isDark ? 0.8 : 1.1}
        color="#F0F4F8"
      />

      <directionalLight
        position={[0, 4.0, -1.5]}
        intensity={isDark ? 0.5 : 0.3}
        color="#E2E8F0"
      />

      {/* Floating 3D Geometric Tech Objects (Section 3: Expertise) */}
      <mesh ref={geom1Ref} position={[1.4, 0.5, -0.8]}>
        <octahedronGeometry args={[0.35, 0]} />
        <meshStandardMaterial
          color={isDark ? '#64748B' : '#94A3B8'}
          wireframe={true}
          transparent={true}
          opacity={isDark ? 0.4 : 0.3}
        />
      </mesh>

      <mesh ref={geom2Ref} position={[-1.6, -0.4, -0.6]}>
        <icosahedronGeometry args={[0.3, 0]} />
        <meshStandardMaterial
          color={isDark ? '#475569' : '#64748B'}
          wireframe={true}
          transparent={true}
          opacity={isDark ? 0.35 : 0.25}
        />
      </mesh>

      <mesh ref={geom3Ref} position={[1.3, -0.7, -0.5]}>
        <torusGeometry args={[0.25, 0.05, 12, 32]} />
        <meshStandardMaterial
          color={isDark ? '#64748B' : '#94A3B8'}
          wireframe={true}
          transparent={true}
          opacity={isDark ? 0.3 : 0.2}
        />
      </mesh>

      {/* Distant Subtle Particle Cloud */}
      <Sparkles
        count={reducedMotion ? 12 : 28}
        scale={6.5}
        size={isDark ? 1.6 : 1.2}
        speed={0.2}
        opacity={isDark ? 0.25 : 0.15}
        color={isDark ? '#CBD5E1' : '#64748B'}
      />
    </>
  );
};
