import React, { useRef, useEffect, Suspense, useState } from 'react';
import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber';
import { OrbitControls, Stars, Html, useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { COUNTRY_COORDS, COUNTRY_NAMES } from '../../types/energy';
import type { CountryCode } from '../../types/energy';
import { getCountryFlag } from '../../lib/utils';

// ── Lat/lon to 3D sphere position ──────────────────────────────
function latLonToVec3(lat: number, lon: number, r: number): THREE.Vector3 {
  const phi   = (90 - lat)  * (Math.PI / 180);
  const theta = (lon + 180) * (Math.PI / 180);
  return new THREE.Vector3(
    -r * Math.sin(phi) * Math.cos(theta),
     r * Math.cos(phi),
     r * Math.sin(phi) * Math.sin(theta)
  );
}

// ── Atmosphere shader ───────────────────────────────────────────
const AtmosphereShader = {
  vertexShader: `
    varying vec3 vNormal;
    void main() {
      vNormal = normalize(normalMatrix * normal);
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    varying vec3 vNormal;
    uniform vec3 glowColor;
    void main() {
      float intensity = pow(0.65 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 3.0);
      gl_FragColor = vec4(glowColor, 1.0) * intensity;
    }
  `,
};

function Atmosphere() {
  const materialRef = useRef<THREE.ShaderMaterial>(null);
  return (
    <mesh scale={[1.15, 1.15, 1.15]}>
      <sphereGeometry args={[1, 64, 64]} />
      <shaderMaterial
        ref={materialRef}
        vertexShader={AtmosphereShader.vertexShader}
        fragmentShader={AtmosphereShader.fragmentShader}
        uniforms={{ glowColor: { value: new THREE.Color('#4cc9f0') } }}
        side={THREE.BackSide}
        blending={THREE.AdditiveBlending}
        transparent
      />
    </mesh>
  );
}

// ── Marker on the globe surface ─────────────────────────────────
function GlobeMarker({
  country, value, maxValue, onClick, isSelected,
}: {
  country: CountryCode;
  value: number;
  maxValue: number;
  onClick: (c: CountryCode) => void;
  isSelected: boolean;
}) {
  const coords = COUNTRY_COORDS[country];
  const pos    = latLonToVec3(coords[1], coords[0], 1.02);

  // Make marker look at center (normal to sphere surface)
  const up   = pos.clone().normalize();
  const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), up);

  const ringRef  = useRef<THREE.Mesh>(null);
  const coneRef  = useRef<THREE.Mesh>(null);
  const t        = value / Math.max(maxValue, 1);
  const pinHeight = 0.05 + t * 0.12;
  const pinColor  = isSelected ? '#ffffff' : `hsl(${150 - t * 90}, 90%, ${45 + t * 20}%)`;

  useFrame(({ clock }) => {
    if (ringRef.current) {
      const scale = 1 + 0.35 * Math.abs(Math.sin(clock.elapsedTime * 2 + coords[0]));
      ringRef.current.scale.setScalar(scale);
      (ringRef.current.material as THREE.MeshBasicMaterial).opacity = 0.55 - 0.3 * Math.abs(Math.sin(clock.elapsedTime * 2 + coords[0]));
    }
  });

  return (
    <group position={pos} quaternion={quat}>
      {/* Pin body */}
      <mesh
        ref={coneRef}
        position={[0, pinHeight / 2, 0]}
        onClick={e => { e.stopPropagation(); onClick(country); }}
        onPointerOver={() => { document.body.style.cursor = 'pointer'; }}
        onPointerOut ={() => { document.body.style.cursor = 'auto'; }}
      >
        <cylinderGeometry args={[0.008, isSelected ? 0.018 : 0.012, pinHeight, 6]} />
        <meshStandardMaterial
          color={pinColor}
          emissive={pinColor}
          emissiveIntensity={isSelected ? 2.5 : 1.2}
          roughness={0.1}
          metalness={0.6}
        />
      </mesh>

      {/* Dot cap */}
      <mesh position={[0, pinHeight + 0.012, 0]}
        onClick={e => { e.stopPropagation(); onClick(country); }}>
        <sphereGeometry args={[isSelected ? 0.022 : 0.013, 12, 12]} />
        <meshStandardMaterial
          color={pinColor}
          emissive={pinColor}
          emissiveIntensity={isSelected ? 3 : 1.5}
          roughness={0}
          metalness={0.8}
        />
      </mesh>

      {/* Pulse ring */}
      <mesh ref={ringRef} rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.02, 0.032, 20]} />
        <meshBasicMaterial
          color={pinColor}
          transparent
          opacity={0.45}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Tooltip when selected */}
      {isSelected && (
        <Html distanceFactor={4} center position={[0, pinHeight + 0.08, 0]}>
          <div style={{
            background: 'rgba(5,13,24,0.95)',
            border: '1px solid rgba(16,185,129,0.35)',
            borderRadius: 10,
            padding: '6px 12px',
            fontSize: 11,
            color: '#e1f5ef',
            whiteSpace: 'nowrap',
            pointerEvents: 'none',
            boxShadow: '0 4px 20px rgba(0,0,0,0.5)',
            backdropFilter: 'blur(8px)',
          }}>
            <p style={{ fontWeight: 700, color: '#34d399', fontFamily: 'Space Grotesk', fontSize: 12 }}>
              {getCountryFlag(country)} {COUNTRY_NAMES[country]}
            </p>
            <p style={{ color: '#8fb4a8', marginTop: 2 }}>🌿 {value.toFixed(1)}% renewable</p>
          </div>
        </Html>
      )}
    </group>
  );
}

