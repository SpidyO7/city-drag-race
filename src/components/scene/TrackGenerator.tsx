import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  CITIES,
  CityId,
  LANE_WIDTH,
  ROAD_WIDTH,
  SEGMENT_LENGTH,
  VISIBLE_SEGMENTS,
} from '../../data/gameData';
import { raceState } from '../../game/raceEngine';

function createRoadTexture(city: CityId): THREE.CanvasTexture {
  const cfg = CITIES[city];
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = cfg.roadColor;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle cobblestone / asphalt grain
  for (let y = 0; y < 512; y += 16) {
    for (let x = 0; x < 512; x += 24) {
      const shade = ((x * 7 + y * 13) % 19) - 9;
      ctx.fillStyle =
        city === 'kolkata'
          ? `rgba(${100 + shade}, ${85 + shade}, ${80 + shade}, 0.28)`
          : `rgba(${60 + shade}, ${50 + shade}, ${62 + shade}, 0.2)`;
      ctx.fillRect(x + ((y / 16) % 2) * 12, y, 22, 14);
    }
  }

  // Outer solid shoulder lines
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(28, 0, 10, 512);
  ctx.fillRect(474, 0, 10, 512);

  // 2 dashed lane dividers (3 lanes)
  const laneDiv1 = 512 / 2 - (LANE_WIDTH / ROAD_WIDTH) * 512 * 0.5;
  const laneDiv2 = 512 / 2 + (LANE_WIDTH / ROAD_WIDTH) * 512 * 0.5;
  ctx.fillStyle = cfg.roadStripe;
  for (let y = 0; y < 512; y += 64) {
    ctx.fillRect(laneDiv1 - 5, y + 8, 10, 38);
    ctx.fillRect(laneDiv2 - 5, y + 8, 10, 38);
  }

  // Kolkata iconic inlaid tram tracks!
  if (cfg.hasTramTracks) {
    const center = 256;
    ctx.fillStyle = '#9ca3af';
    ctx.fillRect(center - 46, 0, 5, 512);
    ctx.fillRect(center - 16, 0, 5, 512);
    ctx.fillRect(center + 16, 0, 5, 512);
    ctx.fillRect(center + 46, 0, 5, 512);
    ctx.fillStyle = '#27272a';
    ctx.fillRect(center - 49, 0, 3, 512);
    ctx.fillRect(center - 19, 0, 3, 512);
    ctx.fillRect(center + 13, 0, 3, 512);
    ctx.fillRect(center + 43, 0, 3, 512);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 2);
  return tex;
}

function createCafeSignTexture(text: string, bg: string, fg: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 96;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 256, 96);
  ctx.strokeStyle = '#fef08a';
  ctx.lineWidth = 6;
  ctx.strokeRect(5, 5, 246, 86);
  ctx.font = 'bold 28px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = fg;
  ctx.fillText(text, 128, 48);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

interface SegmentProps {
  city: CityId;
  roadTex: THREE.CanvasTexture;
  signTex: THREE.CanvasTexture;
  segIndex: number;
}

