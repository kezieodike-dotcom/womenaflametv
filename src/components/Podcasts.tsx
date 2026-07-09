import React, { useEffect, useState } from "react";
import { ExternalLink, Mic } from "lucide-react";
import { Podcast } from "../types";
import { Page, PageHeading, FilterPills, EmptyState, Badge } from "./ui";

const CATEGORIES = ["All", "Faith", "Marriage", "Family", "Purpose", "Health", "Personal growth"];

export default function Podcasts() {
  const [podcasts, setPodcasts] = useState<Podcast[]>([]);
  const [category, setCategory] = useState("All");

  useEffect(() => {
    const params = new URLSearchParams();
    if (category !== "All") params.set("category", category);
    fetch(`/api/podcasts?${params.toString()}`).then((r) => r.ok && r.json()).then((d) => d && setPodcasts(d)).catch(() => {});
  }, [category]);

  return (
    <Page id="podcasts">
      <PageHeading
        eyebrow="Recommended listening"
        title="Podcast Recommendations"
        subtitle="Quality Christian podcasts for women — on faith, marriage, family, purpose, health and personal growth."
      />

      <div className="mt-8">
        <FilterPills label="Topic" options={CATEGORIES} value={category} onChange={setCategory} />
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {podcasts.length === 0 ? (
          <EmptyState message="No podcasts in this category yet." />
        ) : (
          podcasts.map((p) => (
            <a key={p.id} href={p.link} target="_blank" rel="noopener noreferrer" className="card card-hover group flex flex-col overflow-hidden">
              <div className="relative aspect-[16/10] overflow-hidden">
                <img src={p.cover} alt={p.name} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" referrerPolicy="no-referrer" />
                <span className="absolute left-3 top-3"><Badge>{p.category}</Badge></span>
                <span className="absolute bottom-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-orange-600 shadow dark:bg-neutral-900/90 dark:text-orange-400">
                  <Mic className="h-4.5 w-4.5" />
                </span>
              </div>
              <div className="flex flex-1 flex-col p-5">
                <h3 className="font-serif text-lg font-bold text-neutral-900 dark:text-white">{p.name}</h3>
                <p className="text-sm font-semibold text-orange-600 dark:text-orange-400">{p.host}</p>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-neutral-500 dark:text-neutral-400">{p.description}</p>
                <span className="mt-4 flex items-center gap-1.5 text-sm font-bold text-orange-600 dark:text-orange-400">
                  Listen <ExternalLink className="h-3.5 w-3.5" />
                </span>
              </div>
            </a>
          ))
        )}
      </div>
    </Page>
  );
}
