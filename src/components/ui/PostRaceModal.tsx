import { RotateCcw, MapPin, Trophy, Zap, Gauge, AlertTriangle, Sparkles } from 'lucide-react';
import { CITIES, PAINTS } from '../../data/gameData';
import { useGameStore } from '../../store/gameStore';

export function PostRaceModal() {
  const result = useGameStore((s) => s.lastResult);
  const startRace = useGameStore((s) => s.startRace);
  const returnToMenu = useGameStore((s) => s.returnToMenu);

  if (!result) return null;

  const cityCfg = CITIES[result.city];
  const margin = Math.abs(result.rivalTime - result.playerTime).toFixed(2);

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#0f0816]/65 backdrop-blur-sm p-4">
      <div className="comic-panel w-full max-w-md rounded-3xl bg-[#181024] p-6 text-white animate-pop-in">
        {/* Header Banner */}
        <div className="text-center mb-4">
          <div
            className={`inline-flex items-center gap-1.5 rounded-full border-2 border-[#140b18] px-3 py-0.5 text-[11px] font-black uppercase tracking-widest mb-2 ${
              result.won ? 'bg-emerald-400 text-[#052e16]' : 'bg-rose-500 text-white'
            }`}
          >
            <Trophy className="w-3.5 h-3.5" />
            {cityCfg.name} • {result.distance}m
          </div>
          <h2
            className={`comic-text text-5xl sm:text-6xl leading-none ${
              result.won ? 'text-yellow-300' : 'text-rose-400'
            }`}
          >
            {result.won ? 'JEET GAYE!' : 'HAAR GAYE!'}
          </h2>
          <p className="text-sm font-bold text-slate-300 mt-1">
            {result.won
              ? `Khatam, tata, bye-bye! Beat rival by +${margin}s`
              : `Ye dukh kaahe khatam nahi hota! Lost by -${margin}s`}
          </p>
        </div>

        {/* Newly Unlocked Paint Celebration */}
        {result.newlyUnlocked.length > 0 && (
          <div className="mb-4 rounded-2xl border-2 border-yellow-300 bg-fuchsia-950/70 px-3 py-2 flex items-center gap-2 text-xs font-extrabold text-yellow-200">
            <Sparkles className="w-4 h-4 text-yellow-300 shrink-0" />
            <span>
              UNLOCKED: {result.newlyUnlocked.map((p) => PAINTS[p].name).join(', ')} Paint!
            </span>
          </div>
        )}

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-2.5 mb-5">
          <div className="rounded-2xl bg-white/10 border border-white/15 p-3">
            <div className="text-[10px] font-black uppercase text-slate-400">Finish Time</div>
            <div className="font-display text-3xl text-yellow-300 tabular-nums leading-tight">
              {result.playerTime.toFixed(2)}s
            </div>
            <div className="text-[10px] font-bold text-slate-400">
              Rival: {result.rivalTime.toFixed(2)}s
            </div>
          </div>

          <div className="rounded-2xl bg-white/10 border border-white/15 p-3">
            <div className="flex items-center gap-1 text-[10px] font-black uppercase text-slate-400">
              <Gauge className="w-3 h-3" /> Top Speed
            </div>
            <div className="font-display text-3xl text-cyan-300 tabular-nums leading-tight">
              {result.topSpeedKmh} <span className="text-lg">km/h</span>
            </div>
            <div className="text-[10px] font-bold text-emerald-300">
              {result.perfectLaunch ? 'Perfect Launch! ✓' : 'Normal Launch'}
            </div>
          </div>

          <div className="rounded-2xl bg-white/10 border border-white/15 p-3">
            <div className="flex items-center gap-1 text-[10px] font-black uppercase text-slate-400">
              <Zap className="w-3 h-3" /> Perfect Shifts
            </div>
            <div className="font-display text-3xl text-emerald-400 tabular-nums leading-tight">
              {result.perfectShifts}
            </div>
            <div className="text-[10px] font-bold text-slate-400">
              Near misses: {result.nearMisses}
            </div>
          </div>

          <div className="rounded-2xl bg-white/10 border border-white/15 p-3">
            <div className="flex items-center gap-1 text-[10px] font-black uppercase text-slate-400">
              <AlertTriangle className="w-3 h-3" /> Obstacle Hits
            </div>
            <div className="font-display text-3xl text-rose-400 tabular-nums leading-tight">
              {result.hits}
            </div>
            <div className="text-[10px] font-bold text-slate-400">
              Bad shifts: {result.badShifts}
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={startRace}
            className="comic-btn rounded-2xl bg-gradient-to-r from-emerald-400 to-green-500 text-[#052e16] py-3 px-4 flex items-center justify-center gap-2 font-black text-sm"
          >
            <RotateCcw className="w-4 h-4" />
            REMATCH
          </button>
          <button
            type="button"
            onClick={returnToMenu}
            className="comic-btn rounded-2xl bg-amber-400 text-[#140b18] py-3 px-4 flex items-center justify-center gap-2 font-black text-sm"
          >
            <MapPin className="w-4 h-4" />
            CHANGE CITY
          </button>
        </div>
      </div>
    </div>
  );
}
