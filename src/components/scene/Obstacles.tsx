import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { LANE_X, ObstacleData } from '../../data/gameData';

function PotholeMesh() {
  return (
    <group>
      <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[1.05, 14]} />
        <meshStandardMaterial color="#181214" roughness={0.95} />
      </mesh>
      <mesh position={[0, 0.025, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.92, 1.25, 12]} />
        <meshStandardMaterial color="#5c4b44" roughness={0.9} />
      </mesh>
      {/* Warning orange cone beside pothole */}
      <group position={[0.92, 0, -0.45]}>
        <mesh position={[0, 0.06, 0]}>
          <boxGeometry args={[0.45, 0.12, 0.45]} />
          <meshStandardMaterial color="#18181b" />
        </mesh>
        <mesh position={[0, 0.42, 0]} castShadow>
          <coneGeometry args={[0.2, 0.65, 8]} />
          <meshStandardMaterial color="#f97316" emissive="#ea580c" emissiveIntensity={0.35} />
        </mesh>
        <mesh position={[0, 0.46, 0]}>
          <cylinderGeometry args={[0.095, 0.13, 0.12, 8]} />
          <meshStandardMaterial color="#f8fafc" />
        </mesh>
      </group>
    </group>
  );
}

function HandcartMesh() {
  return (
    <group>
      {/* Wooden bed */}
      <mesh position={[0, 0.72, 0]} castShadow>
        <boxGeometry args={[1.55, 0.22, 2.2]} />
        <meshStandardMaterial color="#92400e" roughness={0.85} />
      </mesh>
      {/* Pull handles */}
      {[-0.62, 0.62].map((hx) => (
        <mesh key={hx} position={[hx, 0.72, -1.45]}>
          <boxGeometry args={[0.09, 0.09, 0.8]} />
          <meshStandardMaterial color="#78350f" />
        </mesh>
      ))}
      {/* Colorful fruit crates */}
      <mesh position={[-0.36, 1.0, -0.35]} castShadow>
        <boxGeometry args={[0.62, 0.35, 0.65]} />
        <meshStandardMaterial color="#fb923c" />
      </mesh>
      <mesh position={[0.36, 1.0, -0.35]} castShadow>
        <boxGeometry args={[0.62, 0.35, 0.65]} />
        <meshStandardMaterial color="#22c55e" />
      </mesh>
      <mesh position={[0, 1.05, 0.42]} castShadow>
        <boxGeometry args={[1.25, 0.42, 0.72]} />
        <meshStandardMaterial color="#facc15" />
      </mesh>
      {/* Colorful sun umbrella */}
      <mesh position={[0, 1.85, 0.1]}>
        <cylinderGeometry args={[0.05, 0.05, 1.8, 6]} />
        <meshStandardMaterial color="#451a03" />
      </mesh>
      <mesh position={[0, 2.68, 0.1]} castShadow>
        <coneGeometry args={[1.2, 0.55, 8]} />
        <meshStandardMaterial color="#ef4444" />
      </mesh>
      {/* 4 spoked wooden wheels */}
      {[
        [-0.78, -0.68],
        [0.78, -0.68],
        [-0.78, 0.68],
        [0.78, 0.68],
      ].map(([wx, wz], idx) => (
        <mesh key={idx} position={[wx, 0.36, wz]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.36, 0.36, 0.1, 10]} />
          <meshStandardMaterial color="#3f2718" />
        </mesh>
      ))}
    </group>
  );
}

function CowMesh() {
  return (
    <group rotation={[0, Math.PI / 2, 0]}>
      {/* Plump body */}
      <mesh position={[0, 1.05, 0]} castShadow>
        <boxGeometry args={[0.88, 0.82, 1.75]} />
        <meshStandardMaterial color="#f5f5f4" roughness={0.85} />
      </mesh>
      {/* Brown patch */}
      <mesh position={[0.02, 1.12, -0.18]}>
        <boxGeometry args={[0.91, 0.52, 0.68]} />
        <meshStandardMaterial color="#92400e" roughness={0.88} />
      </mesh>
      {/* Desi hump */}
      <mesh position={[0, 1.56, 0.42]}>
        <sphereGeometry args={[0.28, 10, 8]} />
        <meshStandardMaterial color="#f5f5f4" />
      </mesh>
      {/* Head */}
      <group position={[0, 1.32, 1.08]}>
        <mesh castShadow>
          <boxGeometry args={[0.52, 0.48, 0.64]} />
          <meshStandardMaterial color="#f5f5f4" />
        </mesh>
        {/* Snout */}
        <mesh position={[0, -0.08, 0.36]}>
          <boxGeometry args={[0.42, 0.28, 0.18]} />
          <meshStandardMaterial color="#fda4af" />
        </mesh>
        {/* Horns */}
        {[-0.22, 0.22].map((hx) => (
          <mesh key={hx} position={[hx, 0.32, -0.06]} rotation={[0, 0, hx < 0 ? 0.35 : -0.35]}>
            <coneGeometry args={[0.06, 0.28, 6]} />
            <meshStandardMaterial color="#d6d3d1" />
          </mesh>
        ))}
        {/* Cute ears */}
        {[-0.32, 0.32].map((ex) => (
          <mesh key={ex} position={[ex, 0.12, -0.1]}>
            <boxGeometry args={[0.22, 0.1, 0.14]} />
            <meshStandardMaterial color="#a8a29e" />
          </mesh>
        ))}
      </group>
      {/* 4 Legs */}
      {[
        [-0.3, -0.62],
        [0.3, -0.62],
        [-0.3, 0.62],
        [0.3, 0.62],
      ].map(([lx, lz], i) => (
        <mesh key={i} position={[lx, 0.36, lz]} castShadow>
          <boxGeometry args={[0.18, 0.72, 0.18]} />
          <meshStandardMaterial color="#e7e5e4" />
        </mesh>
      ))}
    </group>
  );
}

