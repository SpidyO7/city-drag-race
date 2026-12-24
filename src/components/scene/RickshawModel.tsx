import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { PAINTS, PaintId } from '../../data/gameData';

interface RickshawModelProps {
  paint: PaintId;
  wheelAngleRef?: () => number;
  nitroActiveRef?: () => boolean;
  speedRef?: () => number;
  isRival?: boolean;
  spinShowcase?: boolean;
  hornFlashRef?: () => number;
  scale?: number;
}

function createHornOkTexture(bumperColor: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  // Colorful desi truck-art background
  ctx.fillStyle = bumperColor;
  ctx.fillRect(0, 0, 512, 128);

  // Decorative top & bottom border
  ctx.fillStyle = '#140b18';
  ctx.fillRect(0, 0, 512, 12);
  ctx.fillRect(0, 116, 512, 12);

  // Diamond marigold motif
  for (let x = 24; x < 500; x += 36) {
    ctx.fillStyle = x % 72 === 24 ? '#facc15' : '#ef4444';
    ctx.beginPath();
    ctx.moveTo(x, 16);
    ctx.lineTo(x + 8, 24);
    ctx.lineTo(x, 32);
    ctx.lineTo(x - 8, 24);
    ctx.closePath();
    ctx.fill();
  }

  // Main painted text
  ctx.font = '900 48px Impact, Arial Black, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = 8;
  ctx.strokeStyle = '#140b18';
  ctx.strokeText('HORN  OK  PLEASE', 256, 74);
  ctx.fillStyle = '#fef08a';
  ctx.fillText('HORN  OK  PLEASE', 256, 74);

  // Side accent dots
  ctx.fillStyle = '#22c55e';
  ctx.beginPath();
  ctx.arc(36, 74, 12, 0, Math.PI * 2);
  ctx.arc(476, 74, 12, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const SMOKE_COUNT = 12;

export function RickshawModel({
  paint,
  wheelAngleRef,
  nitroActiveRef,
  speedRef,
  isRival = false,
  spinShowcase = false,
  hornFlashRef,
  scale = 1,
}: RickshawModelProps) {
  const cfg = PAINTS[paint];
  const rootRef = useRef<THREE.Group>(null);
  const bodyRef = useRef<THREE.Group>(null);
  const wFrontRef = useRef<THREE.Group>(null);
  const wLeftRef = useRef<THREE.Group>(null);
  const wRightRef = useRef<THREE.Group>(null);
  const flameRef = useRef<THREE.Group>(null);
  const headGlowRef = useRef<THREE.MeshStandardMaterial>(null);
  const smokeRefs = useRef<(THREE.Mesh | null)[]>([]);
  const scarfRef = useRef<THREE.Mesh>(null);

  const smokeState = useRef(
    Array.from({ length: SMOKE_COUNT }, (_, i) => ({
      t: i / SMOKE_COUNT,
      ox: (Math.random() - 0.5) * 0.25,
      oy: (Math.random() - 0.5) * 0.12,
    })),
  );

  const hornTex = useMemo(() => createHornOkTexture(cfg.bumper), [cfg.bumper]);

  useEffect(() => {
    return () => {
      hornTex.dispose();
    };
  }, [hornTex]);

  useFrame((state, delta) => {
    const dt = Math.min(0.05, delta);
    const t = state.clock.elapsedTime;
    const speed = speedRef ? speedRef() : spinShowcase ? 6 : 0;
    const nitro = nitroActiveRef ? nitroActiveRef() : false;
    const wAngle = wheelAngleRef ? wheelAngleRef() : t * (spinShowcase ? 4 : 0);
    const hornFlash = hornFlashRef ? hornFlashRef() : 0;

    if (rootRef.current && spinShowcase) {
      rootRef.current.rotation.y = Math.sin(t * 0.35) * 0.45 + t * 0.45;
    }

    // Subtle suspension bounce
    if (bodyRef.current) {
      const vibAmp = spinShowcase ? 0.012 : 0.018 + Math.min(0.025, speed * 0.0007) + (nitro ? 0.02 : 0);
      bodyRef.current.position.y = Math.sin(t * (14 + speed * 0.45)) * vibAmp + (hornFlash > 0 ? 0.025 : 0);
      bodyRef.current.rotation.z = Math.sin(t * 8.5) * (0.008 + (nitro ? 0.015 : 0));
    }

    // Spinning wheels (axis X)
    if (wFrontRef.current) wFrontRef.current.rotation.x = wAngle;
    if (wLeftRef.current) wLeftRef.current.rotation.x = wAngle;
    if (wRightRef.current) wRightRef.current.rotation.x = wAngle;

    // Driver scarf flutter
    if (scarfRef.current) {
      scarfRef.current.rotation.x = 0.25 + Math.min(0.9, speed * 0.025) + Math.sin(t * 20) * 0.14;
      scarfRef.current.rotation.y = Math.sin(t * 14) * 0.22;
    }

    // Headlight pulse on horn
    if (headGlowRef.current) {
      headGlowRef.current.emissiveIntensity = hornFlash > 0 ? 4.5 : nitro ? 3.2 : 2.1;
    }

    // Nitro jet flames
    if (flameRef.current) {
      flameRef.current.visible = nitro;
      if (nitro) {
        const s = 0.85 + Math.sin(t * 52) * 0.25;
        flameRef.current.scale.set(s, s, 1.0 + Math.random() * 0.65);
      }
    }

    // Exhaust smoke particles
    smokeState.current.forEach((p, idx) => {
      const mesh = smokeRefs.current[idx];
      if (!mesh) return;
      p.t += dt * (nitro ? 4.5 : speed > 2 ? 2.2 : 0.9);
      if (p.t >= 1) {
        p.t = 0;
        p.ox = (Math.random() - 0.5) * 0.22;
        p.oy = (Math.random() - 0.5) * 0.12;
      }
      const life = p.t;
      const distBack = 1.45 + life * (nitro ? 3.4 : 1.5 + speed * 0.04);
      mesh.position.set(p.ox + Math.sin(life * 6 + idx) * 0.08, 0.26 + life * (nitro ? 0.35 : 0.65) + p.oy, distBack);
      const sc = nitro ? 0.18 + (1 - life) * 0.26 : 0.09 + life * 0.24;
      mesh.scale.setScalar(sc);
      const mat = mesh.material as THREE.MeshBasicMaterial;
      if (nitro) {
        mat.color.set(life < 0.38 ? '#38bdf8' : life < 0.72 ? '#f97316' : '#fef08a');
        mat.opacity = (1 - life) * 0.88;
      } else {
        mat.color.set('#d1d5db');
        mat.opacity = (1 - life) * (speed > 2 ? 0.42 : 0.22);
      }
    });
  });

  const wheelMesh = (
    <group>
      <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.31, 0.31, 0.18, 16]} />
        <meshStandardMaterial color="#18181b" roughness={0.85} />
      </mesh>
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.17, 0.17, 0.2, 10]} />
        <meshStandardMaterial color={isRival ? '#f59e0b' : cfg.trim} metalness={0.5} roughness={0.3} />
      </mesh>
      {/* Spokes for visible rotation */}
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <boxGeometry args={[0.06, 0.28, 0.22]} />
        <meshStandardMaterial color="#27272a" />
      </mesh>
    </group>
  );

  return (
    <group ref={rootRef} scale={scale}>
      {/* Suspension animated chassis group */}
      <group ref={bodyRef}>
        {/* Chassis base floor */}
        <mesh position={[0, 0.34, 0.1]} castShadow receiveShadow>
          <boxGeometry args={[1.42, 0.18, 2.38]} />
          <meshStandardMaterial color="#1f2937" roughness={0.7} />
        </mesh>

        {/* Bling neon underglow strip */}
        {paint === 'bling' && (
          <mesh position={[0, 0.24, 0.1]}>
            <boxGeometry args={[1.3, 0.04, 2.0]} />
            <meshStandardMaterial
              color="#22d3ee"
              emissive="#22d3ee"
              emissiveIntensity={3.2}
              toneMapped={false}
            />
          </mesh>
        )}

        {/* Rear lower body (Green in classic) */}
        <mesh position={[0, 0.72, 0.42]} castShadow receiveShadow>
          <boxGeometry args={[1.46, 0.68, 1.66]} />
          <meshStandardMaterial
            color={cfg.bodyLower}
            metalness={cfg.metalness}
            roughness={cfg.roughness}
            emissive={cfg.emissive ?? '#000000'}
            emissiveIntensity={cfg.emissiveIntensity ?? 0}
          />
        </mesh>

        {/* Decorative yellow/trim waist stripe */}
        <mesh position={[0, 1.07, 0.42]}>
          <boxGeometry args={[1.5, 0.11, 1.68]} />
          <meshStandardMaterial color={cfg.bodyUpper} metalness={cfg.metalness} roughness={cfg.roughness} />
        </mesh>

        {/* Front curved nose cowl (faces -Z down the road!) */}
        <mesh position={[0, 0.76, -0.78]} castShadow receiveShadow>
          <boxGeometry args={[1.08, 0.82, 0.92]} />
          <meshStandardMaterial
            color={cfg.bodyLower}
            metalness={cfg.metalness}
            roughness={cfg.roughness}
            emissive={cfg.emissive ?? '#000000'}
            emissiveIntensity={cfg.emissiveIntensity ?? 0}
          />
        </mesh>
        {/* Front rounded mudguard */}
        <mesh position={[0, 0.56, -1.16]} castShadow>
          <boxGeometry args={[0.42, 0.26, 0.54]} />
          <meshStandardMaterial color={cfg.bodyUpper} metalness={cfg.metalness} roughness={cfg.roughness} />
        </mesh>
        {/* Front yellow face panel */}
        <mesh position={[0, 1.02, -1.04]} rotation={[-0.22, 0, 0]} castShadow>
          <boxGeometry args={[1.06, 0.42, 0.44]} />
          <meshStandardMaterial color={cfg.bodyUpper} metalness={cfg.metalness} roughness={cfg.roughness} />
        </mesh>

        {/* Iconic central round headlight */}
        <group position={[0, 0.88, -1.26]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.17, 0.19, 0.1, 16]} />
            <meshStandardMaterial color="#27272a" metalness={0.6} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0, -0.05]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.135, 0.135, 0.04, 16]} />
            <meshStandardMaterial
              ref={headGlowRef}
              color="#fffbeb"
              emissive="#fef08a"
              emissiveIntensity={2.1}
              toneMapped={false}
            />
          </mesh>
        </group>

        {/* Side orange turn indicators */}
        {[-0.42, 0.42].map((sx) => (
          <mesh key={sx} position={[sx, 0.72, -1.24]}>
            <boxGeometry args={[0.12, 0.08, 0.06]} />
            <meshStandardMaterial color="#fb923c" emissive="#f97316" emissiveIntensity={1.6} />
          </mesh>
        ))}

        {/* Windshield frame & clear glass */}
        <group position={[0, 1.44, -0.78]} rotation={[-0.22, 0, 0]}>
          <mesh>
            <boxGeometry args={[1.18, 0.56, 0.06]} />
            <meshStandardMaterial color="#bae6fd" transparent opacity={0.48} metalness={0.6} roughness={0.1} />
          </mesh>
          {/* Windshield outer metal bars */}
          <mesh position={[-0.6, 0, 0]}>
            <boxGeometry args={[0.07, 0.62, 0.09]} />
            <meshStandardMaterial color={cfg.bodyUpper} />
          </mesh>
          <mesh position={[0.6, 0, 0]}>
            <boxGeometry args={[0.07, 0.62, 0.09]} />
            <meshStandardMaterial color={cfg.bodyUpper} />
          </mesh>
          <mesh position={[0, 0.3, 0]}>
            <boxGeometry args={[1.26, 0.07, 0.09]} />
            <meshStandardMaterial color={cfg.bodyUpper} />
          </mesh>
        </group>

        {/* Rear pillar supports */}
        {[-0.68, 0.68].map((px) => (
          <mesh key={px} position={[px, 1.42, 1.15]} castShadow>
            <boxGeometry args={[0.08, 0.85, 0.09]} />
            <meshStandardMaterial color={cfg.bodyUpper} />
          </mesh>
        ))}
        {/* Mid side pillar bars */}
        {[-0.68, 0.68].map((px) => (
          <mesh key={`mid-${px}`} position={[px, 1.42, 0.25]}>
            <boxGeometry args={[0.06, 0.82, 0.06]} />
            <meshStandardMaterial color="#1f2937" />
          </mesh>
        ))}

        {/* Classic arched fabric canopy roof */}
        <group position={[0, 1.84, 0.16]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[1.48, 0.2, 2.28]} />
            <meshStandardMaterial color={cfg.canopy} roughness={0.82} />
          </mesh>
          <mesh position={[0, 0.11, 0]}>
            <boxGeometry args={[1.24, 0.1, 2.08]} />
            <meshStandardMaterial color={cfg.canopy} roughness={0.85} />
          </mesh>
          {/* Roof stripe / Bling crown */}
          <mesh position={[0, 0.17, 0]}>
            <boxGeometry args={[0.38, 0.03, 1.9]} />
            <meshStandardMaterial
              color={cfg.accentGlow ?? cfg.bodyUpper}
              emissive={cfg.accentGlow ?? '#000000'}
              emissiveIntensity={cfg.accentGlow ? 2.2 : 0}
            />
          </mesh>
          {/* Cute top meter / "TAXI / AUTO" mini signboard */}
          <mesh position={[0, 0.22, -0.78]}>
            <boxGeometry args={[0.52, 0.14, 0.18]} />
            <meshStandardMaterial color="#fef08a" emissive="#facc15" emissiveIntensity={0.6} />
          </mesh>
        </group>

        {/* Rear upper canvas flap */}
        <mesh position={[0, 1.42, 1.24]} castShadow>
          <boxGeometry args={[1.42, 0.72, 0.08]} />
          <meshStandardMaterial color={cfg.canopy} roughness={0.88} />
        </mesh>
        {/* Rear window cutout accent */}
        <mesh position={[0, 1.48, 1.29]}>
          <boxGeometry args={[0.78, 0.34, 0.03]} />
          <meshStandardMaterial color="#0f172a" roughness={0.2} metalness={0.5} />
        </mesh>

        {/* Driver silhouette inside */}
        <group position={[0, 0.92, -0.25]}>
          {/* Torso */}
          <mesh position={[0, 0.18, 0]}>
            <boxGeometry args={[0.42, 0.44, 0.28]} />
            <meshStandardMaterial color={isRival ? '#dc2626' : '#f8fafc'} roughness={0.8} />
          </mesh>
          {/* Head */}
          <mesh position={[0, 0.54, 0]}>
            <sphereGeometry args={[0.16, 12, 10]} />
            <meshStandardMaterial color="#8d5524" roughness={0.7} />
          </mesh>
          {/* Cool hair / cap */}
          <mesh position={[0, 0.65, -0.02]}>
            <boxGeometry args={[0.28, 0.08, 0.3]} />
            <meshStandardMaterial color={isRival ? '#111827' : '#f59e0b'} />
          </mesh>
          {/* Fluttering desi scarf */}
          <mesh ref={scarfRef} position={[0.16, 0.36, 0.28]}>
            <boxGeometry args={[0.1, 0.04, 0.52]} />
            <meshStandardMaterial color={isRival ? '#fde047' : '#ef4444'} />
          </mesh>
        </group>

        {/* Rear passenger seat */}
        <mesh position={[0, 0.78, 0.72]}>
          <boxGeometry args={[1.18, 0.38, 0.54]} />
          <meshStandardMaterial color="#451a03" roughness={0.9} />
        </mesh>

        {/* HORN OK PLEASE rear bumper sign!! */}
        <mesh position={[0, 0.68, 1.28]} castShadow>
          <boxGeometry args={[1.38, 0.36, 0.06]} />
          <meshStandardMaterial map={hornTex} roughness={0.45} metalness={0.1} />
        </mesh>

        {/* Rear bumper metal bar */}
        <mesh position={[0, 0.36, 1.32]} castShadow>
          <boxGeometry args={[1.52, 0.14, 0.14]} />
          <meshStandardMaterial color="#27272a" metalness={0.7} roughness={0.35} />
        </mesh>

        {/* Tail lights */}
        {[-0.56, 0.56].map((tx) => (
          <mesh key={tx} position={[tx, 0.88, 1.27]}>
            <boxGeometry args={[0.22, 0.14, 0.05]} />
            <meshStandardMaterial
              color="#ef4444"
              emissive="#ef4444"
              emissiveIntensity={2.2}
              toneMapped={false}
            />
          </mesh>
        ))}

        {/* Rear exhaust pipe */}
        <mesh position={[0.42, 0.28, 1.38]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.075, 0.06, 0.36, 10]} />
          <meshStandardMaterial color="#52525b" metalness={0.8} roughness={0.28} />
        </mesh>

        {/* Side mirrors */}
        {[-0.72, 0.72].map((mx) => (
          <mesh key={mx} position={[mx, 1.28, -0.68]}>
            <boxGeometry args={[0.14, 0.1, 0.05]} />
            <meshStandardMaterial color="#d4d4d8" metalness={0.85} roughness={0.2} />
          </mesh>
        ))}

        {/* Dual Chai-CNG Nitro Exhaust Flame Cones */}
        <group ref={flameRef} position={[0.42, 0.28, 1.62]} visible={false}>
          <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.55]}>
            <coneGeometry args={[0.24, 1.4, 10]} />
            <meshBasicMaterial color="#38bdf8" transparent opacity={0.92} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.35]}>
            <coneGeometry args={[0.14, 0.95, 10]} />
            <meshBasicMaterial color="#fef08a" transparent opacity={0.95} />
          </mesh>
        </group>

        {/* Rival indicator arrow above rival */}
        {isRival && (
          <mesh position={[0, 2.55, 0]} rotation={[Math.PI, 0, 0]}>
            <coneGeometry args={[0.22, 0.38, 6]} />
            <meshStandardMaterial color="#f43f5e" emissive="#f43f5e" emissiveIntensity={1.6} toneMapped={false} />
          </mesh>
        )}
      </group>

      {/* 3 Wheels */}
      <group ref={wFrontRef} position={[0, 0.31, -1.16]}>
        {wheelMesh}
      </group>
      <group ref={wLeftRef} position={[-0.72, 0.31, 0.72]}>
        {wheelMesh}
      </group>
      <group ref={wRightRef} position={[0.72, 0.31, 0.72]}>
        {wheelMesh}
      </group>

      {/* Exhaust smoke puff pool */}
      {Array.from({ length: SMOKE_COUNT }).map((_, i) => (
        <mesh
          key={i}
          ref={(el) => {
            smokeRefs.current[i] = el;
          }}
        >
          <sphereGeometry args={[0.5, 7, 7]} />
          <meshBasicMaterial color="#d1d5db" transparent opacity={0.3} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
}
