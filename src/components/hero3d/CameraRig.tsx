import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useReducedMotion } from '../../hooks/useReducedMotion';

interface CameraRigProps {
  scrollProgress: number;
  mouse: { x: number; y: number };
}

export const CameraRig: React.FC<CameraRigProps> = ({ scrollProgress, mouse }) => {
  const reducedMotion = useReducedMotion();
  const currentPos = useRef(new THREE.Vector3(0, 0, 4.0));
  const currentLookAt = useRef(new THREE.Vector3(0, 0, 0));

  useFrame(({ camera }) => {
    if (reducedMotion) {
      camera.position.set(0, 0, 4.0);
      camera.lookAt(0, 0, 0);
      return;
    }

    const p = THREE.MathUtils.clamp(scrollProgress, 0, 1);

    // 5-STAGE CINEMATIC SCROLL CAMERA TRANSITION:
    // 0.0 - 0.2 (Initial): Medium shot -> Push in
    // 0.2 - 0.4 (40%): Push in -> Slight orbit
    // 0.4 - 0.6 (60%): Shift slightly right
    // 0.6 - 0.8 (80%): Camera tilts upward slightly
    // 0.8 - 1.0 (100%): Pull back smoothly for Marquee transition
    let targetX = 0;
    let targetY = 0;
    let targetZ = 4.0;
    let lookX = 0;
    let lookY = 0;

    if (p <= 0.20) {
      const t = p / 0.20;
      targetX = THREE.MathUtils.lerp(0.0, 0.15, t);
      targetY = THREE.MathUtils.lerp(0.0, 0.05, t);
      targetZ = THREE.MathUtils.lerp(4.0, 3.4, t);
      lookX = THREE.MathUtils.lerp(0.0, 0.05, t);
      lookY = THREE.MathUtils.lerp(0.0, 0.05, t);
    } else if (p <= 0.40) {
      const t = (p - 0.20) / 0.20;
      targetX = THREE.MathUtils.lerp(0.15, 0.45, t);
      targetY = THREE.MathUtils.lerp(0.05, 0.1, t);
      targetZ = THREE.MathUtils.lerp(3.4, 3.3, t);
      lookX = THREE.MathUtils.lerp(0.05, 0.15, t);
      lookY = THREE.MathUtils.lerp(0.05, 0.1, t);
    } else if (p <= 0.60) {
      const t = (p - 0.40) / 0.20;
      targetX = THREE.MathUtils.lerp(0.45, 0.75, t);
      targetY = THREE.MathUtils.lerp(0.1, 0.05, t);
      targetZ = THREE.MathUtils.lerp(3.3, 3.6, t);
      lookX = THREE.MathUtils.lerp(0.15, 0.25, t);
      lookY = THREE.MathUtils.lerp(0.1, 0.05, t);
    } else if (p <= 0.80) {
      const t = (p - 0.60) / 0.20;
      targetX = THREE.MathUtils.lerp(0.75, 0.6, t);
      targetY = THREE.MathUtils.lerp(0.05, -0.2, t);
      targetZ = THREE.MathUtils.lerp(3.6, 4.1, t);
      lookX = THREE.MathUtils.lerp(0.25, 0.15, t);
      lookY = THREE.MathUtils.lerp(0.05, 0.25, t); // Upward tilt
    } else {
      const t = (p - 0.80) / 0.20;
      targetX = THREE.MathUtils.lerp(0.6, 0.0, t);
      targetY = THREE.MathUtils.lerp(-0.2, -0.4, t);
      targetZ = THREE.MathUtils.lerp(4.1, 4.8, t); // Pull back
      lookX = THREE.MathUtils.lerp(0.15, 0.0, t);
      lookY = THREE.MathUtils.lerp(0.25, 0.1, t);
    }

    // Subtle cursor parallax
    const mouseParallaxX = mouse.x * 0.14;
    const mouseParallaxY = -mouse.y * 0.10;

    targetX += mouseParallaxX;
    targetY += mouseParallaxY;

    // Smooth damping
    currentPos.current.x = THREE.MathUtils.lerp(currentPos.current.x, targetX, 0.07);
    currentPos.current.y = THREE.MathUtils.lerp(currentPos.current.y, targetY, 0.07);
    currentPos.current.z = THREE.MathUtils.lerp(currentPos.current.z, targetZ, 0.07);

    currentLookAt.current.x = THREE.MathUtils.lerp(currentLookAt.current.x, lookX, 0.07);
    currentLookAt.current.y = THREE.MathUtils.lerp(currentLookAt.current.y, lookY, 0.07);

    camera.position.copy(currentPos.current);
    camera.lookAt(currentLookAt.current);
  });

  return null;
};
