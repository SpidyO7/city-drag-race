import {
  GEARS,
  LANE_X,
  ObstacleData,
  ObstacleType,
  RaceDistance,
  CityId,
} from '../data/gameData';
import { memeAudio } from '../audio/MemeAudioManager';
import { useGameStore } from '../store/gameStore';

export interface RaceState {
  // Player state
  playerZ: number;
  playerX: number;
  playerLane: 0 | 1 | 2;
  playerSpeed: number; // m/s
  playerRpm: number; // 0..1.05
  playerGear: number; // 1..5
  playerRoll: number;
  playerPitch: number;
  nitro: number; // 0..100
  nitroActive: boolean;
  nitroTimer: number;
  sputterTimer: number;
  hitTimer: number;
  wheelAngle: number;

  // Rival AI state
  rivalZ: number;
  rivalX: number;
  rivalLane: 0 | 1 | 2;
  rivalSpeed: number;
  rivalTargetLane: 0 | 1 | 2;
  rivalWheelAngle: number;
  rivalFinished: boolean;
  rivalFinishTime: number;

  // Player finish state
  playerFinished: boolean;
  playerFinishTime: number;

  // Race meta
  countdownTimer: number;
  lastBeepNum: number;
  raceTime: number;
  distance: RaceDistance;
  city: CityId;
  obstacles: ObstacleData[];

  // Stats
  topSpeedKmh: number;
  perfectShifts: number;
  badShifts: number;
  perfectLaunch: boolean;
  hits: number;
  nearMisses: number;
  wasAhead: boolean;

  // Juice
  shake: number;
  fovBoost: number;
  launchFlash: number;
  revHeld: boolean;
  hornFlash: number;
  shiftBanner: string;
  shiftBannerColor: string;
  shiftBannerTimer: number;
}

export const raceState: RaceState = {
  playerZ: 0,
  playerX: LANE_X[1],
  playerLane: 1,
  playerSpeed: 0,
  playerRpm: 0.14,
  playerGear: 1,
  playerRoll: 0,
  playerPitch: 0,
  nitro: 35,
  nitroActive: false,
  nitroTimer: 0,
  sputterTimer: 0,
  hitTimer: 0,
  wheelAngle: 0,

  rivalZ: 0,
  rivalX: LANE_X[0],
  rivalLane: 0,
  rivalSpeed: 0,
  rivalTargetLane: 0,
  rivalWheelAngle: 0,
  rivalFinished: false,
  rivalFinishTime: 0,

  playerFinished: false,
  playerFinishTime: 0,

  countdownTimer: 3.4,
  lastBeepNum: 4,
  raceTime: 0,
  distance: 400,
  city: 'kolkata',
  obstacles: [],

  topSpeedKmh: 0,
  perfectShifts: 0,
  badShifts: 0,
  perfectLaunch: false,
  hits: 0,
  nearMisses: 0,
  wasAhead: false,

  shake: 0,
  fovBoost: 0,
  launchFlash: 0,
  revHeld: false,
  hornFlash: 0,
  shiftBanner: '',
  shiftBannerColor: '#facc15',
  shiftBannerTimer: 0,
};

