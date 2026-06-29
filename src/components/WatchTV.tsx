import React, { useState, useEffect, useRef } from "react";
import { Play, Search, Heart, Share2, Clock, Check, Eye, User, Calendar, Radio, Sparkles, Send, Volume2, Maximize, Lock, ChevronRight, Flame, Star, BookOpen } from "lucide-react";
import { Video } from "../types";

export default function WatchTV() {
  const [videos, setVideos] = useState<Video[]>([]);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeVideo, setActiveVideo] = useState<Video | null>(null);
  const [watchLaterIds, setWatchLaterIds] = useState<string[]>([]);
  const [likedIds, setLikedIds] = useState<string[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [searchFocused, setSearchFocused] = useState(false);

  const chatEndRef = useRef<HTMLDivElement>(null);

  const [liveChat, setLiveChat] = useState<{ name: string; message: string; date: string; country?: string }[]>([
    { name: "Sola Williams", message: "Listening from Lagos! So grateful for this ministry.", date: "15:58", country: "🇳🇬" },
    { name: "Esther Alao", message: "Great is His faithfulness. God bless Pastor DDK!", date: "15:59", country: "🇳🇬" },
    { name: "Grace Thompson", message: "Receiving healing for my family from London. Fire!", date: "15:59", country: "🇬🇧" },
    { name: "Abiola F.", message: "The fire is burning indeed! Glory to Jesus Christ.", date: "15:59", country: "🇺🇸" },
    { name: "Miriam Odinga", message: "This message hit my spirit. I'm weeping before the Lord.", date: "16:00", country: "🇰🇪" },
  ]);
  const [chatInput, setChatInput] = useState("");

  const categories = ["All", "Revival", "Prayer", "Marriage & Family", "Women in Ministry", "Leadership", "Purpose & Destiny"];
  const getThumbnailUrl = (video: Video) =>
    video.thumbnailUrl || `https://img.youtube.com/vi/${video.youtubeId}/hqdefault.jpg`;

  useEffect(() => {
    fetchVideos();
    try {
      const wl = localStorage.getItem("waf_watch_later");
      if (wl) setWatchLaterIds(JSON.parse(wl));
      const lk = localStorage.getItem("waf_liked");
      if (lk) setLikedIds(JSON.parse(lk));
    } catch (e) { console.error(e); }
  }, [selectedCategory, searchQuery]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [liveChat]);

  const fetchVideos = async () => {
    try {
      let url = "/api/videos";
      const params = new URLSearchParams();
      if (selectedCategory !== "All") params.append("category", selectedCategory);
      if (searchQuery) params.append("search", searchQuery);
      if (params.toString()) url += `?${params.toString()}`;

      const response = await fetch(url);
      if (response.ok) {
        const data = await response.json();
        setVideos(data);
        if (data.length > 0 && !activeVideo) setActiveVideo(data[0]);
      }
    } catch (err) { console.error(err); }
  };

  const handleToggleWatchLater = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = watchLaterIds.includes(id)
      ? watchLaterIds.filter(v => v !== id)
      : [...watchLaterIds, id];
    setWatchLaterIds(updated);
    localStorage.setItem("waf_watch_later", JSON.stringify(updated));
  };

  const handleToggleLike = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = likedIds.includes(id)
      ? likedIds.filter(v => v !== id)
      : [...likedIds, id];
    setLikedIds(updated);
    localStorage.setItem("waf_liked", JSON.stringify(updated));
  };

  const handleShare = (video: Video, e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(`${window.location.origin}/?video=${video.id}`);
    setCopiedId(video.id);
    setTimeout(() => setCopiedId(null), 2500);
  };

  const handleSendLiveChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    setLiveChat([...liveChat, { name: "You", message: chatInput, date: timeStr, country: "🌍" }]);
    setChatInput("");
  };

  return (
    <div className="min-h-screen py-8 sm:py-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8" id="watch-tv-root">

      {/* Ambient orbs */}
      <div className="orb-rose w-96 h-96 -top-10 right-0 opacity-30" />
      <div className="orb-amber w-80 h-80 bottom-20 -left-20 opacity-25" />

      {/* Page Header */}
      <div className="text-center space-y-3 mb-10">
        <span className="inline-flex items-center space-x-2 rounded-full bg-red-500/10 border border-red-500/25 px-4 py-1.5 text-xs font-bold text-red-400 tracking-widest uppercase">
          <Radio className="h-3.5 w-3.5 animate-pulse" />
          <span>Live & On-Demand Streaming</span>
        </span>
        <h2 className="text-4xl sm:text-5xl font-black tracking-tight text-white font-serif leading-tight">
          Watch <span className="gradient-text-flame">Women Aflame TV</span>
        </h2>
        <p className="text-slate-400 text-sm max-w-lg mx-auto">
          Stream live broadcasts, explore the sermon archive, and encounter the transforming fire of God's Word.
        </p>
      </div>

      {/* ============ LIVE BROADCAST SECTION ============ */}
      <section className="space-y-6 mb-14">
        {/* Section title with live indicator */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="h-8 w-8 flex items-center justify-center rounded-full bg-red-600/20 border border-red-500/30">
              <Radio className="h-4 w-4 text-red-500 animate-pulse" />
            </div>
            <h3 className="text-xl font-black text-white">Live Broadcast</h3>
          </div>
          <div className="flex items-center space-x-2 px-3 py-1.5 bg-red-600/15 border border-red-500/30 rounded-full">
            <span className="h-2 w-2 rounded-full bg-red-500 animate-ping" />
            <span className="text-[11px] font-black text-red-400 tracking-widest uppercase">2,840 watching</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5" id="live-streaming-workspace">

          {/* Main Stream Player */}
          <div className="lg:col-span-8 glass-panel-glow rounded-3xl overflow-hidden">
            {/* Video aspect container */}
            <div className="relative aspect-video bg-black">
              <iframe
                id="live-youtube-embed"
                className="w-full h-full"
                src="https://www.youtube.com/embed/vH_m39hG9tU?autoplay=0&mute=1"
                title="Women Aflame TV Live Broadcast"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />

              {/* Live badge overlay */}
              <div className="absolute top-4 left-4 bg-red-600/90 backdrop-blur-sm px-3 py-1 rounded-full flex items-center space-x-1.5 shadow-lg">
                <Radio className="h-3 w-3 text-white animate-pulse" />
                <span className="text-[10px] font-black text-white tracking-widest uppercase">On Air</span>
              </div>

              {/* Bottom gradient overlay for meta info */}
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent p-4">
                <h4 className="text-sm font-black text-white">Global Altar of Fire: Burning Intimacy with Christ</h4>
                <p className="text-xs text-slate-400 mt-0.5">Pastor DDK — Conclave Live Broadcast</p>
              </div>
            </div>

            {/* Controls Bar */}
            <div className="bg-black/80 border-t border-white/5 px-5 py-3 flex items-center justify-between">
              <div className="flex items-center space-x-4 text-xs text-slate-500">
                <span className="flex items-center space-x-1.5">
                  <Volume2 className="h-4 w-4 text-slate-600" />
                  <span>Full Volume</span>
                </span>
                <span className="text-slate-700">•</span>
                <span className="flex items-center space-x-1.5">
                  <Sparkles className="h-4 w-4 text-orange-500/60" />
                  <span className="text-orange-400/80">HD Quality</span>
                </span>
              </div>
              <button className="flex items-center space-x-1.5 text-xs text-slate-500 hover:text-slate-300 transition-colors">
                <Maximize className="h-4 w-4" />
                <span>Fullscreen</span>
              </button>
            </div>
          </div>

          {/* Live Chat Panel */}
          <div className="lg:col-span-4 glass-panel-glow rounded-3xl flex flex-col" style={{ minHeight: "380px", maxHeight: "460px" }}>
            <div className="px-4 py-3.5 border-b border-white/5 flex items-center justify-between">
              <div>
                <h4 className="text-xs font-black text-slate-200 uppercase tracking-widest">Live Altar Chat</h4>
                <p className="text-[10px] text-slate-600 font-mono">47 nations represented</p>
              </div>
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {liveChat.map((chat, idx) => (
                <div key={idx} className={`space-y-0.5 ${chat.name === "You" ? "items-end flex flex-col" : ""}`}>
                  <div className={`flex items-center space-x-1.5 text-[10px] ${chat.name === "You" ? "flex-row-reverse space-x-reverse" : ""}`}>
                    <span className="font-bold text-orange-400">{chat.name}</span>
                    {chat.country && <span>{chat.country}</span>}
                    <span className="text-slate-600 font-mono">{chat.date}</span>
                  </div>
                  <p className={`text-xs leading-relaxed px-3 py-2 rounded-xl border max-w-[90%] ${
                    chat.name === "You"
                      ? "bg-orange-600/80 text-white border-orange-500/30 rounded-tr-sm"
                      : "bg-white/5 text-slate-300 border-white/5 rounded-tl-sm"
                  }`}>
                    {chat.message}
                  </p>
                </div>
              ))}
              <div ref={chatEndRef} />
            </div>

            <form onSubmit={handleSendLiveChat} className="p-3 border-t border-white/5 flex space-x-2">
              <input
                type="text"
                placeholder="Declare your expectations..."
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                className="flex-grow rounded-xl border border-white/10 bg-black/40 px-3.5 py-2.5 text-xs text-white placeholder-white/25 input-glow transition-all"
              />
              <button
                type="submit"
                className="rounded-xl bg-orange-600 hover:bg-orange-500 p-2.5 text-white transition-colors cursor-pointer"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Divider */}
      <div className="divider-glow mb-10" />

      {/* ============ VIDEO LIBRARY SECTION ============ */}
      <section className="space-y-7" id="video-on-demand-library">

        {/* Library header + search */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-1">
            <h3 className="text-2xl font-black text-white">Sermon & Teachings Archive</h3>
            <p className="text-sm text-slate-500">Explore thousands of life-transforming messages on-demand.</p>
          </div>

          {/* Search */}
          <div className={`relative max-w-sm w-full transition-all ${searchFocused ? "ring-1 ring-orange-500/30 rounded-xl" : ""}`}>
            <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
            <input
              type="text"
              placeholder="Search minister, topic, or teaching..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setSearchFocused(false)}
              className="w-full rounded-xl border border-white/10 bg-black/30 py-2.5 pl-10 pr-4 text-xs text-white placeholder-white/25 input-glow transition-all"
            />
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-full border transition-all cursor-pointer ${
                selectedCategory === cat
                  ? "bg-gradient-to-r from-orange-600 to-rose-600 text-white border-transparent shadow-md shadow-orange-900/30"
                  : "glass-card border-white/8 text-slate-400 hover:text-slate-200"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Active Video Player */}
        {activeVideo && (
          <div className="glass-panel-glow rounded-3xl p-6 grid grid-cols-1 lg:grid-cols-12 gap-7 shadow-2xl animate-fadeIn" id="active-video-player-curtain">

            <div className="lg:col-span-7 aspect-video bg-black rounded-2xl overflow-hidden border border-white/10 relative">
              <iframe
                id="active-sermon-player"
                className="w-full h-full"
                src={`https://www.youtube.com/embed/${activeVideo.youtubeId}?autoplay=1`}
                title={activeVideo.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>

            <div className="lg:col-span-5 flex flex-col justify-between space-y-5">
              <div className="space-y-4">
                <span className="inline-flex items-center space-x-1.5 rounded-full bg-orange-600/15 border border-orange-600/25 px-3 py-1 text-[10px] font-black text-orange-400 tracking-widest uppercase">
                  <Sparkles className="h-3 w-3" />
                  <span>{activeVideo.category}</span>
                </span>

                <h3 className="text-xl font-black text-white font-serif leading-snug">{activeVideo.title}</h3>

                <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                  <span className="flex items-center space-x-1">
                    <User className="h-3.5 w-3.5 text-orange-500" />
                    <span>{activeVideo.minister}</span>
                  </span>
                  <span className="flex items-center space-x-1">
                    <Eye className="h-3.5 w-3.5 text-orange-500" />
                    <span>{activeVideo.views} views</span>
                  </span>
                  <span className="flex items-center space-x-1">
                    <Clock className="h-3.5 w-3.5 text-orange-500" />
                    <span>{activeVideo.duration}</span>
                  </span>
                </div>

                <p className="text-sm text-slate-400 leading-relaxed font-sans">{activeVideo.description}</p>
              </div>

              {/* Action buttons */}
              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <button
                    onClick={(e) => handleToggleLike(activeVideo.id, e)}
                    className={`flex-1 flex items-center justify-center space-x-2 rounded-xl border px-4 py-2.5 text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                      likedIds.includes(activeVideo.id)
                        ? "bg-rose-500/15 border-rose-500/35 text-rose-400"
                        : "glass-card border-white/8 text-slate-400 hover:text-white"
                    }`}
                  >
                    <Heart className={`h-4 w-4 ${likedIds.includes(activeVideo.id) ? "fill-current" : ""}`} />
                    <span>{likedIds.includes(activeVideo.id) ? "Blessed" : "Bless"}</span>
                  </button>

                  <button
                    onClick={(e) => handleToggleWatchLater(activeVideo.id, e)}
                    className={`flex-1 flex items-center justify-center space-x-2 rounded-xl border px-4 py-2.5 text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                      watchLaterIds.includes(activeVideo.id)
                        ? "bg-orange-500/15 border-orange-500/35 text-orange-400"
                        : "glass-card border-white/8 text-slate-400 hover:text-white"
                    }`}
                  >
                    {watchLaterIds.includes(activeVideo.id)
                      ? <><Check className="h-4 w-4" /><span>Saved</span></>
                      : <><Clock className="h-4 w-4" /><span>Watch Later</span></>
                    }
                  </button>

                  <button
                    onClick={(e) => handleShare(activeVideo, e)}
                    className="aspect-square rounded-xl border border-white/8 p-2.5 text-slate-400 hover:text-white hover:bg-white/5 transition-colors cursor-pointer glass-card"
                    title="Share this teaching"
                  >
                    {copiedId === activeVideo.id
                      ? <span className="text-[9px] text-emerald-400 font-black">✓ Copied</span>
                      : <Share2 className="h-4 w-4" />
                    }
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Video Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5" id="video-archive-grid">
          {videos.length === 0 ? (
            <div className="col-span-full text-center py-16 border border-dashed border-white/5 rounded-2xl space-y-4">
              <BookOpen className="h-12 w-12 mx-auto text-orange-500/25 animate-pulse" />
              <p className="text-sm text-slate-500">No teachings match your filters.</p>
              <button
                onClick={() => { setSelectedCategory("All"); setSearchQuery(""); }}
                className="text-sm text-orange-400 font-bold hover:underline"
              >
                Clear filters
              </button>
            </div>
          ) : (
            videos.map((vid) => {
              const active = activeVideo?.id === vid.id;
              return (
                <div
                  key={vid.id}
                  onClick={() => setActiveVideo(vid)}
                  className={`rounded-2xl overflow-hidden cursor-pointer group transition-all duration-300 ${
                    active
                      ? "ring-2 ring-orange-500/50 shadow-xl shadow-orange-900/20 scale-[1.01]"
                      : "glass-card"
                  }`}
                  id={`sermon-card-${vid.id}`}
                >
                  {/* Thumbnail */}
                  <div className="relative aspect-video bg-slate-950 overflow-hidden">
                    <img
                      src={getThumbnailUrl(vid)}
                      alt={vid.title}
                      className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity duration-300 group-hover:scale-105"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />

                    {/* Play overlay */}
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/40">
                      <div className="p-3.5 bg-orange-600 rounded-full shadow-xl shadow-orange-900/50 scale-90 group-hover:scale-100 transition-transform">
                        <Play className="h-5 w-5 text-white fill-current" />
                      </div>
                    </div>

                    {/* Duration */}
                    <span className="absolute bottom-2.5 right-2.5 rounded-md bg-black/80 backdrop-blur-sm px-1.5 py-0.5 text-[10px] font-mono font-bold text-slate-300">
                      {vid.duration}
                    </span>

                    {/* Active badge */}
                    {active && (
                      <div className="absolute top-2.5 left-2.5 flex items-center space-x-1 bg-orange-600 rounded-full px-2 py-0.5">
                        <Play className="h-2.5 w-2.5 text-white fill-current" />
                        <span className="text-[9px] font-black text-white tracking-widest uppercase">Now Playing</span>
                      </div>
                    )}
                  </div>

                  {/* Meta */}
                  <div className="p-4 space-y-2.5">
                    <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-wider">
                      <span className="text-orange-400 font-bold">{vid.category}</span>
                      <span className="text-slate-600">{vid.date}</span>
                    </div>

                    <h4 className="text-sm font-black text-slate-100 font-sans line-clamp-2 leading-snug group-hover:text-orange-300 transition-colors">
                      {vid.title}
                    </h4>

                    <p className="text-xs text-slate-500 font-semibold">{vid.minister}</p>

                    <div className="flex items-center justify-between pt-2 border-t border-white/5 text-[11px] text-slate-600">
                      <span className="flex items-center space-x-1">
                        <Eye className="h-3 w-3" />
                        <span>{vid.views}</span>
                      </span>

                      <div className="flex items-center space-x-2">
                        <button
                          onClick={(e) => handleToggleWatchLater(vid.id, e)}
                          className={`rounded-full p-1 border transition-all ${
                            watchLaterIds.includes(vid.id)
                              ? "border-amber-500 text-amber-400 bg-amber-500/10"
                              : "border-white/10 text-slate-600 hover:text-slate-300 hover:bg-white/5"
                          }`}
                          title="Watch Later"
                        >
                          <Clock className="h-3 w-3" />
                        </button>
                        <button
                          onClick={(e) => handleToggleLike(vid.id, e)}
                          className={`rounded-full p-1 border transition-all ${
                            likedIds.includes(vid.id)
                              ? "border-rose-500 text-rose-400 bg-rose-500/10"
                              : "border-white/10 text-slate-600 hover:text-slate-300 hover:bg-white/5"
                          }`}
                          title="Bless this teaching"
                        >
                          <Heart className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </section>
    </div>
  );
}
