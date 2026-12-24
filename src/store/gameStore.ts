import { create } from 'zustand';
import {
  CityId,
  GamePhase,
  HornStyle,
  MemePopupData,
  PaintId,
  RaceDistance,
  RaceResult,
} from '../data/gameData';
import { memeAudio, MemeEventKey } from '../audio/MemeAudioManager';

const STORAGE_KEY = 'rickshaw_rush_progress_v1';

interface SavedProgress {
  racesCompleted: number;
  wins: number;
  unlockedPaints: PaintId[];
}

function loadProgress(): SavedProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { racesCompleted: 0, wins: 0, unlockedPaints: ['classic'] };
    const parsed = JSON.parse(raw) as Partial<SavedProgress>;
    const unlocked = Array.isArray(parsed.unlockedPaints)
      ? Array.from(new Set<PaintId>(['classic', ...parsed.unlockedPaints]))
      : (['classic'] as PaintId[]);
    return {
      racesCompleted: Number(parsed.racesCompleted) || 0,
      wins: Number(parsed.wins) || 0,
      unlockedPaints: unlocked,
    };
  } catch {
    return { racesCompleted: 0, wins: 0, unlockedPaints: ['classic'] };
  }
}

function saveProgress(p: SavedProgress) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
  } catch {}
}

let popupCounter = 1;

interface GameStoreState {
  phase: GamePhase;
  city: CityId;
  distance: RaceDistance;
  paint: PaintId;
  hornStyle: HornStyle;
  muted: boolean;
  voiceEnabled: boolean;
  countdownLabel: string;
  racesCompleted: number;
  wins: number;
  unlockedPaints: PaintId[];
  activePopup: MemePopupData | null;
  lastResult: RaceResult | null;
  raceSeed: number;

  // Actions
  setCity: (city: CityId) => void;
  setDistance: (distance: RaceDistance) => void;
  setPaint: (paint: PaintId) => void;
  unlockAllPaints: () => void;
  setHornStyle: (style: HornStyle) => void;
  toggleMute: () => void;
  toggleVoice: () => void;
  setPhase: (phase: GamePhase) => void;
  setCountdownLabel: (label: string) => void;
  startRace: () => void;
  returnToMenu: () => void;
  finishRace: (result: Omit<RaceResult, 'newlyUnlocked'>) => void;
  pushPopup: (event: MemeEventKey, data: Omit<MemePopupData, 'id' | 'timestamp'>) => void;
  clearPopup: (id: number) => void;
}

const initialProgress = loadProgress();

export const useGameStore = create<GameStoreState>((set, get) => ({
  phase: 'menu',
  city: 'kolkata',
  distance: 400,
  paint: 'classic',
  hornStyle: 'auto',
  muted: false,
  voiceEnabled: true,
  countdownLabel: '3',
  racesCompleted: initialProgress.racesCompleted,
  wins: initialProgress.wins,
  unlockedPaints: initialProgress.unlockedPaints,
  activePopup: null,
  lastResult: null,
  raceSeed: 1,

  setCity: (city) => set({ city }),
  setDistance: (distance) => set({ distance }),
  setPaint: (paint) => {
    if (get().unlockedPaints.includes(paint)) {
      set({ paint });
    }
  },
  unlockAllPaints: () => {
    const next: SavedProgress = {
      racesCompleted: get().racesCompleted,
      wins: get().wins,
      unlockedPaints: ['classic', 'kolkata', 'bling'],
    };
    saveProgress(next);
    set({ unlockedPaints: next.unlockedPaints });
  },
  setHornStyle: (hornStyle) => set({ hornStyle }),
  toggleMute: () => {
    const next = !get().muted;
    memeAudio.setMuted(next);
    set({ muted: next });
  },
  toggleVoice: () => {
    const next = !get().voiceEnabled;
    memeAudio.setVoiceEnabled(next);
    set({ voiceEnabled: next });
  },
  setPhase: (phase) => set({ phase }),
  setCountdownLabel: (countdownLabel) => set({ countdownLabel }),

  startRace: () => {
    memeAudio.unlock();
    set((s) => ({
      phase: 'countdown',
      countdownLabel: '3',
      lastResult: null,
      activePopup: null,
      raceSeed: s.raceSeed + 1,
    }));
  },

  returnToMenu: () => {
    memeAudio.stopEngine();
    set({ phase: 'menu', activePopup: null });
  },

  finishRace: (result) => {
    const s = get();
    const racesCompleted = s.racesCompleted + 1;
    const wins = s.wins + (result.won ? 1 : 0);
    const unlockedSet = new Set<PaintId>(s.unlockedPaints);
    const newlyUnlocked: PaintId[] = [];

    if (!unlockedSet.has('kolkata') && racesCompleted >= 1) {
      unlockedSet.add('kolkata');
      newlyUnlocked.push('kolkata');
    }
    if (!unlockedSet.has('bling') && wins >= 1) {
      unlockedSet.add('bling');
      newlyUnlocked.push('bling');
    }

    const unlockedPaints = Array.from(unlockedSet);
    saveProgress({ racesCompleted, wins, unlockedPaints });

    set({
      phase: 'finished',
      racesCompleted,
      wins,
      unlockedPaints,
      lastResult: { ...result, newlyUnlocked },
    });
  },

  pushPopup: (_event, data) => {
    const id = popupCounter++;
    set({
      activePopup: {
        ...data,
        id,
        timestamp: performance.now(),
      },
    });
  },

  clearPopup: (id) => {
    set((s) => (s.activePopup?.id === id ? { activePopup: null } : s));
  },
}));

// Wire audio manager popup callback cleanly
memeAudio.setPopupCallback((event, meta) => {
  useGameStore.getState().pushPopup(event, {
    text: meta.phrase,
    subtext: meta.subtext,
    color: meta.color,
    emoji: meta.emoji,
  });
});