// ── Procedural Earth using vertex colors ────────────────────────
function EarthSphere({
  data, onCountryClick, selectedCountry,
}: {
  data: Array<{ country: CountryCode; value: number }>;
  onCountryClick: (c: CountryCode) => void;
  selectedCountry: CountryCode | null;
}) {
  const globeRef = useRef<THREE.Mesh>(null);
  const maxValue = Math.max(...data.map(d => d.value), 1);

  useFrame((_, delta) => {
    if (globeRef.current && !selectedCountry) {
      globeRef.current.rotation.y += delta * 0.07;
    }
  });

  // Create a canvas texture to paint a basic earth
  const earthTexture = useRef<THREE.CanvasTexture | null>(null);
  useEffect(() => {
    const size = 1024;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size / 2;
    const ctx = canvas.getContext('2d')!;

    // Ocean gradient base
    const ocean = ctx.createLinearGradient(0, 0, 0, canvas.height);
    ocean.addColorStop(0,   '#0a1628');
    ocean.addColorStop(0.3, '#0d2245');
    ocean.addColorStop(0.7, '#0a1e3d');
    ocean.addColorStop(1,   '#081529');
    ctx.fillStyle = ocean;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Continent shapes (approximate painted masses)
    ctx.fillStyle = 'rgba(22, 68, 48, 0.85)';
    // North America
    ctx.beginPath(); ctx.ellipse(220, 160, 85, 80, -0.2, 0, Math.PI * 2); ctx.fill();
    // South America
    ctx.beginPath(); ctx.ellipse(270, 290, 45, 75, 0.15, 0, Math.PI * 2); ctx.fill();
    // Europe
    ctx.beginPath(); ctx.ellipse(490, 140, 42, 38, 0.1, 0, Math.PI * 2); ctx.fill();
    // Africa
    ctx.beginPath(); ctx.ellipse(495, 255, 60, 90, 0, 0, Math.PI * 2); ctx.fill();
    // Asia
    ctx.beginPath(); ctx.ellipse(680, 155, 130, 70, -0.05, 0, Math.PI * 2); ctx.fill();
    // Australia
    ctx.beginPath(); ctx.ellipse(760, 305, 55, 40, 0.1, 0, Math.PI * 2); ctx.fill();
    // Greenland
    ctx.fillStyle = 'rgba(18, 55, 40, 0.7)';
    ctx.beginPath(); ctx.ellipse(320, 80, 30, 28, 0, 0, Math.PI * 2); ctx.fill();

    // Lat/lon grid
    ctx.strokeStyle = 'rgba(16, 185, 129, 0.12)';
    ctx.lineWidth = 0.5;
    for (let lat = -80; lat <= 80; lat += 30) {
      const y = ((90 - lat) / 180) * canvas.height;
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvas.width, y); ctx.stroke();
    }
    for (let lon = -180; lon < 180; lon += 30) {
      const x = ((lon + 180) / 360) * canvas.width;
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, canvas.height); ctx.stroke();
    }

    // Specular-like shimmer on ocean
    const shimmer = ctx.createRadialGradient(380, 120, 0, 380, 120, 400);
    shimmer.addColorStop(0,   'rgba(16,185,129,0.06)');
    shimmer.addColorStop(0.5, 'rgba(76,201,240,0.03)');
    shimmer.addColorStop(1,   'rgba(0,0,0,0)');
    ctx.fillStyle = shimmer;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    earthTexture.current = new THREE.CanvasTexture(canvas);
    if (globeRef.current) {
      (globeRef.current.material as THREE.MeshStandardMaterial).map = earthTexture.current;
      (globeRef.current.material as THREE.MeshStandardMaterial).needsUpdate = true;
    }
    return () => { earthTexture.current?.dispose(); };
  }, []);

  return (
    <group>
      {/* Earth sphere with canvas texture */}
      <mesh ref={globeRef}>
        <sphereGeometry args={[1, 96, 96]} />
        <meshStandardMaterial
          roughness={0.75}
          metalness={0.1}
        />
      </mesh>

      {/* Thin lat/lon wireframe overlay */}
      <mesh>
        <sphereGeometry args={[1.003, 32, 32]} />
        <meshBasicMaterial
          color="#10b981"
          wireframe
          transparent
          opacity={0.04}
        />
      </mesh>

      {/* Atmosphere glow */}
      <Atmosphere />

      {/* Country data markers */}
      {data.map(d => (
        <GlobeMarker
          key={d.country}
          country={d.country}
          value={d.value}
          maxValue={maxValue}
          onClick={onCountryClick}
          isSelected={selectedCountry === d.country}
        />
      ))}
    </group>
  );
}

