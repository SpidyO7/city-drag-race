import { Megaphone, Play, Lock, Sparkles, Volume2, VolumeX, Mic, MicOff, MapPin } from 'lucide-react';
import { CITIES, CityId, PAINTS, PaintId, RaceDistance } from '../../data/gameData';
import { useGameStore } from '../../store/gameStore';
import { honkHorn } from '../../game/raceEngine';

const CITY_ORDER: CityId[] = ['kolkata', 'hyderabad', 'delhi'];
const PAINT_ORDER: PaintId[] = ['classic', 'kolkata', 'bling'];

export function MainMenu() {
  const city = useGameStore((s) => s.city);
  const paint = useGameStore((s) => s.paint);
  const distance = useGameStore((s) => s.distance);
  const hornStyle = useGameStore((s) => s.hornStyle);
  const unlockedPaints = useGameStore((s) => s.unlockedPaints);
  const muted = useGameStore((s) => s.muted);
  const voiceEnabled = useGameStore((s) => s.voiceEnabled);
  const wins = useGameStore((s) => s.wins);
  const racesCompleted = useGameStore((s) => s.racesCompleted);

  const setCity = useGameStore((s) => s.setCity);
  const setPaint = useGameStore((s) => s.setPaint);
  const unlockAllPaints = useGameStore((s) => s.unlockAllPaints);
  const setDistance = useGameStore((s) => s.setDistance);
  const setHornStyle = useGameStore((s) => s.setHornStyle);
  const toggleMute = useGameStore((s) => s.toggleMute);
  const toggleVoice = useGameStore((s) => s.toggleVoice);
  const startRace = useGameStore((s) => s.startRace);

  const allUnlocked = unlockedPaints.length === PAINT_ORDER.length;

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-4 sm:p-6">
      {/* Top Header: Title + Audio toggles */}
      <div className="flex items-start justify-between gap-3">
        <div className="animate-float-slow">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-yellow-300 border-2 border-[#140b18] px-3 py-0.5 text-[10px] sm:text-xs font-black tracking-widest text-[#140b18] uppercase mb-1 shadow">
            <span className="inline-flex flex-col w-4 h-2.5 rounded-[2px] overflow-hidden border border-[#140b18]/60 shrink-0" aria-hidden="true">
              <span className="flex-1 bg-[#FF9933]" />
              <span className="flex-1 bg-white" />
              <span className="flex-1 bg-[#138808]" />
            </span>
            3D Arcade Street Drag Racer
          </div>
          <h1 className="comic-text text-5xl sm:text-7xl leading-[0.92] text-yellow-300">
            RICKSHAW RUSH
          </h1>
          <div className="comic-text text-2xl sm:text-3xl text-orange-400 tracking-widest -mt-0.5">
            DESI DRAG
          </div>
        </div>

        <div className="pointer-events-auto flex flex-col items-end gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleVoice}
              className={`comic-btn rounded-xl px-2.5 py-2 flex items-center gap-1.5 text-xs font-black ${
                voiceEnabled ? 'bg-cyan-400 text-[#0c1a2b]' : 'bg-slate-800 text-slate-300'
              }`}
              title="Toggle Meme Speech Voice"
            >
              {voiceEnabled ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
              <span className="hidden sm:inline">{voiceEnabled ? 'VOICE ON' : 'VOICE OFF'}</span>
            </button>
            <button
              type="button"
              onClick={toggleMute}
              className={`comic-btn rounded-xl px-2.5 py-2 flex items-center gap-1.5 text-xs font-black ${
                !muted ? 'bg-yellow-300 text-[#140b18]' : 'bg-rose-500 text-white'
              }`}
              title="Mute / Unmute"
            >
              {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              <span className="hidden sm:inline">{muted ? 'MUTED' : 'SFX ON'}</span>
            </button>
          </div>
          {racesCompleted > 0 && (
            <div className="comic-panel rounded-xl bg-[#140b18]/85 px-3 py-1 text-xs font-bold text-amber-200">
              🏆 {wins} Wins • {racesCompleted} Races
            </div>
          )}
        </div>
      </div>

      {/* Bottom Interactive Dock — keeps center 3D spinning rickshaw unobstructed! */}
      <div className="pointer-events-auto flex flex-col md:flex-row items-stretch md:items-end justify-between gap-2.5 sm:gap-3">
        {/* City Selector Cards */}
        <div className="flex flex-col gap-1 md:max-w-[460px] w-full">
          <div className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-yellow-200 drop-shadow">
            <MapPin className="w-3 h-3" />
            Choose Historical Strip
          </div>
          <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
            {CITY_ORDER.map((cid) => {
              const cfg = CITIES[cid];
              const active = city === cid;
              return (
                <button
                  key={cid}
                  type="button"
                  onClick={() => setCity(cid)}
                  className={`comic-btn relative text-left rounded-xl p-2 sm:p-2.5 overflow-hidden bg-gradient-to-br ${cfg.cardGradient} ${
                    active
                      ? 'ring-4 ring-yellow-300 -translate-y-1'
                      : 'opacity-85 hover:opacity-100'
                  }`}
                >
                  <div className="inline-block rounded bg-[#140b18]/75 px-1.5 py-0.5 text-[8px] font-black tracking-wider text-yellow-300 uppercase mb-0.5">
                    {cfg.badge}
                  </div>
                  <div className="font-display text-lg sm:text-2xl leading-none text-white drop-shadow">
                    {cfg.name}
                  </div>
                  <div className="text-[9px] sm:text-[10px] font-bold text-white/90 leading-tight mt-0.5">
                    {cfg.title}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Garage Paint & Horn Controls */}
        <div className="comic-panel rounded-2xl bg-[#140b18]/90 backdrop-blur-md p-2.5 flex flex-col gap-2 md:min-w-[260px]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-black uppercase tracking-widest text-yellow-300">
              Rickshaw Paint
            </span>
            {!allUnlocked && (
              <button
                type="button"
                onClick={unlockAllPaints}
                className="flex items-center gap-1 rounded-lg bg-fuchsia-500/30 border border-fuchsia-400/70 px-2 py-0.5 text-[10px] font-black text-fuchsia-200 hover:bg-fuchsia-500/50 transition"
              >
                <Sparkles className="w-3 h-3" />
                VIP Unlock
              </button>
            )}
          </div>

          <div className="grid grid-cols-3 gap-1.5">
            {PAINT_ORDER.map((pid) => {
              const p = PAINTS[pid];
              const unlocked = unlockedPaints.includes(pid);
              const active = paint === pid;
              return (
                <button
                  key={pid}
                  type="button"
                  onClick={() => unlocked && setPaint(pid)}
                  disabled={!unlocked}
                  className={`relative rounded-xl border-2 px-2 py-1.5 text-center transition ${
                    active
                      ? 'border-yellow-300 bg-white/15'
                      : unlocked
                      ? 'border-white/20 bg-white/5 hover:bg-white/10'
                      : 'border-white/10 bg-black/40 opacity-65 cursor-not-allowed'
                  }`}
                >
                  <div className="mx-auto mb-1 flex h-4 w-10 overflow-hidden rounded-full border border-[#140b18]">
                    <span className="flex-1" style={{ backgroundColor: p.bodyLower }} />
                    <span className="flex-1" style={{ backgroundColor: p.bodyUpper }} />
                  </div>
                  <div className="text-[10px] font-extrabold leading-tight text-white">
                    {p.name.split(' ')[0]}
                  </div>
                  {!unlocked && (
                    <div className="flex items-center justify-center gap-0.5 text-[8px] font-bold text-amber-300 mt-0.5">
                      <Lock className="w-2.5 h-2.5" />
                      {pid === 'kolkata' ? '1 Race' : '1 Win'}
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {/* Horn Style + Test Meme Horn */}
          <div className="flex items-center gap-2">
            <div className="flex rounded-xl bg-white/10 p-0.5 border border-white/15">
              <button
                type="button"
                onClick={() => setHornStyle('auto')}
                className={`rounded-lg px-2.5 py-1 text-[10px] font-black transition ${
                  hornStyle === 'auto' ? 'bg-yellow-300 text-[#140b18]' : 'text-white/80'
                }`}
              >
                Auto
              </button>
              <button
                type="button"
                onClick={() => setHornStyle('truck')}
                className={`rounded-lg px-2.5 py-1 text-[10px] font-black transition ${
                  hornStyle === 'truck' ? 'bg-yellow-300 text-[#140b18]' : 'text-white/80'
                }`}
              >
                Truck
              </button>
            </div>
            <button
              type="button"
              onClick={honkHorn}
              className="comic-btn flex-1 rounded-xl bg-amber-400 text-[#140b18] px-3 py-1.5 text-xs font-black flex items-center justify-center gap-1.5"
            >
              <Megaphone className="w-3.5 h-3.5" />
              Test Meme Horn
            </button>
          </div>
        </div>

        {/* Distance + Big Start Button */}
        <div className="flex flex-col gap-2 lg:min-w-[215px]">
          <div className="flex rounded-xl bg-[#140b18]/90 border-2 border-[#140b18] p-1 gap-1">
            {([400, 800] as RaceDistance[]).map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDistance(d)}
                className={`flex-1 rounded-lg py-1.5 text-xs font-black transition ${
                  distance === d
                    ? 'bg-emerald-400 text-[#052e16] shadow'
                    : 'text-white/75 hover:text-white'
                }`}
              >
                {d}m DRAG
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={startRace}
            className="comic-btn rounded-2xl bg-gradient-to-r from-yellow-300 via-amber-400 to-orange-500 text-[#140b18] px-6 py-4 flex items-center justify-center gap-2.5"
          >
            <Play className="w-6 h-6 fill-current" />
            <span className="font-display text-3xl tracking-wider leading-none">
              RACE NOW!
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
