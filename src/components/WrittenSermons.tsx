import React, { useEffect, useState } from "react";
import { X, BookOpen, Clock, Heart } from "lucide-react";
import { WrittenSermon } from "../types";
import { useAuth } from "../context/AuthContext";
import { Page, PageHeading, SearchBar, FilterPills, EmptyState, Badge } from "./ui";

export default function WrittenSermons() {
  const { user, openAuth, isSaved, toggleSaved } = useAuth();
  const [sermons, setSermons] = useState<WrittenSermon[]>([]);
  const [ministers, setMinisters] = useState<string[]>([]);
  const [topics, setTopics] = useState<string[]>([]);
  const [search, setSearch] = useState("");
  const [minister, setMinister] = useState("All");
  const [topic, setTopic] = useState("All");
  const [reading, setReading] = useState<WrittenSermon | null>(null);

  useEffect(() => {
    fetch("/api/meta").then((r) => r.ok && r.json()).then((d) => {
      if (!d) return;
      setMinisters(["All", ...d.ministers]);
      setTopics(["All", ...d.topics]);
    }).catch(() => {});
  }, []);

  useEffect(() => {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (minister !== "All") params.set("minister", minister);
    if (topic !== "All") params.set("topic", topic);
    const t = setTimeout(() => {
      fetch(`/api/written-sermons?${params.toString()}`).then((r) => r.ok && r.json()).then((d) => d && setSermons(d)).catch(() => {});
    }, 200);
    return () => clearTimeout(t);
  }, [search, minister, topic]);

  const save = (s: WrittenSermon) => {
    if (!user) return openAuth();
    toggleSaved({ id: s.id, type: "written", title: s.title, minister: s.minister });
  };

  return (
    <Page id="written-sermons">
      <PageHeading eyebrow="Read" title="Written Sermons" subtitle="Full-text teachings you can read at your own pace." />

      <div className="mt-8 space-y-4">
        <SearchBar value={search} onChange={setSearch} placeholder="Search written sermons…" />
        <div className="flex flex-col gap-3 sm:flex-row sm:gap-6">
          <FilterPills label="Minister" options={ministers} value={minister} onChange={setMinister} />
          <FilterPills label="Topic" options={topics} value={topic} onChange={setTopic} />
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {sermons.length === 0 ? (
          <EmptyState message="No written sermons match your filters." />
        ) : (
          sermons.map((s) => (
            <article key={s.id} className="card card-hover flex flex-col p-6">
              <div className="mb-3 flex items-center justify-between">
                <Badge>{s.topic}</Badge>
                <button onClick={() => save(s)} aria-label="Save" className="text-neutral-300 hover:text-orange-500 dark:text-neutral-600">
                  <Heart className={`h-4.5 w-4.5 ${isSaved(s.id) ? "fill-orange-500 text-orange-500" : ""}`} />
                </button>
              </div>
              <h3 className="font-serif text-lg font-bold leading-snug text-neutral-900 dark:text-white">{s.title}</h3>
              <p className="mt-1 text-sm font-semibold text-orange-600 dark:text-orange-400">{s.minister}</p>
              <p className="mt-3 line-clamp-3 flex-1 text-sm leading-relaxed text-neutral-500 dark:text-neutral-400">{s.summary}</p>
              <div className="mt-4 flex items-center justify-between border-t border-neutral-100 pt-4 dark:border-neutral-800">
                <span className="flex items-center gap-1.5 text-xs text-neutral-400"><Clock className="h-3.5 w-3.5" /> {s.readTime}</span>
                <button onClick={() => setReading(s)} className="flex items-center gap-1.5 text-sm font-bold text-orange-600 hover:text-orange-500 dark:text-orange-400">
                  <BookOpen className="h-4 w-4" /> Read
                </button>
              </div>
            </article>
          ))
        )}
      </div>

      {/* Reader */}
      {reading && (
        <div className="fixed inset-0 z-[90] flex items-start justify-center overflow-y-auto bg-neutral-900/50 p-4 backdrop-blur-sm animate-fadeInFast" onClick={() => setReading(null)}>
          <div className="card animate-scaleIn my-8 w-full max-w-2xl rounded-2xl p-0 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between gap-4 border-b border-neutral-100 p-6 dark:border-neutral-800">
              <div>
                <Badge>{reading.topic}</Badge>
                <h2 className="mt-2 font-serif text-2xl font-bold text-neutral-900 dark:text-white">{reading.title}</h2>
                <p className="mt-1 text-sm text-neutral-500">
                  <span className="font-semibold text-orange-600 dark:text-orange-400">{reading.minister}</span> · {reading.readTime} · {reading.scripture}
                </p>
              </div>
              <button onClick={() => setReading(null)} aria-label="Close" className="shrink-0 rounded-full p-1.5 text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-4 p-6">
              <p className="rounded-xl bg-orange-50 px-4 py-3 text-sm italic text-orange-800 dark:bg-orange-500/10 dark:text-orange-300">"{reading.summary}"</p>
              {reading.content.split("\n\n").map((para, i) => (
                <p key={i} className="text-[15px] leading-relaxed text-neutral-700 dark:text-neutral-300">{para}</p>
              ))}
            </div>
          </div>
        </div>
      )}
    </Page>
  );
}
