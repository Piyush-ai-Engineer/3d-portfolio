import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, MeshDistortMaterial, Sphere, Torus, Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { useTheme } from '../context/ThemeContext';

interface AvatarSceneProps {
  mousePosition: { x: number; y: number };
}

const AvatarModel: React.FC<AvatarSceneProps> = ({ mousePosition }) => {
  const groupRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const haloRef = useRef<THREE.Mesh>(null);
  const reducedMotion = useReducedMotion();
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  // Mouse target rotation values
  const targetRotation = useRef({ x: 0, y: 0 });

  useFrame((state, delta) => {
    if (!groupRef.current) return;

    const time = state.clock.getElapsedTime();

    if (!reducedMotion) {
      // Calculate mouse target rotation with dampening
      targetRotation.current.y = mousePosition.x * 0.45; // Turn Left/Right
      targetRotation.current.x = -mousePosition.y * 0.35; // Turn Up/Down

      // Smooth lerp for head/bust group
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        targetRotation.current.y,
        0.06
      );
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        targetRotation.current.x,
        0.06
      );

      // Subtle breathing and floating
      groupRef.current.position.y = Math.sin(time * 1.5) * 0.08;

      // Subtle head nod/breathing
      if (headRef.current) {
        headRef.current.position.y = 0.5 + Math.sin(time * 2.2) * 0.02;
      }

      // Orbital kinetic rings
      if (ring1Ref.current) {
        ring1Ref.current.rotation.x = time * 0.3;
        ring1Ref.current.rotation.y = time * 0.4;
      }
      if (ring2Ref.current) {
        ring2Ref.current.rotation.x = -time * 0.25;
        ring2Ref.current.rotation.z = time * 0.35;
      }
      if (haloRef.current) {
        haloRef.current.rotation.z = time * 0.2;
      }
    }
  });

  // Color palette for stylized avatar
  const primaryMaterialProps = useMemo(() => {
    return {
      color: isDark ? '#BBCCD7' : '#475569',
      roughness: 0.15,
      metalness: 0.85,
      clearcoat: 1.0,
      clearcoatRoughness: 0.1,
      reflectivity: 0.9,
    };
  }, [isDark]);

  const iridescentMaterialProps = useMemo(() => {
    return {
      color: isDark ? '#7621B0' : '#8B5CF6',
      emissive: isDark ? '#B600A8' : '#6D28D9',
      emissiveIntensity: 0.35,
      roughness: 0.2,
      metalness: 0.9,
      wireframe: false,
    };
  }, [isDark]);

  return (
    <group ref={groupRef} position={[0, -0.2, 0]}>
      {/* Head / Face Stylized Sculpt Structure */}
      <group ref={headRef} position={[0, 0.5, 0]}>
        {/* Central Stylized Cranium & Face Form */}
        <Sphere args={[0.72, 64, 64]} position={[0, 0.1, 0]} scale={[0.85, 1.05, 0.9]}>
          <meshPhysicalMaterial
            {...primaryMaterialProps}
            color={isDark ? '#D7E2EA' : '#334155'}
            roughness={0.25}
            metalness={0.8}
            clearcoat={0.8}
          />
        </Sphere>

        {/* Visor / Eye Horizon Line */}
        <mesh position={[0, 0.15, 0.6]} scale={[0.95, 0.12, 0.25]}>
          <boxGeometry args={[0.9, 0.5, 0.6]} />
          <meshStandardMaterial
            color="#0C0C0C"
            emissive="#B600A8"
            emissiveIntensity={0.8}
            roughness={0.1}
            metalness={0.95}
          />
        </mesh>

        {/* Jawline & Chin Structure */}
        <mesh position={[0, -0.45, 0.15]} rotation={[-0.2, 0, 0]} scale={[0.65, 0.5, 0.65]}>
          <cylinderGeometry args={[0.55, 0.35, 0.8, 32]} />
          <meshPhysicalMaterial {...primaryMaterialProps} />
        </mesh>

        {/* Cheekbone & Temple Accents */}
        <mesh position={[-0.55, 0.05, 0.1]} rotation={[0, 0.3, 0.2]} scale={[0.15, 0.6, 0.5]}>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial {...iridescentMaterialProps} />
        </mesh>
        <mesh position={[0.55, 0.05, 0.1]} rotation={[0, -0.3, -0.2]} scale={[0.15, 0.6, 0.5]}>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial {...iridescentMaterialProps} />
        </mesh>

        {/* Floating Holographic Crown Element */}
        <Float speed={2} rotationIntensity={0.5} floatIntensity={0.4}>
          <mesh ref={haloRef} position={[0, 0.95, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.65, 0.02, 16, 64]} />
            <meshStandardMaterial
              color="#38bdf8"
              emissive="#38bdf8"
              emissiveIntensity={1.2}
              roughness={0.1}
            />
          </mesh>
        </Float>
      </group>

      {/* Neck Segment */}
      <mesh position={[0, -0.2, -0.05]} scale={[0.42, 0.7, 0.42]}>
        <cylinderGeometry args={[0.7, 0.85, 0.8, 32]} />
        <meshPhysicalMaterial {...primaryMaterialProps} roughness={0.3} metalness={0.85} />
      </mesh>

      {/* Upper Torso & Shoulders Architecture */}
      <mesh position={[0, -0.9, -0.1]} scale={[1.7, 0.75, 0.9]}>
        <boxGeometry args={[1.2, 0.8, 0.9]} />
        <meshPhysicalMaterial
          color={isDark ? '#141416' : '#E2E8F0'}
          roughness={0.2}
          metalness={0.9}
          clearcoat={0.6}
        />
      </mesh>

      {/* Collarbone / Chest Tech Plate */}
      <mesh position={[0, -0.65, 0.38]} scale={[0.9, 0.25, 0.1]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial
          color="#B600A8"
          emissive="#7621B0"
          emissiveIntensity={0.6}
          roughness={0.3}
        />
      </mesh>

      {/* Dynamic Floating Rings Surrounding the Avatar */}
      <mesh ref={ring1Ref} position={[0, 0.2, 0]}>
        <torusGeometry args={[1.45, 0.018, 16, 100]} />
        <meshStandardMaterial
          color="#B600A8"
          emissive="#B600A8"
          emissiveIntensity={0.8}
          roughness={0.2}
        />
      </mesh>

      <mesh ref={ring2Ref} position={[0, 0.2, 0]}>
        <torusGeometry args={[1.7, 0.015, 16, 100]} />
        <meshStandardMaterial
          color="#38bdf8"
          emissive="#38bdf8"
          emissiveIntensity={0.7}
          roughness={0.2}
        />
      </mesh>

      {/* Atmospheric Ambient Sparkles */}
      <Sparkles
        count={50}
        scale={4}
        size={2.5}
        speed={0.4}
        opacity={0.6}
        color={isDark ? '#BBCCD7' : '#7621B0'}
      />
    </group>
  );
};