function AmbassadorTaxiMesh() {
  return (
    <group>
      {/* Classic lower yellow chassis */}
      <mesh position={[0, 0.58, 0]} castShadow>
        <boxGeometry args={[1.82, 0.66, 3.65]} />
        <meshStandardMaterial color="#f5b700" metalness={0.3} roughness={0.4} />
      </mesh>
      {/* Iconic black upper waist band */}
      <mesh position={[0, 0.94, 0]}>
        <boxGeometry args={[1.84, 0.12, 3.66]} />
        <meshStandardMaterial color="#18181b" />
      </mesh>
      {/* Curved cabin roof */}
      <mesh position={[0, 1.24, 0.12]} castShadow>
        <boxGeometry args={[1.56, 0.58, 2.05]} />
        <meshStandardMaterial color="#f5b700" metalness={0.28} roughness={0.42} />
      </mesh>
      {/* Rear windshield */}
      <mesh position={[0, 1.22, 1.15]}>
        <boxGeometry args={[1.34, 0.4, 0.06]} />
        <meshStandardMaterial color="#334155" metalness={0.7} roughness={0.15} />
      </mesh>
      {/* Vintage roof luggage rack */}
      <mesh position={[0, 1.58, 0.12]}>
        <boxGeometry args={[1.25, 0.08, 1.2]} />
        <meshStandardMaterial color="#52525b" metalness={0.7} />
      </mesh>
      {/* Glow taillights */}
      {[-0.68, 0.68].map((tx) => (
        <mesh key={tx} position={[tx, 0.64, 1.84]}>
          <boxGeometry args={[0.26, 0.16, 0.06]} />
          <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={1.8} toneMapped={false} />
        </mesh>
      ))}
      {/* Chrome rear bumper */}
      <mesh position={[0, 0.34, 1.88]}>
        <boxGeometry args={[1.86, 0.14, 0.12]} />
        <meshStandardMaterial color="#d4d4d8" metalness={0.85} roughness={0.2} />
      </mesh>
      {/* 4 Wheels */}
      {[
        [-0.92, -1.12],
        [0.92, -1.12],
        [-0.92, 1.12],
        [0.92, 1.12],
      ].map(([wx, wz], idx) => (
        <mesh key={idx} position={[wx, 0.32, wz]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.32, 0.32, 0.22, 12]} />
          <meshStandardMaterial color="#18181b" />
        </mesh>
      ))}
    </group>
  );
}

export function ObstacleItem({ obs }: { obs: ObstacleData }) {
  const groupRef = useRef<THREE.Group>(null);
  const baseX = LANE_X[obs.lane];

  useFrame((state) => {
    if (!groupRef.current) return;
    if (obs.type === 'cow') {
      const t = state.clock.elapsedTime;
      groupRef.current.position.x = baseX + Math.sin(t * 1.4 + obs.id) * 0.35;
      groupRef.current.position.y = Math.abs(Math.sin(t * 3.2 + obs.id)) * 0.05;
    }
    if (obs.hit) {
      groupRef.current.rotation.y += 0.08;
      groupRef.current.position.y = Math.max(-0.5, groupRef.current.position.y - 0.02);
    }
  });

  return (
    <group ref={groupRef} position={[baseX, 0, -obs.z]}>
      {obs.type === 'pothole' && <PotholeMesh />}
      {obs.type === 'handcart' && <HandcartMesh />}
      {obs.type === 'cow' && <CowMesh />}
      {obs.type === 'taxi' && <AmbassadorTaxiMesh />}
    </group>
  );
}
