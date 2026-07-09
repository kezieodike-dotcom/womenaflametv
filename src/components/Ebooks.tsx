import React, { useEffect, useState } from "react";
import { Download, Lock, Check, FileText, Heart } from "lucide-react";
import { Ebook } from "../types";
import { useAuth } from "../context/AuthContext";
import { Page, PageHeading, SearchBar, FilterPills, EmptyState, Badge } from "./ui";

export default function Ebooks() {
  const { user, openAuth, isSaved, toggleSaved } = useAuth();
  const [books, setBooks] = useState<Ebook[]>([]);
  const [topics, setTopics] = useState<string[]>([]);
  const [search, setSearch] = useState("");
  const [topic, setTopic] = useState("All");
  const [downloaded, setDownloaded] = useState<Record<string, boolean>>({});

  useEffect(() => {
    fetch("/api/meta").then((r) => r.ok && r.json()).then((d) => d && setTopics(["All", ...d.topics])).catch(() => {});
  }, []);

  useEffect(() => {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (topic !== "All") params.set("topic", topic);
    const t = setTimeout(() => {
      fetch(`/api/ebooks?${params.toString()}`).then((r) => r.ok && r.json()).then((d) => d && setBooks(d)).catch(() => {});
    }, 200);
    return () => clearTimeout(t);
  }, [search, topic]);

  const download = (b: Ebook) => {
    if (!user) return openAuth();
    setDownloaded((d) => ({ ...d, [b.id]: true }));
  };

  const save = (b: Ebook) => {
    if (!user) return openAuth();
    toggleSaved({ id: b.id, type: "ebook", title: b.title, minister: b.author });
  };

  return (
    <Page id="ebooks">
      <PageHeading eyebrow="Read offline" title="E-books" subtitle="Free faith-building reads. Sign in to download the PDF and keep them for later." />

      <div className="mt-8 space-y-4">
        <SearchBar value={search} onChange={setSearch} placeholder="Search e-books by title or author…" />
        <FilterPills label="Topic" options={topics} value={topic} onChange={setTopic} />
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {books.length === 0 ? (
          <EmptyState message="No e-books match your search." />
        ) : (
          books.map((b) => (
            <div key={b.id} className="card card-hover flex gap-4 p-4">
              <div className="h-40 w-28 shrink-0 overflow-hidden rounded-lg shadow-md">
                <img src={b.cover} alt={b.title} className="h-full w-full object-cover" referrerPolicy="no-referrer" />
              </div>
              <div className="flex min-w-0 flex-1 flex-col">
                <Badge>{b.topic}</Badge>
                <h3 className="mt-2 font-serif text-base font-bold leading-snug text-neutral-900 dark:text-white">{b.title}</h3>
                <p className="text-sm font-semibold text-orange-600 dark:text-orange-400">{b.author}</p>
                <p className="mt-2 line-clamp-2 flex-1 text-xs leading-relaxed text-neutral-500 dark:text-neutral-400">{b.description}</p>
                <div className="mt-3 flex items-center gap-2">
                  <button
                    onClick={() => download(b)}
                    className="btn-primary flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold"
                  >
                    {downloaded[b.id] ? <Check className="h-3.5 w-3.5" /> : user ? <Download className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" />}
                    {downloaded[b.id] ? "Saved" : "Download"}
                  </button>
                  <button onClick={() => save(b)} aria-label="Save" className="flex h-8 w-8 items-center justify-center rounded-lg text-neutral-400 hover:text-orange-500">
                    <Heart className={`h-4 w-4 ${isSaved(b.id) ? "fill-orange-500 text-orange-500" : ""}`} />
                  </button>
                  <span className="ml-auto flex items-center gap-1 text-[11px] text-neutral-400"><FileText className="h-3 w-3" /> {b.pages}p</span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </Page>
  );
}
