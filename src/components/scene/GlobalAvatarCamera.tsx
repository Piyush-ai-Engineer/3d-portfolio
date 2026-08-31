import React, { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useReducedMotion } from '../../hooks/useReducedMotion';

interface GlobalAvatarCameraProps {
  scrollProgress: React.MutableRefObject<number>; // 0.0 to 1.0
  mouse: React.MutableRefObject<{ x: number; y: number }>;
}

export const GlobalAvatarCamera: React.FC<GlobalAvatarCameraProps> = ({
  scrollProgress,
  mouse,
}) => {
  const reducedMotion = useReducedMotion();
  const { size } = useThree();
  const isMobile = size.width < 768;
  const isTablet = size.width >= 768 && size.width < 1024;

  const currentPos = useRef(new THREE.Vector3(0.0, 0.0, isMobile ? 5.2 : 4.2));
  const currentLookAt = useRef(new THREE.Vector3(0.0, 0.0, 0.0));

  useFrame(({ camera }) => {
    if (reducedMotion) {
      camera.position.set(0.0, 0.0, isMobile ? 5.2 : 4.2);
      camera.lookAt(0.0, 0.0, 0.0);
      return;
    }

    const p = THREE.MathUtils.clamp(scrollProgress.current, 0, 1);

    // Responsive Camera Baseline
    const baseZ = isMobile ? 5.2 : isTablet ? 4.5 : 4.2;
    const baseFov = isMobile ? 50 : 46;

    let targetX = 0.0;
    let targetY = isMobile ? -0.15 : 0.0;
    let targetZ = baseZ;
    let lookX = 0.0;
    let lookY = isMobile ? -0.15 : 0.0;
    let targetFov = baseFov;

    if (isMobile) {
      // Mobile Camera Timeline
      if (p <= 0.20) {
        targetX = 0.0;
        targetY = -0.15;
        targetZ = 5.2;
      } else if (p <= 0.40) {
        targetX = 0.0;
        targetY = -0.1;
        targetZ = 5.0;
      } else if (p <= 0.62) {
        targetX = 0.0;
        targetY = -0.12;
        targetZ = 5.1;
      } else if (p <= 0.84) {
        targetX = 0.0;
        targetY = -0.1;
        targetZ = 5.0;
      } else {
        targetX = 0.0;
        targetY = -0.05;
        targetZ = 4.8;
      }
    } else {
      // Desktop / Tablet Camera Timeline
      if (p <= 0.20) {
        const t = p / 0.20;
        targetX = THREE.MathUtils.lerp(0.0, 0.15, t);
        targetY = THREE.MathUtils.lerp(0.0, 0.04, t);
        targetZ = THREE.MathUtils.lerp(baseZ, baseZ - 0.3, t);
        lookX = THREE.MathUtils.lerp(0.0, 0.05, t);
        lookY = THREE.MathUtils.lerp(0.0, 0.02, t);
        targetFov = 46;
      } else if (p <= 0.40) {
        const t = (p - 0.20) / 0.20;
        targetX = THREE.MathUtils.lerp(0.15, 0.35, t);
        targetY = THREE.MathUtils.lerp(0.04, 0.1, t);
        targetZ = THREE.MathUtils.lerp(baseZ - 0.3, baseZ - 0.7, t);
        lookX = THREE.MathUtils.lerp(0.05, 0.15, t);
        lookY = THREE.MathUtils.lerp(0.02, 0.05, t);
        targetFov = 43;
      } else if (p <= 0.62) {
        const t = (p - 0.40) / 0.22;
        targetX = THREE.MathUtils.lerp(0.35, -0.3, t);
        targetY = THREE.MathUtils.lerp(0.1, -0.05, t);
        targetZ = THREE.MathUtils.lerp(baseZ - 0.7, baseZ - 0.4, t);
        lookX = THREE.MathUtils.lerp(0.15, -0.1, t);
        lookY = THREE.MathUtils.lerp(0.05, 0.0, t);
        targetFov = 45;
      } else if (p <= 0.84) {
        const t = (p - 0.62) / 0.22;
        targetX = THREE.MathUtils.lerp(-0.3, 0.35, t);
        targetY = THREE.MathUtils.lerp(-0.05, 0.12, t);
        targetZ = THREE.MathUtils.lerp(baseZ - 0.4, baseZ + 0.1, t);
        lookX = THREE.MathUtils.lerp(-0.1, 0.15, t);
        lookY = THREE.MathUtils.lerp(0.0, 0.05, t);
        targetFov = 48;
      } else {
        const t = (p - 0.84) / 0.16;
        targetX = THREE.MathUtils.lerp(0.35, 0.1, t);
        targetY = THREE.MathUtils.lerp(0.12, 0.05, t);
        targetZ = THREE.MathUtils.lerp(baseZ + 0.1, baseZ - 0.9, t);
        lookX = THREE.MathUtils.lerp(0.15, 0.05, t);
        lookY = THREE.MathUtils.lerp(0.05, 0.02, t);
        targetFov = 42;
      }
    }

    // Micro-parallax from mouse cursor (Only on desktop/fine pointers)
    if (!isMobile) {
      const mouseParallaxX = mouse.current.x * 0.10;
      const mouseParallaxY = -mouse.current.y * 0.07;
      targetX += mouseParallaxX;
      targetY += mouseParallaxY;
    }

    // Smooth damping interpolation
    currentPos.current.x = THREE.MathUtils.lerp(currentPos.current.x, targetX, 0.065);
    currentPos.current.y = THREE.MathUtils.lerp(currentPos.current.y, targetY, 0.065);
    currentPos.current.z = THREE.MathUtils.lerp(currentPos.current.z, targetZ, 0.065);

    currentLookAt.current.x = THREE.MathUtils.lerp(currentLookAt.current.x, lookX, 0.065);
    currentLookAt.current.y = THREE.MathUtils.lerp(currentLookAt.current.y, lookY, 0.065);

    camera.position.copy(currentPos.current);
    camera.lookAt(currentLookAt.current);

    if ('fov' in camera && typeof (camera as THREE.PerspectiveCamera).fov === 'number') {
      const pCam = camera as THREE.PerspectiveCamera;
      pCam.fov = THREE.MathUtils.lerp(pCam.fov, targetFov, 0.05);
      pCam.updateProjectionMatrix();
    }
  });

  return null;
};
