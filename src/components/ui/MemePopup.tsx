import { useEffect } from 'react';
import { useGameStore } from '../../store/gameStore';

const COLOR_STYLES = {
  yellow: 'bg-yellow-300 text-[#140b18]',
  orange: 'bg-orange-400 text-[#140b18]',
  cyan: 'bg-cyan-300 text-[#0c1a2b]',
  red: 'bg-rose-500 text-white',
  green: 'bg-emerald-400 text-[#092014]',
  purple: 'bg-fuchsia-400 text-[#140b18]',
} as const;

export function MemePopup() {
  const popup = useGameStore((s) => s.activePopup);
  const clearPopup = useGameStore((s) => s.clearPopup);

  useEffect(() => {
    if (!popup) return;
    const t = window.setTimeout(() => clearPopup(popup.id), 1950);
    return () => window.clearTimeout(t);
  }, [popup, clearPopup]);

  if (!popup) return null;

  return (
    <div
      key={popup.id}
      className="pointer-events-none fixed left-1/2 top-[15%] sm:top-[16%] z-40 -translate-x-1/2"
    >
      <div
        className={`relative comic-panel rounded-2xl px-5 py-2.5 sm:px-7 sm:py-3 animate-pop-in ${COLOR_STYLES[popup.color]}`}
      >
        {popup.subtext && (
          <div className="text-[10px] sm:text-xs font-black uppercase tracking-[0.18em] opacity-85 text-center leading-none mb-0.5">
            {popup.subtext}
          </div>
        )}
        <div className="flex items-center gap-2 whitespace-nowrap">
          <span className="text-2xl sm:text-3xl">{popup.emoji}</span>
          <span className="font-display text-2xl sm:text-4xl tracking-wider leading-none">
            {popup.text}
          </span>
        </div>
        {/* Comic speech bubble tail */}
        <div
          className={`absolute -bottom-3 left-1/2 -translate-x-1/2 w-5 h-5 rotate-45 border-r-[3px] border-b-[3px] border-[#140b18] ${COLOR_STYLES[popup.color].split(' ')[0]}`}
        />
      </div>
    </div>
  );
}
