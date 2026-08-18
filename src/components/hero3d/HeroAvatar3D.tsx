import React, { useRef, useMemo } from 'react';
import { useFrame, useLoader } from '@react-three/fiber';
import * as THREE from 'three';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useTheme } from '../../context/ThemeContext';
import darkFullBodyUrl from '../../assets/piyush-fullbody-dark.jpg';
import lightFullBodyUrl from '../../assets/piyush-fullbody-light.jpg';

interface HeroAvatar3DProps {
  mouse: { x: number; y: number };
  scrollProgress: number;
  dragRotationY: number;
}

const AvatarShader = {
  uniforms: {
    uTexture: { value: null as THREE.Texture | null },
    uMouse: { value: new THREE.Vector2(0, 0) },
    uTime: { value: 0 },
    uIsDark: { value: 1.0 },
    uScrollFade: { value: 1.0 },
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
    uniform float uScrollFade;
    uniform vec3 uBgDark;
    uniform vec3 uBgLight;
    
    varying vec2 vUv;
    varying vec3 vNormal;
    varying vec3 vPosition;

    void main() {
      vec4 texColor = texture2D(uTexture, vUv);
      
      // Precision organic mask - cuts out cleanly into exact #0C0C0C void
      float distFromCenter = length((vUv - vec2(0.5, 0.5)) * vec2(1.18, 0.98));
      float outerMask = smoothstep(0.495, 0.42, distFromCenter);
      float sideMask = smoothstep(0.01, 0.08, vUv.x) * smoothstep(0.99, 0.92, vUv.x);
      float topMask = smoothstep(0.995, 0.96, vUv.y);
      float bottomMask = smoothstep(0.005, 0.05, vUv.y);
      
      float alpha = outerMask * sideMask * topMask * bottomMask * uScrollFade;
      
      if (alpha <= 0.01) {
        discard;
      }
      
      // Subtle Studio Key Light (Character illumination only, zero background spill)
      vec3 keyLightDir = normalize(vec3(1.2 + uMouse.x * 1.0, 2.2 - uMouse.y * 0.8, 2.8));
      float diff = max(dot(vNormal, keyLightDir), 0.0);
      
      // Specular highlight on hair, glasses, shoes
      vec3 viewDir = normalize(-vPosition);
      vec3 reflectDir = reflect(-keyLightDir, vNormal);
      float spec = pow(max(dot(viewDir, reflectDir), 0.0), 28.0) * 0.16;
      
      if (uIsDark > 0.5) {
        float brightness = max(texColor.r, max(texColor.g, texColor.b));
        // Blends 100% into #0C0C0C
        vec3 blended = mix(uBgDark, texColor.rgb, smoothstep(0.02, 0.12, brightness));
        
        // Hairline contour rim highlight on silhouette only (NO HALO / NO BACKGROUND GLOW)
        float rim = 1.0 - max(dot(normalize(-vPosition), vNormal), 0.0);
        rim = pow(smoothstep(0.68, 0.98, rim), 2.0) * 0.10;
        vec3 rimAccent = vec3(rim * 0.4, rim * 0.15, rim * 0.6);
        
        gl_FragColor = vec4(blended * (0.94 + diff * 0.12) + vec3(spec) + rimAccent, alpha);
      } else {
        float whiteness = (texColor.r + texColor.g + texColor.b) / 3.0;
        vec3 blended = mix(texColor.rgb, uBgLight, smoothstep(0.90, 0.99, whiteness));
        gl_FragColor = vec4(blended * (0.96 + diff * 0.08) + vec3(spec * 0.25), alpha);
      }
    }
  `,
};

export const HeroAvatar3D: React.FC<HeroAvatar3DProps> = ({
  mouse,
  scrollProgress,
  dragRotationY,
}) => {
  const rootRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const torsoRef = useRef<THREE.Group>(null);
  const shadowRef = useRef<THREE.Mesh>(null);
  const shaderMatRef = useRef<THREE.ShaderMaterial>(null);

  const reducedMotion = useReducedMotion();
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const [darkTexture, lightTexture] = useLoader(THREE.TextureLoader, [
    darkFullBodyUrl,
    lightFullBodyUrl,
  ]);

  useMemo(() => {
    [darkTexture, lightTexture].forEach((tex) => {
      tex.generateMipmaps = true;
      tex.minFilter = THREE.LinearMipmapLinearFilter;
    });
  }, [darkTexture, lightTexture]);

  const shaderMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      vertexShader: AvatarShader.vertexShader,
      fragmentShader: AvatarShader.fragmentShader,
      uniforms: {
        uTexture: { value: isDark ? darkTexture : lightTexture },
        uMouse: { value: new THREE.Vector2(0, 0) },
        uTime: { value: 0 },
        uIsDark: { value: isDark ? 1.0 : 0.0 },
        uScrollFade: { value: 1.0 },
        uBgDark: { value: new THREE.Color('#0C0C0C') },
        uBgLight: { value: new THREE.Color('#FAFAFA') },
      },
      transparent: true,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
  }, [darkTexture, lightTexture, isDark]);

  useFrame((state) => {
    if (!rootRef.current || !headRef.current || !torsoRef.current || !shaderMatRef.current) return;
    const time = state.clock.getElapsedTime();

    const p = THREE.MathUtils.clamp(scrollProgress, 0, 1);
    // Smooth fade at the very end of the pinned hero timeline (90-100%)
    const scrollFade = 1.0 - THREE.MathUtils.smoothstep(p, 0.88, 1.0);

    shaderMatRef.current.uniforms.uTime.value = time;
    shaderMatRef.current.uniforms.uTexture.value = isDark ? darkTexture : lightTexture;
    shaderMatRef.current.uniforms.uIsDark.value = isDark ? 1.0 : 0.0;
    shaderMatRef.current.uniforms.uScrollFade.value = scrollFade;
    shaderMatRef.current.uniforms.uMouse.value.set(mouse.x, mouse.y);

    if (!reducedMotion) {
      // 1. Mouse Head Tracking (Clamped to 5–10 degrees: ~0.10 to 0.16 rad)
      const maxHeadYaw = 0.15; // ~8.6 deg
      const maxHeadPitch = 0.10; // ~5.7 deg

      const targetHeadYaw = THREE.MathUtils.clamp(mouse.x * 0.25, -maxHeadYaw, maxHeadYaw);
      const targetHeadPitch = THREE.MathUtils.clamp(-mouse.y * 0.18, -maxHeadPitch, maxHeadPitch);

      headRef.current.rotation.y = THREE.MathUtils.lerp(
        headRef.current.rotation.y,
        targetHeadYaw,
        0.08
      );
      headRef.current.rotation.x = THREE.MathUtils.lerp(
        headRef.current.rotation.x,
        targetHeadPitch,
        0.08
      );

      torsoRef.current.rotation.y = THREE.MathUtils.lerp(
        torsoRef.current.rotation.y,
        targetHeadYaw * 0.35,
        0.06
      );
      torsoRef.current.rotation.x = THREE.MathUtils.lerp(
        torsoRef.current.rotation.x,
        targetHeadPitch * 0.25,
        0.06
      );

      // 2. Procedural Biomechanics (Breathing, weight shift, subtle sway)
      const breath = Math.sin(time * 1.5) * 0.02;
      const breathScale = 1 + Math.sin(time * 1.5) * 0.004;
      const weightShiftX = Math.sin(time * 0.7) * 0.012;
      const swayRotZ = Math.sin(time * 0.7) * 0.01;

      // 3. 6-Stage Scroll Path for Avatar
      let targetPosX = 0.55;
      let targetPosY = -0.2;
      let targetPosZ = 0.0;
      let targetRotY = 0.0;

      if (p <= 0.10) {
        // Stage 1: Initial Hero Shot
        const t = p / 0.10;
        targetPosX = THREE.MathUtils.lerp(0.55, 0.65, t);
        targetRotY = THREE.MathUtils.lerp(0.0, -0.08, t);
      } else if (p <= 0.25) {
        // Stage 2: Camera Approach
        const t = (p - 0.10) / 0.15;
        targetPosX = THREE.MathUtils.lerp(0.65, 0.85, t);
        targetRotY = THREE.MathUtils.lerp(-0.08, -0.2, t);
        targetPosZ = THREE.MathUtils.lerp(0.0, 0.1, t);
      } else if (p <= 0.45) {
        // Stage 3: 3D Orbit
        const t = (p - 0.25) / 0.20;
        targetPosX = THREE.MathUtils.lerp(0.85, 0.3, t);
        targetRotY = THREE.MathUtils.lerp(-0.2, 0.35, t);
        targetPosZ = THREE.MathUtils.lerp(0.1, 0.15, t);
      } else if (p <= 0.65) {
        // Stage 4: Immersive Transition
        const t = (p - 0.45) / 0.20;
        targetPosX = THREE.MathUtils.lerp(0.3, -0.45, t);
        targetRotY = THREE.MathUtils.lerp(0.35, -0.3, t);
        targetPosZ = THREE.MathUtils.lerp(0.15, 0.05, t);
      } else if (p <= 0.85) {
        // Stage 5: Hero Transformation
        const t = (p - 0.65) / 0.20;
        targetPosX = THREE.MathUtils.lerp(-0.45, 0.65, t);
        targetRotY = THREE.MathUtils.lerp(-0.3, 0.15, t);
        targetPosZ = THREE.MathUtils.lerp(0.05, -0.2, t);
      } else {
        // Stage 6: Final Settle & Exit
        const t = (p - 0.85) / 0.15;
        targetPosX = THREE.MathUtils.lerp(0.65, 0.0, t);
        targetRotY = THREE.MathUtils.lerp(0.15, 0.0, t);
        targetPosZ = THREE.MathUtils.lerp(-0.2, 0.0, t);
      }

      rootRef.current.position.x = THREE.MathUtils.lerp(
        rootRef.current.position.x,
        targetPosX + weightShiftX,
        0.08
      );
      rootRef.current.position.y = THREE.MathUtils.lerp(
        rootRef.current.position.y,
        targetPosY + breath,
        0.08
      );
      rootRef.current.position.z = THREE.MathUtils.lerp(
        rootRef.current.position.z,
        targetPosZ,
        0.08
      );

      // Root rotation combines user 360 drag + scroll timeline rotation
      rootRef.current.rotation.y = THREE.MathUtils.lerp(
        rootRef.current.rotation.y,
        targetRotY + dragRotationY,
        0.08
      );
      rootRef.current.rotation.z = THREE.MathUtils.lerp(
        rootRef.current.rotation.z,
        swayRotZ,
        0.08
      );

      rootRef.current.scale.set(breathScale, breathScale, 1.0);

      if (shadowRef.current) {
        shadowRef.current.position.x = rootRef.current.position.x;
        shadowRef.current.position.z = rootRef.current.position.z;
        const mat = shadowRef.current.material as THREE.MeshBasicMaterial;
        if (mat) {
          mat.opacity = (isDark ? 0.35 : 0.2) * scrollFade;
        }
      }
    }
  });

  return (
    <>
      <group ref={rootRef} position={[0.55, -0.2, 0]}>
        <group ref={torsoRef}>
          <group ref={headRef}>
            {/* Front Surface */}
            <mesh position={[0, 0.15, 0.01]}>
              <planeGeometry args={[2.3, 4.0, 32, 32]} />
              <primitive object={shaderMaterial} ref={shaderMatRef} attach="material" />
            </mesh>

            {/* Back Surface (Seamless 360 Turnaround) */}
            <mesh position={[0, 0.15, -0.01]} rotation={[0, Math.PI, 0]}>
              <planeGeometry args={[2.3, 4.0, 32, 32]} />
              <primitive object={shaderMaterial} attach="material" />
            </mesh>
          </group>
        </group>
      </group>

      {/* Ground Contact Shadow */}
      <mesh
        ref={shadowRef}
        position={[0.55, -1.92, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <circleGeometry args={[0.85, 32]} />
        <meshBasicMaterial
          color={isDark ? '#000000' : '#CBD5E1'}
          transparent={true}
          opacity={isDark ? 0.35 : 0.2}
          side={THREE.DoubleSide}
        />
      </mesh>
    </>
  );
};
