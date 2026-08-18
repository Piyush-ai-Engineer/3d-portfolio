import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useReducedMotion } from '../../hooks/useReducedMotion';

interface HeroCinematicCameraProps {
  scrollProgress: number; // 0.0 to 1.0 within the pinned Hero sequence
  mouse: { x: number; y: number };
}

export const HeroCinematicCamera: React.FC<HeroCinematicCameraProps> = ({
  scrollProgress,
  mouse,
}) => {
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
    // 6-STAGE CINEMATIC HOMEPAGE TIMELINE (Driven directly by scroll scrub)
    // Stage 1 (0% - 10%): Initial Hero Medium Shot
    // Stage 2 (10% - 25%): Camera Approach & Push-In
    // Stage 3 (25% - 45%): 3D Orbit around Avatar
    // Stage 4 (45% - 65%): Immersive Transition (Closer & Angle shift)
    // Stage 5 (65% - 85%): Hero Transformation (Pulls away, avatar shifts)
    // Stage 6 (85% - 100%): Final State & Settle into Page Scroll
    // =========================================================================
    let targetX = 0.5;
    let targetY = 0.0;
    let targetZ = 4.2;
    let lookX = 0.1;
    let lookY = 0.0;
    let targetFov = 46;

    if (p <= 0.10) {
      // STAGE 1: Initial Hero Shot
      const t = p / 0.10;
      targetX = THREE.MathUtils.lerp(0.5, 0.65, t);
      targetY = THREE.MathUtils.lerp(0.0, 0.03, t);
      targetZ = THREE.MathUtils.lerp(4.2, 4.0, t);
      lookX = THREE.MathUtils.lerp(0.1, 0.15, t);
      lookY = THREE.MathUtils.lerp(0.0, 0.02, t);
      targetFov = 46;
    } else if (p <= 0.25) {
      // STAGE 2: Camera Approach (Avatar gets larger, depth increases)
      const t = (p - 0.10) / 0.15;
      targetX = THREE.MathUtils.lerp(0.65, 0.95, t);
      targetY = THREE.MathUtils.lerp(0.03, 0.12, t);
      targetZ = THREE.MathUtils.lerp(4.0, 3.25, t);
      lookX = THREE.MathUtils.lerp(0.15, 0.35, t);
      lookY = THREE.MathUtils.lerp(0.02, 0.08, t);
      targetFov = THREE.MathUtils.lerp(46, 42, t);
    } else if (p <= 0.45) {
      // STAGE 3: 3D Orbit around Avatar (Focal point remains avatar)
      const t = (p - 0.25) / 0.20;
      targetX = THREE.MathUtils.lerp(0.95, 0.3, t);
      targetY = THREE.MathUtils.lerp(0.12, -0.05, t);
      targetZ = THREE.MathUtils.lerp(3.25, 3.1, t);
      lookX = THREE.MathUtils.lerp(0.35, 0.1, t);
      lookY = THREE.MathUtils.lerp(0.08, 0.0, t);
      targetFov = THREE.MathUtils.lerp(42, 41, t);
    } else if (p <= 0.65) {
      // STAGE 4: Immersive Transition (Closest cinematic pass)
      const t = (p - 0.45) / 0.20;
      targetX = THREE.MathUtils.lerp(0.3, -0.65, t);
      targetY = THREE.MathUtils.lerp(-0.05, 0.15, t);
      targetZ = THREE.MathUtils.lerp(3.1, 3.4, t);
      lookX = THREE.MathUtils.lerp(0.1, -0.15, t);
      lookY = THREE.MathUtils.lerp(0.0, 0.1, t);
      targetFov = THREE.MathUtils.lerp(41, 44, t);
    } else if (p <= 0.85) {
      // STAGE 5: Hero Transformation (Pulls back, broad perspective)
      const t = (p - 0.65) / 0.20;
      targetX = THREE.MathUtils.lerp(-0.65, 0.4, t);
      targetY = THREE.MathUtils.lerp(0.15, -0.1, t);
      targetZ = THREE.MathUtils.lerp(3.4, 4.5, t);
      lookX = THREE.MathUtils.lerp(-0.15, 0.1, t);
      lookY = THREE.MathUtils.lerp(0.1, -0.05, t);
      targetFov = THREE.MathUtils.lerp(44, 48, t);
    } else {
      // STAGE 6: Final Settle (Smooth exit toward normal page scroll)
      const t = (p - 0.85) / 0.15;
      targetX = THREE.MathUtils.lerp(0.4, 0.0, t);
      targetY = THREE.MathUtils.lerp(-0.1, 0.0, t);
      targetZ = THREE.MathUtils.lerp(4.5, 4.8, t);
      lookX = THREE.MathUtils.lerp(0.1, 0.0, t);
      lookY = THREE.MathUtils.lerp(-0.05, 0.0, t);
      targetFov = THREE.MathUtils.lerp(48, 46, t);
    }

    // Micro-parallax from mouse cursor (5-10 degrees equivalent)
    const mouseParallaxX = mouse.x * 0.12;
    const mouseParallaxY = -mouse.y * 0.08;

    targetX += mouseParallaxX;
    targetY += mouseParallaxY;

    // Smooth damping interpolation (Never snaps, handles forward and reverse smoothly)
    currentPos.current.x = THREE.MathUtils.lerp(currentPos.current.x, targetX, 0.08);
    currentPos.current.y = THREE.MathUtils.lerp(currentPos.current.y, targetY, 0.08);
    currentPos.current.z = THREE.MathUtils.lerp(currentPos.current.z, targetZ, 0.08);

    currentLookAt.current.x = THREE.MathUtils.lerp(currentLookAt.current.x, lookX, 0.08);
    currentLookAt.current.y = THREE.MathUtils.lerp(currentLookAt.current.y, lookY, 0.08);

    camera.position.copy(currentPos.current);
    camera.lookAt(currentLookAt.current);

    if ('fov' in camera && typeof (camera as THREE.PerspectiveCamera).fov === 'number') {
      const pCam = camera as THREE.PerspectiveCamera;
      pCam.fov = THREE.MathUtils.lerp(pCam.fov, targetFov, 0.06);
      pCam.updateProjectionMatrix();
    }
  });

  return null;
};
