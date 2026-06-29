import React, { useState, useEffect } from "react";
import { Sparkles, MessageSquare, RefreshCw, Flame, Copy, Check, Heart, BookOpen } from "lucide-react";

interface DevotionalResult {
  verse: string;
  reference: string;
  text: string;
}

export default function DailyInspiration() {
  const [category, setCategory] = useState("Revival");
  const [focus, setFocus] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<DevotionalResult | null>(null);
  const [copied, setCopied] = useState(false);
  const [liked, setLiked] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);

  const categories = [
    "Revival",
    "Prayer",
    "Marriage & Family",
    "Women in Ministry",
    "Leadership",
    "Faith & Growth",
  ];

  const loadingPhrases = [
    "Whispering intercessions...",
    "Retrieving scriptural foundations...",
    "Drawing deep waters of wisdom...",
    "Saturating your word with oil and fire...",
    "Framing your divine declaration..."
  ];

  useEffect(() => {
    let interval: any;
    if (loading) {
      interval = setInterval(() => {
        setLoadingStep((prev) => (prev + 1) % loadingPhrases.length);
      }, 1500);
    } else {
      setLoadingStep(0);
    }
    return () => clearInterval(interval);
  }, [loading]);

  const handleFetchDevotional = async () => {
    setLoading(true);
    setLiked(false);
    setCopied(false);
    try {
      const response = await fetch("/api/gemini/inspiration", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ category, focus }),
      });
      if (response.ok) {
        const data = await response.json();
        setResult(data);
      } else {
        throw new Error("Could not process.");
      }
    } catch (err) {
      console.error(err);
      // Fail gracefully with a direct local message
      setResult({
        verse: "Fear not, for I am with you; Be not dismayed, for I am your God.",
        reference: "Isaiah 41:10 (NKJV)",
        text: "In moments when the system is busy, the Lord stands as a continuous companion. Whatever seasonal shift you are managing under the category of " + category + ", rest knowing God has gone ahead of you to level every crooked path."
      });
    } finally {
      setLoading(false);
    }
  };

  // Run once on load to seed beautiful content
  useEffect(() => {
    handleFetchDevotional();
  }, []);

  const handleCopy = () => {
    if (!result) return;
    const textToCopy = `"${result.verse}" - ${result.reference}\n\n${result.text}\n\n- From Women Aflame TV Daily Devotional`;
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section className="rounded-3xl border border-white/15 bg-white/5 backdrop-blur-xl p-6 md:p-8 shadow-2xl relative overflow-hidden" id="daily-inspiration-widget">
      
      {/* Visual Ambient Blur Backgrounds */}
      <div className="absolute -right-16 -top-16 h-36 w-36 rounded-full bg-orange-600/10 blur-3xl pointer-events-none" />
      <div className="absolute -left-16 -bottom-16 h-36 w-36 rounded-full bg-rose-600/10 blur-3xl pointer-events-none" />

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
        
        {/* Left Side: Setup Panel */}
        <div className="lg:col-span-5 space-y-6">
          <div className="space-y-1">
            <span className="inline-flex items-center space-x-1.5 px-3 py-1 bg-orange-600/20 text-orange-400 text-[10px] font-black uppercase tracking-[0.2em] rounded-full border border-orange-600/30">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Prophetic Daily Devotions</span>
            </span>
            <h3 className="text-2xl font-bold tracking-tight text-white font-sans">
              Ignite Your Creative <span className="bg-linear-to-r from-orange-400 to-amber-300 bg-clip-text text-transparent">Spiritual Focus</span>
            </h3>
            <p className="text-sm text-slate-400">
              Align with heaven today. Choose your faith department, specify any particular heart desire or trial, and generate an anointed guide.
            </p>
          </div>

          <div className="space-y-4">
            {/* Category selection */}
            <div className="space-y-1.5 font-sans">
              <label className="text-[10px] font-mono uppercase tracking-widest text-white/40">Select Focus Altar</label>
              <div className="grid grid-cols-2 gap-2">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setCategory(cat)}
                    className={`px-4 py-2.5 text-xs font-bold uppercase tracking-wider rounded-xl text-left border transition-all ${
                      category === cat
                        ? "bg-orange-500/20 border-orange-500/40 text-orange-400 shadow-lg shadow-orange-950/10 font-semibold"
                        : "bg-white/5 border-white/5 text-white/50 hover:text-white hover:bg-white/10"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Custom focus specification */}
            <div className="space-y-1.5">
              <label className="block text-[10px] font-mono uppercase tracking-widest text-white/40">
                Specify Heart Theme <span className="text-white/20 font-normal">(Optional)</span>
              </label>
              <input
                type="text"
                placeholder="e.g. renewing hope, grace for ministry, restored vigor..."
                value={focus}
                onChange={(e) => setFocus(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-xs text-white placeholder-white/30 focus:border-orange-500/50 focus:outline-none font-sans"
              />
            </div>

            {/* Generate Action Button */}
            <button
              onClick={handleFetchDevotional}
              disabled={loading}
              className="w-full flex items-center justify-center space-x-2 rounded-full bg-orange-600 hover:bg-orange-500 px-4 py-3.5 text-xs font-bold uppercase tracking-widest text-white shadow-xl transition-all cursor-pointer shadow-orange-950/25 border border-white/10 active:scale-98 disabled:opacity-50"
            >
              {loading ? (
                <RefreshCw className="h-4 w-4 animate-spin" />
              ) : (
                <Flame className="h-4 w-4" />
              )}
              <span>{loading ? "Aligning Spiritual Truths..." : "Anoint My Day"}</span>
            </button>
          </div>
        </div>

        {/* Right Side: Generated Devotional Output */}
        <div className="lg:col-span-7 flex flex-col justify-center min-h-[300px]">
          {loading ? (
            <div className="flex flex-col items-center justify-center p-8 text-center space-y-4 rounded-3xl border border-white/10 bg-white/5 min-h-[300px]" id="devotional-loading-box">
              <div className="relative flex h-14 w-14 items-center justify-center rounded-full bg-orange-600/15 p-2">
                <Flame className="h-8 w-8 text-orange-500 animate-bounce" />
                <div className="absolute inset-0 rounded-full border border-orange-500/25 border-dashed animate-spin" />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-semibold text-orange-400 font-sans tracking-wide">
                  {loadingPhrases[loadingStep]}
                </p>
                <p className="text-xs text-white/30 font-mono">Powered by server-side Gemini AI</p>
              </div>
            </div>
          ) : result ? (
            <div className="rounded-3xl border border-white/10 bg-black/40 backdrop-blur-xl p-6 md:p-8 space-y-6 shadow-2xl relative" id="devotional-render-box">
              
              {/* Flame emblem decoration */}
              <div className="absolute right-4 top-4 text-orange-500/10 pointer-events-none">
                <Flame className="h-16 w-16" />
              </div>

              {/* Devotional Verse Box */}
              <div className="border-l-4 border-orange-500 pl-4 space-y-2">
                <blockquote className="text-base md:text-lg font-medium text-slate-100 italic leading-relaxed">
                  "{result.verse}"
                </blockquote>
                <p className="text-xs font-bold tracking-widest text-orange-400 font-mono flex items-center uppercase">
                  <BookOpen className="h-3.5 w-3.5 mr-1.5 text-orange-500 shrink-0" />
                  {result.reference}
                </p>
              </div>

              {/* Devotional Text */}
              <div className="text-sm text-white/80 leading-relaxed space-y-3 pt-2 font-sans border-t border-white/5">
                {result.text.split("\n\n").map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>

              {/* Interactive Devotional Actions */}
              <div className="flex items-center justify-between pt-4 border-t border-white/5 text-xs text-white/40">
                <p className="font-mono flex items-center text-[10px]">
                  Category: <span className="text-orange-400 font-semibold uppercase ml-1.5">{category}</span>
                </p>
                
                <div className="flex items-center space-x-3">
                  <button
                    onClick={() => setLiked(!liked)}
                    className={`flex items-center space-x-1.5 hover:text-rose-450 hover:text-rose-400 transition-colors ${
                      liked ? "text-rose-500 font-bold" : "text-white/40"
                    }`}
                  >
                    <Heart className={`h-4 w-4 ${liked ? "fill-current" : ""}`} />
                    <span>{liked ? "Applied" : "Absorb"}</span>
                  </button>
                  
                  <button
                    onClick={handleCopy}
                    className="flex items-center space-x-1.5 hover:text-orange-400 transition-colors text-white/40"
                    title="Copy Devotional to Clipboard"
                  >
                    {copied ? (
                      <>
                        <Check className="h-4 w-4 text-emerald-400" />
                        <span className="text-emerald-400">Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

            </div>
          ) : (
            <div className="flex flex-col items-center justify-center p-8 text-center border border-dashed border-slate-800 rounded-xl min-h-[300px]">
              <p className="text-slate-500 text-sm">Please activate inspiration block using controls.</p>
            </div>
          )}
        </div>

      </div>
    </section>
  );
}
