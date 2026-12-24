import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { CITIES, CityId, LANE_X, PaintId } from '../../data/gameData';
import { useGameStore } from '../../store/gameStore';
import { raceState, resetRaceState, stepRaceSimulation } from '../../game/raceEngine';
import { RickshawModel } from './RickshawModel';
import { TrackGenerator } from './TrackGenerator';
import { Charminar, FinishArch, HowrahBridge, IndiaGate, VictoriaMemorial } from './Landmarks';
import { ObstacleItem } from './Obstacles';

function SkyDome({ city }: { city: CityId }) {
  const cfg = CITIES[city];
  const mat = useMemo(() => {
    return new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        topColor: { value: new THREE.Color(cfg.skyTop) },
        midColor: { value: new THREE.Color(cfg.skyMid) },
        bottomColor: { value: new THREE.Color(cfg.skyBottom) },
      },
      vertexShader: `
        varying vec3 vWorldPosition;
        void main() {
          vec4 worldPosition = modelMatrix * vec4(position, 1.0);
          vWorldPosition = worldPosition.xyz;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 topColor;
        uniform vec3 midColor;
        uniform vec3 bottomColor;
        varying vec3 vWorldPosition;
        void main() {
          float h = normalize(vWorldPosition).y;
          vec3 col = mix(bottomColor, midColor, smoothstep(-0.02, 0.25, h));
          col = mix(col, topColor, smoothstep(0.22, 0.72, h));
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
  }, [cfg.skyTop, cfg.skyMid, cfg.skyBottom]);

  useEffect(() => {
    return () => mat.dispose();
  }, [mat]);

  return (
    <mesh material={mat} scale={[260, 260, 260]}>
      <sphereGeometry args={[1, 24, 16]} />
    </mesh>
  );
}

function SunDisc({ city }: { city: CityId }) {
  const cfg = CITIES[city];
  return (
    <mesh position={cfg.sunPosition}>
      <circleGeometry args={[16, 32]} />
      <meshBasicMaterial color={cfg.sunColor} fog={false} />
    </mesh>
  );
}

function ParallaxSkyline({ city, anchorZ }: { city: CityId; anchorZ: number }) {
  const col = city === 'kolkata' ? '#3d2438' : city === 'hyderabad' ? '#1c1530' : '#4a1d28';
  const blocks = useMemo(
    () =>
      Array.from({ length: 22 }, (_, i) => ({
        x: (i - 10.5) * 14,
        h: 16 + ((i * 17) % 24),
        w: 11 + (i % 3) * 2.5,
      })),
    [],
  );

  return (
    <group position={[0, 0, anchorZ]}>
      <SunDisc city={city} />
      {blocks.map((b, i) => (
        <mesh key={i} position={[b.x, b.h / 2 - 1, -175]}>
          <boxGeometry args={[b.w, b.h, 8]} />
          <meshBasicMaterial color={col} fog={true} />
        </mesh>
      ))}
      {city === 'kolkata' && (
        <>
          <HowrahBridge position={[-26, 0, -142]} />
          <VictoriaMemorial position={[34, 0, -155]} />
        </>
      )}
    </group>
  );
}

function SceneWorld() {
  const phase = useGameStore((s) => s.phase);
  const city = useGameStore((s) => s.city);
  const paint = useGameStore((s) => s.paint);
  const distance = useGameStore((s) => s.distance);
  const raceSeed = useGameStore((s) => s.raceSeed);
  const cfg = CITIES[city];

  const playerGrpRef = useRef<THREE.Group>(null);
  const rivalGrpRef = useRef<THREE.Group>(null);
  const skylineGrpRef = useRef<THREE.Group>(null);
  const groundRef = useRef<THREE.Mesh>(null);
  const { camera } = useThree();

  // Reset physics state synchronously on new countdown so obstacles render on frame 1
  const lastSeedRef = useRef<number>(-1);
  if (phase === 'countdown' && lastSeedRef.current !== raceSeed) {
    lastSeedRef.current = raceSeed;
    resetRaceState(distance, city, raceSeed);
  }

  const rivalPaint: PaintId = useMemo(() => {
    if (paint === 'classic') return 'kolkata';
    return 'classic';
  }, [paint]);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (phase === 'menu') {
      // Interactive showroom camera framing rickshaw prominently above the bottom dock
      const camX = Math.sin(t * 0.25) * 0.9 + 2.85;
      camera.position.lerp(new THREE.Vector3(camX, 2.25, 6.0), 0.08);
      camera.lookAt(0, 0.28, 0);
      if (camera instanceof THREE.PerspectiveCamera) {
        camera.fov += (44 - camera.fov) * 0.08;
        camera.updateProjectionMatrix();
      }
      if (skylineGrpRef.current) {
        skylineGrpRef.current.position.z = -t * 5.5;
      }
      if (groundRef.current) {
        groundRef.current.position.z = -t * 5.5;
      }
      return;
    }

    // Active gameplay simulation
    stepRaceSimulation(delta);

    const pz = -raceState.playerZ;
    const rz = -raceState.rivalZ;

    if (playerGrpRef.current) {
      playerGrpRef.current.position.set(raceState.playerX, 0, pz);
      playerGrpRef.current.rotation.z = raceState.playerRoll;
      playerGrpRef.current.rotation.x = raceState.playerPitch;
    }

    if (rivalGrpRef.current) {
      rivalGrpRef.current.position.set(raceState.rivalX, 0, rz);
      rivalGrpRef.current.rotation.z = (LANE_X[raceState.rivalTargetLane] - raceState.rivalX) * -0.05;
    }

    if (skylineGrpRef.current) {
      skylineGrpRef.current.position.z = pz;
    }
    if (groundRef.current) {
      groundRef.current.position.z = pz - 60;
    }

    // Dynamic chase camera with speed pullback, FOV warp & micro-shake
    const speedFactor = Math.min(1, raceState.playerSpeed / 45);
    const shakeAmp = raceState.shake * 0.45;
    const sx = (Math.random() - 0.5) * shakeAmp;
    const sy = (Math.random() - 0.5) * shakeAmp;

    const desiredCamX = raceState.playerX * 0.62 + sx;
    const desiredCamY = 3.15 + speedFactor * 0.55 + sy;
    const desiredCamZ = pz + 7.2 + speedFactor * 2.6 + (raceState.nitroActive ? 1.0 : 0);

    camera.position.lerp(new THREE.Vector3(desiredCamX, desiredCamY, desiredCamZ), Math.min(1, delta * 9));
    camera.lookAt(raceState.playerX * 0.42, 1.35, pz - 16);

    if (camera instanceof THREE.PerspectiveCamera) {
      const targetFov = 58 + raceState.fovBoost;
      camera.fov += (targetFov - camera.fov) * Math.min(1, delta * 6);
      camera.updateProjectionMatrix();
    }
  });

  // Ground plane follows camera
  return (
    <>
      <color attach="background" args={[cfg.fogColor]} />
      <fog attach="fog" args={[cfg.fogColor, cfg.fogNear, cfg.fogFar]} />

      <SkyDome city={city} />

      {/* Atmospheric city lighting */}
      <hemisphereLight args={[cfg.hemiSky, cfg.hemiGround, 0.9]} />
      <ambientLight color={cfg.ambientColor} intensity={cfg.ambientIntensity} />
      <directionalLight
        position={[18, 28, 12]}
        color={cfg.dirColor}
        intensity={cfg.dirIntensity}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={1}
        shadow-camera-far={90}
        shadow-camera-left={-20}
        shadow-camera-right={20}
        shadow-camera-top={20}
        shadow-camera-bottom={-20}
      />

      {/* Wide distant ground plane */}
      <mesh ref={groundRef} position={[0, -0.05, -60]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[320, 420]} />
        <meshStandardMaterial color={cfg.groundColor} roughness={0.95} />
      </mesh>

      {/* Parallax skyline + Kolkata landmarks */}
      <group ref={skylineGrpRef}>
        <ParallaxSkyline city={city} anchorZ={0} />
      </group>

      {/* Modular endless road segments */}
      <TrackGenerator city={city} menuScroll={phase === 'menu'} />

      {phase === 'menu' ? (
        /* Garage Showroom spinning rickshaw */
        <group position={[0, 0.08, 0]}>
          {/* Rotating platform ring */}
          <mesh position={[0, -0.02, 0]}>
            <cylinderGeometry args={[2.55, 2.7, 0.14, 32]} />
            <meshStandardMaterial
              color="#1f1426"
              metalness={0.5}
              roughness={0.35}
            />
          </mesh>
          <mesh position={[0, 0.06, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[2.38, 2.58, 36]} />
            <meshBasicMaterial color={cfg.accentColor} />
          </mesh>
          <RickshawModel
            paint={paint}
            spinShowcase={true}
            hornFlashRef={() => raceState.hornFlash}
            scale={1.08}
          />
        </group>
      ) : (
        /* Active Race World */
        <>
          {/* Player Rickshaw */}
          <group ref={playerGrpRef}>
            <RickshawModel
              paint={paint}
              wheelAngleRef={() => raceState.wheelAngle}
              nitroActiveRef={() => raceState.nitroActive}
              speedRef={() => raceState.playerSpeed}
              hornFlashRef={() => raceState.hornFlash}
            />
          </group>

          {/* Rival AI Rickshaw */}
          <group ref={rivalGrpRef}>
            <RickshawModel
              paint={rivalPaint}
              isRival={true}
              wheelAngleRef={() => raceState.rivalWheelAngle}
              speedRef={() => raceState.rivalSpeed}
            />
          </group>

          {/* Street Obstacles */}
          {raceState.obstacles.map((obs) => (
            <ObstacleItem key={`${raceSeed}-${obs.id}`} obs={obs} />
          ))}

          {/* Finish Line Arch & City Signature Monument */}
          <FinishArch z={distance} city={city} />
          {city === 'hyderabad' && <Charminar position={[0, 0, -(distance + 10)]} />}
          {city === 'delhi' && <IndiaGate position={[0, 0, -(distance + 14)]} />}
          {city === 'kolkata' && <VictoriaMemorial position={[0, 0, -(distance + 38)]} />}
        </>
      )}
    </>
  );
}

export function GameScene() {
  return (
    <div className="fixed inset-0 w-full h-full">
      <Canvas
        shadows
        dpr={[1, 1.75]}
        camera={{ fov: 50, near: 0.2, far: 360, position: [2.6, 2.35, 5.2] }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
      >
        <SceneWorld />
      </Canvas>
    </div>
  );
}
