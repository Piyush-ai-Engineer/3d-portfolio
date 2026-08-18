import React, { useRef, useMemo, useState, useEffect } from 'react';
import { Canvas, useFrame, useLoader } from '@react-three/fiber';
import { Float, Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { useTheme } from '../context/ThemeContext';
import darkFullBodyUrl from '../assets/piyush-fullbody-dark.jpg';
import lightFullBodyUrl from '../assets/piyush-fullbody-light.jpg';

// ==========================================
// 1. CINEMATIC SHADER MATERIAL
// ==========================================
const CinematicAvatarShader = {
  uniforms: {
    uTexture: { value: null as THREE.Texture | null },
    uMouse: { value: new THREE.Vector2(0, 0) },
    uTime: { value: 0 },
    uIsDark: { value: 1.0 },
    uEntrance: { value: 0.0 },
    uSection: { value: 0.0 },
    uBgDark: { value: new THREE.Color('#0C0C0C') },
    uBgLight: { value: new THREE.Color('#FAFAFA') },
  },
  vertexShader: `
    uniform float uEntrance;
    varying vec2 vUv;
    varying vec3 vNormal;
    varying vec3 vPosition;

    void main() {
      vUv = uv;
      vNormal = normalize(normalMatrix * normal);
      
      // Entrance ease curve
      vec3 pos = position;
      pos.y += (1.0 - uEntrance) * -0.6;
      pos.z += (1.0 - uEntrance) * -0.4;
      
      vPosition = pos;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
    }
  `,
  fragmentShader: `
    uniform sampler2D uTexture;
    uniform vec2 uMouse;
    uniform float uTime;
    uniform float uIsDark;
    uniform float uEntrance;
    uniform float uSection;
    uniform vec3 uBgDark;
    uniform vec3 uBgLight;
    
    varying vec2 vUv;
    varying vec3 vNormal;
    varying vec3 vPosition;

    void main() {
      vec4 texColor = texture2D(uTexture, vUv);
      
      // 1. Organic Alpha Boundary Mask (Zero sharp rectangular borders)
      float distFromCenter = length((vUv - vec2(0.5, 0.5)) * vec2(1.15, 0.96));
      float outerMask = smoothstep(0.49, 0.34, distFromCenter);
      float sideMask = smoothstep(0.015, 0.14, vUv.x) * smoothstep(0.985, 0.86, vUv.x);
      float topMask = smoothstep(0.99, 0.94, vUv.y);
      float bottomMask = smoothstep(0.005, 0.07, vUv.y);
      
      float alpha = outerMask * sideMask * topMask * bottomMask * uEntrance;
      
      if (alpha <= 0.01) {
        discard;
      }
      
      // 2. Dynamic 3D Studio Lighting
      vec3 keyLightDir = normalize(vec3(1.5 + uMouse.x * 1.5, 2.5 - uMouse.y * 1.2, 3.0));
      float diff = max(dot(vNormal, keyLightDir), 0.0);
      
      // Specular sheen on sunglasses & hair
      vec3 viewDir = normalize(-vPosition);
      vec3 reflectDir = reflect(-keyLightDir, vNormal);
      float spec = pow(max(dot(viewDir, reflectDir), 0.0), 32.0) * 0.25;
      
      if (uIsDark > 0.5) {
        // Dark Mode: Color match with exact site background #0C0C0C
        float brightness = max(texColor.r, max(texColor.g, texColor.b));
        vec3 blended = mix(uBgDark, texColor.rgb, smoothstep(0.03, 0.18, brightness));
        
        // Subtle Rim Lighting (Purple on Left, Cyan on Right)
        float rim = 1.0 - max(dot(normalize(-vPosition), vNormal), 0.0);
        rim = smoothstep(0.45, 0.85, rim) * 0.25;
        vec3 rimColor = vec3(rim * 0.7, 0.0, rim * 1.1);
        
        // Final pixel color
        vec3 finalColor = blended * (0.92 + diff * 0.16) + vec3(spec) + rimColor;
        gl_FragColor = vec4(finalColor, alpha);
      } else {
        // Light Mode: Color match with #FAFAFA
        float whiteness = (texColor.r + texColor.g + texColor.b) / 3.0;
        vec3 blended = mix(texColor.rgb, uBgLight, smoothstep(0.88, 0.99, whiteness));
        vec3 finalColor = blended * (0.95 + diff * 0.12) + vec3(spec * 0.5);
        gl_FragColor = vec4(finalColor, alpha);
      }
    }
  `,
};

// ==========================================
// 2. CINEMATIC CAMERA CONTROLLER (Virtual Cinematographer)
// ==========================================
interface CameraRigProps {
  scrollProgress: number;
  mouse: { x: number; y: number };
}

const CinematicCameraRig: React.FC<CameraRigProps> = ({ scrollProgress, mouse }) => {
  const reducedMotion = useReducedMotion();
  const currentPos = useRef(new THREE.Vector3(0, 0, 4.0));
  const currentLookAt = useRef(new THREE.Vector3(0, 0, 0));

  useFrame(({ camera }) => {
    if (reducedMotion) {
      camera.position.set(0, 0, 4.0);
      camera.lookAt(0, 0, 0);
      return;
    }

    // Storytelling camera path through 5 acts:
    // 0.00 - 0.20: Section 1 (Hero) - Wide balanced portrait
    // 0.20 - 0.45: Section 2 (About) - Intimate zoom on right side of story text
    // 0.45 - 0.68: Section 3 (Expertise) - Slight shift to left, dynamic perspective
    // 0.68 - 0.88: Section 4 (Projects) - Receded right background anchor
    // 0.88 - 1.00: Section 5 (Contact) - Dramatic frontal close-up finale
    let targetX = 0;
    let targetY = 0;
    let targetZ = 4.0;
    let lookX = 0;
    let lookY = 0;

    const p = Math.min(Math.max(scrollProgress, 0), 1);

    if (p < 0.20) {
      // Hero: Centered / Slight offset
      const t = p / 0.20;
      targetX = THREE.MathUtils.lerp(0.0, 0.4, t);
      targetY = THREE.MathUtils.lerp(0.0, 0.05, t);
      targetZ = THREE.MathUtils.lerp(4.0, 3.5, t);
      lookX = THREE.MathUtils.lerp(0.0, 0.15, t);
    } else if (p < 0.45) {
      // About: Intimate zoom, avatar right-aligned
      const t = (p - 0.20) / 0.25;
      targetX = THREE.MathUtils.lerp(0.4, 0.75, t);
      targetY = THREE.MathUtils.lerp(0.05, 0.15, t);
      targetZ = THREE.MathUtils.lerp(3.5, 3.1, t);
      lookX = THREE.MathUtils.lerp(0.15, 0.35, t);
    } else if (p < 0.68) {
      // Expertise: Avatar shifts left, camera orbits slightly
      const t = (p - 0.45) / 0.23;
      targetX = THREE.MathUtils.lerp(0.75, -0.65, t);
      targetY = THREE.MathUtils.lerp(0.15, -0.05, t);
      targetZ = THREE.MathUtils.lerp(3.1, 3.7, t);
      lookX = THREE.MathUtils.lerp(0.35, -0.2, t);
    } else if (p < 0.88) {
      // Projects: Recedes to right background anchor
      const t = (p - 0.68) / 0.20;
      targetX = THREE.MathUtils.lerp(-0.65, 0.9, t);
      targetY = THREE.MathUtils.lerp(-0.05, 0.2, t);
      targetZ = THREE.MathUtils.lerp(3.7, 4.4, t);
      lookX = THREE.MathUtils.lerp(-0.2, 0.4, t);
    } else {
      // Contact: Dramatic frontal zoom-in
      const t = (p - 0.88) / 0.12;
      targetX = THREE.MathUtils.lerp(0.9, 0.0, t);
      targetY = THREE.MathUtils.lerp(0.2, 0.05, t);
      targetZ = THREE.MathUtils.lerp(4.4, 2.9, t);
      lookX = THREE.MathUtils.lerp(0.4, 0.0, t);
    }

    // Mouse camera parallax (Smooth subtle virtual cinematographer feel)
    const mouseParallaxX = mouse.x * 0.18;
    const mouseParallaxY = -mouse.y * 0.12;

    targetX += mouseParallaxX;
    targetY += mouseParallaxY;

    // Smooth camera damping
    currentPos.current.x = THREE.MathUtils.lerp(currentPos.current.x, targetX, 0.06);
    currentPos.current.y = THREE.MathUtils.lerp(currentPos.current.y, targetY, 0.06);
    currentPos.current.z = THREE.MathUtils.lerp(currentPos.current.z, targetZ, 0.06);

    currentLookAt.current.x = THREE.MathUtils.lerp(currentLookAt.current.x, lookX, 0.06);
    currentLookAt.current.y = THREE.MathUtils.lerp(currentLookAt.current.y, lookY, 0.06);

    camera.position.copy(currentPos.current);
    camera.lookAt(currentLookAt.current);
  });

  return null;
};

// ==========================================
// 3. AVATAR 3D CHARACTER WITH BIOMECHANICS
// ==========================================
interface AvatarSceneProps {
  mouse: { x: number; y: number };
  scrollProgress: number;
}

const AvatarCharacter3D: React.FC<AvatarSceneProps> = ({ mouse, scrollProgress }) => {
  const rootRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const shadowRef = useRef<THREE.Mesh>(null);
  const shaderMatRef = useRef<THREE.ShaderMaterial>(null);

  const [entranceProgress, setEntranceProgress] = useState(0);
  const reducedMotion = useReducedMotion();
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  // Load avatar textures
  const [darkTex, lightTex] = useLoader(THREE.TextureLoader, [
    darkFullBodyUrl,
    lightFullBodyUrl,
  ]);

  useMemo(() => {
    [darkTex, lightTex].forEach((tex) => {
      tex.generateMipmaps = true;
      tex.minFilter = THREE.LinearMipmapLinearFilter;
    });
  }, [darkTex, lightTex]);

  // Entrance animation (1.8s smooth cinematic ease)
  useEffect(() => {
    let start = performance.now();
    const duration = 1800;

    const animateEntrance = (time: number) => {
      const elapsed = time - start;
      const progress = Math.min(elapsed / duration, 1);
      // Cubic ease out
      const ease = 1 - Math.pow(1 - progress, 3);
      setEntranceProgress(ease);

      if (progress < 1) {
        requestAnimationFrame(animateEntrance);
      }
    };

    const animId = requestAnimationFrame(animateEntrance);
    return () => cancelAnimationFrame(animId);
  }, []);

  const shaderMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      vertexShader: CinematicAvatarShader.vertexShader,
      fragmentShader: CinematicAvatarShader.fragmentShader,
      uniforms: {
        uTexture: { value: isDark ? darkTex : lightTex },
        uMouse: { value: new THREE.Vector2(0, 0) },
        uTime: { value: 0 },
        uIsDark: { value: isDark ? 1.0 : 0.0 },
        uEntrance: { value: 0.0 },
        uSection: { value: 0.0 },
        uBgDark: { value: new THREE.Color('#0C0C0C') },
        uBgLight: { value: new THREE.Color('#FAFAFA') },
      },
      transparent: true,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
  }, [darkTex, lightTex, isDark]);

  useFrame((state) => {
    if (!rootRef.current || !headRef.current || !shaderMatRef.current) return;
    const time = state.clock.getElapsedTime();

    // Uniform updates
    shaderMatRef.current.uniforms.uTime.value = time;
    shaderMatRef.current.uniforms.uTexture.value = isDark ? darkTex : lightTex;
    shaderMatRef.current.uniforms.uIsDark.value = isDark ? 1.0 : 0.0;
    shaderMatRef.current.uniforms.uEntrance.value = entranceProgress;
    shaderMatRef.current.uniforms.uMouse.value.set(mouse.x, mouse.y);
    shaderMatRef.current.uniforms.uSection.value = scrollProgress;

    if (!reducedMotion) {
      // 1. Realistic Head & Eye Tracking (Max 12-14 degrees yaw, 8 degrees pitch)
      // Clamped to natural human range with smooth spring damping
      const maxHeadYaw = 0.22; // ~12.6 degrees
      const maxHeadPitch = 0.14; // ~8.0 degrees

      const targetHeadYaw = THREE.MathUtils.clamp(mouse.x * 0.35, -maxHeadYaw, maxHeadYaw);
      const targetHeadPitch = THREE.MathUtils.clamp(-mouse.y * 0.22, -maxHeadPitch, maxHeadPitch);

      headRef.current.rotation.y = THREE.MathUtils.lerp(
        headRef.current.rotation.y,
        targetHeadYaw,
        0.07
      );
      headRef.current.rotation.x = THREE.MathUtils.lerp(
        headRef.current.rotation.x,
        targetHeadPitch,
        0.07
      );

      // 2. Natural Biomechanics: Breathing, Weight Shifting, Micro-Sway
      const breath = Math.sin(time * 1.5) * 0.025;
      const breathScale = 1 + Math.sin(time * 1.5) * 0.006;
      const weightShiftX = Math.sin(time * 0.7) * 0.015;
      const weightShiftRotZ = Math.sin(time * 0.7) * 0.012;

      // 3. Scroll-Driven 3D Storytelling Kinematics
      // In Section 1 (Hero): Facing forward with subtle tilt
      // In Section 2 (About): Turns slightly towards left story text
      // In Section 3 (Expertise): Orbit rotation with spatial elements
      // In Section 4 (Projects): Side anchor pose
      // In Section 5 (Contact): Frontal welcoming focus
      const p = Math.min(Math.max(scrollProgress, 0), 1);
      let targetRotY = 0;
      let targetPosX = 0;
      let targetPosY = -0.2;
      let targetPosZ = 0;

      if (p < 0.20) {
        // Hero: Centered, shifts slightly as user scrolls down
        const t = p / 0.20;
        targetPosX = THREE.MathUtils.lerp(0.0, 0.3, t);
        targetRotY = THREE.MathUtils.lerp(0.0, -0.2, t);
      } else if (p < 0.45) {
        // About: Turns towards the left text, intimate engagement
        const t = (p - 0.20) / 0.25;
        targetPosX = THREE.MathUtils.lerp(0.3, 0.65, t);
        targetRotY = THREE.MathUtils.lerp(-0.2, -0.38, t);
        targetPosZ = THREE.MathUtils.lerp(0.0, 0.15, t);
      } else if (p < 0.68) {
        // Expertise: Avatar shifts to left, midground elements orbit
        const t = (p - 0.45) / 0.23;
        targetPosX = THREE.MathUtils.lerp(0.65, -0.55, t);
        targetRotY = THREE.MathUtils.lerp(-0.38, 0.35, t);
        targetPosZ = THREE.MathUtils.lerp(0.15, 0.1, t);
      } else if (p < 0.88) {
        // Projects: Anchored to the right background, observing projects
        const t = (p - 0.68) / 0.20;
        targetPosX = THREE.MathUtils.lerp(-0.55, 0.85, t);
        targetRotY = THREE.MathUtils.lerp(0.35, -0.25, t);
        targetPosZ = THREE.MathUtils.lerp(0.1, -0.2, t);
      } else {
        // Contact: Facing user directly, foreground focal point
        const t = (p - 0.88) / 0.12;
        targetPosX = THREE.MathUtils.lerp(0.85, 0.0, t);
        targetRotY = THREE.MathUtils.lerp(-0.25, 0.0, t);
        targetPosZ = THREE.MathUtils.lerp(-0.2, 0.25, t);
      }

      // Smooth interpolation for root group
      rootRef.current.position.x = THREE.MathUtils.lerp(
        rootRef.current.position.x,
        targetPosX + weightShiftX,
        0.07
      );
      rootRef.current.position.y = THREE.MathUtils.lerp(
        rootRef.current.position.y,
        targetPosY + breath,
        0.07
      );
      rootRef.current.position.z = THREE.MathUtils.lerp(
        rootRef.current.position.z,
        targetPosZ,
        0.07
      );

      rootRef.current.rotation.y = THREE.MathUtils.lerp(
        rootRef.current.rotation.y,
        targetRotY,
        0.07
      );
      rootRef.current.rotation.z = THREE.MathUtils.lerp(
        rootRef.current.rotation.z,
        weightShiftRotZ,
        0.07
      );

      rootRef.current.scale.set(breathScale, breathScale, 1.0);

      // Floor shadow tracks avatar X and Z
      if (shadowRef.current) {
        shadowRef.current.position.x = rootRef.current.position.x;
        shadowRef.current.position.z = rootRef.current.position.z;
      }
    }
  });

  return (
    <>
      <group ref={rootRef} position={[0, -0.2, 0]}>
        {/* Head & Neck Kinematic Pivot */}
        <group ref={headRef}>
          {/* Front Character Surface */}
          <mesh position={[0, 0.15, 0.02]}>
            <planeGeometry args={[2.3, 4.0, 32, 32]} />
            <primitive object={shaderMaterial} ref={shaderMatRef} attach="material" />
          </mesh>

          {/* Back Surface (Seamless 360 Turnaround) */}
          <mesh position={[0, 0.15, -0.02]} rotation={[0, Math.PI, 0]}>
            <planeGeometry args={[2.3, 4.0, 32, 32]} />
            <primitive object={shaderMaterial} attach="material" />
          </mesh>
        </group>
      </group>

      {/* Subtle Natural Floor Contact Shadow */}
      <mesh
        ref={shadowRef}
        position={[0, -1.92, 0]}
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
    </>
  );
};