function RoadSegment({ city, roadTex, signTex, segIndex }: SegmentProps) {
  const cfg = CITIES[city];
  const halfRoad = ROAD_WIDTH / 2;

  // Deterministic building layouts per segment slot
  const buildings = useMemo(() => {
    const items: {
      x: number;
      z: number;
      w: number;
      h: number;
      d: number;
      color: string;
      hasSign: boolean;
    }[] = [];
    for (let side = -1; side <= 1; side += 2) {
      for (let k = 0; k < 3; k++) {
        const hash = Math.abs(Math.sin((segIndex * 7 + k * 13 + side * 31) * 1.37));
        const h = 8 + hash * 12;
        const d = 10 + ((k * 3) % 4);
        const z = -k * 13.3 + 13;
        const color = cfg.buildingColors[(segIndex + k + (side > 0 ? 2 : 0)) % cfg.buildingColors.length];
        items.push({
          x: side * (halfRoad + 7.4 + hash * 1.5),
          z,
          w: 7.5,
          h,
          d,
          color,
          hasSign: k === 1 && (segIndex + (side > 0 ? 1 : 0)) % 2 === 0,
        });
      }
    }
    return items;
  }, [cfg.buildingColors, halfRoad, segIndex]);

  return (
    <group>
      {/* Main road deck */}
      <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[ROAD_WIDTH, SEGMENT_LENGTH]} />
        <meshStandardMaterial map={roadTex} roughness={0.86} metalness={city === 'kolkata' ? 0.14 : 0.05} />
      </mesh>

      {/* Striped curbs */}
      {[-1, 1].map((side) => (
        <group key={side}>
          {Array.from({ length: 8 }).map((_, i) => (
            <mesh
              key={i}
              position={[
                side * (halfRoad + 0.35),
                0.12,
                -SEGMENT_LENGTH / 2 + i * 5 + 2.5,
              ]}
            >
              <boxGeometry args={[0.7, 0.24, 5]} />
              <meshStandardMaterial color={i % 2 === 0 ? cfg.curbA : cfg.curbB} roughness={0.75} />
            </mesh>
          ))}
          {/* Sidewalk */}
          <mesh position={[side * (halfRoad + 3.8), 0.06, 0]} receiveShadow>
            <boxGeometry args={[6.4, 0.14, SEGMENT_LENGTH]} />
            <meshStandardMaterial color={cfg.sidewalkColor} roughness={0.9} />
          </mesh>
        </group>
      ))}

      {/* Streetlight poles & city accents */}
      {[-10, 10].map((pz) => (
        <group key={pz}>
          {[-1, 1].map((side) => (
            <group key={side} position={[side * (halfRoad + 1.25), 0, pz]}>
              <mesh position={[0, 3.8, 0]}>
                <cylinderGeometry args={[0.09, 0.14, 7.6, 6]} />
                <meshStandardMaterial color="#1f2937" metalness={0.5} />
              </mesh>
              <mesh position={[-side * 0.75, 7.45, 0]}>
                <boxGeometry args={[1.6, 0.14, 0.14]} />
                <meshStandardMaterial color="#1f2937" />
              </mesh>
              <mesh position={[-side * 1.4, 7.25, 0]}>
                <sphereGeometry args={[0.28, 8, 6]} />
                <meshBasicMaterial color={cfg.windowGlow} />
              </mesh>
            </group>
          ))}

          {/* Overhead tangled street wires (Kolkata / Delhi) */}
          {cfg.hasOverheadWires && (
            <group position={[0, 7.1 + (pz > 0 ? 0.3 : 0), pz]}>
              <mesh rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.025, 0.025, ROAD_WIDTH + 2.4, 4]} />
                <meshBasicMaterial color="#18181b" />
              </mesh>
              <mesh position={[0, -0.35, 0.18]} rotation={[0.03, 0, Math.PI / 2 + 0.04]}>
                <cylinderGeometry args={[0.02, 0.02, ROAD_WIDTH + 2.4, 4]} />
                <meshBasicMaterial color="#27272a" />
              </mesh>
            </group>
          )}

          {/* Warm glowing bazaar lanterns (Hyderabad / Delhi) */}
          {cfg.hasLanterns && (
            <group position={[0, 6.2, pz]}>
              <mesh rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.02, 0.02, ROAD_WIDTH + 2.4, 4]} />
                <meshBasicMaterial color="#27272a" />
              </mesh>
              {[-4.2, -2.1, 0, 2.1, 4.2].map((lx, idx) => (
                <mesh key={idx} position={[lx, -0.38 - (Math.abs(lx) < 2.5 ? 0.22 : 0), 0]}>
                  <sphereGeometry args={[0.22, 8, 6]} />
                  <meshBasicMaterial
                    color={idx % 2 === 0 ? '#ffb703' : city === 'hyderabad' ? '#ff6b6b' : '#fb923c'}
                  />
                </mesh>
              ))}
            </group>
          )}
        </group>
      ))}

      {/* Parked Kolkata yellow Ambassador silhouette on sidewalk */}
      {city === 'kolkata' && segIndex % 2 === 0 && (
        <group position={[halfRoad + 2.4, 0, -4]}>
          <mesh position={[0, 0.55, 0]}>
            <boxGeometry args={[1.55, 0.65, 3.2]} />
            <meshStandardMaterial color="#e6a800" roughness={0.5} />
          </mesh>
          <mesh position={[0, 1.1, 0.1]}>
            <boxGeometry args={[1.32, 0.52, 1.7]} />
            <meshStandardMaterial color="#e6a800" roughness={0.5} />
          </mesh>
        </group>
      )}

      {/* Modular Heritage Buildings */}
      {buildings.map((b, i) => {
        const side = b.x < 0 ? -1 : 1;
        return (
          <group key={i} position={[b.x, 0, b.z]}>
            <mesh position={[0, b.h / 2, 0]}>
              <boxGeometry args={[b.w, b.h, b.d]} />
              <meshStandardMaterial color={b.color} roughness={0.86} />
            </mesh>
            {/* Roof cornice parapet */}
            <mesh position={[0, b.h + 0.35, 0]}>
              <boxGeometry args={[b.w + 0.4, 0.7, b.d + 0.4]} />
              <meshStandardMaterial color={cfg.accentColor} roughness={0.75} />
            </mesh>
            {/* Arched ground floor facade */}
            {cfg.hasArches && (
              <mesh position={[-side * (b.w / 2 + 0.08), 1.8, 0]}>
                <boxGeometry args={[0.16, 3.2, b.d * 0.65]} />
                <meshStandardMaterial color="#1f1419" roughness={0.9} />
              </mesh>
            )}
            {/* Glowing upper windows */}
            {[4.8, 7.6].map((wy) =>
              b.h > wy + 1.5 ? (
                <group key={wy}>
                  {[-2.6, 0, 2.6].map((wz) => (
                    <mesh key={wz} position={[-side * (b.w / 2 + 0.08), wy, wz]}>
                      <boxGeometry args={[0.14, 1.4, 1.2]} />
                      <meshBasicMaterial color={cfg.windowGlow} />
                    </mesh>
                  ))}
                </group>
              ) : null,
            )}
            {/* Irani Café / Bazaar signboard */}
            {b.hasSign && (
              <mesh
                position={[-side * (b.w / 2 + 0.25), 3.9, 0]}
                rotation={[0, side > 0 ? -Math.PI / 2 : Math.PI / 2, 0]}
              >
                <planeGeometry args={[4.4, 1.4]} />
                <meshBasicMaterial map={signTex} />
              </mesh>
            )}
          </group>
        );
      })}
    </group>
  );
}

