import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useReducedMotion } from '../../hooks/useReducedMotion';

interface CinematicCameraProps {
  scrollProgress: number;
  mouse: { x: number; y: number };
}

export const CinematicCamera: React.FC<CinematicCameraProps> = ({ scrollProgress, mouse }) => {
  const reducedMotion = useReducedMotion();
  const currentPos = useRef(new THREE.Vector3(0.5, 0.0, 4.2));
  const currentLookAt = useRef(new THREE.Vector3(0.1, 0.0, 0.0));

  useFrame(({ camera }) => {
    if (reducedMotion) {
      camera.position.set(0.5, 0.0, 4.2);
      camera.lookAt(0.1, 0.0, 0.0);
      return;
    }

    const p = THREE.MathUtils.clamp(scrollProgress, 0, 1);

    // =========================================================================
    // CONTINUOUS CINEMATIC SCROLL CAMERA PATH (Inspired by Reference Video)
    // 0.00 - 0.15 (Hero): Medium shot framing avatar on right, text on left
    // 0.15 - 0.35 (About): Camera pushes in & orbits closer to the right
    // 0.35 - 0.58 (Expertise): Camera orbits around as floating geometry revolves
    // 0.58 - 0.82 (Projects): Camera travels into project showcase environment
    // 0.82 - 1.00 (Contact): Dramatic frontal close-up finale
    // =========================================================================
    let targetX = 0.5;
    let targetY = 0.0;
    let targetZ = 4.2;
    let lookX = 0.1;
    let lookY = 0.0;
    let targetFov = 46;

    if (p <= 0.15) {
      // 1. HERO -> APPROACH
      const t = p / 0.15;
      targetX = THREE.MathUtils.lerp(0.5, 0.85, t);
      targetY = THREE.MathUtils.lerp(0.0, 0.08, t);
      targetZ = THREE.MathUtils.lerp(4.2, 3.6, t);
      lookX = THREE.MathUtils.lerp(0.1, 0.25, t);
      lookY = THREE.MathUtils.lerp(0.0, 0.05, t);
      targetFov = THREE.MathUtils.lerp(46, 43, t);
    } else if (p <= 0.35) {
      // 2. ABOUT: INTIMATE ORBIT & PUSH-IN
      const t = (p - 0.15) / 0.20;
      targetX = THREE.MathUtils.lerp(0.85, 1.15, t);
      targetY = THREE.MathUtils.lerp(0.08, 0.15, t);
      targetZ = THREE.MathUtils.lerp(3.6, 3.1, t);
      lookX = THREE.MathUtils.lerp(0.25, 0.45, t);
      lookY = THREE.MathUtils.lerp(0.05, 0.1, t);
      targetFov = THREE.MathUtils.lerp(43, 40, t);
    } else if (p <= 0.58) {
      // 3. EXPERTISE: WIDE ORBIT & SPATIAL GEOMETRY
      const t = (p - 0.35) / 0.23;
      targetX = THREE.MathUtils.lerp(1.15, -0.85, t);
      targetY = THREE.MathUtils.lerp(0.15, -0.1, t);
      targetZ = THREE.MathUtils.lerp(3.1, 3.8, t);
      lookX = THREE.MathUtils.lerp(0.45, -0.2, t);
      lookY = THREE.MathUtils.lerp(0.1, -0.05, t);
      targetFov = THREE.MathUtils.lerp(40, 45, t);
    } else if (p <= 0.82) {
      // 4. PROJECTS: TRAVEL TOWARDS 3D SHOWCASE ENVIRONMENT
      const t = (p - 0.58) / 0.24;
      targetX = THREE.MathUtils.lerp(-0.85, 0.95, t);
      targetY = THREE.MathUtils.lerp(-0.1, 0.18, t);
      targetZ = THREE.MathUtils.lerp(3.8, 4.4, t);
      lookX = THREE.MathUtils.lerp(-0.2, 0.3, t);
      lookY = THREE.MathUtils.lerp(-0.05, 0.1, t);
      targetFov = THREE.MathUtils.lerp(45, 48, t);
    } else {
      // 5. CONTACT: FRONTAL DRAMATIC FINALE
      const t = (p - 0.82) / 0.18;
      targetX = THREE.MathUtils.lerp(0.95, 0.0, t);
      targetY = THREE.MathUtils.lerp(0.18, 0.05, t);
      targetZ = THREE.MathUtils.lerp(4.4, 2.9, t);
      lookX = THREE.MathUtils.lerp(0.3, 0.0, t);
      lookY = THREE.MathUtils.lerp(0.1, 0.0, t);
      targetFov = THREE.MathUtils.lerp(48, 40, t);
    }

    // Micro-parallax from mouse cursor (Smooth virtual cinematographer)
    const mouseParallaxX = mouse.x * 0.14;
    const mouseParallaxY = -mouse.y * 0.09;

    targetX += mouseParallaxX;
    targetY += mouseParallaxY;

    // Smooth damping interpolation (No jarring cuts or snapping)
    currentPos.current.x = THREE.MathUtils.lerp(currentPos.current.x, targetX, 0.065);
    currentPos.current.y = THREE.MathUtils.lerp(currentPos.current.y, targetY, 0.065);
    currentPos.current.z = THREE.MathUtils.lerp(currentPos.current.z, targetZ, 0.065);

    currentLookAt.current.x = THREE.MathUtils.lerp(currentLookAt.current.x, lookX, 0.065);
    currentLookAt.current.y = THREE.MathUtils.lerp(currentLookAt.current.y, lookY, 0.065);

    camera.position.copy(currentPos.current);
    camera.lookAt(currentLookAt.current);

    // FOV adjustment
    if ('fov' in camera && typeof (camera as THREE.PerspectiveCamera).fov === 'number') {
      const pCam = camera as THREE.PerspectiveCamera;
      pCam.fov = THREE.MathUtils.lerp(pCam.fov, targetFov, 0.05);
      pCam.updateProjectionMatrix();
    }
  });

  return null;
};