// ==========================================
// 4. FLOATING SPATIAL 3D GEOMETRY & PARTICLES
// ==========================================
const CinematicAtmosphere: React.FC<{ scrollProgress: number; mouse: { x: number; y: number } }> = ({
  scrollProgress,
  mouse,
}) => {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const reducedMotion = useReducedMotion();

  const shape1Ref = useRef<THREE.Mesh>(null);
  const shape2Ref = useRef<THREE.Mesh>(null);
  const shape3Ref = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    if (reducedMotion) return;
    const time = clock.getElapsedTime();

    // Floating spatial elements appear dynamically around Section 3 (Expertise, ~0.45-0.68)
    const p = Math.min(Math.max(scrollProgress, 0), 1);
    const expertiseVisibility = THREE.MathUtils.smoothstep(p, 0.35, 0.52) * (1 - THREE.MathUtils.smoothstep(p, 0.65, 0.78));

    if (shape1Ref.current) {
      shape1Ref.current.rotation.x = time * 0.3;
      shape1Ref.current.rotation.y = time * 0.4;
      shape1Ref.current.scale.setScalar(expertiseVisibility * 0.9);
      shape1Ref.current.position.y = 0.6 + Math.sin(time * 1.2) * 0.15;
    }

    if (shape2Ref.current) {
      shape2Ref.current.rotation.x = -time * 0.25;
      shape2Ref.current.rotation.z = time * 0.35;
      shape2Ref.current.scale.setScalar(expertiseVisibility * 0.75);
      shape2Ref.current.position.y = -0.4 + Math.cos(time * 1.0) * 0.12;
    }

    if (shape3Ref.current) {
      shape3Ref.current.rotation.y = time * 0.2;
      shape3Ref.current.rotation.z = -time * 0.3;
      shape3Ref.current.scale.setScalar(expertiseVisibility * 0.65);
      shape3Ref.current.position.y = 0.2 + Math.sin(time * 0.9) * 0.1;
    }
  });

  // Calculate particle speed: Slows down significantly in Contact Section (>= 0.88)
  const isContact = scrollProgress >= 0.85;
  const particleSpeed = isContact ? 0.1 : 0.35;

  return (
    <group>
      {/* 3D Floating Wireframe Tech Shapes (Visible during Expertise) */}
      <mesh ref={shape1Ref} position={[1.4, 0.6, -0.8]}>
        <octahedronGeometry args={[0.35, 0]} />
        <meshStandardMaterial
          color={isDark ? '#B600A8' : '#38bdf8'}
          wireframe={true}
          transparent={true}
          opacity={isDark ? 0.6 : 0.4}
        />
      </mesh>

      <mesh ref={shape2Ref} position={[-1.5, -0.4, -0.6]}>
        <icosahedronGeometry args={[0.3, 0]} />
        <meshStandardMaterial
          color={isDark ? '#38bdf8' : '#7621B0'}
          wireframe={true}
          transparent={true}
          opacity={isDark ? 0.55 : 0.35}
        />
      </mesh>

      <mesh ref={shape3Ref} position={[1.2, -0.8, -0.5]}>
        <torusGeometry args={[0.25, 0.05, 12, 32]} />
        <meshStandardMaterial
          color={isDark ? '#7621B0' : '#B600A8'}
          wireframe={true}
          transparent={true}
          opacity={isDark ? 0.5 : 0.3}
        />
      </mesh>

      {/* Cinematic Instanced Ambient Dust Particles */}
      <Sparkles
        count={reducedMotion ? 20 : 65}
        scale={6.0}
        size={isDark ? 2.6 : 2.0}
        speed={particleSpeed}
        opacity={isDark ? (isContact ? 0.7 : 0.45) : (isContact ? 0.4 : 0.25)}
        color={isDark ? (isContact ? '#B600A8' : '#38bdf8') : '#7621B0'}
      />
    </group>
  );
};

