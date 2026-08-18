import React, { useRef, useMemo, useState } from 'react';
import { Canvas, useFrame, useLoader } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { useTheme } from '../context/ThemeContext';
import darkFullBodyUrl from '../assets/piyush-fullbody-dark.jpg';
import lightFullBodyUrl from '../assets/piyush-fullbody-light.jpg';
import darkBustUrl from '../assets/piyush-cartoon-dark.jpg';
import lightBustUrl from '../assets/piyush-cartoon-light.jpg';

interface AvatarSceneProps {
  mousePosition: { x: number; y: number };
  scrollProgress: number;
  isDragging: boolean;
  activePose: number;
}

// Clean Natural Studio Avatar Shader (Zero neon rings/auras, 100% background blend)
const NaturalStudioShader = {
  uniforms: {
    uTexture: { value: null as THREE.Texture | null },
    uMouse: { value: new THREE.Vector2(0, 0) },
    uTime: { value: 0 },
    uIsDark: { value: 1.0 },
    uBgDark: { value: new THREE.Color('#0C0C0C') },
    uBgLight: { value: new THREE.Color('#FAFAFA') },
  },
  vertexShader: `
    varying vec2 vUv;
    varying vec3 vNormal;
    varying vec3 vPosition;

    void main() {
      vUv = uv;
      vNormal = normalize(normalMatrix * normal);
      vPosition = position;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform sampler2D uTexture;
    uniform vec2 uMouse;
    uniform float uTime;
    uniform float uIsDark;
    uniform vec3 uBgDark;
    uniform vec3 uBgLight;
    
    varying vec2 vUv;
    varying vec3 vNormal;
    varying vec3 vPosition;

    void main() {
      vec4 texColor = texture2D(uTexture, vUv);
      
      // Clean soft border mask
      float distFromCenter = length((vUv - vec2(0.5, 0.5)) * vec2(1.15, 0.96));
      float outerMask = smoothstep(0.49, 0.35, distFromCenter);
      float sideMask = smoothstep(0.01, 0.12, vUv.x) * smoothstep(0.99, 0.88, vUv.x);
      float topMask = smoothstep(0.99, 0.94, vUv.y);
      float bottomMask = smoothstep(0.005, 0.06, vUv.y);
      
      float alpha = outerMask * sideMask * topMask * bottomMask;
      
      if (alpha <= 0.01) {
        discard;
      }
      
      // Natural studio key & fill lighting
      vec3 keyLightDir = normalize(vec3(1.5 + uMouse.x * 1.5, 2.5 - uMouse.y * 1.0, 3.0));
      float diff = max(dot(vNormal, keyLightDir), 0.0);
      
      if (uIsDark > 0.5) {
        // Dark theme: Natural blend into #0C0C0C
        float brightness = max(texColor.r, max(texColor.g, texColor.b));
        vec3 blended = mix(uBgDark, texColor.rgb, smoothstep(0.03, 0.16, brightness));
        gl_FragColor = vec4(blended * (0.92 + diff * 0.14), alpha);
      } else {
        // Light theme: Natural blend into #FAFAFA
        float whiteness = (texColor.r + texColor.g + texColor.b) / 3.0;
        vec3 blended = mix(texColor.rgb, uBgLight, smoothstep(0.88, 0.99, whiteness));
        gl_FragColor = vec4(blended * (0.95 + diff * 0.10), alpha);
      }
    }
  `,
};