// ── Main export ─────────────────────────────────────────────────
interface Globe3DProps {
  data: Array<{ country: CountryCode; value: number }>;
  onCountryClick?: (c: CountryCode) => void;
  selectedCountry?: CountryCode | null;
}

export default function Globe3D({ data, onCountryClick, selectedCountry = null }: Globe3DProps) {
  return (
    <div className="w-full h-full relative" style={{ background: 'radial-gradient(ellipse at center, #0d1b35 0%, #050d18 70%)' }}>
      <Canvas
        camera={{ position: [0, 0.4, 2.8], fov: 42 }}
        gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
        dpr={[1, 1.5]}
      >
        {/* Lighting setup — simulate sunlight */}
        <ambientLight intensity={0.15} />
        <directionalLight
          position={[5, 3, 4]}
          intensity={1.8}
          color="#fff8f0"
          castShadow
        />
        {/* Rim / backlight */}
        <pointLight position={[-6, -2, -4]} intensity={0.4} color="#4cc9f0" />
        {/* Subtle fill */}
        <pointLight position={[0,  5,  0]} intensity={0.15} color="#ffffff" />

        {/* Milky Way-style star field */}
        <Stars
          radius={90}
          depth={60}
          count={5000}
          factor={3}
          saturation={0.4}
          fade
          speed={0.3}
        />

        {/* Globe */}
        <EarthSphere
          data={data}
          onCountryClick={c => onCountryClick?.(c)}
          selectedCountry={selectedCountry}
        />

        <OrbitControls
          enableZoom
          enablePan={false}
          minDistance={1.7}
          maxDistance={5}
          autoRotate={!selectedCountry}
          autoRotateSpeed={0.35}
          enableDamping
          dampingFactor={0.08}
          rotateSpeed={0.5}
        />
      </Canvas>

      {/* Overlay legend */}
      <div style={{
        position: 'absolute', bottom: 12, left: 12, fontSize: 10,
        color: 'rgba(139,180,168,0.7)', pointerEvents: 'none',
        display: 'flex', alignItems: 'center', gap: 6,
      }}>
        <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#f43f5e', display: 'inline-block' }} />
        Low renewable
        <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#10b981', display: 'inline-block', marginLeft: 4 }} />
        High renewable
      </div>
    </div>
  );
}
