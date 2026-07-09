import React, { useEffect } from "react";
import { Play, Pause, X } from "lucide-react";
import { usePlayer } from "../context/PlayerContext";
import { useAuth } from "../context/AuthContext";

function fmt(sec: number) {
  if (!sec || !isFinite(sec)) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export default function StickyPlayer() {
  const { current, isPlaying, toggle, seek, stop, progress, currentTime, duration } = usePlayer();
  const { user, addHistory } = useAuth();

  // Record listening history when a signed-in user starts a new track.
  useEffect(() => {
    if (current && user) {
      addHistory({ id: current.id, title: current.title, minister: current.minister });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current?.id, user]);

  if (!current) return null;

  const onSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    seek((e.clientX - rect.left) / rect.width);
  };

  return (
    <div className="fixed inset-x-0 bottom-0 z-50 animate-slideUp border-t border-neutral-200 bg-white/95 backdrop-blur-xl dark:border-neutral-800 dark:bg-neutral-900/95">
      {/* Seek bar */}
      <div className="group h-1.5 w-full cursor-pointer bg-neutral-200 dark:bg-neutral-800" onClick={onSeek}>
        <div
          className="h-full bg-gradient-to-r from-orange-500 to-amber-500 transition-[width] duration-150"
          style={{ width: `${progress * 100}%` }}
        />
      </div>

      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-2.5 sm:gap-4 sm:px-6">
        <img src={current.artwork} alt="" className="h-11 w-11 shrink-0 rounded-lg object-cover" referrerPolicy="no-referrer" />

        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-bold text-neutral-900 dark:text-white">{current.title}</p>
          <p className="truncate text-xs text-neutral-500">{current.minister}</p>
        </div>

        <span className="hidden shrink-0 font-mono text-xs text-neutral-400 sm:block">
          {fmt(currentTime)} / {fmt(duration)}
        </span>

        <button
          onClick={toggle}
          aria-label={isPlaying ? "Pause" : "Play"}
          className="btn-primary flex h-10 w-10 shrink-0 items-center justify-center rounded-full"
        >
          {isPlaying ? <Pause className="h-4.5 w-4.5 fill-current" /> : <Play className="h-4.5 w-4.5 fill-current" />}
        </button>

        <button
          onClick={stop}
          aria-label="Close player"
          className="shrink-0 rounded-full p-2 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-700 dark:hover:bg-neutral-800 dark:hover:text-neutral-200"
        >
          <X className="h-4.5 w-4.5" />
        </button>
      </div>
    </div>
  );
}