export const Avatar3D: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [mousePosition, setMousePosition] = React.useState({ x: 0, y: 0 });
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const y = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    setMousePosition({ x, y });
  };

  const handleMouseLeave = () => {
    setMousePosition({ x: 0, y: 0 });
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      data-cursor="canvas"
      className="relative w-full h-[460px] sm:h-[540px] md:h-[620px] lg:h-[700px] flex items-center justify-center select-none"
    >
      {/* Background Soft Glow Radial Gradient */}
      <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
        <div className="w-[300px] sm:w-[420px] h-[300px] sm:h-[420px] rounded-full bg-gradient-to-tr from-[#7621B0]/25 via-[#B600A8]/20 to-[#38bdf8]/15 blur-[90px] dark:opacity-80 light:opacity-40" />
      </div>

      <Canvas
        camera={{ position: [0, 0.2, 3.6], fov: 42 }}
        dpr={[1, 2]}
        gl={{ antialias: true, alpha: true }}
        className="w-full h-full cursor-grab active:cursor-grabbing"
      >
        {/* Lights Setup */}
        <ambientLight intensity={isDark ? 0.8 : 1.2} />
        
        {/* Main Key Light */}
        <directionalLight position={[3, 4, 3]} intensity={isDark ? 2.2 : 2.8} color="#ffffff" />
        
        {/* Purple / Magenta Fill Light */}
        <pointLight position={[-3, 1, 2]} intensity={isDark ? 3.5 : 2.5} color="#B600A8" distance={8} />
        
        {/* Cyan Rim Light */}
        <pointLight position={[3, -1, -2]} intensity={isDark ? 3.0 : 2.0} color="#38bdf8" distance={8} />
        
        {/* Top Accent Light */}
        <spotLight
          position={[0, 5, 2]}
          intensity={1.5}
          angle={0.6}
          penumbra={0.8}
          color="#BBCCD7"
        />

        <AvatarModel mousePosition={mousePosition} />
      </Canvas>
    </div>
  );
};
