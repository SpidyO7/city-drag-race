import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { CityId, ROAD_WIDTH } from '../../data/gameData';

function createCheckeredBanner(title: string, accent: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 192;
  const ctx = c.getContext('2d')!;

  const sq = 32;
  for (let y = 0; y < 192; y += sq) {
    for (let x = 0; x < 1024; x += sq) {
      ctx.fillStyle = (x / sq + y / sq) % 2 === 0 ? '#140b18' : '#fef9c3';
      ctx.fillRect(x, y, sq, sq);
    }
  }
  ctx.fillStyle = accent;
  ctx.fillRect(96, 32, 832, 128);
  ctx.strokeStyle = '#140b18';
  ctx.lineWidth = 10;
  ctx.strokeRect(96, 32, 832, 128);

  ctx.font = '900 72px Impact, Arial Black, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fef08a';
  ctx.strokeStyle = '#140b18';
  ctx.lineWidth = 8;
  ctx.strokeText(title, 512, 98);
  ctx.fillText(title, 512, 98);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Iconic Howrah Bridge cantilever steel silhouette */
export function HowrahBridge({ position }: { position: [number, number, number] }) {
  const steel = '#363b47';
  const glow = '#ffcb74';
  return (
    <group position={position}>
      {/* Two towering cantilever pylons */}
      {[-16, 16].map((tx) => (
        <group key={tx} position={[tx, 0, 0]}>
          <mesh position={[0, 18, -3]}>
            <boxGeometry args={[2.2, 36, 2.2]} />
            <meshStandardMaterial color={steel} metalness={0.55} roughness={0.45} />
          </mesh>
          <mesh position={[0, 18, 3]}>
            <boxGeometry args={[2.2, 36, 2.2]} />
            <meshStandardMaterial color={steel} metalness={0.55} roughness={0.45} />
          </mesh>
          {/* Cross braces */}
          {[10, 20, 30, 35].map((y) => (
            <mesh key={y} position={[0, y, 0]}>
              <boxGeometry args={[2.0, 1.5, 6.4]} />
              <meshStandardMaterial color={steel} metalness={0.55} roughness={0.4} />
            </mesh>
          ))}
          {/* Warm bridge beacon */}
          <mesh position={[0, 37, 0]}>
            <sphereGeometry args={[0.9, 10, 8]} />
            <meshBasicMaterial color={glow} />
          </mesh>
        </group>
      ))}
      {/* Main road deck */}
      <mesh position={[0, 9.5, 0]}>
        <boxGeometry args={[76, 1.8, 7.6]} />
        <meshStandardMaterial color="#2a2d36" roughness={0.7} />
      </mesh>
      {/* Sweeping central arch truss */}
      {Array.from({ length: 13 }).map((_, i) => {
        const u = (i - 6) / 6;
        const x = u * 16;
        const y = 11 + (1 - u * u) * 19;
        return (
          <group key={i}>
            <mesh position={[x, y, -3]}>
              <boxGeometry args={[3.2, 1.2, 0.9]} />
              <meshStandardMaterial color={steel} />
            </mesh>
            <mesh position={[x, y, 3]}>
              <boxGeometry args={[3.2, 1.2, 0.9]} />
              <meshStandardMaterial color={steel} />
            </mesh>
            {/* Vertical hanger cables */}
            <mesh position={[x, (9.5 + y) / 2, -3]}>
              <cylinderGeometry args={[0.14, 0.14, Math.max(1, y - 9.5), 6]} />
              <meshStandardMaterial color="#525866" />
            </mesh>
            <mesh position={[x, (9.5 + y) / 2, 3]}>
              <cylinderGeometry args={[0.14, 0.14, Math.max(1, y - 9.5), 6]} />
              <meshStandardMaterial color="#525866" />
            </mesh>
            {/* String lights along deck */}
            <mesh position={[x, 10.7, 3.6]}>
              <sphereGeometry args={[0.32, 6, 6]} />
              <meshBasicMaterial color="#ffe49e" />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

/** Stylized Victoria Memorial white marble dome */
export function VictoriaMemorial({ position }: { position: [number, number, number] }) {
  const marble = '#f5efe6';
  const trim = '#dfd4c1';
  return (
    <group position={position}>
      {/* Grand plinth */}
      <mesh position={[0, 3, 0]}>
        <boxGeometry args={[28, 6, 20]} />
        <meshStandardMaterial color={trim} roughness={0.65} />
      </mesh>
      {/* Main colonial body */}
      <mesh position={[0, 8.5, 0]}>
        <boxGeometry args={[22, 6, 14]} />
        <meshStandardMaterial color={marble} roughness={0.5} />
      </mesh>
      {/* Corner domed turrets */}
      {[
        [-10, -6],
        [10, -6],
        [-10, 6],
        [10, 6],
      ].map(([cx, cz], idx) => (
        <group key={idx} position={[cx, 12, cz]}>
          <mesh position={[0, 1.5, 0]}>
            <cylinderGeometry args={[1.6, 1.8, 4.5, 10]} />
            <meshStandardMaterial color={marble} />
          </mesh>
          <mesh position={[0, 4.2, 0]}>
            <sphereGeometry args={[1.8, 12, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial color={marble} />
          </mesh>
        </group>
      ))}
      {/* Central drum + soaring white dome */}
      <mesh position={[0, 14.5, 0]}>
        <cylinderGeometry args={[5.2, 5.8, 6.5, 16]} />
        <meshStandardMaterial color={marble} />
      </mesh>
      <mesh position={[0, 17.5, 0]}>
        <sphereGeometry args={[5.5, 18, 14, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#fffaf0" roughness={0.35} />
      </mesh>
      {/* Finial spire */}
      <mesh position={[0, 24.5, 0]}>
        <cylinderGeometry args={[0.14, 0.55, 3.8, 8]} />
        <meshStandardMaterial color="#eab308" metalness={0.7} roughness={0.3} />
      </mesh>
    </group>
  );
}

/** Towering stylized Charminar framing Hyderabad finish line */
export function Charminar({ position }: { position: [number, number, number] }) {
  const stone = '#ebd8bc';
  const accent = '#c7ad87';
  const archSpan = 13.8; // Wide enough for the drag road to run right through!
  return (
    <group position={position}>
      {/* Four iconic corner minarets */}
      {[
        [-archSpan / 2 - 1.2, -5.2],
        [archSpan / 2 + 1.2, -5.2],
        [-archSpan / 2 - 1.2, 5.2],
        [archSpan / 2 + 1.2, 5.2],
      ].map(([mx, mz], i) => (
        <group key={i} position={[mx, 0, mz]}>
          <mesh position={[0, 14, 0]} castShadow>
            <cylinderGeometry args={[1.65, 2.05, 28, 12]} />
            <meshStandardMaterial color={stone} roughness={0.7} />
          </mesh>
          {/* Decorative cantilevered balconies */}
          {[11, 18.5, 25].map((by) => (
            <mesh key={by} position={[0, by, 0]}>
              <cylinderGeometry args={[2.35, 2.0, 0.9, 12]} />
              <meshStandardMaterial color={accent} />
            </mesh>
          ))}
          {/* Iconic lotus dome cap */}
          <mesh position={[0, 28.4, 0]}>
            <sphereGeometry args={[2.1, 14, 12]} />
            <meshStandardMaterial color="#f5ebe0" />
          </mesh>
          <mesh position={[0, 31.2, 0]}>
            <coneGeometry args={[0.55, 2.6, 8]} />
            <meshStandardMaterial color="#f59e0b" metalness={0.6} />
          </mesh>
        </group>
      ))}
      {/* Overhead grand twin-level arched gallery */}
      <mesh position={[0, 12.2, 0]} castShadow>
        <boxGeometry args={[archSpan + 2.8, 5.2, 11.4]} />
        <meshStandardMaterial color={stone} roughness={0.72} />
      </mesh>
      {/* Top arcade parapet */}
      <mesh position={[0, 16.5, 0]}>
        <boxGeometry args={[archSpan + 2.2, 3.6, 10.6]} />
        <meshStandardMaterial color={accent} roughness={0.68} />
      </mesh>
      {/* Illuminated golden arches along upper deck */}
      {[-4.8, -1.6, 1.6, 4.8].map((ax) => (
        <mesh key={ax} position={[ax, 12.3, 5.75]}>
          <boxGeometry args={[2.0, 3.0, 0.18]} />
          <meshStandardMaterial color="#ffcb69" emissive="#f59e0b" emissiveIntensity={1.4} />
        </mesh>
      ))}
      {/* Warm floodlight rim */}
      <mesh position={[0, 9.5, 5.75]}>
        <boxGeometry args={[archSpan + 2, 0.35, 0.2]} />
        <meshBasicMaterial color="#ffe8a3" />
      </mesh>
    </group>
  );
}

/** Iconic India Gate arch + flanking Red Fort sandstone ramparts */
export function IndiaGate({ position }: { position: [number, number, number] }) {
  const sandstone = '#c88959';
  const redFort = '#a1382e';
  const innerSpan = 13.6;
  return (
    <group position={position}>
      {/* Main India Gate pillars */}
      {[-innerSpan / 2 - 2.2, innerSpan / 2 + 2.2].map((px) => (
        <mesh key={px} position={[px, 11, 0]} castShadow>
          <boxGeometry args={[4.4, 22, 6.2]} />
          <meshStandardMaterial color={sandstone} roughness={0.75} />
        </mesh>
      ))}
      {/* Crown entablature */}
      <mesh position={[0, 20.5, 0]} castShadow>
        <boxGeometry args={[innerSpan + 9.2, 5.8, 6.6]} />
        <meshStandardMaterial color={sandstone} roughness={0.72} />
      </mesh>
      <mesh position={[0, 24.4, 0]}>
        <boxGeometry args={[innerSpan + 10.6, 2.2, 7.2]} />
        <meshStandardMaterial color="#b37447" />
      </mesh>
      <mesh position={[0, 26.2, 0]}>
        <boxGeometry args={[innerSpan + 7.2, 1.8, 5.8]} />
        <meshStandardMaterial color="#9c6239" />
      </mesh>
      {/* Top eternal glow crest */}
      <mesh position={[0, 27.6, 0]}>
        <cylinderGeometry args={[2.2, 2.6, 1.4, 12]} />
        <meshStandardMaterial color="#ff9d5c" emissive="#f97316" emissiveIntensity={1.2} />
      </mesh>
      {/* Engraved "INDIA" plaque band */}
      <mesh position={[0, 20.6, 3.35]}>
        <boxGeometry args={[10.5, 1.4, 0.14]} />
        <meshStandardMaterial color="#451a03" />
      </mesh>

      {/* Red Fort flanking Mughal ramparts */}
      {[-21, 21].map((rx) => (
        <group key={rx} position={[rx, 0, -6]}>
          <mesh position={[0, 6.5, 0]}>
            <boxGeometry args={[20, 13, 6]} />
            <meshStandardMaterial color={redFort} roughness={0.85} />
          </mesh>
          {/* Crenellations */}
          {[-8, -5, -2, 1, 4, 7].map((cx) => (
            <mesh key={cx} position={[cx, 13.8, 2.6]}>
              <boxGeometry args={[1.6, 1.8, 0.8]} />
              <meshStandardMaterial color={redFort} />
            </mesh>
          ))}
          {/* Chhatri dome */}
          <mesh position={[rx < 0 ? 6 : -6, 16, 0]}>
            <cylinderGeometry args={[2.2, 2.5, 4.2, 8]} />
            <meshStandardMaterial color="#b94a3e" />
          </mesh>
          <mesh position={[rx < 0 ? 6 : -6, 18.8, 0]}>
            <sphereGeometry args={[2.6, 12, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial color="#f5ebe0" />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/** Finish Line Arch Banner — shared across all cities, themed accent */
export function FinishArch({ z, city }: { z: number; city: CityId }) {
  const accent = city === 'kolkata' ? '#d97706' : city === 'hyderabad' ? '#0f766e' : '#b91c1c';
  const bannerTex = useMemo(() => createCheckeredBanner('FINISH LINE', accent), [accent]);

  useEffect(() => {
    return () => bannerTex.dispose();
  }, [bannerTex]);

  const half = ROAD_WIDTH / 2 + 1.0;

  return (
    <group position={[0, 0, -z]}>
      {/* Left & Right checkered pylons */}
      {[-half, half].map((px) => (
        <group key={px} position={[px, 0, 0]}>
          <mesh position={[0, 3.8, 0]} castShadow>
            <boxGeometry args={[0.75, 7.6, 0.75]} />
            <meshStandardMaterial color="#18181b" roughness={0.6} />
          </mesh>
          <mesh position={[0, 7.9, 0]}>
            <sphereGeometry args={[0.62, 12, 10]} />
            <meshStandardMaterial color="#facc15" emissive="#facc15" emissiveIntensity={2.6} toneMapped={false} />
          </mesh>
        </group>
      ))}
      {/* Overhead banner */}
      <mesh position={[0, 6.4, 0]}>
        <boxGeometry args={[ROAD_WIDTH + 2.4, 2.2, 0.45]} />
        <meshStandardMaterial map={bannerTex} roughness={0.4} />
      </mesh>
      {/* Checkered road strip */}
      {Array.from({ length: 12 }).map((_, i) => (
        <mesh
          key={i}
          position={[-ROAD_WIDTH / 2 + (i + 0.5) * (ROAD_WIDTH / 12), 0.03, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <planeGeometry args={[ROAD_WIDTH / 12, 1.4]} />
          <meshBasicMaterial color={i % 2 === 0 ? '#111827' : '#fef9c3'} />
        </mesh>
      ))}
    </group>
  );
}
