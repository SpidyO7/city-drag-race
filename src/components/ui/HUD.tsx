import { useEffect, useRef } from 'react';
import { Volume2, VolumeX, Mic, MicOff, Flame, ChevronLeft, ChevronRight, ArrowUpCircle, Megaphone, Home } from 'lucide-react';
import { CITIES } from '../../data/gameData';
import { useGameStore } from '../../store/gameStore';
import { changeLane, honkHorn, raceState, shiftGear, triggerNitro } from '../../game/raceEngine';

export function HUD() {
  const phase = useGameStore((s) => s.phase);
  const city = useGameStore((s) => s.city);
  const distance = useGameStore((s) => s.distance);
  const countdownLabel = useGameStore((s) => s.countdownLabel);
  const muted = useGameStore((s) => s.muted);
  const voiceEnabled = useGameStore((s) => s.voiceEnabled);
  const toggleMute = useGameStore((s) => s.toggleMute);
  const toggleVoice = useGameStore((s) => s.toggleVoice);
  const returnToMenu = useGameStore((s) => s.returnToMenu);

  // Direct DOM refs for butter-smooth 60 FPS gauge updates (zero React churn!)
  const needleRef = useRef<SVGGElement>(null);
  const speedTextRef = useRef<HTMLDivElement>(null);
  const gearTextRef = useRef<HTMLDivElement>(null);
  const rpmLabelRef = useRef<HTMLDivElement>(null);
  const shiftLightRef = useRef<HTMLDivElement>(null);
  const nitroBarRef = useRef<HTMLDivElement>(null);
  const nitroBtnRef = useRef<HTMLButtonElement>(null);
  const playerPinRef = useRef<HTMLDivElement>(null);
  const rivalPinRef = useRef<HTMLDivElement>(null);
  const distTextRef = useRef<HTMLSpanElement>(null);
  const timeTextRef = useRef<HTMLSpanElement>(null);
  const bannerRef = useRef<HTMLDivElement>(null);
  const speedFxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let rafId = 0;
    const loop = () => {
      const rpm = Math.max(0, Math.min(1.04, raceState.playerRpm));
      // Sweep needle from -122deg (0 RPM) to +122deg (1.0 RPM)
      const deg = -122 + rpm * 244;
      if (needleRef.current) {
        needleRef.current.style.transform = `rotate(${deg}deg)`;
      }
      if (speedTextRef.current) {
        speedTextRef.current.textContent = String(Math.round(raceState.playerSpeed * 3.6));
      }
      if (gearTextRef.current) {
        gearTextRef.current.textContent = String(raceState.playerGear);
      }
      if (rpmLabelRef.current) {
        rpmLabelRef.current.textContent = `${Math.round(rpm * 8000)} RPM`;
      }
      if (shiftLightRef.current) {
        const inGreen = rpm >= 0.70 && rpm <= 0.90;
        const redline = rpm > 0.90;
        if (inGreen && raceState.playerGear < 5) {
          shiftLightRef.current.textContent = phase === 'countdown' ? 'SWEET SPOT!' : 'SHIFT NOW!';
          shiftLightRef.current.className =
            'absolute -top-3 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-full text-[10px] font-black tracking-widest bg-emerald-400 text-[#052e16] border-2 border-[#140b18] animate-pulse whitespace-nowrap';
        } else if (redline && raceState.playerGear < 5) {
          shiftLightRef.current.textContent = 'REDLINE!';
          shiftLightRef.current.className =
            'absolute -top-3 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-full text-[10px] font-black tracking-widest bg-rose-500 text-white border-2 border-[#140b18] animate-shake-sm whitespace-nowrap';
        } else {
          shiftLightRef.current.textContent = phase === 'countdown' ? 'HOLD SPACE' : 'MANUAL 5-SPD';
          shiftLightRef.current.className =
            'absolute -top-3 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-full text-[10px] font-black tracking-widest bg-slate-900 text-yellow-300 border-2 border-[#140b18] whitespace-nowrap';
        }
      }

      if (nitroBarRef.current) {
        nitroBarRef.current.style.width = `${Math.max(0, Math.min(100, raceState.nitro))}%`;
        nitroBarRef.current.style.background = raceState.nitroActive
          ? 'linear-gradient(90deg, #38bdf8, #f97316, #fef08a)'
          : raceState.nitro >= 35
          ? 'linear-gradient(90deg, #06b6d4, #22d3ee, #fde047)'
          : 'linear-gradient(90deg, #475569, #64748b)';
      }
      if (nitroBtnRef.current) {
        const ready = raceState.nitro >= 35 && !raceState.nitroActive;
        nitroBtnRef.current.style.opacity = ready || raceState.nitroActive ? '1' : '0.55';
        nitroBtnRef.current.style.boxShadow = ready ? '0 0 18px rgba(34,211,238,0.85), 4px 4px 0 #140b18' : '4px 4px 0 #140b18';
      }

      const pPct = Math.max(0, Math.min(100, (raceState.playerZ / distance) * 100));
      const rPct = Math.max(0, Math.min(100, (raceState.rivalZ / distance) * 100));
      if (playerPinRef.current) playerPinRef.current.style.left = `${pPct}%`;
      if (rivalPinRef.current) rivalPinRef.current.style.left = `${rPct}%`;
      if (distTextRef.current) {
        distTextRef.current.textContent = `${Math.min(distance, Math.round(raceState.playerZ))} / ${distance}m`;
      }
      if (timeTextRef.current) {
        timeTextRef.current.textContent = `${raceState.raceTime.toFixed(1)}s`;
      }

      if (bannerRef.current) {
        if (raceState.shiftBannerTimer > 0 && raceState.shiftBanner) {
          bannerRef.current.style.opacity = '1';
          bannerRef.current.textContent = raceState.shiftBanner;
          bannerRef.current.style.color = raceState.shiftBannerColor;
        } else {
          bannerRef.current.style.opacity = '0';
        }
      }

      if (speedFxRef.current) {
        speedFxRef.current.style.opacity = raceState.nitroActive ? '1' : '0';
      }

      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [distance, phase]);

  const cityCfg = CITIES[city];

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-3 sm:p-4">
      {/* Nitro Screen Edge Glow */}
      <div
        ref={speedFxRef}
        className="speed-overlay fixed inset-0 pointer-events-none transition-opacity duration-200"
        style={{ opacity: 0 }}
      />

      {/* TOP BAR: Progress Tracker + Utility Controls */}
      <div className="flex items-start justify-between gap-2">
        <button
          type="button"
          onClick={returnToMenu}
          className="pointer-events-auto comic-btn flex items-center gap-1.5 rounded-xl bg-amber-400 px-3 py-2 text-xs sm:text-sm font-extrabold text-[#140b18]"
          aria-label="Back to Menu"
        >
          <Home className="w-4 h-4" />
          <span className="hidden sm:inline">MENU</span>
        </button>

        {/* Live Race Progress Bar */}
        <div className="flex-1 max-w-xl comic-panel rounded-2xl bg-[#140b18]/90 px-3.5 py-2 backdrop-blur-sm">
          <div className="flex items-center justify-between text-[11px] font-bold mb-1.5">
            <span className="text-yellow-300 uppercase tracking-wider">{cityCfg.name}</span>
            <span ref={distTextRef} className="text-white tabular-nums">
              0 / {distance}m
            </span>
            <span ref={timeTextRef} className="text-cyan-300 tabular-nums">
              0.0s
            </span>
          </div>
          <div className="relative h-3.5 rounded-full bg-white/15 border border-white/25 overflow-visible">
            {/* Finish checkered cap */}
            <div className="absolute -right-1 top-1/2 -translate-y-1/2 w-3.5 h-5 rounded-sm bg-yellow-300 border border-[#140b18] flex items-center justify-center text-[9px]">
              🏁
            </div>
            {/* Rival marker */}
            <div
              ref={rivalPinRef}
              className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-5 h-5 rounded-full bg-rose-500 border-2 border-white flex items-center justify-center text-[10px] shadow"
              style={{ left: '0%' }}
              title="Rival"
            >
              R
            </div>
            {/* Player marker */}
            <div
              ref={playerPinRef}
              className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 px-1.5 h-5 rounded-full bg-emerald-400 border-2 border-yellow-300 flex items-center justify-center text-[9px] font-black text-[#052e16] shadow-lg z-10 whitespace-nowrap"
              style={{ left: '0%' }}
              title="You"
            >
              YOU
            </div>
          </div>
        </div>

        {/* Audio controls */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={toggleVoice}
            className={`pointer-events-auto comic-btn rounded-xl p-2 ${
              voiceEnabled ? 'bg-cyan-400 text-[#0c1a2b]' : 'bg-slate-700 text-slate-300'
            }`}
            title={voiceEnabled ? 'Meme Voice On' : 'Meme Voice Off'}
          >
            {voiceEnabled ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={toggleMute}
            className={`pointer-events-auto comic-btn rounded-xl p-2 ${
              !muted ? 'bg-yellow-300 text-[#140b18]' : 'bg-rose-500 text-white'
            }`}
            title={muted ? 'Unmute Audio' : 'Mute Audio'}
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* CENTER: Countdown & Micro Shift Feedback Banner */}
      <div className="relative flex flex-col items-center justify-center flex-1">
        {phase === 'countdown' && (
          <div className="flex flex-col items-center gap-2">
            <div className="comic-text text-7xl sm:text-9xl text-yellow-300 animate-bounce leading-none">
              {countdownLabel}
            </div>
            <div className="comic-panel rounded-xl bg-[#140b18]/85 px-4 py-1.5 text-center">
              <div className="text-xs sm:text-sm font-black uppercase tracking-wider text-emerald-300">
                Hold <span className="text-yellow-300">SPACE / ↑</span> to rev into the{' '}
                <span className="text-emerald-400">GREEN ZONE!</span>
              </div>
            </div>
          </div>
        )}

        <div
          ref={bannerRef}
          className="comic-text text-2xl sm:text-4xl tracking-wider transition-opacity duration-150 mb-auto mt-16 sm:mt-20"
          style={{ opacity: 0 }}
        >
          &nbsp;
        </div>
      </div>

      {/* BOTTOM: Touch Controls + Gauges + Nitro */}
      <div className="flex items-end justify-between gap-2 sm:gap-4">
        {/* Left: Lane Steering + Horn (touch friendly) */}
        <div className="pointer-events-auto flex flex-col gap-2">
          <div className="flex gap-2">
            <button
              type="button"
              onPointerDown={(e) => {
                e.preventDefault();
                changeLane(-1);
              }}
              className="comic-btn w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-slate-900/90 text-yellow-300 flex items-center justify-center active:bg-yellow-400 active:text-[#140b18]"
              aria-label="Steer Left"
            >
              <ChevronLeft className="w-7 h-7" />
            </button>
            <button
              type="button"
              onPointerDown={(e) => {
                e.preventDefault();
                changeLane(1);
              }}
              className="comic-btn w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-slate-900/90 text-yellow-300 flex items-center justify-center active:bg-yellow-400 active:text-[#140b18]"
              aria-label="Steer Right"
            >
              <ChevronRight className="w-7 h-7" />
            </button>
          </div>
          <button
            type="button"
            onPointerDown={(e) => {
              e.preventDefault();
              honkHorn();
            }}
            className="comic-btn h-10 sm:h-11 rounded-xl bg-amber-400 text-[#140b18] px-3 flex items-center justify-center gap-1.5 font-black text-xs sm:text-sm"
          >
            <Megaphone className="w-4 h-4" />
            HORN (H)
          </button>
          <div className="hidden md:flex gap-1.5 text-[10px] font-bold text-white/80">
            <span className="rounded bg-black/50 px-1.5 py-0.5">A/D or ←/→ Lanes</span>
            <span className="rounded bg-black/50 px-1.5 py-0.5">W/Shift Gear</span>
            <span className="rounded bg-black/50 px-1.5 py-0.5">N/E Nitro</span>
          </div>
        </div>

        {/* Center: Analog RPM Tachometer + Speedometer + Gear */}
        <div className="relative comic-panel rounded-3xl bg-[#140b18]/92 px-3.5 py-2.5 sm:px-5 sm:py-3 flex items-center gap-3 sm:gap-5 backdrop-blur-sm">
          <div ref={shiftLightRef}>MANUAL 5-SPD</div>

          {/* SVG Analog Tachometer */}
          <div className="relative w-28 h-24 sm:w-36 sm:h-28 flex items-center justify-center">
            <svg viewBox="0 0 160 120" className="w-full h-full overflow-visible">
              {/* Base arc */}
              <path
                d="M 22 102 A 64 64 0 1 1 138 102"
                fill="none"
                stroke="#334155"
                strokeWidth="12"
                strokeLinecap="round"
              />
              {/* Green Shift Sweet Spot arc (70% - 90%) */}
              <path
                d="M 118 32 A 64 64 0 0 1 143 72"
                fill="none"
                stroke="#22c55e"
                strokeWidth="13"
                strokeLinecap="round"
              />
              {/* Redline arc (90% - 100%) */}
              <path
                d="M 143 72 A 64 64 0 0 1 138 102"
                fill="none"
                stroke="#f43f5e"
                strokeWidth="13"
                strokeLinecap="round"
              />
              {/* Rotating needle */}
              <g
                ref={needleRef}
                style={{
                  transformOrigin: '80px 80px',
                  transform: 'rotate(-122deg)',
                  transition: 'transform 40ms linear',
                }}
              >
                <line x1="80" y1="84" x2="80" y2="24" stroke="#facc15" strokeWidth="4.5" strokeLinecap="round" />
              </g>
              <circle cx="80" cy="80" r="8" fill="#fef08a" stroke="#140b18" strokeWidth="3" />
            </svg>
            <div
              ref={rpmLabelRef}
              className="absolute bottom-0 text-[10px] font-black text-slate-300 tabular-nums"
            >
              1100 RPM
            </div>
          </div>

          {/* Digital Speed & Gear */}
          <div className="flex flex-col items-center min-w-[74px] sm:min-w-[92px]">
            <div
              ref={speedTextRef}
              className="font-display text-4xl sm:text-5xl text-yellow-300 leading-none tabular-nums"
            >
              0
            </div>
            <div className="text-[10px] font-black tracking-widest text-slate-300 uppercase">KM/H</div>
            <div className="mt-1.5 flex items-center gap-1.5 rounded-xl bg-white/10 border border-white/20 px-2.5 py-0.5">
              <span className="text-[10px] font-black text-slate-300">GEAR</span>
              <div ref={gearTextRef} className="font-display text-xl sm:text-2xl text-emerald-400 leading-none">
                1
              </div>
              <span className="text-[10px] font-bold text-slate-400">/5</span>
            </div>
          </div>
        </div>

        {/* Right: Chai-CNG Nitro Meter + Shift/Rev Action Buttons */}
        <div className="pointer-events-auto flex flex-col items-end gap-2">
          {/* Nitro Meter */}
          <div className="comic-panel rounded-xl bg-[#140b18]/90 px-2.5 py-1.5 w-32 sm:w-40">
            <div className="flex items-center justify-between text-[10px] font-black uppercase text-cyan-300 mb-1">
              <span>Chai-CNG</span>
              <Flame className="w-3.5 h-3.5 text-orange-400" />
            </div>
            <div className="h-3 rounded-full bg-white/15 border border-white/20 overflow-hidden">
              <div
                ref={nitroBarRef}
                className="h-full rounded-full transition-[width] duration-75"
                style={{ width: '35%', background: 'linear-gradient(90deg, #06b6d4, #22d3ee, #fde047)' }}
              />
            </div>
          </div>

          <div className="flex gap-2">
            <button
              ref={nitroBtnRef}
              type="button"
              onPointerDown={(e) => {
                e.preventDefault();
                triggerNitro();
              }}
              className="comic-btn h-12 sm:h-14 px-3 sm:px-4 rounded-2xl bg-gradient-to-br from-cyan-400 to-sky-500 text-[#082f49] font-black text-xs sm:text-sm flex items-center gap-1"
            >
              <Flame className="w-4 h-4 sm:w-5 sm:h-5" />
              <span>NITRO</span>
            </button>

            {phase === 'countdown' ? (
              <button
                type="button"
                onPointerDown={(e) => {
                  e.preventDefault();
                  raceState.revHeld = true;
                }}
                onPointerUp={() => {
                  raceState.revHeld = false;
                }}
                onPointerLeave={() => {
                  raceState.revHeld = false;
                }}
                className="comic-btn h-12 sm:h-14 px-4 sm:px-5 rounded-2xl bg-emerald-400 text-[#052e16] font-black text-xs sm:text-sm flex items-center gap-1"
              >
                REV!
              </button>
            ) : (
              <button
                type="button"
                onPointerDown={(e) => {
                  e.preventDefault();
                  shiftGear();
                }}
                className="comic-btn h-12 sm:h-14 px-4 sm:px-5 rounded-2xl bg-gradient-to-br from-emerald-400 to-green-500 text-[#052e16] font-black text-xs sm:text-sm flex items-center gap-1"
              >
                <ArrowUpCircle className="w-4 h-4 sm:w-5 sm:h-5" />
                <span>SHIFT</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