const StudioAvatarCharacter: React.FC<AvatarSceneProps> = ({
  mousePosition,
  scrollProgress,
  isDragging,
  activePose,
}) => {
  const rootGroupRef = useRef<THREE.Group>(null);
  const upperBodyRef = useRef<THREE.Group>(null);
  const headGroupRef = useRef<THREE.Group>(null);
  const shadowMeshRef = useRef<THREE.Mesh>(null);
  const shaderMatRef = useRef<THREE.ShaderMaterial>(null);

  const reducedMotion = useReducedMotion();
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  // Load avatar textures
  const [darkFull, lightFull, darkBust, lightBust] = useLoader(THREE.TextureLoader, [
    darkFullBodyUrl,
    lightFullBodyUrl,
    darkBustUrl,
    lightBustUrl,
  ]);

  useMemo(() => {
    [darkFull, lightFull, darkBust, lightBust].forEach((tex) => {
      tex.generateMipmaps = true;
      tex.minFilter = THREE.LinearMipmapLinearFilter;
    });
  }, [darkFull, lightFull, darkBust, lightBust]);

  // Select texture based on active pose / zoom
  const currentTexture = useMemo(() => {
    if (activePose === 2) {
      return isDark ? darkBust : lightBust;
    }
    return isDark ? darkFull : lightFull;
  }, [activePose, isDark, darkFull, lightFull, darkBust, lightBust]);

  const shaderMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      vertexShader: NaturalStudioShader.vertexShader,
      fragmentShader: NaturalStudioShader.fragmentShader,
      uniforms: {
        uTexture: { value: currentTexture },
        uMouse: { value: new THREE.Vector2(0, 0) },
        uTime: { value: 0 },
        uIsDark: { value: isDark ? 1.0 : 0.0 },
        uBgDark: { value: new THREE.Color('#0C0C0C') },
        uBgLight: { value: new THREE.Color('#FAFAFA') },
      },
      transparent: true,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
  }, [currentTexture, isDark]);

  useFrame((state) => {
    if (!rootGroupRef.current || !upperBodyRef.current || !headGroupRef.current || !shaderMatRef.current)
      return;

    const time = state.clock.getElapsedTime();

    // Uniform updates
    shaderMatRef.current.uniforms.uTime.value = time;
    shaderMatRef.current.uniforms.uTexture.value = currentTexture;
    shaderMatRef.current.uniforms.uIsDark.value = isDark ? 1.0 : 0.0;
    shaderMatRef.current.uniforms.uMouse.value.set(mousePosition.x, mousePosition.y);

    if (!reducedMotion && !isDragging) {
      // 1. Mouse cursor tracking (Head & Upper body independent kinematic rotation)
      const mouseRotY = mousePosition.x * 0.32;
      const mouseRotX = -mousePosition.y * 0.18;

      // 2. Pose-dependent Kinematics & Scroll Motion
      // Pose 0: Natural Stand (facing slightly forward-left, breathing)
      // Pose 1: Attentive Focus (turned towards user's name on left, tilted head)
      // Pose 2: Zoomed Portait Mode (closer depth, engaging gaze)
      let targetRotY = mouseRotY;
      let targetRotX = mouseRotX;
      let targetPosZ = 0;
      let targetPosY = 0;
      let targetScale = 1.0;

      if (activePose === 0) {
        // Natural Hero Pose + Scroll turn
        targetRotY += -scrollProgress * 0.35 + Math.sin(scrollProgress * Math.PI) * 0.15;
        targetPosZ = Math.sin(scrollProgress * Math.PI) * 0.4 - scrollProgress * 0.2;
        targetPosY = -scrollProgress * 0.15;
      } else if (activePose === 1) {
        // Attentive / Conversational Pose (turned towards the left column content)
        targetRotY += -0.42 + mouseRotY * 0.5;
        targetRotX += 0.08;
        targetPosZ = 0.2;
        targetPosY = 0.05;
      } else if (activePose === 2) {
        // Close-up Portrait Pose
        targetRotY += mouseRotY * 0.8;
        targetPosZ = 0.65;
        targetPosY = 0.18;
        targetScale = 1.15;
      }

      // 3. Natural Breathing & Weight-Shifting Physics
      const breathY = Math.sin(time * 1.6) * 0.025;
      const breathChestScale = 1 + Math.sin(time * 1.6) * 0.006;
      const swayZ = Math.sin(time * 0.8) * 0.015;

      // Lerp root group (whole avatar)
      rootGroupRef.current.rotation.y = THREE.MathUtils.lerp(
        rootGroupRef.current.rotation.y,
        targetRotY,
        0.08
      );
      rootGroupRef.current.rotation.x = THREE.MathUtils.lerp(
        rootGroupRef.current.rotation.x,
        targetRotX * 0.5,
        0.08
      );
      rootGroupRef.current.rotation.z = THREE.MathUtils.lerp(
        rootGroupRef.current.rotation.z,
        swayZ,
        0.08
      );

      rootGroupRef.current.position.z = THREE.MathUtils.lerp(
        rootGroupRef.current.position.z,
        targetPosZ,
        0.08
      );
      rootGroupRef.current.position.y = THREE.MathUtils.lerp(
        rootGroupRef.current.position.y,
        targetPosY + breathY,
        0.08
      );
      rootGroupRef.current.scale.set(
        THREE.MathUtils.lerp(rootGroupRef.current.scale.x, targetScale * breathChestScale, 0.08),
        THREE.MathUtils.lerp(rootGroupRef.current.scale.y, targetScale * breathChestScale, 0.08),
        THREE.MathUtils.lerp(rootGroupRef.current.scale.z, targetScale, 0.08)
      );

      // Upper body & head secondary motion (realistic biomechanics)
      upperBodyRef.current.rotation.y = THREE.MathUtils.lerp(
        upperBodyRef.current.rotation.y,
        mouseRotY * 0.3,
        0.1
      );
      headGroupRef.current.rotation.y = THREE.MathUtils.lerp(
        headGroupRef.current.rotation.y,
        mouseRotY * 0.4,
        0.12
      );
      headGroupRef.current.rotation.x = THREE.MathUtils.lerp(
        headGroupRef.current.rotation.x,
        mouseRotX * 0.5,
        0.12
      );
    }
  });

  return (
    <group ref={rootGroupRef} position={[0, -0.2, 0]}>
      {/* Upper Body & Torso Group */}
      <group ref={upperBodyRef}>
        {/* Head & Neck Kinematic Pivot */}
        <group ref={headGroupRef}>
          {/* Front Avatar Surface */}
          <mesh position={[0, 0.15, 0.02]}>
            <planeGeometry args={[2.3, 4.0, 32, 32]} />
            <primitive object={shaderMaterial} ref={shaderMatRef} attach="material" />
          </mesh>

          {/* Back Surface (Seamless clean 360 rotation without artifacts) */}
          <mesh position={[0, 0.15, -0.02]} rotation={[0, Math.PI, 0]}>
            <planeGeometry args={[2.3, 4.0, 32, 32]} />
            <primitive object={shaderMaterial} attach="material" />
          </mesh>
        </group>
      </group>

      {/* Subtle Natural Floor Contact Shadow (No bright neon, pure soft ground contact) */}
      <mesh
        ref={shadowMeshRef}
        position={[0, -1.9, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <circleGeometry args={[0.9, 32]} />
        <meshBasicMaterial
          color={isDark ? '#000000' : '#CBD5E1'}
          transparent={true}
          opacity={isDark ? 0.45 : 0.25}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
};

export const PiyushAvatar3D: React.FC<{ scrollProgress: number }> = ({ scrollProgress }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [activePose, setActivePose] = useState(0); // 0: Stand, 1: Focus, 2: Close-up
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
    setIsDragging(false);
  };

  const togglePose = () => {
    setActivePose((prev) => (prev + 1) % 3);
  };

  const poseNames = ['Standing', 'Attentive', 'Close-up'];

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onMouseDown={() => setIsDragging(true)}
      onMouseUp={() => setIsDragging(false)}
      data-cursor="canvas"
      className="relative w-full h-[520px] sm:h-[620px] md:h-[720px] lg:h-[780px] flex items-center justify-center select-none cursor-grab active:cursor-grabbing"
    >
      {/* Minimal Interactive Pose Switcher & 360 Indicator */}
      <div className="absolute top-2 right-4 z-20 flex items-center space-x-2">
        <button
          onClick={togglePose}
          title="Click to switch avatar pose and motion"
          className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-[10px] sm:text-xs uppercase font-semibold tracking-wider bg-white/5 dark:bg-white/5 light:bg-slate-200/90 hover:bg-white/10 dark:hover:bg-white/10 light:hover:bg-slate-300 border border-white/10 dark:border-white/10 light:border-slate-300 text-slate-800 dark:text-[#D7E2EA] transition-all backdrop-blur-md cursor-pointer shadow-sm active:scale-95"
        >
          <span>Pose: <strong className="text-[#B600A8] dark:text-[#38bdf8]">{poseNames[activePose]}</strong></span>
          <span className="text-[10px]">✨</span>
        </button>

        <span className="hidden sm:inline-flex items-center px-2.5 py-1 rounded-full text-[10px] uppercase tracking-widest bg-black/30 dark:bg-black/30 light:bg-white/60 border border-white/5 text-slate-400 dark:text-slate-400 backdrop-blur-md pointer-events-none">
          🔄 360° Drag
        </span>
      </div>

      <Canvas
        camera={{ position: [0, 0, 4.0], fov: 46 }}
        dpr={[1, 2]}
        gl={{ antialias: true, alpha: true }}
        className="w-full h-full"
      >
        {/* Clean Natural Studio 3-Point Lighting */}
        <ambientLight intensity={isDark ? 1.0 : 1.3} />

        {/* Soft Warm Key Light */}
        <directionalLight
          position={[3, 4, 3.5]}
          intensity={isDark ? 2.2 : 2.5}
          color="#FFF9F2"
        />

        {/* Soft Cool Fill Light */}
        <directionalLight
          position={[-3, 2, 2.5]}
          intensity={isDark ? 1.4 : 1.6}
          color="#E0F2FE"
        />

        {/* Subtle Natural Backlight */}
        <directionalLight
          position={[0, 4, -3]}
          intensity={isDark ? 0.8 : 0.6}
          color="#F8FAFC"
        />

        {/* Orbit Controls for Free 360-degree Interactive Dragging */}
        <OrbitControls
          enableZoom={false}
          enablePan={false}
          rotateSpeed={0.8}
          dampingFactor={0.05}
        />

        <React.Suspense fallback={null}>
          <StudioAvatarCharacter
            mousePosition={mousePosition}
            scrollProgress={scrollProgress}
            isDragging={isDragging}
            activePose={activePose}
          />
        </React.Suspense>
      </Canvas>
    </div>
  );
};
