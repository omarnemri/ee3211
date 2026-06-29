import React, { useRef, useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { useSceneStore, PartMaterial } from '@/store/sceneStore';

// Car geometry constants
const WR = 0.34;  // wheel radius
const WW = 0.22;  // wheel width
const WX = 0.90;  // half-track
const FZ = 1.32;  // front wheel Z
const RZ = -1.02; // rear wheel Z
const WY = WR;    // wheel center Y (sits on ground)

function useSyncedMaterial(id: string, matOverride?: Partial<PartMaterial>) {
  const mat = useSceneStore(s => s.getPart(id)?.material);
  const ref = useRef<THREE.MeshPhysicalMaterial>(null!);

  const effectiveMat = mat ? { ...mat, ...matOverride } : matOverride;

  useEffect(() => {
    if (!ref.current || !effectiveMat) return;
    ref.current.color.set(effectiveMat.color ?? '#ffffff');
    ref.current.metalness = effectiveMat.metallic ?? 0;
    ref.current.roughness = effectiveMat.roughness ?? 0.5;
    ref.current.clearcoat = effectiveMat.clearCoat ?? 0;
    ref.current.clearcoatRoughness = effectiveMat.clearCoatRoughness ?? 0.05;
    ref.current.opacity = effectiveMat.opacity ?? 1;
    ref.current.transparent = (effectiveMat.opacity ?? 1) < 1 || (effectiveMat.transmission ?? 0) > 0;
    ref.current.transmission = effectiveMat.transmission ?? 0;
    ref.current.emissive.set(effectiveMat.emissive ?? '#000000');
    ref.current.emissiveIntensity = effectiveMat.emissiveIntensity ?? 0;
    ref.current.wireframe = effectiveMat.wireframe ?? false;
    ref.current.needsUpdate = true;
  }, [effectiveMat]);

  return ref;
}

interface PartMeshProps {
  id: string;
  children?: React.ReactNode;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: [number, number, number];
  geometry: THREE.BufferGeometry;
  matOverride?: Partial<PartMaterial>;
  registerRef?: (id: string, obj: THREE.Object3D | null) => void;
}

function PartMesh({ id, position = [0,0,0], rotation = [0,0,0], scale = [1,1,1], geometry, matOverride, registerRef }: PartMeshProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const matRef = useSyncedMaterial(id, matOverride);
  const visible = useSceneStore(s => s.getPart(id)?.visible ?? true);
  const selectedId = useSceneStore(s => s.selectedId);
  const selectPart = useSceneStore(s => s.selectPart);
  const activeTool = useSceneStore(s => s.activeTool);
  const locked = useSceneStore(s => s.getPart(id)?.locked ?? false);
  const isSelected = selectedId === id;

  useEffect(() => {
    if (registerRef) registerRef(id, meshRef.current);
    return () => { if (registerRef) registerRef(id, null); };
  }, [id, registerRef]);

  if (!visible) return null;

  return (
    <mesh
      ref={meshRef}
      position={position}
      rotation={rotation}
      scale={scale}
      geometry={geometry}
      onClick={(e) => {
        if (activeTool === 'select' || activeTool === 'move' || activeTool === 'rotate' || activeTool === 'scale') {
          e.stopPropagation();
          if (!locked) selectPart(id);
        }
      }}
      onPointerOver={(e) => {
        if (!locked) {
          e.stopPropagation();
          document.body.style.cursor = 'pointer';
        }
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'default';
      }}
    >
      <primitive object={geometry} attach="geometry" />
      <meshPhysicalMaterial
        ref={matRef}
        color={matOverride?.color ?? '#ffffff'}
        metalness={matOverride?.metallic ?? 0}
        roughness={matOverride?.roughness ?? 0.5}
        clearcoat={matOverride?.clearCoat ?? 0}
        clearcoatRoughness={matOverride?.clearCoatRoughness ?? 0.05}
        opacity={matOverride?.opacity ?? 1}
        transparent={(matOverride?.opacity ?? 1) < 1 || (matOverride?.transmission ?? 0) > 0}
        transmission={matOverride?.transmission ?? 0}
        ior={1.5}
        side={THREE.DoubleSide}
      />
      {isSelected && (
        <mesh geometry={geometry}>
          <meshBasicMaterial color="#5b9dff" wireframe side={THREE.FrontSide} />
        </mesh>
      )}
    </mesh>
  );
}

interface CarModelProps {
  registerRef: (id: string, obj: THREE.Object3D | null) => void;
}

export function CarModel({ registerRef }: CarModelProps) {
  const geometries = useMemo(() => {
    const b = (w: number, h: number, d: number, r = 0.02) => new THREE.BoxGeometry(w, h, d);

    return {
      // === LOWER BODY ===
      body_lower: b(1.90, 0.60, 3.90),
      body_sill: b(2.00, 0.10, 3.60),

      // === CABIN ===
      cabin: b(1.45, 0.50, 1.55),

      // === PANELS ===
      hood: b(1.72, 0.07, 1.20),
      roof: b(1.40, 0.06, 1.30),
      trunk: b(1.60, 0.07, 0.70),
      front_bumper: b(1.92, 0.34, 0.28),
      rear_bumper: b(1.92, 0.30, 0.24),

      // === DOORS ===
      door_fl: b(0.05, 0.52, 1.18),
      door_fr: b(0.05, 0.52, 1.18),
      door_rl: b(0.05, 0.45, 0.90),
      door_rr: b(0.05, 0.45, 0.90),

      // === GLASS ===
      windshield: new THREE.PlaneGeometry(1.36, 0.72),
      rear_window: new THREE.PlaneGeometry(1.32, 0.56),
      side_glass: new THREE.PlaneGeometry(1.08, 0.42),

      // === LIGHTS ===
      headlight: b(0.56, 0.11, 0.07),
      taillight: b(0.62, 0.09, 0.06),
      headlight_inner: b(0.50, 0.07, 0.05),

      // === MIRRORS ===
      mirror_base: b(0.06, 0.09, 0.22),
      mirror_glass: b(0.03, 0.06, 0.16),

      // === SPOILER ===
      spoiler_wing: b(1.55, 0.06, 0.30),
      spoiler_strut: b(0.04, 0.22, 0.04),

      // === DIFFUSER ===
      diffuser: b(1.30, 0.12, 0.36),
      diffuser_fin: b(0.02, 0.10, 0.30),

      // === WHEEL ===
      tire: new THREE.CylinderGeometry(WR, WR, WW, 48, 1),
      rim: new THREE.CylinderGeometry(0.24, 0.24, WW + 0.01, 5, 1),
      rim_center: new THREE.CylinderGeometry(0.06, 0.06, WW + 0.02, 12),
      brake_disc: new THREE.CylinderGeometry(0.20, 0.20, 0.03, 32),
      caliper: b(0.10, 0.14, 0.08),

      // === INTERIOR ===
      dashboard: b(1.30, 0.18, 0.48),
      steering_rim: new THREE.TorusGeometry(0.18, 0.025, 8, 32),
      steering_spoke: b(0.025, 0.14, 0.025),
      seat_back: b(0.52, 0.52, 0.08),
      seat_cushion: b(0.52, 0.10, 0.44),
      seat_bolster: b(0.06, 0.30, 0.38),

      // === EXHAUST ===
      exhaust: new THREE.CylinderGeometry(0.055, 0.055, 0.14, 16),
    };
  }, []);

  const reg = registerRef;

  return (
    <group>
      {/* ── LOWER BODY ── */}
      <PartMesh id="body_main" position={[0, 0.34, -0.02]} geometry={geometries.body_lower} registerRef={reg} />
      {/* sill strip */}
      <mesh position={[0, 0.09, -0.02]} geometry={geometries.body_sill}>
        <meshPhysicalMaterial color="#1a1a1a" metalness={0} roughness={0.8} />
      </mesh>

      {/* ── CABIN ── */}
      <mesh position={[0, 0.91, -0.12]} geometry={geometries.cabin}>
        <meshPhysicalMaterial color="#C0392B" metalness={0.1} roughness={0.15} clearcoat={0.95} clearcoatRoughness={0.05} />
      </mesh>

      {/* ── HOOD ── */}
      <PartMesh id="hood" position={[0, 0.670, 1.08]} rotation={[-0.04, 0, 0]} geometry={geometries.hood} registerRef={reg} />

      {/* ── ROOF ── */}
      <PartMesh id="roof" position={[0, 1.165, -0.12]} geometry={geometries.roof} registerRef={reg} />

      {/* ── TRUNK ── */}
      <PartMesh id="trunk" position={[0, 0.665, -1.35]} rotation={[0.05, 0, 0]} geometry={geometries.trunk} registerRef={reg} />

      {/* ── FRONT BUMPER ── */}
      <PartMesh id="front_bumper" position={[0, 0.26, 1.96]} geometry={geometries.front_bumper} registerRef={reg} />

      {/* ── REAR BUMPER ── */}
      <PartMesh id="rear_bumper" position={[0, 0.25, -1.82]} geometry={geometries.rear_bumper} registerRef={reg} />

      {/* ── DOORS ── */}
      <PartMesh id="door_fl" position={[ 0.975, 0.68, 0.26]} geometry={geometries.door_fl} registerRef={reg} />
      <PartMesh id="door_fr" position={[-0.975, 0.68, 0.26]} geometry={geometries.door_fr} registerRef={reg} />
      <PartMesh id="door_rl" position={[ 0.975, 0.66, -0.62]} geometry={geometries.door_rl} registerRef={reg} />
      <PartMesh id="door_rr" position={[-0.975, 0.66, -0.62]} geometry={geometries.door_rr} registerRef={reg} />

      {/* ── WINDSHIELD ── */}
      <PartMesh id="windshield" position={[0, 0.98, 0.70]} rotation={[-0.85, 0, 0]} geometry={geometries.windshield} registerRef={reg}
        matOverride={{ color: '#88aacc', metallic: 0, roughness: 0.05, clearCoat: 1, clearCoatRoughness: 0, opacity: 0.3, transmission: 0.85 }}
      />

      {/* ── REAR WINDOW ── */}
      <PartMesh id="rear_window" position={[0, 0.92, -0.78]} rotation={[0.75, 0, 0]} geometry={geometries.rear_window} registerRef={reg}
        matOverride={{ color: '#88aacc', metallic: 0, roughness: 0.05, clearCoat: 1, clearCoatRoughness: 0, opacity: 0.3, transmission: 0.85 }}
      />

      {/* ── SIDE GLASS ── */}
      <PartMesh id="side_glass_l" position={[ 0.985, 0.96, -0.12]} rotation={[0, Math.PI / 2, 0]} geometry={geometries.side_glass} registerRef={reg}
        matOverride={{ color: '#88aacc', metallic: 0, roughness: 0.05, opacity: 0.25, transmission: 0.85, clearCoat: 1, clearCoatRoughness: 0 }}
      />
      <PartMesh id="side_glass_r" position={[-0.985, 0.96, -0.12]} rotation={[0, Math.PI / 2, 0]} geometry={geometries.side_glass} registerRef={reg}
        matOverride={{ color: '#88aacc', metallic: 0, roughness: 0.05, opacity: 0.25, transmission: 0.85, clearCoat: 1, clearCoatRoughness: 0 }}
      />

      {/* ── HEADLIGHTS ── */}
      <PartMesh id="headlight_l" position={[ 0.68, 0.79, 1.925]} geometry={geometries.headlight} registerRef={reg}
        matOverride={{ color: '#ffffff', metallic: 0, roughness: 0.05, opacity: 0.9, transmission: 0.4, emissive: '#ffeecc', emissiveIntensity: 0.4 }}
      />
      <PartMesh id="headlight_r" position={[-0.68, 0.79, 1.925]} geometry={geometries.headlight} registerRef={reg}
        matOverride={{ color: '#ffffff', metallic: 0, roughness: 0.05, opacity: 0.9, transmission: 0.4, emissive: '#ffeecc', emissiveIntensity: 0.4 }}
      />

      {/* ── TAILLIGHTS ── */}
      <PartMesh id="taillight_l" position={[ 0.72, 0.72, -1.85]} geometry={geometries.taillight} registerRef={reg}
        matOverride={{ color: '#ff1111', metallic: 0, roughness: 0.1, opacity: 0.9, transmission: 0.4, emissive: '#ff2200', emissiveIntensity: 0.6 }}
      />
      <PartMesh id="taillight_r" position={[-0.72, 0.72, -1.85]} geometry={geometries.taillight} registerRef={reg}
        matOverride={{ color: '#ff1111', metallic: 0, roughness: 0.1, opacity: 0.9, transmission: 0.4, emissive: '#ff2200', emissiveIntensity: 0.6 }}
      />

      {/* ── MIRRORS ── */}
      <PartMesh id="mirror_l" position={[ 1.04, 1.06, 0.70]} geometry={geometries.mirror_base} registerRef={reg} />
      <PartMesh id="mirror_r" position={[-1.04, 1.06, 0.70]} geometry={geometries.mirror_base} registerRef={reg} />

      {/* ── SPOILER ── */}
      <PartMesh id="spoiler" position={[0, 1.45, -1.62]} geometry={geometries.spoiler_wing} registerRef={reg} />
      <mesh position={[ 0.60, 1.345, -1.62]} geometry={geometries.spoiler_strut}>
        <meshPhysicalMaterial color="#0a0a0a" metalness={0.6} roughness={0.15} clearcoat={0.8} />
      </mesh>
      <mesh position={[-0.60, 1.345, -1.62]} geometry={geometries.spoiler_strut}>
        <meshPhysicalMaterial color="#0a0a0a" metalness={0.6} roughness={0.15} clearcoat={0.8} />
      </mesh>

      {/* ── DIFFUSER ── */}
      <PartMesh id="diffuser" position={[0, 0.13, -1.76]} rotation={[-0.30, 0, 0]} geometry={geometries.diffuser} registerRef={reg} />
      {[-0.32, -0.16, 0, 0.16, 0.32].map((x, i) => (
        <mesh key={i} position={[x, 0.14, -1.74]} rotation={[-0.30, 0, 0]} geometry={geometries.diffuser_fin}>
          <meshPhysicalMaterial color="#111" metalness={0.5} roughness={0.2} />
        </mesh>
      ))}

      {/* ── WHEELS ── */}
      {([
        [WX, WY, FZ, 'fl'],
        [-WX, WY, FZ, 'fr'],
        [WX, WY, RZ, 'rl'],
        [-WX, WY, RZ, 'rr'],
      ] as [number, number, number, string][]).map(([x, y, z, s]) => (
        <group key={s} position={[x, y, z]} rotation={[0, 0, Math.PI / 2]}>
          {/* Tire */}
          <PartMesh id={`tire_${s}`} position={[0,0,0]} geometry={geometries.tire} registerRef={reg}
            matOverride={{ color: '#111', metallic: 0, roughness: 0.92, clearCoat: 0, opacity: 1, transmission: 0 }}
          />
          {/* Rim */}
          <PartMesh id={`rim_${s}`} position={[0,0,0]} geometry={geometries.rim} registerRef={reg}
            matOverride={{ color: '#c8c8c8', metallic: 0.95, roughness: 0.08, clearCoat: 0, opacity: 1, transmission: 0 }}
          />
          {/* Rim center */}
          <mesh geometry={geometries.rim_center}>
            <meshPhysicalMaterial color="#888" metalness={0.9} roughness={0.2} />
          </mesh>
          {/* Brake disc */}
          <mesh geometry={geometries.brake_disc}>
            <meshPhysicalMaterial color="#444" metalness={0.7} roughness={0.5} />
          </mesh>
          {/* Caliper */}
          <mesh position={[x > 0 ? 0.08 : -0.08, -0.06, 0]} rotation={[0, 0, 0]}>
            <boxGeometry args={[0.10, 0.14, 0.08]} />
            <meshPhysicalMaterial color="#cc2200" metalness={0.3} roughness={0.4} />
          </mesh>
        </group>
      ))}

      {/* ── INTERIOR ── */}
      <PartMesh id="dashboard" position={[0, 0.92, 0.52]} geometry={geometries.dashboard} registerRef={reg} />
      {/* Steering wheel */}
      <group position={[0.36, 0.97, 0.32]} rotation={[-0.35, 0, 0]}>
        <PartMesh id="steering_wheel" position={[0,0,0]} geometry={geometries.steering_rim} registerRef={reg} />
        {[0, Math.PI / 2, -Math.PI / 2].map((r, i) => (
          <mesh key={i} rotation={[0, 0, r]} position={[0, 0, 0]} geometry={geometries.steering_spoke}>
            <meshPhysicalMaterial color="#1a1a1a" roughness={0.85} />
          </mesh>
        ))}
      </group>
      {/* Seats */}
      <group position={[ 0.36, 0.65, -0.15]}>
        <PartMesh id="seat_fl" position={[0, 0, 0]} geometry={geometries.seat_cushion} registerRef={reg} />
        <mesh position={[0, 0.31, -0.28]} geometry={geometries.seat_back}>
          <meshPhysicalMaterial color="#1a1010" roughness={0.85} />
        </mesh>
      </group>
      <group position={[-0.36, 0.65, -0.15]}>
        <PartMesh id="seat_fr" position={[0, 0, 0]} geometry={geometries.seat_cushion} registerRef={reg} />
        <mesh position={[0, 0.31, -0.28]} geometry={geometries.seat_back}>
          <meshPhysicalMaterial color="#1a1010" roughness={0.85} />
        </mesh>
      </group>

      {/* ── EXHAUST ── */}
      <PartMesh id="exhaust_l" position={[ 0.44, 0.20, -1.90]} rotation={[Math.PI / 2, 0, 0]} geometry={geometries.exhaust} registerRef={reg}
        matOverride={{ color: '#c0c0c0', metallic: 0.95, roughness: 0.25, clearCoat: 0, opacity: 1, transmission: 0 }}
      />
      <PartMesh id="exhaust_r" position={[-0.44, 0.20, -1.90]} rotation={[Math.PI / 2, 0, 0]} geometry={geometries.exhaust} registerRef={reg}
        matOverride={{ color: '#c0c0c0', metallic: 0.95, roughness: 0.25, clearCoat: 0, opacity: 1, transmission: 0 }}
      />
    </group>
  );
}