export function TrackGenerator({ city, menuScroll = false }: { city: CityId; menuScroll?: boolean }) {
  const segRefs = useRef<(THREE.Group | null)[]>([]);
  const roadTex = useMemo(() => createRoadTexture(city), [city]);
  const signTex = useMemo(() => {
    if (city === 'kolkata') return createCafeSignTexture('MISHTI • CHAI', '#7f1d1d', '#fef08a');
    if (city === 'hyderabad') return createCafeSignTexture('IRANI CHAI CAFE', '#064e3b', '#fef08a');
    return createCafeSignTexture('CHANDNI CHAAT', '#9a3412', '#fef08a');
  }, [city]);

  useEffect(() => {
    return () => {
      roadTex.dispose();
      signTex.dispose();
    };
  }, [roadTex, signTex]);

  useFrame((state) => {
    const camZ = menuScroll ? state.clock.elapsedTime * 5.5 : raceState.playerZ;
    const baseSeg = Math.floor(camZ / SEGMENT_LENGTH);
    for (let i = 0; i < VISIBLE_SEGMENTS; i++) {
      const grp = segRefs.current[i];
      if (!grp) continue;
      // Place 1 segment behind, rest extending forward down -Z
      const segWorldIdx = baseSeg - 1 + i;
      grp.position.z = -segWorldIdx * SEGMENT_LENGTH;
    }
  });

  return (
    <group>
      {Array.from({ length: VISIBLE_SEGMENTS }).map((_, i) => (
        <group
          key={`${city}-${i}`}
          ref={(el) => {
            segRefs.current[i] = el;
          }}
        >
          <RoadSegment city={city} roadTex={roadTex} signTex={signTex} segIndex={i} />
        </group>
      ))}
    </group>
  );
}
