import React, { Component, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { useReducedMotion } from '../../hooks/useReducedMotion';

class WebGLErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function ToothFallback({ mouseOffset = { x: 0, y: 0 } }) {
  return (
    <div
      className="relative flex h-[320px] w-[320px] items-center justify-center sm:h-[380px] sm:w-[380px]"
      style={{
        transform: `translate3d(${mouseOffset.x * 10}px, ${mouseOffset.y * 10}px, 0)`,
        transition: 'transform 0.25s ease-out',
      }}
    >
      <div className="absolute h-64 w-64 animate-pulse rounded-full bg-gradient-to-tr from-aqua/30 via-electric/25 to-gold/25 blur-3xl" />
      <div className="animate-float relative flex h-56 w-56 items-center justify-center rounded-full border border-aqua/30 bg-white/10 shadow-[0_0_60px_rgba(20,224,195,0.28)] backdrop-blur-xl">
        <svg viewBox="0 0 120 120" className="h-36 w-36 drop-shadow-[0_12px_28px_rgba(20,224,195,0.45)]" fill="none">
          <defs>
            <linearGradient id="fallbackTooth" x1="20" y1="18" x2="96" y2="105" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="55%" stopColor="#C7F9F1" />
              <stop offset="100%" stopColor="#14E0C3" />
            </linearGradient>
          </defs>
          <path
            d="M42 22C30 22 23 32 23 46C23 61 31 74 35 93C36.6 100 42 103 46.5 100C51.5 97 54 81 60 81C66 81 68.5 97 73.5 100C78 103 83.4 100 85 93C89 74 97 61 97 46C97 32 90 22 78 22C70 22 65.5 27 60 27C54.5 27 50 22 42 22Z"
            fill="url(#fallbackTooth)"
            stroke="#F5C26B"
            strokeWidth="2.5"
          />
          <path d="M40 34C36 39 35 46 37 53" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" strokeOpacity="0.8" />
        </svg>
      </div>
    </div>
  );
}

function ToothMesh({ mouseOffset }) {
  const groupRef = useRef(null);

  const toothGeometry = useMemo(() => {
    const shape = new THREE.Shape();
    // Sculpted molar silhouette in centered coordinates
    shape.moveTo(-0.85, 0.95);
    shape.bezierCurveTo(-1.25, 0.95, -1.35, 0.35, -1.12, -0.2);
    shape.bezierCurveTo(-0.98, -0.55, -0.82, -1.25, -0.62, -1.48);
    shape.bezierCurveTo(-0.45, -1.65, -0.26, -1.45, -0.2, -0.95);
    shape.bezierCurveTo(-0.14, -0.62, 0.14, -0.62, 0.2, -0.95);
    shape.bezierCurveTo(0.26, -1.45, 0.45, -1.65, 0.62, -1.48);
    shape.bezierCurveTo(0.82, -1.25, 0.98, -0.55, 1.12, -0.2);
    shape.bezierCurveTo(1.35, 0.35, 1.25, 0.95, 0.85, 0.95);
    shape.bezierCurveTo(0.45, 0.95, 0.24, 0.72, 0, 0.72);
    shape.bezierCurveTo(-0.24, 0.72, -0.45, 0.95, -0.85, 0.95);

    const extrudeSettings = {
      depth: 0.62,
      bevelEnabled: true,
      bevelSegments: 8,
      steps: 2,
      bevelSize: 0.28,
      bevelThickness: 0.32,
      curveSegments: 32,
    };

    const geo = new THREE.ExtrudeGeometry(shape, extrudeSettings);
    geo.center();
    return geo;
  }, []);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    groupRef.current.rotation.y += delta * 0.45;
    groupRef.current.rotation.x = THREE.MathUtils.lerp(
      groupRef.current.rotation.x,
      mouseOffset.y * 0.28,
      0.08
    );
    groupRef.current.rotation.z = THREE.MathUtils.lerp(
      groupRef.current.rotation.z,
      -mouseOffset.x * 0.18,
      0.08
    );
  });

  return (
    <Float speed={2.2} rotationIntensity={0.35} floatIntensity={0.75}>
      <group ref={groupRef} scale={1.15}>
        <mesh geometry={toothGeometry} castShadow receiveShadow>
          <meshPhysicalMaterial
            color="#f4fbff"
            roughness={0.14}
            metalness={0.05}
            clearcoat={1}
            clearcoatRoughness={0.08}
            iridescence={0.45}
            iridescenceIOR={1.3}
            emissive="#14E0C3"
            emissiveIntensity={0.12}
          />
        </mesh>

        {/* Glowing orbit halo */}
        <mesh rotation={[Math.PI / 2.6, 0.25, 0]}>
          <torusGeometry args={[1.9, 0.025, 16, 80]} />
          <meshStandardMaterial
            color="#14E0C3"
            emissive="#14E0C3"
            emissiveIntensity={1.2}
            transparent
            opacity={0.7}
          />
        </mesh>
        <mesh rotation={[-Math.PI / 3.2, -0.35, 0.2]}>
          <torusGeometry args={[2.15, 0.018, 16, 80]} />
          <meshStandardMaterial
            color="#F5C26B"
            emissive="#F5C26B"
            emissiveIntensity={0.95}
            transparent
            opacity={0.55}
          />
        </mesh>
      </group>
      <Sparkles count={28} scale={4.2} size={3} speed={0.45} color="#14E0C3" />
    </Float>
  );
}

export default function ToothScene3D({ mouseOffset = { x: 0, y: 0 } }) {
  const reducedMotion = useReducedMotion();
  const [useFallback, setUseFallback] = useState(true);

  useEffect(() => {
    if (reducedMotion || typeof window === 'undefined') {
      setUseFallback(true);
      return;
    }

    const isMobile = window.innerWidth < 768;
    const lowCores = typeof navigator.hardwareConcurrency === 'number' && navigator.hardwareConcurrency <= 2;

    let webglSupported = false;
    try {
      const canvas = document.createElement('canvas');
      webglSupported = Boolean(
        window.WebGLRenderingContext &&
          (canvas.getContext('webgl2') || canvas.getContext('webgl'))
      );
    } catch {
      webglSupported = false;
    }

    setUseFallback(isMobile || lowCores || !webglSupported);
  }, [reducedMotion]);

  if (useFallback) {
    return <ToothFallback mouseOffset={mouseOffset} />;
  }

  return (
    <WebGLErrorBoundary fallback={<ToothFallback mouseOffset={mouseOffset} />}>
      <div className="relative h-[340px] w-full max-w-[440px] sm:h-[420px]">
        <div className="pointer-events-none absolute inset-8 rounded-full bg-gradient-to-tr from-aqua/25 via-electric/20 to-gold/20 blur-3xl" />
        <Suspense fallback={<ToothFallback mouseOffset={mouseOffset} />}>
          <Canvas
            dpr={[1, 1.75]}
            camera={{ position: [0, 0, 5.4], fov: 42 }}
            gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
          >
            <ambientLight intensity={0.85} />
            <directionalLight position={[4, 6, 5]} intensity={1.8} color="#ffffff" />
            <pointLight position={[-4, -3, 4]} intensity={1.4} color="#14E0C3" />
            <pointLight position={[3, -4, 3]} intensity={1.1} color="#3B82F6" />
            <ToothMesh mouseOffset={mouseOffset} />
          </Canvas>
        </Suspense>
      </div>
    </WebGLErrorBoundary>
  );
}
