import React, { useEffect, useState } from "react";
import { Play, ChevronRight, Youtube, Headphones, Search, Sparkles } from "lucide-react";
import { AudioSermon, MusicMinister, FeaturedVideo } from "../types";
import { usePlayer } from "../context/PlayerContext";
import { Badge } from "./ui";

interface HomeProps {
  onNavigate: (tab: string) => void;
  onSearch: (query: string) => void;
}

const YOUTUBE_CHANNEL = "https://www.youtube.com/@womenaflametv";

export default function Home({ onNavigate, onSearch }: HomeProps) {
  const { play, current, isPlaying } = usePlayer();
  const [teachings, setTeachings] = useState<AudioSermon[]>([]);
  const [music, setMusic] = useState<MusicMinister[]>([]);
  const [videos, setVideos] = useState<FeaturedVideo[]>([]);
  const [query, setQuery] = useState("");

  useEffect(() => {
    fetch("/api/audio-sermons").then((r) => r.ok && r.json()).then((d) => d && setTeachings(d.slice(0, 4))).catch(() => {});
    fetch("/api/music-ministers").then((r) => r.ok && r.json()).then((d) => d && setMusic(d.slice(0, 6))).catch(() => {});
    fetch("/api/featured-videos").then((r) => r.ok && r.json()).then((d) => d && setVideos(d)).catch(() => {});
  }, []);

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(query.trim());
  };

  return (
    <div className="animate-fadeIn">
      {/* ---------- Hero / intro (dark image banner) ---------- */}
      <section className="relative overflow-hidden bg-neutral-950">
        {/* Faint background imagery of women in worship */}
        <div className="absolute inset-0 z-0">
          <img
            src="/hero-bg.png"
            alt=""
            aria-hidden="true"
            className="h-full w-full object-cover opacity-40"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-neutral-950/70" />
          <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-950/40 to-neutral-950/60" />
        </div>
        {/* Warm ambient glows */}
        <div className="pointer-events-none absolute -right-32 -top-32 z-0 h-96 w-96 rounded-full bg-orange-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -left-32 z-0 h-96 w-96 rounded-full bg-amber-500/15 blur-3xl" />

        <div className="relative z-10 mx-auto max-w-4xl px-4 py-24 text-center sm:px-6 sm:py-32">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-orange-200 backdrop-blur">
            <Sparkles className="h-3.5 w-3.5" />
            Christ-centred teaching from women of God
          </span>

          <h1 className="mt-6 font-serif text-4xl font-bold leading-tight tracking-tight text-white sm:text-6xl">
            Igniting Hearts. <span className="text-flame">Transforming</span> Lives.
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-neutral-300 sm:text-lg">
            Women Aflame TV brings together powerful Christ-centered teachings, sermons, conferences, and inspirational
            content from trusted women in ministry across the globe, equipping you to grow in faith and fulfill God's purpose.
          </p>

          {/* Search */}
          <form onSubmit={submitSearch} className="mx-auto mt-8 flex max-w-xl items-center gap-2">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-white/60" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search sermons, ministers, topics…"
                className="w-full rounded-xl border border-white/20 bg-white/10 py-3.5 pl-11 pr-4 text-sm text-white placeholder-white/60 backdrop-blur focus:border-orange-400 focus:outline-none focus:ring-2 focus:ring-orange-500/30"
              />
            </div>
            <button type="submit" className="btn-primary shrink-0 rounded-xl px-5 py-3.5 text-sm font-bold">
              Search
            </button>
          </form>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              onClick={() => onNavigate("audio")}
              className="flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur hover:bg-white/20"
            >
              <Headphones className="h-4 w-4 text-orange-300" /> Browse Audio Sermons
            </button>
            <a
              href={YOUTUBE_CHANNEL}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur hover:bg-white/20"
            >
              <Youtube className="h-4 w-4 text-red-400" /> Watch on YouTube
            </a>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-20 px-4 py-16 sm:px-6 lg:px-8">
        {/* ---------- Featured teachings ---------- */}
        <section>
          <SectionHeader
            eyebrow="Featured Teachings"
            title="Messages to feed your spirit"
            action="All audio sermons"
            onAction={() => onNavigate("audio")}
          />
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {teachings.map((s) => {
              const active = current?.id === s.id && isPlaying;
              return (
                <div key={s.id} className="card card-hover group overflow-hidden">
                  <div className="relative aspect-square overflow-hidden">
                    <img src={s.artwork} alt="" className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105" referrerPolicy="no-referrer" />
                    <button
                      onClick={() => play({ id: s.id, title: s.title, minister: s.minister, audioUrl: s.audioUrl, artwork: s.artwork })}
                      aria-label="Play"
                      className="btn-primary absolute bottom-3 right-3 flex h-11 w-11 items-center justify-center rounded-full shadow-lg"
                    >
                      <Play className="h-5 w-5 fill-current" />
                    </button>
                    <span className="absolute left-3 top-3"><Badge>{s.topic}</Badge></span>
                  </div>
                  <div className="space-y-1.5 p-4">
                    <h3 className="line-clamp-2 font-serif text-base font-bold text-neutral-900 dark:text-white">{s.title}</h3>
                    <p className="text-xs font-semibold text-orange-600 dark:text-orange-400">{s.minister}</p>
                    <p className="text-xs text-neutral-400">{s.duration}{active ? " · Now playing" : ""}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* ---------- Featured music ministers ---------- */}
        <section>
          <SectionHeader eyebrow="Worship" title="Featured female music ministers" />
          <div className="mt-8 grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-6">
            {music.map((m) => (
              <a
                key={m.id}
                href={m.youtube}
                target="_blank"
                rel="noopener noreferrer"
                className="card card-hover group overflow-hidden text-center"
              >
                <div className="aspect-square overflow-hidden">
                  <img src={m.image} alt={m.name} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" referrerPolicy="no-referrer" />
                </div>
                <div className="space-y-0.5 p-3">
                  <h3 className="truncate text-sm font-bold text-neutral-900 dark:text-white">{m.name}</h3>
                  <p className="truncate text-[11px] text-neutral-400">{m.genre}</p>
                </div>
              </a>
            ))}
          </div>
        </section>

        {/* ---------- Featured YouTube videos ---------- */}
        <section>
          <SectionHeader
            eyebrow="On YouTube"
            title="Featured videos"
            action="Visit our channel"
            onAction={() => window.open(YOUTUBE_CHANNEL, "_blank")}
          />
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {videos.map((v) => (
              <a key={v.id} href={v.url} target="_blank" rel="noopener noreferrer" className="card card-hover group overflow-hidden">
                <div className="relative aspect-video overflow-hidden bg-neutral-900">
                  <img
                    src={`https://img.youtube.com/vi/${v.youtubeId}/hqdefault.jpg`}
                    alt={v.title}
                    className="h-full w-full object-cover opacity-90 transition group-hover:opacity-100"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-red-600 text-white shadow-lg transition-transform group-hover:scale-110">
                      <Youtube className="h-6 w-6" />
                    </span>
                  </div>
                </div>
                <div className="space-y-1 p-4">
                  <h3 className="line-clamp-1 text-sm font-bold text-neutral-900 dark:text-white">{v.title}</h3>
                  <p className="text-xs text-neutral-400">{v.minister}</p>
                </div>
              </a>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

function SectionHeader({
  eyebrow,
  title,
  action,
  onAction,
}: {
  eyebrow: string;
  title: string;
  action?: string;
  onAction?: () => void;
}) {
  return (
    <div className="flex items-end justify-between gap-4 border-b border-neutral-200 pb-4 dark:border-neutral-800">
      <div>
        <span className="text-xs font-bold uppercase tracking-[0.2em] text-orange-600 dark:text-orange-400">{eyebrow}</span>
        <h2 className="mt-1 font-serif text-2xl font-bold tracking-tight text-neutral-900 dark:text-white sm:text-3xl">{title}</h2>
      </div>
      {action && onAction && (
        <button onClick={onAction} className="flex shrink-0 items-center gap-1 text-sm font-semibold text-orange-600 hover:text-orange-500 dark:text-orange-400">
          <span className="hidden sm:inline">{action}</span>
          <ChevronRight className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
