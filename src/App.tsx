import { Component, ErrorInfo, ReactNode, useEffect } from 'react';
import { GameScene } from './components/scene/GameScene';
import { MainMenu } from './components/ui/MainMenu';
import { HUD } from './components/ui/HUD';
import { MemePopup } from './components/ui/MemePopup';
import { PostRaceModal } from './components/ui/PostRaceModal';
import { useGameStore } from './store/gameStore';
import { memeAudio } from './audio/MemeAudioManager';
import { changeLane, honkHorn, raceState, shiftGear, triggerNitro } from './game/raceEngine';

class SceneErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean; message: string }
> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error.message };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('3D Scene Error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="fixed inset-0 flex flex-col items-center justify-center bg-[#140b18] p-6 text-center text-white">
          <div className="comic-text text-4xl text-yellow-300 mb-2">OOPS! WEBGL GLITCH</div>
          <p className="text-sm text-slate-300 max-w-md mb-4">{this.state.message}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="comic-btn rounded-xl bg-amber-400 text-[#140b18] px-5 py-2.5 font-black"
          >
            RELOAD GAME
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export function App() {
  const phase = useGameStore((s) => s.phase);

  // Start continuous Web Audio engine loop on race start
  useEffect(() => {
    if (phase === 'countdown') {
      memeAudio.startEngine();
    } else if (phase === 'menu' || phase === 'finished') {
      memeAudio.stopEngine();
    }
  }, [phase]);

  // Global keyboard controls
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat && (e.code === 'ShiftLeft' || e.code === 'ShiftRight' || e.code === 'KeyW')) {
        return;
      }
      const currentPhase = useGameStore.getState().phase;

      if (e.code === 'Space' || e.code === 'ArrowUp') {
        if (currentPhase === 'countdown') {
          e.preventDefault();
          raceState.revHeld = true;
          memeAudio.unlock();
        }
      } else if (e.code === 'KeyA' || e.code === 'ArrowLeft') {
        if (currentPhase === 'racing' || currentPhase === 'countdown') {
          e.preventDefault();
          changeLane(-1);
        }
      } else if (e.code === 'KeyD' || e.code === 'ArrowRight') {
        if (currentPhase === 'racing' || currentPhase === 'countdown') {
          e.preventDefault();
          changeLane(1);
        }
      } else if (e.code === 'ShiftLeft' || e.code === 'ShiftRight' || e.code === 'KeyW') {
        if (currentPhase === 'racing') {
          e.preventDefault();
          shiftGear();
        }
      } else if (e.code === 'KeyN' || e.code === 'KeyE') {
        if (currentPhase === 'racing') {
          e.preventDefault();
          triggerNitro();
        }
      } else if (e.code === 'KeyH') {
        e.preventDefault();
        honkHorn();
      } else if (e.code === 'KeyR' && currentPhase === 'finished') {
        e.preventDefault();
        useGameStore.getState().startRace();
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'ArrowUp') {
        raceState.revHeld = false;
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  // Unlock audio on first pointer interaction
  useEffect(() => {
    const unlockOnce = () => memeAudio.unlock();
    window.addEventListener('pointerdown', unlockOnce, { once: true });
    return () => window.removeEventListener('pointerdown', unlockOnce);
  }, []);

  return (
    <main className="relative w-full h-full overflow-hidden bg-[#120d16]">
      <SceneErrorBoundary>
        <GameScene />
      </SceneErrorBoundary>

      {phase === 'menu' && <MainMenu />}
      {(phase === 'countdown' || phase === 'racing') && <HUD />}
      {phase === 'finished' && <PostRaceModal />}

      <MemePopup />
    </main>
  );
}

export default App;
