'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';

export default function HypnoOrb({ isBreathing = false }) {
  const mountRef = useRef(null);
  const breathingRef = useRef(isBreathing);
  const breatheStartRef = useRef(0);

  useEffect(() => {
    breathingRef.current = isBreathing;
    if (isBreathing) {
      breatheStartRef.current = performance.now() / 1000;
    }
  }, [isBreathing]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    container.innerHTML = '';

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      60,
      container.clientWidth / container.clientHeight,
      0.1,
      1000
    );
    camera.position.z = container.clientWidth < 640 ? 7.2 : 5.5;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    // 1. Primary Cyan-Electric Wireframe Knot
    const geometry = new THREE.TorusKnotGeometry(1.52, 0.44, 180, 28);
    const material = new THREE.MeshBasicMaterial({
      color: 0x22d3ee, // Luminous Cyan
      wireframe: true,
      transparent: true,
      opacity: 0.42,
    });
    const orb = new THREE.Mesh(geometry, material);
    scene.add(orb);

    // 2. Secondary Royal-Violet Harmonic Shell
    const outerKnotGeo = new THREE.TorusKnotGeometry(1.56, 0.46, 120, 18);
    const outerKnotMat = new THREE.MeshBasicMaterial({
      color: 0xa855f7, // Rich Royal Violet
      wireframe: true,
      transparent: true,
      opacity: 0.24,
    });
    const violetOrb = new THREE.Mesh(outerKnotGeo, outerKnotMat);
    scene.add(violetOrb);

    // 3. Warm Amber-Gold Inner Core
    const innerGeo = new THREE.SphereGeometry(0.92, 32, 32);
    const innerMat = new THREE.MeshBasicMaterial({
      color: 0xf59e0b, // Warm Gold Glow
      transparent: true,
      opacity: 0.16,
    });
    const innerSphere = new THREE.Mesh(innerGeo, innerMat);
    scene.add(innerSphere);

    // 4. Dual Energy Halo Rings (Gold + Cyan)
    const ringGeo = new THREE.RingGeometry(2.18, 2.22, 96);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xfbbf24,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.25,
    });
    const haloRing = new THREE.Mesh(ringGeo, ringMat);
    scene.add(haloRing);

    // 5. Multi-Color Ambient Stardust Particles (Cyan, Violet, Gold)
    const particleCount = 540;
    const posArray = new Float32Array(particleCount * 3);
    const colorArray = new Float32Array(particleCount * 3);
    const palette = [
      new THREE.Color(0x22d3ee),
      new THREE.Color(0xa855f7),
      new THREE.Color(0xfbbf24),
    ];

    for (let i = 0; i < particleCount; i++) {
      posArray[i * 3] = (Math.random() - 0.5) * 15;
      posArray[i * 3 + 1] = (Math.random() - 0.5) * 15;
      posArray[i * 3 + 2] = (Math.random() - 0.5) * 15;

      const c = palette[i % palette.length];
      colorArray[i * 3] = c.r;
      colorArray[i * 3 + 1] = c.g;
      colorArray[i * 3 + 2] = c.b;
    }

    const particlesGeo = new THREE.BufferGeometry();
    particlesGeo.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
    particlesGeo.setAttribute('color', new THREE.BufferAttribute(colorArray, 3));

    const particlesMat = new THREE.PointsMaterial({
      size: 0.036,
      vertexColors: true,
      transparent: true,
      opacity: 0.8,
    });
    const particlesMesh = new THREE.Points(particlesGeo, particlesMat);
    scene.add(particlesMesh);

    // Desktop Mouse + Mobile Touch Tilt
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;

    const handleMouseMove = (e) => {
      targetX = (e.clientX / window.innerWidth - 0.5) * 0.7;
      targetY = (e.clientY / window.innerHeight - 0.5) * 0.7;
    };

    const handleTouchMove = (e) => {
      if (e.touches && e.touches[0]) {
        targetX = (e.touches[0].clientX / window.innerWidth - 0.5) * 0.9;
        targetY = (e.touches[0].clientY / window.innerHeight - 0.5) * 0.9;
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('touchmove', handleTouchMove, { passive: true });

    const handleResize = () => {
      if (!container) return;
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.position.z = container.clientWidth < 640 ? 7.2 : 5.5;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener('resize', handleResize);

    let animationFrameId;
    const clock = new THREE.Clock();

    const animate = () => {
      const elapsed = clock.getElapsedTime();

      currentX += (targetX - currentX) * 0.05;
      currentY += (targetY - currentY) * 0.05;

      orb.rotation.x = elapsed * 0.16 + currentY;
      orb.rotation.y = elapsed * 0.22 + currentX;

      violetOrb.rotation.x = elapsed * 0.16 + currentY + 0.15;
      violetOrb.rotation.y = elapsed * 0.22 + currentX - 0.15;

      haloRing.rotation.z = elapsed * 0.08;
      haloRing.rotation.x = Math.sin(elapsed * 0.3) * 0.28 + currentY * 0.5;

      let scale = 1;
      if (breathingRef.current) {
        const now = performance.now() / 1000;
        const cycleTime = (now - breatheStartRef.current) % 12;

        if (cycleTime < 4) {
          const p = cycleTime / 4;
          const ease = 0.5 - 0.5 * Math.cos(p * Math.PI);
          scale = 0.85 + ease * 0.5;
        } else if (cycleTime < 6) {
          scale = 1.35;
        } else {
          const p = (cycleTime - 6) / 6;
          const ease = 0.5 + 0.5 * Math.cos(p * Math.PI);
          scale = 0.85 + ease * 0.5;
        }
        material.opacity = 0.56;
        outerKnotMat.opacity = 0.36;
      } else {
        scale = 1 + Math.sin(elapsed * 0.9) * 0.08;
        material.opacity = 0.42;
        outerKnotMat.opacity = 0.24;
      }

      orb.scale.set(scale, scale, scale);
      violetOrb.scale.set(scale * 1.02, scale * 1.02, scale * 1.02);
      innerSphere.scale.set(scale * 1.08, scale * 1.08, scale * 1.08);
      haloRing.scale.set(scale * 1.04, scale * 1.04, 1);

      particlesMesh.rotation.y = -elapsed * 0.035;

      renderer.render(scene, camera);
      animationFrameId = requestAnimationFrame(animate);
    };
    animate();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('resize', handleResize);
      geometry.dispose();
      material.dispose();
      outerKnotGeo.dispose();
      outerKnotMat.dispose();
      innerGeo.dispose();
      innerMat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      particlesGeo.dispose();
      particlesMat.dispose();
      renderer.dispose();
    };
  }, []);

  return <div ref={mountRef} className="w-full h-full" />;
}