import React, { useEffect, useState } from "react";
import { Share2, Copy, Check, Quote as QuoteIcon, RefreshCw } from "lucide-react";
import { Quote } from "../types";
import { Page, PageHeading, FilterPills } from "./ui";

const GRADIENTS = [
  "from-orange-500 to-amber-500",
  "from-rose-500 to-orange-500",
  "from-amber-500 to-yellow-500",
  "from-orange-600 to-rose-500",
  "from-red-500 to-orange-500",
];

export default function DailyQuotes() {
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [theme, setTheme] = useState("All");
  const [copied, setCopied] = useState<string | null>(null);
  const [featuredIdx, setFeaturedIdx] = useState(0);

  useEffect(() => {
    fetch("/api/quotes").then((r) => r.ok && r.json()).then((d) => d && setQuotes(d)).catch(() => {});
  }, []);

  const themes = ["All", ...Array.from(new Set<string>(quotes.map((q) => q.theme)))];
  const filtered = theme === "All" ? quotes : quotes.filter((q) => q.theme === theme);
  const featured = quotes[featuredIdx % Math.max(quotes.length, 1)];

  const quoteText = (q: Quote) => `"${q.text}" — ${q.author}${q.reference ? ` (${q.reference})` : ""}`;

  const share = async (q: Quote) => {
    const text = quoteText(q);
    if (navigator.share) {
      try {
        await navigator.share({ title: "Women Aflame TV", text });
        return;
      } catch {
        /* fall through to copy */
      }
    }
    copy(q);
  };

  const copy = async (q: Quote) => {
    try {
      await navigator.clipboard.writeText(quoteText(q));
      setCopied(q.id);
      setTimeout(() => setCopied(null), 1800);
    } catch {
      /* ignore */
    }
  };

  return (
    <Page id="daily-quotes">
      <PageHeading eyebrow="Daily encouragement" title="Daily Quotes" subtitle="Scriptural and inspirational words to carry through your day. Read, save and share." />

      {/* Featured quote */}
      {featured && (
        <div className={`relative mt-8 overflow-hidden rounded-3xl bg-gradient-to-br ${GRADIENTS[featuredIdx % GRADIENTS.length]} p-8 text-white shadow-xl sm:p-12`}>
          {featured.image && (
            <>
              <img src={featured.image} alt="" className="absolute inset-0 h-full w-full object-cover" referrerPolicy="no-referrer" />
              <div className="absolute inset-0 bg-gradient-to-br from-black/70 via-black/50 to-black/70" />
            </>
          )}
          <div className="relative">
            <QuoteIcon className="h-10 w-10 opacity-40" />
            <p className="mt-4 font-serif text-2xl font-bold leading-snug sm:text-4xl">{featured.text}</p>
            <p className="mt-6 text-sm font-semibold uppercase tracking-widest text-white/90">
              {featured.author}{featured.reference ? ` · ${featured.reference}` : ""}
            </p>
            <div className="mt-6 flex gap-3">
              <button onClick={() => share(featured)} className="flex items-center gap-2 rounded-full bg-white/20 px-4 py-2 text-sm font-bold backdrop-blur hover:bg-white/30">
                <Share2 className="h-4 w-4" /> Share
              </button>
              <button onClick={() => setFeaturedIdx((i) => i + 1)} className="flex items-center gap-2 rounded-full bg-white/20 px-4 py-2 text-sm font-bold backdrop-blur hover:bg-white/30">
                <RefreshCw className="h-4 w-4" /> Another
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="mt-10">
        <FilterPills label="Theme" options={themes} value={theme} onChange={setTheme} />
      </div>

      <div className="mt-8 columns-1 gap-6 sm:columns-2 lg:columns-3 [&>*]:mb-6">
        {filtered.map((q) => (
          <figure key={q.id} className="card break-inside-avoid overflow-hidden p-6">
            {q.image && (
              <img src={q.image} alt="" className="mb-4 -mx-6 -mt-6 h-40 w-[calc(100%+3rem)] object-cover" referrerPolicy="no-referrer" />
            )}
            <QuoteIcon className="h-6 w-6 text-orange-400/60" />
            <blockquote className="mt-3 font-serif text-lg leading-relaxed text-neutral-800 dark:text-neutral-100">{q.text}</blockquote>
            <figcaption className="mt-4 flex items-center justify-between">
              <span className="text-sm">
                <span className="font-bold text-neutral-900 dark:text-white">{q.author}</span>
                {q.reference && <span className="block text-xs text-orange-600 dark:text-orange-400">{q.reference}</span>}
              </span>
              <span className="flex gap-1">
                <button onClick={() => copy(q)} aria-label="Copy" className="flex h-8 w-8 items-center justify-center rounded-lg text-neutral-400 hover:bg-neutral-100 hover:text-orange-500 dark:hover:bg-neutral-800">
                  {copied === q.id ? <Check className="h-4 w-4 text-emerald-500" /> : <Copy className="h-4 w-4" />}
                </button>
                <button onClick={() => share(q)} aria-label="Share" className="flex h-8 w-8 items-center justify-center rounded-lg text-neutral-400 hover:bg-neutral-100 hover:text-orange-500 dark:hover:bg-neutral-800">
                  <Share2 className="h-4 w-4" />
                </button>
              </span>
            </figcaption>
          </figure>
        ))}
      </div>
    </Page>
  );
}