function seededRandom(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function generateObstacles(distance: RaceDistance, seed: number, city: CityId): ObstacleData[] {
  const rand = seededRandom(seed * 1337 + distance + (city === 'kolkata' ? 11 : city === 'hyderabad' ? 29 : 47));
  const list: ObstacleData[] = [];
  let id = 1;
  let z = 48;

  const cityPool: ObstacleType[] =
    city === 'kolkata'
      ? ['taxi', 'pothole', 'handcart', 'cow', 'taxi']
      : city === 'hyderabad'
      ? ['handcart', 'cow', 'pothole', 'taxi', 'handcart']
      : ['cow', 'handcart', 'taxi', 'pothole', 'cow'];

  while (z < distance - 36) {
    const gap = 24 + rand() * 19;
    const lane = Math.floor(rand() * 3) as 0 | 1 | 2;
    const type = cityPool[Math.floor(rand() * cityPool.length)];
    list.push({
      id: id++,
      type,
      lane,
      z,
      hit: false,
      nearMissed: false,
      moveDir: type === 'cow' ? (rand() > 0.5 ? 1 : -1) : 0,
    });

    // Occasionally place a second obstacle in a different lane, always keeping >= 1 lane clear
    if (rand() < 0.36 && z > 85) {
      const otherLanes = ([0, 1, 2] as const).filter((l) => l !== lane);
      const lane2 = otherLanes[Math.floor(rand() * otherLanes.length)];
      const type2 = cityPool[Math.floor(rand() * cityPool.length)];
      list.push({
        id: id++,
        type: type2,
        lane: lane2,
        z: z + (rand() - 0.5) * 4,
        hit: false,
        nearMissed: false,
        moveDir: 0,
      });
    }

    z += gap;
  }

  return list;
}

export function resetRaceState(distance: RaceDistance, city: CityId, seed: number) {
  raceState.playerZ = 0;
  raceState.playerLane = 1;
  raceState.playerX = LANE_X[1];
  raceState.playerSpeed = 0;
  raceState.playerRpm = 0.14;
  raceState.playerGear = 1;
  raceState.playerRoll = 0;
  raceState.playerPitch = 0;
  raceState.nitro = 35;
  raceState.nitroActive = false;
  raceState.nitroTimer = 0;
  raceState.sputterTimer = 0;
  raceState.hitTimer = 0;
  raceState.wheelAngle = 0;

  raceState.rivalZ = 0;
  raceState.rivalLane = 0;
  raceState.rivalX = LANE_X[0];
  raceState.rivalTargetLane = 0;
  raceState.rivalSpeed = 0;
  raceState.rivalWheelAngle = 0;
  raceState.rivalFinished = false;
  raceState.rivalFinishTime = 0;

  raceState.playerFinished = false;
  raceState.playerFinishTime = 0;

  raceState.countdownTimer = 3.2;
  raceState.lastBeepNum = 4;
  raceState.raceTime = 0;
  raceState.distance = distance;
  raceState.city = city;
  raceState.obstacles = generateObstacles(distance, seed, city);

  raceState.topSpeedKmh = 0;
  raceState.perfectShifts = 0;
  raceState.badShifts = 0;
  raceState.perfectLaunch = false;
  raceState.hits = 0;
  raceState.nearMisses = 0;
  raceState.wasAhead = false;

  raceState.shake = 0;
  raceState.fovBoost = 0;
  raceState.launchFlash = 0;
  raceState.revHeld = false;
  raceState.hornFlash = 0;
  raceState.shiftBanner = '';
  raceState.shiftBannerTimer = 0;
}

function showBanner(text: string, color: string, duration = 0.95) {
  raceState.shiftBanner = text;
  raceState.shiftBannerColor = color;
  raceState.shiftBannerTimer = duration;
}

export function changeLane(dir: -1 | 1) {
  const phase = useGameStore.getState().phase;
  if (phase !== 'racing' && phase !== 'countdown') return;
  const next = Math.max(0, Math.min(2, raceState.playerLane + dir)) as 0 | 1 | 2;
  if (next !== raceState.playerLane) {
    raceState.playerLane = next;
    raceState.playerRoll = -dir * 0.22;
  }
}

export function shiftGear() {
  const phase = useGameStore.getState().phase;
  if (phase !== 'racing' || raceState.playerFinished) return;
  if (raceState.playerGear >= 5) return;

  const spec = GEARS[raceState.playerGear - 1];
  const rpm = raceState.playerRpm;

  if (rpm >= spec.optMinRpm && rpm <= spec.optMaxRpm) {
    // PERFECT SHIFT!
    raceState.playerGear += 1;
    raceState.playerSpeed += 4.2;
    raceState.nitro = Math.min(100, raceState.nitro + 22);
    raceState.playerRpm = 0.50;
    raceState.playerPitch = -0.11; // squat back!
    raceState.shake = Math.max(raceState.shake, 0.22);
    raceState.perfectShifts += 1;
    showBanner('PERFECT SHIFT! ⚡', '#4ade80', 1.0);
    memeAudio.triggerMeme('perfect_shift', { cooldownMs: 650 });
  } else if (rpm > spec.optMaxRpm || rpm < 0.44) {
    // BAD SHIFT — redline or lugging
    raceState.playerGear += 1;
    raceState.playerSpeed = Math.max(4, raceState.playerSpeed - 3.2);
    raceState.sputterTimer = 0.55;
    raceState.playerRpm = 0.36;
    raceState.shake = Math.max(raceState.shake, 0.32);
    raceState.badShifts += 1;
    showBanner(rpm > spec.optMaxRpm ? 'OVER-REV! SPUTTER!' : 'TOO EARLY!', '#f472b6', 0.95);
    memeAudio.triggerMeme('bad_shift', { cooldownMs: 900 });
  } else {
    // CLEAN SHIFT
    raceState.playerGear += 1;
    raceState.playerSpeed += 1.0;
    raceState.nitro = Math.min(100, raceState.nitro + 9);
    raceState.playerRpm = 0.46;
    raceState.playerPitch = -0.05;
    showBanner('GOOD SHIFT', '#facc15', 0.6);
    memeAudio.playSfx('gear_shift_perfect', 0.52, 0.92);
  }
}

export function triggerNitro() {
  const phase = useGameStore.getState().phase;
  if (phase !== 'racing' || raceState.playerFinished) return;
  if (raceState.nitroActive || raceState.nitro < 35) return;

  raceState.nitroActive = true;
  raceState.nitroTimer = 1.6 + (raceState.nitro / 100) * 1.4;
  raceState.shake = Math.max(raceState.shake, 0.42);
  raceState.playerPitch = -0.14;
  showBanner('CHAI-CNG TURBO!! 🔥', '#22d3ee', 1.25);
  memeAudio.triggerMeme('nitro', { cooldownMs: 900 });
}

export function honkHorn() {
  const hornStyle = useGameStore.getState().hornStyle;
  raceState.hornFlash = 0.45;
  raceState.shake = Math.max(raceState.shake, 0.08);
  memeAudio.triggerMeme('horn', { hornStyle, cooldownMs: 320 });
}

export function stepRaceSimulation(rawDt: number) {
  const dt = Math.min(0.05, rawDt);
  const store = useGameStore.getState();
  const phase = store.phase;

  // Decay visual timers
  raceState.shake = Math.max(0, raceState.shake - dt * 1.8);
  raceState.hornFlash = Math.max(0, raceState.hornFlash - dt);
  raceState.launchFlash = Math.max(0, raceState.launchFlash - dt);
  if (raceState.shiftBannerTimer > 0) {
    raceState.shiftBannerTimer = Math.max(0, raceState.shiftBannerTimer - dt);
  }
  if (raceState.sputterTimer > 0) raceState.sputterTimer = Math.max(0, raceState.sputterTimer - dt);
  if (raceState.hitTimer > 0) raceState.hitTimer = Math.max(0, raceState.hitTimer - dt);

  // Smooth lane X & roll spring
  const targetX = LANE_X[raceState.playerLane];
  raceState.playerX += (targetX - raceState.playerX) * Math.min(1, dt * 14);
  raceState.playerRoll += (0 - raceState.playerRoll) * Math.min(1, dt * 9);
  raceState.playerPitch += (0 - raceState.playerPitch) * Math.min(1, dt * 7);

  if (phase === 'countdown') {
    raceState.countdownTimer -= dt;
    // Engine revving during countdown
    const revTarget = raceState.revHeld ? 0.99 : 0.14;
    const revRate = raceState.revHeld ? 1.15 : 1.05;
    raceState.playerRpm += (revTarget - raceState.playerRpm) * Math.min(1, dt * revRate * 2.1);
    if (raceState.revHeld && raceState.playerRpm > 0.92) {
      raceState.playerRpm = 0.94 + Math.sin(performance.now() * 0.045) * 0.04;
    }

    const ceilNum = Math.ceil(raceState.countdownTimer);
    if (ceilNum >= 1 && ceilNum <= 3 && ceilNum !== raceState.lastBeepNum) {
      raceState.lastBeepNum = ceilNum;
      store.setCountdownLabel(String(ceilNum));
      memeAudio.playSfx('countdown_beep', 0.72, ceilNum === 1 ? 1.08 : 1.0);
    }

    memeAudio.updateEngine(raceState.playerRpm, 1, false, raceState.playerRpm > 0.93);

    if (raceState.countdownTimer <= 0) {
      store.setCountdownLabel('GO!');
      store.setPhase('racing');
      raceState.launchFlash = 0.9;

      // Evaluate launch quality!
      if (raceState.playerRpm >= 0.62 && raceState.playerRpm <= 0.91) {
        raceState.perfectLaunch = true;
        raceState.playerSpeed = 9.5;
        raceState.nitro = Math.min(100, raceState.nitro + 22);
        raceState.playerPitch = -0.13;
        raceState.shake = 0.34;
        showBanner('PERFECT LAUNCH!! 🚀', '#4ade80', 1.2);
        memeAudio.triggerMeme('race_start', { customSubtext: 'PERFECT LAUNCH!' });
      } else if (raceState.playerRpm > 0.91) {
        raceState.playerSpeed = 3.2;
        raceState.sputterTimer = 0.45;
        raceState.shake = 0.25;
        showBanner('WHEELSPIN! TOO HIGH!', '#fb923c', 1.0);
        memeAudio.triggerMeme('race_start', { customSubtext: 'WHEELSPIN!' });
      } else {
        raceState.playerSpeed = 4.6;
        showBanner('GO! GO! GO!', '#facc15', 0.9);
        memeAudio.triggerMeme('race_start');
      }
      raceState.rivalSpeed = 6.2;
    }
    return;
  }

  if (phase !== 'racing' && phase !== 'finished') return;

  raceState.raceTime += dt;

  // Player physics
  const spec = GEARS[raceState.playerGear - 1];
  if (!raceState.playerFinished) {
    // Nitro update
    if (raceState.nitroActive) {
      raceState.nitroTimer -= dt;
      raceState.nitro = Math.max(0, raceState.nitro - dt * 36);
      if (raceState.nitroTimer <= 0 || raceState.nitro <= 0) {
        raceState.nitroActive = false;
      }
    } else {
      // Slow passive Chai-CNG charge from high speed
      if (raceState.playerSpeed > 18) {
        raceState.nitro = Math.min(100, raceState.nitro + dt * 3.8);
      }
    }

    const nitroBonus = raceState.nitroActive ? 14.5 : 0;
    const capSpeed = spec.maxSpeed + nitroBonus;
    let accel = spec.accel * (raceState.nitroActive ? 1.55 : 1.0);

    if (raceState.sputterTimer > 0) accel *= 0.25;
    if (raceState.hitTimer > 0) accel *= 0.35;

    // Redline drag / sputter if player forgets to shift
    const rawRpm = (raceState.playerSpeed - spec.minSpeed * 0.5) / Math.max(1, spec.maxSpeed - spec.minSpeed * 0.5);
    if (rawRpm > spec.redlineRpm && raceState.playerGear < 5) {
      accel *= 0.08;
      raceState.shake = Math.max(raceState.shake, 0.06);
    }

    raceState.playerSpeed = Math.max(0, Math.min(capSpeed, raceState.playerSpeed + accel * dt));
    raceState.playerZ += raceState.playerSpeed * dt;
    raceState.wheelAngle += raceState.playerSpeed * dt * 2.8;

    // RPM mapped inside current gear
    const gearProgress = Math.max(
      0.16,
      Math.min(1.02, (raceState.playerSpeed - spec.minSpeed * 0.55) / Math.max(1, spec.maxSpeed - spec.minSpeed * 0.55)),
    );
    raceState.playerRpm += (gearProgress - raceState.playerRpm) * Math.min(1, dt * 11);
    if (raceState.nitroActive) {
      raceState.playerRpm = Math.min(0.96, raceState.playerRpm + 0.06);
    }

    const kmh = raceState.playerSpeed * 3.6;
    if (kmh > raceState.topSpeedKmh) raceState.topSpeedKmh = kmh;

    // Dynamic FOV boost
    const targetFov = Math.min(18, (raceState.playerSpeed / 48) * 9 + (raceState.nitroActive ? 9 : 0));
    raceState.fovBoost += (targetFov - raceState.fovBoost) * Math.min(1, dt * 5);

    // Engine sound update
    const sputtering =
      raceState.sputterTimer > 0 || (raceState.playerRpm > spec.redlineRpm && raceState.playerGear < 5);
    memeAudio.updateEngine(raceState.playerRpm, raceState.playerGear, raceState.nitroActive, sputtering);

    // Obstacle collisions & near misses
    for (let i = 0; i < raceState.obstacles.length; i++) {
      const obs = raceState.obstacles[i];
      if (obs.hit) continue;

      const dz = obs.z - raceState.playerZ;
      if (dz < -3.0) continue;

      // Cows gently sway within their lane
      let obsX = LANE_X[obs.lane];
      if (obs.type === 'cow') {
        obsX += Math.sin(raceState.raceTime * 1.4 + obs.id) * 0.35;
      }

      if (Math.abs(dz) < 1.85) {
        const dx = Math.abs(raceState.playerX - obsX);
        if (dx < (obs.type === 'pothole' ? 1.15 : 1.25)) {
          obs.hit = true;
          raceState.hits += 1;
          raceState.hitTimer = 0.65;
          const penalty = obs.type === 'pothole' ? 0.62 : 0.42;
          raceState.playerSpeed = Math.max(5.5, raceState.playerSpeed * penalty);
          raceState.nitroActive = false;
          raceState.shake = 0.62;
          raceState.playerPitch = 0.16;
          raceState.playerRoll = (Math.random() > 0.5 ? 1 : -1) * 0.34;
          const label =
            obs.type === 'cow'
              ? 'GAI MATA! WATCH OUT!'
              : obs.type === 'handcart'
              ? 'THELA SMASH!'
              : obs.type === 'taxi'
              ? 'AMBY BUMP!'
              : 'GADDA! OUCH!';
          showBanner(label, '#f87171', 1.0);
          memeAudio.triggerMeme('crash', { cooldownMs: 850 });
        } else if (!obs.nearMissed && dx < 3.1 && dz < 0.2) {
          obs.nearMissed = true;
          raceState.nearMisses += 1;
          raceState.nitro = Math.min(100, raceState.nitro + 8);
          showBanner('NEAR MISS! +8 NITRO', '#38bdf8', 0.6);
        }
      }
    }

    // Check overtake meme popup!
    const isAhead = raceState.playerZ > raceState.rivalZ + 1.5;
    if (isAhead && !raceState.wasAhead && raceState.raceTime > 2.8) {
      memeAudio.triggerMeme('overtake', { cooldownMs: 3200, customSubtext: 'OVERTAKE!' });
    }
    raceState.wasAhead = isAhead;

    // Check finish!
    if (raceState.playerZ >= raceState.distance) {
      raceState.playerFinished = true;
      raceState.playerFinishTime = raceState.raceTime;
      const won = !raceState.rivalFinished;
      memeAudio.stopEngine();

      // Compute rival finish estimate if rival is still behind
      const rivalFinal = raceState.rivalFinished
        ? raceState.rivalFinishTime
        : raceState.raceTime + (raceState.distance - raceState.rivalZ) / Math.max(12, raceState.rivalSpeed);

      if (won) {
        memeAudio.triggerMeme('race_win', { cooldownMs: 200 });
      } else {
        memeAudio.triggerMeme('race_loss', { cooldownMs: 200 });
      }

      store.finishRace({
        won,
        playerTime: raceState.playerFinishTime,
        rivalTime: rivalFinal,
        topSpeedKmh: Math.round(raceState.topSpeedKmh),
        perfectShifts: raceState.perfectShifts,
        badShifts: raceState.badShifts,
        perfectLaunch: raceState.perfectLaunch,
        hits: raceState.hits,
        nearMisses: raceState.nearMisses,
        city: raceState.city,
        distance: raceState.distance,
      });
    }
  } else {
    // Victory/finish coast-down
    raceState.playerSpeed = Math.max(0, raceState.playerSpeed - dt * 11);
    raceState.playerZ += raceState.playerSpeed * dt;
    raceState.wheelAngle += raceState.playerSpeed * dt * 2.5;
    raceState.fovBoost += (0 - raceState.fovBoost) * Math.min(1, dt * 4);
  }

  // Rival AI rickshaw simulation — fun, competitive rubber-banding
  if (!raceState.rivalFinished) {
    const progress = raceState.rivalZ / raceState.distance;
    const baseTargetSpeed = 24 + progress * 15.5 + (raceState.distance === 800 ? 3.5 : 0);
    const diff = raceState.playerZ - raceState.rivalZ;
    // Gentle rubber band so races stay neck-and-neck and thrilling
    const rubberBand = Math.max(-4.5, Math.min(5.5, diff * 0.14));
    const wave = Math.sin(raceState.raceTime * 1.1) * 1.4;
    const desiredSpeed = Math.max(10, Math.min(43, baseTargetSpeed + rubberBand + wave));
    raceState.rivalSpeed += (desiredSpeed - raceState.rivalSpeed) * Math.min(1, dt * 1.9);
    raceState.rivalZ += raceState.rivalSpeed * dt;
    raceState.rivalWheelAngle += raceState.rivalSpeed * dt * 2.8;

    // Rival avoids obstacles in front of it
    const lookAhead = raceState.obstacles.find(
      (o) => o.lane === raceState.rivalTargetLane && o.z - raceState.rivalZ > 2 && o.z - raceState.rivalZ < 16,
    );
    if (lookAhead) {
      const blocked = new Set(
        raceState.obstacles
          .filter((o) => o.z - raceState.rivalZ > 0 && o.z - raceState.rivalZ < 20)
          .map((o) => o.lane),
      );
      const safe = ([0, 1, 2] as const).filter((l) => !blocked.has(l));
      if (safe.length > 0) {
        // Avoid player's lane if possible
        const noPlayer = safe.filter((l) => l !== raceState.playerLane);
        raceState.rivalTargetLane = noPlayer.length > 0 ? noPlayer[0] : safe[0];
      }
    }

    const rTargetX = LANE_X[raceState.rivalTargetLane];
    raceState.rivalX += (rTargetX - raceState.rivalX) * Math.min(1, dt * 6);

    if (raceState.rivalZ >= raceState.distance) {
      raceState.rivalFinished = true;
      raceState.rivalFinishTime = raceState.raceTime;
    }
  } else {
    raceState.rivalSpeed = Math.max(0, raceState.rivalSpeed - dt * 10);
    raceState.rivalZ += raceState.rivalSpeed * dt;
  }
}
