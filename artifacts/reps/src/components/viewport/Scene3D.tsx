import React, { useRef, useCallback, useEffect, Suspense, useState } from 'react';
import { Canvas, useThree, useFrame } from '@react-three/fiber';
import { OrbitControls, TransformControls, Grid, Environment, GizmoHelper, GizmoViewport } from '@react-three/drei';
import * as THREE from 'three';
import { CarModel } from './CarModel';
import { useSceneStore } from '@/store/sceneStore';

// Part ref registry
const partRefs: Record<string, THREE.Object3D> = {};

function registerRef(id: string, obj: THREE.Object3D | null) {
  if (obj) partRefs[id] = obj;
  else delete partRefs[id];
}

function CameraController() {
  const { camera } = useThree();
  const cameraType = useSceneStore(s => s.cameraType);

  useEffect(() => {
    if (cameraType === 'perspective' && !(camera instanceof THREE.PerspectiveCamera)) {
      camera.position.set(4, 2.5, 5);
    }
  }, [cameraType, camera]);

  return null;
}

function TransformGizmo() {
  const selectedId = useSceneStore(s => s.selectedId);
  const activeTool = useSceneStore(s => s.activeTool);
  const updateTransform = useSceneStore(s => s.updateTransform);
  const pushHistory = useSceneStore(s => s.pushHistory);
  const locked = useSceneStore(s => selectedId ? s.getPart(selectedId)?.locked : false);
  const orbitRef = useRef<any>(null);

  const selectedObj = selectedId ? partRefs[selectedId] : null;

  if (!selectedObj || activeTool === 'select' || locked) return null;

  return (
    <TransformControls
      object={selectedObj}
      mode={activeTool as 'translate' | 'rotate' | 'scale'}
      onMouseDown={() => pushHistory()}
      onChange={() => {
        if (!selectedId || !selectedObj) return;
        const p = selectedObj.position;
        const r = selectedObj.rotation;
        const s = selectedObj.scale;
        updateTransform(selectedId, {
          position: [p.x, p.y, p.z],
          rotation: [r.x, r.y, r.z],
          scale: [s.x, s.y, s.z],
        });
      }}
    />
  );
}

function Ground() {
  const showGrid = useSceneStore(s => s.showGrid);
  if (!showGrid) return null;
  return (
    <>
      <Grid
        args={[20, 20]}
        position={[0, 0, 0]}
        cellSize={0.5}
        cellThickness={0.5}
        cellColor="#3b3b3b"
        sectionSize={2}
        sectionThickness={1}
        sectionColor="#555555"
        fadeDistance={25}
        fadeStrength={1}
        infiniteGrid
      />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.001, 0]} receiveShadow>
        <planeGeometry args={[40, 40]} />
        <shadowMaterial opacity={0.3} />
      </mesh>
    </>
  );
}

function SceneContent() {
  const shadingMode = useSceneStore(s => s.shadingMode);

  return (
    <>
      <CameraController />

      {/* Lighting */}
      <ambientLight intensity={shadingMode === 'rendered' ? 0.3 : 0.6} />
      <directionalLight
        position={[5, 8, 5]}
        intensity={shadingMode === 'rendered' ? 1.4 : 1.0}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-far={30}
        shadow-camera-left={-10}
        shadow-camera-right={10}
        shadow-camera-top={10}
        shadow-camera-bottom={-10}
      />
      <directionalLight position={[-4, 4, -4]} intensity={0.4} color="#8899cc" />
      <pointLight position={[0, 6, 0]} intensity={0.3} color="#ffffff" />
      {shadingMode === 'rendered' && (
        <>
          <pointLight position={[3, 1, 0]} intensity={0.8} color="#fff5e0" />
          <pointLight position={[-3, 1, 0]} intensity={0.8} color="#fff5e0" />
          <rectAreaLight width={6} height={2} intensity={2} position={[0, 4, 5]} rotation={[-Math.PI / 4, 0, 0]} color="#ffffff" />
        </>
      )}

      <Ground />

      <Suspense fallback={null}>
        <CarModel registerRef={registerRef} />
      </Suspense>

      <TransformGizmo />

      <GizmoHelper alignment="bottom-right" margin={[72, 72]}>
        <GizmoViewport axisColors={['#ff4444', '#44cc44', '#4488ff']} labelColor="white" />
      </GizmoHelper>
    </>
  );
}

class Scene3DErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; message: string }
> {
  constructor(props: any) {
    super(props);
    this.state = { hasError: false, message: '' };
  }
  static getDerivedStateFromError(err: Error) {
    return { hasError: true, message: err.message };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="w-full h-full flex flex-col items-center justify-center gap-4"
          style={{ background: '#1a1a1a', color: '#888' }}>
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#444" strokeWidth="1.5">
            <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
          </svg>
          <div className="text-center">
            <div className="text-[13px] text-[#ccc] font-mono mb-1">WebGL not available</div>
            <div className="text-[11px] text-[#555] font-mono max-w-[300px] leading-5">
              Your browser or environment does not support WebGL rendering.<br />
              Open this app in Chrome, Firefox, or Edge with GPU acceleration enabled.
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function checkWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
    );
  } catch {
    return false;
  }
}

export function Scene3D() {
  const shadingMode = useSceneStore(s => s.shadingMode);
  const selectPart = useSceneStore(s => s.selectPart);
  const [webglAvailable] = useState(() => checkWebGL());

  const bgColor = shadingMode === 'wireframe' ? '#1a1a1a' : '#2b2b2b';

  if (!webglAvailable) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center gap-4"
        style={{ background: bgColor }}>
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#444" strokeWidth="1.5">
          <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
          <polyline points="3.27 6.96 12 12.01 20.73 6.96" /><line x1="12" y1="22.08" x2="12" y2="12" />
        </svg>
        <div className="text-center">
          <div className="text-[13px] font-mono mb-1" style={{ color: '#ccc' }}>3D Viewport — WebGL Required</div>
          <div className="text-[11px] font-mono leading-5" style={{ color: '#555' }}>
            Open this app in Chrome, Firefox, or Edge<br />
            with hardware acceleration enabled.
          </div>
        </div>
      </div>
    );
  }

  return (
    <Scene3DErrorBoundary>
      <Canvas
        shadows
        camera={{ position: [4.5, 2.2, 5.5], fov: 45, near: 0.01, far: 200 }}
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.1,
          powerPreference: 'high-performance',
          failIfMajorPerformanceCaveat: false,
        }}
        style={{ background: bgColor }}
        onPointerMissed={() => selectPart(null)}
        onCreated={({ gl }) => {
          gl.setClearColor(bgColor);
        }}
      >
        <color attach="background" args={[bgColor]} />
        <fog attach="fog" args={[bgColor, 20, 60]} />
        <SceneContent />
        <OrbitControls
          enableDamping
          dampingFactor={0.08}
          minDistance={1}
          maxDistance={25}
          maxPolarAngle={Math.PI / 2 + 0.05}
        />
      </Canvas>
    </Scene3DErrorBoundary>
  );
}
