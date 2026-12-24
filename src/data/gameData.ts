export type CityId = 'kolkata' | 'hyderabad' | 'delhi';
export type PaintId = 'classic' | 'kolkata' | 'bling';
export type HornStyle = 'auto' | 'truck';
export type RaceDistance = 400 | 800;
export type GamePhase = 'menu' | 'countdown' | 'racing' | 'finished';

export interface CityConfig {
  id: CityId;
  name: string;
  title: string;
  tagline: string;
  badge: string;
  skyTop: string;
  skyMid: string;
  skyBottom: string;
  fogColor: string;
  fogNear: number;
  fogFar: number;
  sunColor: string;
  sunPosition: [number, number, number];
  ambientColor: string;
  ambientIntensity: number;
  dirColor: string;
  dirIntensity: number;
  hemiSky: string;
  hemiGround: string;
  roadColor: string;
  roadStripe: string;
  curbA: string;
  curbB: string;
  sidewalkColor: string;
  groundColor: string;
  buildingColors: string[];
  windowGlow: string;
  accentColor: string;
  hasTramTracks: boolean;
  hasLanterns: boolean;
  hasOverheadWires: boolean;
  hasArches: boolean;
  cardGradient: string;
  landmarkLabel: string;
}

export const CITIES: Record<CityId, CityConfig> = {
  kolkata: {
    id: 'kolkata',
    name: 'Kolkata',
    title: 'Heritage Stretch',
    tagline: 'Cobblestones, tram tracks, yellow Ambassadors & Howrah Bridge glow',
    badge: 'GOLDEN HOUR',
    skyTop: '#2d1e4d',
    skyMid: '#b6525c',
    skyBottom: '#ffb35c',
    fogColor: '#e69458',
    fogNear: 55,
    fogFar: 210,
    sunColor: '#ffcb74',
    sunPosition: [26, 22, -160],
    ambientColor: '#ffd9a8',
    ambientIntensity: 0.72,
    dirColor: '#ffcf86',
    dirIntensity: 1.65,
    hemiSky: '#ffb977',
    hemiGround: '#4a3531',
    roadColor: '#3f383b',
    roadStripe: '#ffd36b',
    curbA: '#e0a938',
    curbB: '#1e1b18',
    sidewalkColor: '#8d7a69',
    groundColor: '#5c4b40',
    buildingColors: ['#d9a26c', '#c76e57', '#e5c394', '#a75c4e', '#dfb46a'],
    windowGlow: '#ffe09b',
    accentColor: '#f5b700',
    hasTramTracks: true,
    hasLanterns: false,
    hasOverheadWires: true,
    hasArches: true,
    cardGradient: 'from-amber-500 via-orange-600 to-rose-800',
    landmarkLabel: 'Howrah Bridge & Victoria Memorial',
  },
  hyderabad: {
    id: 'hyderabad',
    name: 'Hyderabad',
    title: 'Old City Run',
    tagline: 'Warm glowing lanterns, Irani cafés & Charminar framing the finish',
    badge: 'BAZAAR NIGHT',
    skyTop: '#0c1230',
    skyMid: '#2f1f4c',
    skyBottom: '#9b4a5e',
    fogColor: '#3a2346',
    fogNear: 50,
    fogFar: 205,
    sunColor: '#ff9d5c',
    sunPosition: [-18, 28, -165],
    ambientColor: '#8c6aa6',
    ambientIntensity: 0.65,
    dirColor: '#ffb578',
    dirIntensity: 1.35,
    hemiSky: '#583f78',
    hemiGround: '#241826',
    roadColor: '#2d2633',
    roadStripe: '#ffd670',
    curbA: '#f2f0ea',
    curbB: '#18806f',
    sidewalkColor: '#6f5c52',
    groundColor: '#332436',
    buildingColors: ['#d8c4a0', '#b7896d', '#e4d4b7', '#9c6e60', '#c79f78'],
    windowGlow: '#ffc966',
    accentColor: '#2dd4bf',
    hasTramTracks: false,
    hasLanterns: true,
    hasOverheadWires: false,
    hasArches: true,
    cardGradient: 'from-teal-500 via-indigo-700 to-purple-950',
    landmarkLabel: 'Charminar & Laad Bazaar',
  },
  delhi: {
    id: 'delhi',
    name: 'Delhi',
    title: 'Purani Dilli Dash',
    tagline: 'Red sandstone Mughal arches, tangled wires & India Gate finale',
    badge: 'DUSK RUSH',
    skyTop: '#1f153a',
    skyMid: '#8a2c4f',
    skyBottom: '#ff7e47',
    fogColor: '#a8494c',
    fogNear: 52,
    fogFar: 210,
    sunColor: '#ff884d',
    sunPosition: [0, 18, -170],
    ambientColor: '#d99184',
    ambientIntensity: 0.68,
    dirColor: '#ffa86e',
    dirIntensity: 1.55,
    hemiSky: '#ff8d63',
    hemiGround: '#402226',
    roadColor: '#342c30',
    roadStripe: '#ffec9e',
    curbA: '#e14938',
    curbB: '#f7f1e3',
    sidewalkColor: '#a36b58',
    groundColor: '#5c2d29',
    buildingColors: ['#b54a3b', '#9e3e33', '#cc6b49', '#8a3931', '#c77c52'],
    windowGlow: '#ffd478',
    accentColor: '#ff6b35',
    hasTramTracks: false,
    hasLanterns: true,
    hasOverheadWires: true,
    hasArches: true,
    cardGradient: 'from-red-500 via-rose-700 to-amber-900',
    landmarkLabel: 'Red Fort & India Gate',
  },
};

