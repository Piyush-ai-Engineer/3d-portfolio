import React, { useRef, useMemo } from 'react';
import { useFrame, useLoader, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useTheme } from '../../context/ThemeContext';
import darkFullBodyUrl from '../../assets/piyush-fullbody-dark.jpg';
import lightFullBodyUrl from '../../assets/piyush-fullbody-light.jpg';

interface GlobalAvatar3DProps {
  mouse: React.MutableRefObject<{ x: number; y: number }>;
  scrollProgress: React.MutableRefObject<number>; // 0.0 to 1.0
  dragRotationY: React.MutableRefObject<number>;
}

const AvatarShader = {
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
      
      // Precision Vignette Alpha Mask
      float distFromCenter = length((vUv - vec2(0.5, 0.5)) * vec2(1.15, 0.96));
      float outerMask = smoothstep(0.495, 0.38, distFromCenter);
      float sideMask = smoothstep(0.01, 0.08, vUv.x) * smoothstep(0.99, 0.92, vUv.x);
      float topMask = smoothstep(0.995, 0.96, vUv.y);
      float bottomMask = smoothstep(0.005, 0.05, vUv.y);
      
      float vignetteAlpha = outerMask * sideMask * topMask * bottomMask;
      
      // Studio Key Light (Character illumination only)
      vec3 keyLightDir = normalize(vec3(1.2 + uMouse.x * 1.0, 2.2 - uMouse.y * 0.8, 2.8));
      float diff = max(dot(vNormal, keyLightDir), 0.0);
      
      // Specular Glint (Hair, sunglasses, shoes)
      vec3 viewDir = normalize(-vPosition);
      vec3 reflectDir = reflect(-keyLightDir, vNormal);
      float spec = pow(max(dot(viewDir, reflectDir), 0.0), 28.0) * 0.16;
      
      if (uIsDark > 0.5) {
        float brightness = max(texColor.r, max(texColor.g, texColor.b));
        // Discards texture background pixels into pure transparency
        float charCutoutAlpha = smoothstep(0.02, 0.14, brightness);
        float alpha = vignetteAlpha * charCutoutAlpha;
        
        if (alpha <= 0.01) {
          discard;
        }
        
        // Hairline contour rim highlight on silhouette only
        float rim = 1.0 - max(dot(normalize(-vPosition), vNormal), 0.0);
        rim = pow(smoothstep(0.68, 0.98, rim), 2.0) * 0.10;
        vec3 rimAccent = vec3(rim * 0.4, rim * 0.15, rim * 0.6);
        
        gl_FragColor = vec4(texColor.rgb * (0.95 + diff * 0.12) + vec3(spec) + rimAccent, alpha);
      } else {
        float whiteness = (texColor.r + texColor.g + texColor.b) / 3.0;
        float charCutoutAlpha = 1.0 - smoothstep(0.86, 0.98, whiteness);
        float alpha = vignetteAlpha * charCutoutAlpha;
        
        if (alpha <= 0.01) {
          discard;
        }
        
        gl_FragColor = vec4(texColor.rgb * (0.96 + diff * 0.08) + vec3(spec * 0.25), alpha);
      }
    }
  `,
};

export const GlobalAvatar3D: React.FC<GlobalAvatar3DProps> = ({
  mouse,
  scrollProgress,
  dragRotationY,
}) => {
  const rootRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const torsoRef = useRef<THREE.Group>(null);
  const shadowRef = useRef<THREE.Mesh>(null);
  const shaderMatRef = useRef<THREE.ShaderMaterial>(null);

  const { size } = useThree();
  const isMobile = size.width < 768;
  const isTablet = size.width >= 768 && size.width < 1024;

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

    shaderMatRef.current.uniforms.uTime.value = time;
    shaderMatRef.current.uniforms.uTexture.value = isDark ? darkTexture : lightTexture;
    shaderMatRef.current.uniforms.uIsDark.value = isDark ? 1.0 : 0.0;
    shaderMatRef.current.uniforms.uMouse.value.set(mouse.current.x, mouse.current.y);

    if (!reducedMotion) {
      // 1. Mouse Head Tracking (Only on desktop/fine pointers, clamped to 5–8 deg)
      if (!isMobile) {
        const maxHeadYaw = 0.14; // ~8.0 deg
        const maxHeadPitch = 0.09; // ~5.1 deg

        const targetHeadYaw = THREE.MathUtils.clamp(mouse.current.x * 0.22, -maxHeadYaw, maxHeadYaw);
        const targetHeadPitch = THREE.MathUtils.clamp(-mouse.current.y * 0.16, -maxHeadPitch, maxHeadPitch);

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
      } else {
        headRef.current.rotation.set(0, 0, 0);
        torsoRef.current.rotation.set(0, 0, 0);
      }

      // 2. Procedural Biomechanics (Breathing, subtle sway)
      const breath = Math.sin(time * 1.5) * (isMobile ? 0.012 : 0.02);
      const breathScale = 1 + Math.sin(time * 1.5) * 0.003;
      const weightShiftX = Math.sin(time * 0.7) * (isMobile ? 0.006 : 0.012);
      const swayRotZ = Math.sin(time * 0.7) * (isMobile ? 0.005 : 0.01);

      // 3. Responsive Multi-Section Scroll Choreography
      const p = THREE.MathUtils.clamp(scrollProgress.current, 0, 1);
      let targetPosX = 0.85;
      let targetPosY = -0.15;
      let targetPosZ = 0.0;
      let targetRotY = -0.06;
      let targetScale = 1.05;

      if (isMobile) {
        // MOBILE (< 768px) CHOREOGRAPHY:
        // Positioned cleanly without blocking mobile text
        if (p <= 0.20) {
          // Hero mobile: Positioned below title in spatial negative space
          const t = p / 0.20;
          targetPosX = THREE.MathUtils.lerp(0.0, 0.2, t);
          targetPosY = THREE.MathUtils.lerp(-0.45, -0.4, t);
          targetPosZ = THREE.MathUtils.lerp(-0.35, -0.6, t);
          targetRotY = THREE.MathUtils.lerp(0.0, -0.2, t);
          targetScale = THREE.MathUtils.lerp(0.74, 0.65, t);
        } else if (p <= 0.40) {
          // About mobile: Centered depth layer
          const t = (p - 0.20) / 0.20;
          targetPosX = THREE.MathUtils.lerp(0.2, -0.15, t);
          targetPosY = THREE.MathUtils.lerp(-0.4, -0.35, t);
          targetPosZ = THREE.MathUtils.lerp(-0.6, -0.8, t);
          targetRotY = THREE.MathUtils.lerp(-0.2, 0.2, t);
          targetScale = 0.65;
        } else if (p <= 0.62) {
          // Expertise mobile
          const t = (p - 0.40) / 0.22;
          targetPosX = THREE.MathUtils.lerp(-0.15, 0.15, t);
          targetPosY = -0.38;
          targetPosZ = -0.8;
          targetRotY = THREE.MathUtils.lerp(0.2, -0.2, t);
          targetScale = 0.62;
        } else if (p <= 0.84) {
          // Projects mobile
          const t = (p - 0.62) / 0.22;
          targetPosX = THREE.MathUtils.lerp(0.15, 0.0, t);
          targetPosY = -0.35;
          targetPosZ = -0.7;
          targetRotY = THREE.MathUtils.lerp(-0.2, 0.0, t);
          targetScale = 0.65;
        } else {
          // Contact mobile: Centered finale
          const t = (p - 0.84) / 0.16;
          targetPosX = 0.0;
          targetPosY = THREE.MathUtils.lerp(-0.35, -0.3, t);
          targetPosZ = THREE.MathUtils.lerp(-0.7, -0.2, t);
          targetRotY = 0.0;
          targetScale = THREE.MathUtils.lerp(0.65, 0.78, t);
        }
      } else if (isTablet) {
        // TABLET (768px - 1024px) CHOREOGRAPHY:
        if (p <= 0.20) {
          const t = p / 0.20;
          targetPosX = THREE.MathUtils.lerp(0.65, 0.75, t);
          targetPosY = THREE.MathUtils.lerp(-0.2, -0.05, t);
          targetPosZ = THREE.MathUtils.lerp(-0.1, -0.2, t);
          targetRotY = THREE.MathUtils.lerp(-0.06, -0.3, t);
          targetScale = THREE.MathUtils.lerp(0.88, 0.82, t);
        } else if (p <= 0.40) {
          const t = (p - 0.20) / 0.20;
          targetPosX = THREE.MathUtils.lerp(0.75, -0.65, t);
          targetPosY = THREE.MathUtils.lerp(-0.05, -0.1, t);
          targetPosZ = THREE.MathUtils.lerp(-0.2, 0.0, t);
          targetRotY = THREE.MathUtils.lerp(-0.3, 0.3, t);
          targetScale = 0.82;
        } else if (p <= 0.62) {
          const t = (p - 0.40) / 0.22;
          targetPosX = THREE.MathUtils.lerp(-0.65, 0.75, t);
          targetPosY = THREE.MathUtils.lerp(-0.1, 0.0, t);
          targetPosZ = THREE.MathUtils.lerp(0.0, -0.2, t);
          targetRotY = THREE.MathUtils.lerp(0.3, -0.2, t);
          targetScale = THREE.MathUtils.lerp(0.82, 0.80, t);
        } else if (p <= 0.84) {
          const t = (p - 0.62) / 0.22;
          targetPosX = THREE.MathUtils.lerp(0.75, 0.55, t);
          targetPosY = 0.0;
          targetPosZ = THREE.MathUtils.lerp(-0.2, 0.1, t);
          targetRotY = -0.1;
          targetScale = THREE.MathUtils.lerp(0.80, 0.90, t);
        } else {
          targetPosX = 0.55;
          targetPosY = 0.0;
          targetPosZ = 0.15;
          targetRotY = 0.0;
          targetScale = 0.92;
        }
      } else {
        // DESKTOP (>= 1024px) CHOREOGRAPHY:
        if (p <= 0.20) {
          const t = p / 0.20;
          targetPosX = THREE.MathUtils.lerp(0.85, 1.05, t);
          targetPosY = THREE.MathUtils.lerp(-0.15, 0.05, t);
          targetPosZ = THREE.MathUtils.lerp(0.0, -0.15, t);
          targetRotY = THREE.MathUtils.lerp(-0.06, -0.35, t);
          targetScale = THREE.MathUtils.lerp(1.05, 0.95, t);
        } else if (p <= 0.40) {
          const t = (p - 0.20) / 0.20;
          targetPosX = THREE.MathUtils.lerp(1.05, -0.85, t);
          targetPosY = THREE.MathUtils.lerp(0.05, -0.1, t);
          targetPosZ = THREE.MathUtils.lerp(-0.15, 0.1, t);
          targetRotY = THREE.MathUtils.lerp(-0.35, 0.35, t);
          targetScale = 0.95;
        } else if (p <= 0.62) {
          const t = (p - 0.40) / 0.22;
          targetPosX = THREE.MathUtils.lerp(-0.85, 1.05, t);
          targetPosY = THREE.MathUtils.lerp(-0.1, 0.05, t);
          targetPosZ = THREE.MathUtils.lerp(0.1, -0.2, t);
          targetRotY = THREE.MathUtils.lerp(0.35, -0.25, t);
          targetScale = THREE.MathUtils.lerp(0.95, 0.90, t);
        } else if (p <= 0.84) {
          const t = (p - 0.62) / 0.22;
          targetPosX = THREE.MathUtils.lerp(1.05, 0.75, t);
          targetPosY = THREE.MathUtils.lerp(0.05, 0.05, t);
          targetPosZ = THREE.MathUtils.lerp(-0.2, 0.2, t);
          targetRotY = THREE.MathUtils.lerp(-0.25, -0.05, t);
          targetScale = THREE.MathUtils.lerp(0.90, 1.05, t);
        } else {
          const t = (p - 0.84) / 0.16;
          targetPosX = THREE.MathUtils.lerp(0.75, 0.70, t);
          targetPosY = THREE.MathUtils.lerp(0.05, 0.0, t);
          targetPosZ = THREE.MathUtils.lerp(0.2, 0.25, t);
          targetRotY = THREE.MathUtils.lerp(-0.05, 0.0, t);
          targetScale = 1.05;
        }
      }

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
        targetRotY + dragRotationY.current,
        0.07
      );
      rootRef.current.rotation.z = THREE.MathUtils.lerp(
        rootRef.current.rotation.z,
        swayRotZ,
        0.07
      );

      const finalScale = targetScale * breathScale;
      rootRef.current.scale.set(finalScale, finalScale, 1.0);

      if (shadowRef.current) {
        shadowRef.current.position.x = rootRef.current.position.x;
        shadowRef.current.position.z = rootRef.current.position.z;
        shadowRef.current.scale.setScalar(finalScale);
      }
    }
  });

  return (
    <>
      <group ref={rootRef} position={[isMobile ? 0.0 : 0.85, isMobile ? -0.45 : -0.15, 0]}>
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
        position={[isMobile ? 0.0 : 0.85, isMobile ? -1.98 : -1.92, 0]}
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
