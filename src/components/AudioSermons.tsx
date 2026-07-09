import React, { useEffect, useMemo, useState } from "react";
import { Play, Pause, Heart, Download, Lock, Check, SlidersHorizontal } from "lucide-react";
import { AudioSermon } from "../types";
import { usePlayer } from "../context/PlayerContext";
import { useAuth } from "../context/AuthContext";
import { Page, PageHeading, SearchBar, FilterPills, EmptyState, Badge } from "./ui";

export default function AudioSermons({ initialSearch = "" }: { initialSearch?: string }) {
  const { play, toggle, current, isPlaying } = usePlayer();
  const { user, openAuth, isSaved, toggleSaved } = useAuth();

  const [sermons, setSermons] = useState<AudioSermon[]>([]);
  const [ministers, setMinisters] = useState<string[]>([]);
  const [topics, setTopics] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState(initialSearch);
  const [minister, setMinister] = useState("All");
  const [topic, setTopic] = useState("All");
  const [showFilters, setShowFilters] = useState(false);
  const [downloaded, setDownloaded] = useState<Record<string, boolean>>({});

  useEffect(() => {
    fetch("/api/meta")
      .then((r) => r.ok && r.json())
      .then((d) => {
        if (!d) return;
        setMinisters(["All", ...d.ministers]);
        setTopics(["All", ...d.topics]);
      })
      .catch(() => {});
  }, []);

  useEffect(() => setSearch(initialSearch), [initialSearch]);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (minister !== "All") params.set("minister", minister);
    if (topic !== "All") params.set("topic", topic);
    const ctrl = new AbortController();
    const t = setTimeout(() => {
      fetch(`/api/audio-sermons?${params.toString()}`, { signal: ctrl.signal })
        .then((r) => r.ok && r.json())
        .then((d) => d && setSermons(d))
        .catch(() => {})
        .finally(() => setLoading(false));
    }, 200);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [search, minister, topic]);

  const activeFilters = useMemo(
    () => (minister !== "All" ? 1 : 0) + (topic !== "All" ? 1 : 0),
    [minister, topic]
  );

  const handleDownload = (s: AudioSermon) => {
    if (!user) return openAuth();
    setDownloaded((d) => ({ ...d, [s.id]: true }));
  };

  const handleSave = (s: AudioSermon) => {
    if (!user) return openAuth();
    toggleSaved({ id: s.id, type: "audio", title: s.title, minister: s.minister });
  };

  return (
    <Page id="audio-sermons">
      <PageHeading
        eyebrow="Listen"
        title="Audio Sermons"
        subtitle="Browse and listen free — no account needed. Sign in to download or save for later."
      />

      {/* Controls */}
      <div className="mt-8 space-y-4">
        <div className="flex items-center gap-3">
          <SearchBar value={search} onChange={setSearch} placeholder="Search by title, minister or topic…" id="audio-search" />
          <button
            onClick={() => setShowFilters((s) => !s)}
            className="relative flex shrink-0 items-center gap-2 rounded-xl border border-neutral-200 bg-white px-4 py-3 text-sm font-semibold text-neutral-600 hover:border-orange-300 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-300"
          >
            <SlidersHorizontal className="h-4 w-4" />
            <span className="hidden sm:inline">Filters</span>
            {activeFilters > 0 && (
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-orange-500 text-[10px] font-bold text-white">{activeFilters}</span>
            )}
          </button>
        </div>

        {showFilters && (
          <div className="card animate-fadeInFast space-y-4 rounded-2xl p-5">
            <FilterPills label="Minister" options={ministers} value={minister} onChange={setMinister} />
            <FilterPills label="Topic / Category" options={topics} value={topic} onChange={setTopic} />
          </div>
        )}
      </div>

      {/* Results */}
      <div className="mt-8">
        <p className="mb-4 text-sm text-neutral-400">
          {loading ? "Loading…" : `${sermons.length} sermon${sermons.length === 1 ? "" : "s"}`}
        </p>

        {!loading && sermons.length === 0 ? (
          <EmptyState message="No sermons match your filters. Try clearing them or searching for something else." />
        ) : (
          <div className="space-y-3">
            {sermons.map((s) => {
              const isCurrent = current?.id === s.id;
              const playingThis = isCurrent && isPlaying;
              return (
                <div key={s.id} className="card card-hover flex items-center gap-4 p-3 sm:p-4">
                  {/* Artwork + play */}
                  <button
                    onClick={() =>
                      isCurrent ? toggle() : play({ id: s.id, title: s.title, minister: s.minister, audioUrl: s.audioUrl, artwork: s.artwork })
                    }
                    className="group relative h-16 w-16 shrink-0 overflow-hidden rounded-xl sm:h-20 sm:w-20"
                    aria-label={playingThis ? "Pause" : "Play"}
                  >
                    <img src={s.artwork} alt="" className="h-full w-full object-cover" referrerPolicy="no-referrer" />
                    <span className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 transition-opacity group-hover:opacity-100 data-[on=true]:opacity-100" data-on={isCurrent}>
                      {playingThis ? <Pause className="h-6 w-6 fill-white text-white" /> : <Play className="h-6 w-6 fill-white text-white" />}
                    </span>
                  </button>

                  {/* Info */}
                  <div className="min-w-0 flex-1">
                    <div className="mb-1 flex items-center gap-2">
                      <Badge>{s.topic}</Badge>
                      {isCurrent && (
                        <span className="flex items-center gap-0.5" aria-label="Now playing">
                          {[0, 1, 2].map((i) => (
                            <span key={i} className={`eq-bar h-3 w-0.5 rounded bg-orange-500 ${playingThis ? "" : "!animate-none"}`} />
                          ))}
                        </span>
                      )}
                    </div>
                    <h3 className="truncate font-serif text-base font-bold text-neutral-900 dark:text-white">{s.title}</h3>
                    <p className="truncate text-sm text-neutral-500">
                      <span className="font-semibold text-orange-600 dark:text-orange-400">{s.minister}</span>
                      <span className="mx-1.5 text-neutral-300 dark:text-neutral-600">•</span>
                      {s.duration}
                      <span className="mx-1.5 text-neutral-300 dark:text-neutral-600">•</span>
                      {s.plays} plays
                    </p>
                  </div>

                  {/* Actions */}
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      onClick={() => handleSave(s)}
                      aria-label="Save"
                      title={user ? "Save" : "Sign in to save"}
                      className="flex h-9 w-9 items-center justify-center rounded-lg text-neutral-400 hover:bg-neutral-100 hover:text-orange-500 dark:hover:bg-neutral-800"
                    >
                      <Heart className={`h-4.5 w-4.5 ${isSaved(s.id) ? "fill-orange-500 text-orange-500" : ""}`} />
                    </button>
                    <button
                      onClick={() => handleDownload(s)}
                      aria-label="Download"
                      title={user ? "Download" : "Sign in to download"}
                      className="flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-neutral-400 hover:bg-neutral-100 hover:text-orange-500 dark:hover:bg-neutral-800"
                    >
                      {downloaded[s.id] ? (
                        <Check className="h-4.5 w-4.5 text-emerald-500" />
                      ) : user ? (
                        <Download className="h-4.5 w-4.5" />
                      ) : (
                        <Lock className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {!user && (
        <div className="panel-warm mt-10 flex flex-col items-center justify-between gap-4 rounded-2xl p-6 text-center sm:flex-row sm:text-left">
          <div>
            <h3 className="font-serif text-lg font-bold text-neutral-900 dark:text-white">Want to download & save?</h3>
            <p className="text-sm text-neutral-500 dark:text-neutral-400">Create a free account to unlock downloads, saved items and personalised recommendations.</p>
          </div>
          <button onClick={openAuth} className="btn-primary shrink-0 rounded-xl px-5 py-3 text-sm font-bold">Create free account</button>
        </div>
      )}
    </Page>
  );
}