// ==========================================
// 5. CINEMATIC 3D LIGHTING RIG
// ==========================================
const CinematicLighting: React.FC<{ scrollProgress: number; mouse: { x: number; y: number } }> = ({
  scrollProgress,
  mouse,
}) => {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  // Section 5 (Contact) lighting intensifies into a warm golden/magenta glow
  const isContact = scrollProgress >= 0.85;
  const keyIntensity = isContact ? (isDark ? 3.0 : 3.2) : (isDark ? 2.2 : 2.6);
  const rimIntensity = isContact ? 1.6 : 1.0;

  return (
    <>
      {/* Ambient Lighting */}
      <ambientLight intensity={isDark ? 0.9 : 1.3} />

      {/* Main Studio Key Light (Moves with cursor) */}
      <directionalLight
        position={[3 + mouse.x * 2.0, 4 - mouse.y * 1.5, 3.5]}
        intensity={keyIntensity}
        color={isContact ? '#FFF5EA' : '#FFF9F2'}
      />

      {/* Soft Cool Fill Light */}
      <directionalLight
        position={[-3, 2, 2.5]}
        intensity={isDark ? 1.2 : 1.5}
        color="#E0F2FE"
      />

      {/* Rim Backlight */}
      <directionalLight
        position={[0, 4, -3]}
        intensity={rimIntensity}
        color={isContact ? '#F472B6' : '#E2E8F0'}
      />
    </>
  );
};

// ==========================================
// 6. GLOBAL FIXED 3D WORLD CANVAS
// ==========================================
export const WorldCanvas3D: React.FC = () => {
  const [mouse, setMouse] = useState({ x: 0, y: 0 });
  const [scrollProgress, setScrollProgress] = useState(0);

  // Track global scroll smoothly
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

  // Track mouse coordinates across the window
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
        camera={{ position: [0, 0, 4.0], fov: 46 }}
        dpr={[1, 1.5]}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        className="w-full h-full"
      >
        {/* Cinematic Camera Choreographer */}
        <CinematicCameraRig scrollProgress={scrollProgress} mouse={mouse} />

        {/* Dynamic Studio Lighting */}
        <CinematicLighting scrollProgress={scrollProgress} mouse={mouse} />

        <React.Suspense fallback={null}>
          {/* Avatar with Biomechanics & Section Kinematics */}
          <AvatarCharacter3D mouse={mouse} scrollProgress={scrollProgress} />

          {/* Floating Spatial Objects & Atmospheric Particles */}
          <CinematicAtmosphere scrollProgress={scrollProgress} mouse={mouse} />
        </React.Suspense>
      </Canvas>
    </div>
  );
};