export interface PaintConfig {
  id: PaintId;
  name: string;
  subtitle: string;
  bodyLower: string;
  bodyUpper: string;
  canopy: string;
  trim: string;
  bumper: string;
  accentGlow?: string;
  metalness: number;
  roughness: number;
  emissive?: string;
  emissiveIntensity?: number;
  unlockHint: string;
  defaultUnlocked: boolean;
}

export const PAINTS: Record<PaintId, PaintConfig> = {
  classic: {
    id: 'classic',
    name: 'Desi Classic',
    subtitle: 'Green & Yellow CNG',
    bodyLower: '#118a46',
    bodyUpper: '#ffd11a',
    canopy: '#2f3a4a',
    trim: '#f5f5f5',
    bumper: '#d97706',
    metalness: 0.25,
    roughness: 0.45,
    unlockHint: 'Default',
    defaultUnlocked: true,
  },
  kolkata: {
    id: 'kolkata',
    name: 'Kolkata Special',
    subtitle: 'Heritage Yellow & Blue',
    bodyLower: '#f5b700',
    bodyUpper: '#1458b8',
    canopy: '#244b7a',
    trim: '#fff8dc',
    bumper: '#0f3d7a',
    metalness: 0.35,
    roughness: 0.36,
    unlockHint: 'Finish 1 Race',
    defaultUnlocked: false,
  },
  bling: {
    id: 'bling',
    name: 'Bling Neon',
    subtitle: 'Cyber Disco Auto',
    bodyLower: '#c026d3',
    bodyUpper: '#22d3ee',
    canopy: '#361f5e',
    trim: '#fde047',
    bumper: '#f43f5e',
    accentGlow: '#22d3ee',
    metalness: 0.72,
    roughness: 0.18,
    emissive: '#701a75',
    emissiveIntensity: 0.32,
    unlockHint: 'Win 1 Race',
    defaultUnlocked: false,
  },
};

export interface GearSpec {
  gear: number;
  minSpeed: number; // m/s
  optMinRpm: number;
  optMaxRpm: number;
  redlineRpm: number;
  maxSpeed: number; // m/s at redline
  accel: number; // base m/s^2
}

export const GEARS: GearSpec[] = [
  { gear: 1, minSpeed: 0, optMinRpm: 0.70, optMaxRpm: 0.90, redlineRpm: 0.93, maxSpeed: 15.5, accel: 16.5 },
  { gear: 2, minSpeed: 8, optMinRpm: 0.70, optMaxRpm: 0.90, redlineRpm: 0.93, maxSpeed: 24.5, accel: 13.5 },
  { gear: 3, minSpeed: 16, optMinRpm: 0.70, optMaxRpm: 0.90, redlineRpm: 0.93, maxSpeed: 32.5, accel: 11.2 },
  { gear: 4, minSpeed: 24, optMinRpm: 0.70, optMaxRpm: 0.90, redlineRpm: 0.93, maxSpeed: 40.0, accel: 9.2 },
  { gear: 5, minSpeed: 31, optMinRpm: 0.72, optMaxRpm: 0.92, redlineRpm: 0.95, maxSpeed: 48.0, accel: 7.4 },
];

export const LANE_WIDTH = 2.9;
export const LANE_X = [-LANE_WIDTH, 0, LANE_WIDTH] as const;
export const ROAD_WIDTH = LANE_WIDTH * 3 + 2.4; // 11.1m
export const SEGMENT_LENGTH = 40;
export const VISIBLE_SEGMENTS = 7;

export type ObstacleType = 'pothole' | 'handcart' | 'cow' | 'taxi';

export interface ObstacleData {
  id: number;
  type: ObstacleType;
  lane: 0 | 1 | 2;
  z: number; // positive distance in meters from start line
  hit: boolean;
  nearMissed: boolean;
  moveDir?: number; // cows wander gently
}

export interface RaceResult {
  won: boolean;
  playerTime: number;
  rivalTime: number;
  topSpeedKmh: number;
  perfectShifts: number;
  badShifts: number;
  perfectLaunch: boolean;
  hits: number;
  nearMisses: number;
  city: CityId;
  distance: RaceDistance;
  newlyUnlocked: PaintId[];
}

export interface MemePopupData {
  id: number;
  text: string;
  subtext?: string;
  color: 'yellow' | 'orange' | 'cyan' | 'red' | 'green' | 'purple';
  emoji: string;
  timestamp: number;
}
