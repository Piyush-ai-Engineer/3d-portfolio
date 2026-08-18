import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Icosahedron, TorusKnot, Octahedron } from '@react-three/drei';
import * as THREE from 'three';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { useTheme } from '../context/ThemeContext';

const ShapesGroup: React.FC = () => {
  const torusRef = useRef<THREE.Mesh>(null);
  const icosaRef = useRef<THREE.Mesh>(null);
  const octaRef = useRef<THREE.Mesh>(null);
  const reducedMotion = useReducedMotion();
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  useFrame((state) => {
    if (reducedMotion) return;
    const t = state.clock.getElapsedTime();

    if (torusRef.current) {
      torusRef.current.rotation.x = t * 0.15;
      torusRef.current.rotation.y = t * 0.2;
    }
    if (icosaRef.current) {
      icosaRef.current.rotation.x = -t * 0.18;
      icosaRef.current.rotation.z = t * 0.12;
    }
    if (octaRef.current) {
      octaRef.current.rotation.y = t * 0.14;
      octaRef.current.rotation.z = -t * 0.16;
    }
  });

  return (
    <>
      <ambientLight intensity={isDark ? 0.6 : 1.0} />
      <directionalLight position={[4, 5, 2]} intensity={isDark ? 1.5 : 2.0} color="#BBCCD7" />
      <pointLight position={[-4, -2, 2]} intensity={2.5} color="#B600A8" distance={10} />
      <pointLight position={[4, 3, -2]} intensity={2.0} color="#38bdf8" distance={10} />

      {/* Floating Torus Knot on Top-Right */}
      <Float speed={1.8} rotationIntensity={0.6} floatIntensity={0.8}>
        <mesh ref={torusRef} position={[2.8, 1.2, -1]} scale={0.65}>
          <torusKnotGeometry args={[1, 0.28, 128, 32]} />
          <meshPhysicalMaterial
            color={isDark ? '#27272a' : '#cbd5e1'}
            emissive={isDark ? '#7621B0' : '#8b5cf6'}
            emissiveIntensity={0.4}
            roughness={0.2}
            metalness={0.85}
            clearcoat={0.9}
            wireframe={true}
          />
        </mesh>
      </Float>

      {/* Floating Icosahedron on Bottom-Left */}
      <Float speed={2.2} rotationIntensity={0.8} floatIntensity={1.0}>
        <mesh ref={icosaRef} position={[-2.9, -1.0, -1.5]} scale={0.75}>
          <icosahedronGeometry args={[1, 1]} />
          <meshPhysicalMaterial
            color={isDark ? '#18181b' : '#e2e8f0'}
            emissive={isDark ? '#B600A8' : '#ec4899'}
            emissiveIntensity={0.5}
            roughness={0.15}
            metalness={0.9}
            wireframe={false}
          />
        </mesh>
      </Float>

      {/* Floating Octahedron Central-Far */}
      <Float speed={1.5} rotationIntensity={0.5} floatIntensity={0.6}>
        <mesh ref={octaRef} position={[2.2, -1.6, -2]} scale={0.55}>
          <octahedronGeometry args={[1, 0]} />
          <meshStandardMaterial
            color="#38bdf8"
            emissive="#38bdf8"
            emissiveIntensity={0.6}
            wireframe={true}
          />
        </mesh>
      </Float>
    </>
  );
};

export const FloatingShapes3D: React.FC = () => {
  return (
    <div className="absolute inset-0 pointer-events-none opacity-40 dark:opacity-50 light:opacity-30 overflow-hidden z-0">
      <Canvas camera={{ position: [0, 0, 5], fov: 45 }} dpr={[1, 1.5]} gl={{ alpha: true }}>
        <ShapesGroup />
      </Canvas>
    </div>
  );
};
