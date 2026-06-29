import React, { useState, useEffect, useRef } from "react";
import { MessageSquare, Heart, Flame, ShieldAlert, Sparkles, RefreshCw, Send, Check, Users, Upload, Megaphone, ChevronRight, Star } from "lucide-react";
import { PrayerRequest, Testimony } from "../types";

export default function CommunityHub() {
  const [activeSubTab, setActiveSubTab] = useState<"prayer" | "testimony" | "discussion" | "volunteer">("prayer");

  const [prayers, setPrayers] = useState<PrayerRequest[]>([]);
  const [testimonies, setTestimonies] = useState<Testimony[]>([]);
  const [loading, setLoading] = useState(false);

  // Prayer form
  const [prName, setPrName] = useState("");
  const [prCategory, setPrCategory] = useState("Prayer");
  const [prRequest, setPrRequest] = useState("");
  const [prAnonymous, setPrAnonymous] = useState(false);
  const [prayerBanner, setPrayerBanner] = useState("");

  // Testimony form
  const [testName, setTestName] = useState("");
  const [testTitle, setTestTitle] = useState("");
  const [testContent, setTestContent] = useState("");
  const [testSuccess, setTestSuccess] = useState(false);
  const [testError, setTestError] = useState("");
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploading, setUploading] = useState(false);

  // Volunteer form
  const [volName, setVolName] = useState("");
  const [volEmail, setVolEmail] = useState("");
  const [volTeam, setVolTeam] = useState("Intercession");
  const [volIntro, setVolIntro] = useState("");
  const [volSuccess, setVolSuccess] = useState(false);

  // Discussion
  const [selectedGroup, setSelectedGroup] = useState("marriage");
  const chatEndRef = useRef<HTMLDivElement>(null);
  const [discussions, setDiscussions] = useState<Record<string, { author: string; role: string; text: string; date: string; likes: number }[]>>({
    marriage: [
      { author: "Evelyn Coker", role: "Wife & Mother", text: "How do you maintain a consistent 5 AM prayer routine with toddlers? I find myself exhausted. Any practical schedule tips?", date: "2 hrs ago", likes: 12 },
      { author: "Sister Sarah Jenkins", role: "Ministry Leader", text: "Evelyn, what helped me was sleeping by 9 PM. Pray in short 15-minute bursts during the day instead of waiting for a straight hour. Grace is abundant!", date: "1 hr ago", likes: 18 }
    ],
    altars: [
      { author: "Deborah Adebowale", role: "Intercessor Group", text: "Starting our regional 24-hour prayer chain next Saturday. Sign up in our volunteer sheet! Let's raise the temperature globally.", date: "4 hrs ago", likes: 25 },
      { author: "Rita Gomez", role: "Partner", text: "Signing up for the 3 AM slot. Deep communion is needed.", date: "3 hrs ago", likes: 9 }
    ],
    purpose: [
      { author: "Chiamaka Osei", role: "Business Owner", text: "Struggling to balance marketplace calling with devotional life. Pastor Stephanie's sermon on Kingdom Identity was a lifeline this week!", date: "5 hrs ago", likes: 31 },
      { author: "Joy Nwosu", role: "Young Professional", text: "I find journaling prophetic declarations in the morning helps anchor me before the day consumes everything.", date: "3 hrs ago", likes: 14 }
    ]
  });
  const [newDiscText, setNewDiscText] = useState("");

  useEffect(() => {
    fetchPrayers();
    fetchTestimonies();
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [discussions, selectedGroup]);

  const fetchPrayers = async () => {
    try {
      const res = await fetch("/api/prayers");
      if (res.ok) setPrayers(await res.json());
    } catch (e) { console.error(e); }
  };

  const fetchTestimonies = async () => {
    try {
      const res = await fetch("/api/testimonies");
      if (res.ok) setTestimonies(await res.json());
    } catch (e) { console.error(e); }
  };

  const handlePrayerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prRequest.trim()) return;
    setLoading(true);
    setPrayerBanner("");
    try {
      const res = await fetch("/api/prayers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: prName || "Believer", category: prCategory, request: prRequest, isAnonymous: prAnonymous })
      });
      if (res.ok) {
        setPrRequest(""); setPrName(""); setPrAnonymous(false);
        setPrayerBanner("Your prayer petition has been pinned to the Spiritual Wall. Believers are interceding with you!");
        fetchPrayers();
      } else {
        setPrayerBanner("Failed to register. Please check input fields.");
      }
    } catch (err) {
      setPrayerBanner("Network error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleTouchAmen = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const res = await fetch(`/api/prayers/${id}/amen`, { method: "POST" });
      if (res.ok) fetchPrayers();
    } catch (err) { console.error(err); }
  };

  const handleSimulatedUpload = () => {
    setUploading(true);
    setUploadProgress(10);
    const interval = setInterval(() => {
      setUploadProgress((prev) => {
        if (prev >= 100) { clearInterval(interval); setUploading(false); return 100; }
        return prev + 30;
      });
    }, 400);
  };

  const handleTestimonySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!testName || !testTitle || !testContent) return;
    setLoading(true); setTestError(""); setTestSuccess(false);
    try {
      const res = await fetch("/api/testimonies", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: testName, title: testTitle, content: testContent })
      });
      if (res.ok) {
        setTestName(""); setTestTitle(""); setTestContent(""); setTestSuccess(true);
        setUploadProgress(0); fetchTestimonies();
      } else {
        setTestError("Failed to publish testimony. Please ensure all fields are filled.");
      }
    } catch (err) { setTestError("Network error."); } finally { setLoading(false); }
  };

  const handleLikeTestimony = async (id: string) => {
    try {
      const res = await fetch(`/api/testimonies/${id}/like`, { method: "POST" });
      if (res.ok) fetchTestimonies();
    } catch (e) { console.error(e); }
  };

  const handleVolunteerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!volName || !volEmail) return;
    setVolSuccess(true); setVolName(""); setVolEmail(""); setVolIntro("");
  };

  const handleSendDiscussionReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDiscText.trim()) return;
    const now = new Date();
    setDiscussions((prev) => ({
      ...prev,
      [selectedGroup]: [...(prev[selectedGroup] || []), {
        author: "You (Partner)", role: "Aflame Member",
        text: newDiscText, date: "Just now", likes: 0
      }]
    }));
    setNewDiscText("");
  };

  const subTabs = [
    { id: "prayer", label: "Prayer Wall", icon: Flame },
    { id: "testimony", label: "Testimonies", icon: Sparkles },
    { id: "discussion", label: "Discussion Circles", icon: MessageSquare },
    { id: "volunteer", label: "Volunteer Matrix", icon: Users },
  ] as const;

  const discussionGroups = [
    { id: "marriage", label: "Marriage & Raising Champions", emoji: "💍" },
    { id: "altars", label: "Prayer Chains & Intercession", emoji: "🔥" },
    { id: "purpose", label: "Purpose & Destiny", emoji: "✨" },
  ];

  return (
    <div className="min-h-screen py-8 sm:py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8" id="community-hub-root">

      {/* Ambient Orbs */}
      <div className="orb-amber w-80 h-80 -top-10 right-0 opacity-40" />
      <div className="orb-rose w-72 h-72 bottom-20 -left-20 opacity-30" />

      {/* Hero Header */}
      <div className="relative text-center space-y-4 max-w-2xl mx-auto mb-10">
        <span className="inline-flex items-center space-x-2 rounded-full bg-gradient-to-r from-orange-500/15 to-amber-500/15 border border-orange-500/25 px-4 py-1.5 text-xs font-bold text-orange-400 tracking-widest uppercase">
          <Users className="h-3.5 w-3.5" />
          <span>Believers Fellowship & Altar Wall</span>
        </span>
        <h2 className="text-4xl sm:text-5xl font-black tracking-tight text-white font-serif leading-tight">
          Community <span className="gradient-text-flame">Engagement Hub</span>
        </h2>
        <p className="text-slate-400 text-base leading-relaxed">
          Submit prayer petitions, share testimonies, join discussions, and volunteer for kingdom assignments — all in one sacred space.
        </p>
      </div>

      {/* Tab Navigation */}
      <div className="flex justify-center mb-10">
        <div className="glass-panel rounded-2xl p-1.5 flex space-x-1">
          {subTabs.map((sub) => {
            const Icon = sub.icon;
            const active = activeSubTab === sub.id;
            return (
              <button
                key={sub.id}
                onClick={() => setActiveSubTab(sub.id)}
                className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                  active
                    ? "bg-gradient-to-r from-orange-600 to-rose-600 text-white shadow-lg shadow-orange-900/30"
                    : "text-slate-400 hover:text-slate-200 hover:bg-white/5"
                }`}
                id={`community-tab-${sub.id}`}
              >
                <Icon className={`h-3.5 w-3.5 ${active ? "text-white" : ""}`} />
                <span className="hidden sm:inline">{sub.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* === PRAYER WALL === */}
      {activeSubTab === "prayer" && (
        <div className="space-y-8 animate-fadeIn" id="subtab-prayer-wall">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

            {/* Petition Form */}
            <div className="lg:col-span-5 glass-panel-glow rounded-3xl p-6 space-y-5">
              <div className="space-y-1.5">
                <h3 className="text-xl font-bold text-white font-sans flex items-center space-x-2">
                  <Flame className="h-5 w-5 text-orange-500 animate-pulse shrink-0" />
                  <span>Altar Prayer Petition</span>
                </h3>
                <p className="text-xs text-slate-500">State your heart request. Our intercession team and community believers stand in agreement with you.</p>
              </div>

              {prayerBanner && (
                <div className={`rounded-xl p-4 text-xs flex items-start space-x-2 ${
                  prayerBanner.includes("Failed") || prayerBanner.includes("Network")
                    ? "bg-red-500/10 border border-red-500/20 text-red-400"
                    : "bg-orange-500/10 border border-orange-500/20 text-orange-300"
                }`}>
                  <Sparkles className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{prayerBanner}</span>
                </div>
              )}

              <form onSubmit={handlePrayerSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-mono uppercase tracking-widest text-slate-500">Your Name</label>
                    <input
                      type="text"
                      disabled={prAnonymous}
                      placeholder={prAnonymous ? "Anonymous" : "Sister Mercy"}
                      value={prName}
                      onChange={(e) => setPrName(e.target.value)}
                      className="w-full rounded-xl border border-white/10 bg-black/30 py-2.5 px-3.5 text-xs text-white placeholder-white/20 input-glow disabled:opacity-40 transition-all"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-mono uppercase tracking-widest text-slate-500">Category</label>
                    <select
                      value={prCategory}
                      onChange={(e) => setPrCategory(e.target.value)}
                      className="w-full rounded-xl border border-white/10 bg-black/30 py-2.5 px-3 text-xs text-white input-glow transition-all"
                    >
                      <option value="Revival">Revival Fire</option>
                      <option value="Prayer">Prayer & Altar</option>
                      <option value="Marriage & Family">Marriage & Family</option>
                      <option value="Leadership">Leadership</option>
                      <option value="Purpose & Destiny">Purpose & Destiny</option>
                      <option value="Health & Healing">Health & Healing</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono uppercase tracking-widest text-slate-500">Your Petition *</label>
                  <textarea
                    required
                    rows={4}
                    placeholder="Describe your request so believers worldwide can agree with you in the spirit..."
                    value={prRequest}
                    onChange={(e) => setPrRequest(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-black/30 py-2.5 px-3.5 text-xs text-white placeholder-white/20 input-glow resize-none transition-all"
                  />
                </div>

                <label className="flex items-center space-x-2.5 cursor-pointer group">
                  <input
                    type="checkbox"
                    id="chk-anonymous"
                    checked={prAnonymous}
                    onChange={(e) => setPrAnonymous(e.target.checked)}
                    className="rounded border-white/20 bg-black/30 text-orange-500 focus:ring-orange-500/30 h-4 w-4"
                  />
                  <span className="text-xs text-slate-400 group-hover:text-slate-300 transition-colors select-none">Keep petition private & anonymous</span>
                </label>

                <button
                  type="submit"
                  disabled={loading}
                  className="glow-btn w-full flex items-center justify-center space-x-2 rounded-2xl bg-gradient-to-r from-orange-600 to-rose-600 py-3 text-xs font-black text-white shadow-lg cursor-pointer disabled:opacity-50 transition-all"
                >
                  {loading ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Flame className="h-4 w-4" />}
                  <span>{loading ? "Pinning petition..." : "Anoint & Pin to Prayer Wall"}</span>
                </button>
              </form>
            </div>

            {/* Prayer Wall */}
            <div className="lg:col-span-7 space-y-4">
              <div className="flex items-center justify-between px-1">
                <p className="text-xs font-mono uppercase tracking-widest text-slate-500">Global Intercession Wall</p>
                <span className="text-[10px] font-mono text-slate-600">{prayers.length} petitions</span>
              </div>

              <div className="space-y-3 max-h-[520px] overflow-y-auto pr-1" id="intercession-wall-list">
                {prayers.length === 0 ? (
                  <div className="text-center py-16 border border-dashed border-white/5 rounded-2xl space-y-3">
                    <Flame className="h-10 w-10 mx-auto text-orange-500/30 animate-pulse" />
                    <p className="text-sm text-slate-500">The altar awaits your first petition.</p>
                  </div>
                ) : (
                  prayers.map((p) => (
                    <div
                      key={p.id}
                      className="glass-card rounded-2xl p-5 space-y-3 relative group"
                      id={`prayer-wall-post-${p.id}`}
                    >
                      <span className={`absolute right-4 top-4 text-[9px] font-black font-mono tracking-widest uppercase px-2 py-0.5 rounded-full ${
                        p.isPrayedFor
                          ? "bg-emerald-500/15 border border-emerald-500/20 text-emerald-400"
                          : "bg-amber-500/10 border border-amber-500/20 text-amber-500"
                      }`}>
                        {p.isPrayedFor ? "✓ Prayed For" : "Interceding"}
                      </span>

                      <div className="space-y-2">
                        <div className="flex items-center space-x-2 text-xs text-orange-400 font-bold font-mono uppercase">
                          <Flame className="h-3.5 w-3.5 text-orange-500" />
                          <span>{p.category}</span>
                        </div>
                        <p className="text-sm text-slate-200 leading-relaxed font-sans pr-20">{p.request}</p>
                      </div>

                      <div className="flex items-center justify-between pt-3 border-t border-white/5 text-xs">
                        <span className="text-slate-500 font-semibold">— {p.name}</span>
                        <button
                          onClick={(e) => handleTouchAmen(p.id, e)}
                          className="flex items-center space-x-1.5 rounded-full bg-orange-500/5 hover:bg-orange-500/15 px-3.5 py-1.5 border border-orange-500/20 text-orange-400 transition-all"
                        >
                          <Users className="h-3.5 w-3.5 shrink-0" />
                          <span>Amen ({p.amens})</span>
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* === TESTIMONIES === */}
      {activeSubTab === "testimony" && (
        <div className="space-y-8 animate-fadeIn" id="subtab-testimony-board">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

            {/* Testimony Form */}
            <div className="lg:col-span-5 glass-panel-glow rounded-3xl p-6 space-y-5">
              <div className="space-y-1.5">
                <h3 className="text-xl font-bold text-white font-sans flex items-center space-x-2">
                  <Megaphone className="h-5 w-5 text-orange-500 shrink-0" />
                  <span>Share Your Testimony</span>
                </h3>
                <p className="text-xs text-slate-500">Your story is someone else's miracle map. Declare what God has done!</p>
              </div>

              {testSuccess && (
                <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/20 p-4 text-xs text-emerald-400 flex items-center space-x-2">
                  <Check className="h-4 w-4 shrink-0" />
                  <span>Your testimony has been published! The community is celebrating with you.</span>
                </div>
              )}
              {testError && (
                <div className="rounded-xl bg-red-500/10 border border-red-500/20 p-3 text-xs text-red-400 flex items-start space-x-1.5">
                  <ShieldAlert className="h-4 w-4 shrink-0" />
                  <span>{testError}</span>
                </div>
              )}

              <form onSubmit={handleTestimonySubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono uppercase tracking-widest text-slate-500">Your Full Name *</label>
                  <input
                    type="text" required placeholder="e.g. Chioma Ndukwe"
                    value={testName} onChange={(e) => setTestName(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-black/30 py-2.5 px-3.5 text-xs text-white placeholder-white/20 input-glow transition-all"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono uppercase tracking-widest text-slate-500">Testimony Heading *</label>
                  <input
                    type="text" required placeholder="e.g. Miraculous Healing from Cancer"
                    value={testTitle} onChange={(e) => setTestTitle(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-black/30 py-2.5 px-3.5 text-xs text-white placeholder-white/20 input-glow transition-all"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono uppercase tracking-widest text-slate-500">What did God do for you? *</label>
                  <textarea
                    required rows={4}
                    placeholder="Be specific — pinpoint the healing, provision, restoration, or breakthrough..."
                    value={testContent} onChange={(e) => setTestContent(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-black/30 py-2.5 px-3.5 text-xs text-white placeholder-white/20 input-glow resize-none transition-all"
                  />
                </div>

                {/* Upload area */}
                <div className="space-y-2">
                  <label className="text-[10px] font-mono uppercase tracking-widest text-slate-500">Attach Document (Optional)</label>
                  <div
                    onClick={handleSimulatedUpload}
                    className={`rounded-xl border-2 border-dashed p-4 text-center cursor-pointer transition-all ${
                      uploadProgress === 100
                        ? "border-emerald-500/40 bg-emerald-500/5"
                        : "border-white/10 hover:border-orange-500/30 bg-white/2"
                    }`}
                  >
                    {uploadProgress === 100 ? (
                      <div className="flex items-center justify-center space-x-2 text-emerald-400 text-xs">
                        <Check className="h-4 w-4" />
                        <span>AnswerDoc_radiology.pdf uploaded!</span>
                      </div>
                    ) : uploading ? (
                      <div className="space-y-2">
                        <RefreshCw className="h-5 w-5 mx-auto text-orange-400 animate-spin" />
                        <div className="h-1 bg-white/10 rounded-full overflow-hidden">
                          <div className="h-full bg-orange-500 rounded-full transition-all" style={{ width: `${uploadProgress}%` }} />
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-1">
                        <Upload className="h-5 w-5 mx-auto text-slate-500" />
                        <p className="text-xs text-slate-500">Click to attach PDF or JPEG document</p>
                      </div>
                    )}
                  </div>
                </div>

                <button
                  type="submit" disabled={loading}
                  className="glow-btn w-full flex items-center justify-center space-x-2 rounded-2xl bg-gradient-to-r from-orange-600 to-rose-600 py-3 text-xs font-black text-white cursor-pointer disabled:opacity-50 transition-all"
                >
                  {loading ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                  <span>{loading ? "Publishing..." : "Publish Answered Prayer"}</span>
                </button>
              </form>
            </div>

            {/* Testimonies Board */}
            <div className="lg:col-span-7 space-y-4">
              <div className="flex items-center justify-between px-1">
                <p className="text-xs font-mono uppercase tracking-widest text-slate-500">Answered Prayer Board</p>
                <span className="text-[10px] font-mono text-slate-600">{testimonies.length} testimonies</span>
              </div>

              <div className="space-y-4 max-h-[520px] overflow-y-auto pr-1" id="testimonies-board-list">
                {testimonies.length === 0 ? (
                  <div className="text-center py-16 border border-dashed border-white/5 rounded-2xl space-y-3">
                    <Sparkles className="h-10 w-10 mx-auto text-orange-500/30 animate-pulse" />
                    <p className="text-sm text-slate-500">Be the first to share a testimony of God's goodness!</p>
                  </div>
                ) : (
                  testimonies.map((t) => (
                    <div
                      key={t.id}
                      className="glass-card rounded-2xl p-5 space-y-3"
                      id={`testimony-list-card-${t.id}`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-center space-x-1.5 text-xs text-orange-400 font-bold font-mono uppercase">
                          <Sparkles className="h-3.5 w-3.5 text-orange-500" />
                          <span>Answered Prayer</span>
                        </div>
                        <div className="flex">
                          {[...Array(5)].map((_, i) => <Star key={i} className="h-3 w-3 text-amber-400 fill-current" />)}
                        </div>
                      </div>

                      <div className="space-y-1">
                        <h4 className="text-base font-bold text-slate-100 font-serif">{t.title}</h4>
                        <p className="text-sm text-slate-300 leading-relaxed font-sans">{t.content}</p>
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-white/5 text-xs">
                        <div>
                          <span className="font-bold text-slate-400">— {t.name}</span>
                          <span className="text-slate-600 ml-2">{new Date(t.date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</span>
                        </div>
                        <button
                          onClick={() => handleLikeTestimony(t.id)}
                          className="flex items-center space-x-1.5 rounded-full px-3.5 py-1.5 border border-rose-500/20 bg-rose-500/5 hover:bg-rose-500/15 text-rose-400 transition-all"
                        >
                          <Heart className="h-3.5 w-3.5 fill-current shrink-0" />
                          <span>Selah ({t.likes})</span>
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* === DISCUSSION CIRCLES === */}
      {activeSubTab === "discussion" && (
        <div className="space-y-8 animate-fadeIn" id="subtab-discussion-circles">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

            {/* Group Selector */}
            <div className="lg:col-span-4 space-y-3">
              <p className="text-xs font-mono uppercase tracking-widest text-slate-500 px-1">Discussion Circles</p>
              <div className="flex flex-col space-y-2">
                {discussionGroups.map((grp) => {
                  const active = selectedGroup === grp.id;
                  const count = discussions[grp.id]?.length ?? 0;
                  return (
                    <button
                      key={grp.id}
                      onClick={() => setSelectedGroup(grp.id)}
                      className={`w-full flex items-center space-x-3 p-4 rounded-2xl text-left border transition-all cursor-pointer ${
                        active
                          ? "bg-gradient-to-r from-orange-900/30 to-transparent border-orange-500/30 text-white"
                          : "glass-card border-white/5 text-slate-400"
                      }`}
                      id={`discussion-group-${grp.id}`}
                    >
                      <span className="text-xl shrink-0">{grp.emoji}</span>
                      <div className="flex-1 min-w-0">
                        <p className={`text-sm font-bold truncate ${active ? "text-orange-300" : ""}`}>{grp.label}</p>
                        <p className="text-[10px] text-slate-600 font-mono">{count} posts</p>
                      </div>
                      <ChevronRight className={`h-4 w-4 shrink-0 transition-transform ${active ? "text-orange-400 translate-x-0.5" : "text-slate-700"}`} />
                    </button>
                  );
                })}
              </div>

              {/* Community stats */}
              <div className="glass-panel-warm rounded-2xl p-4 space-y-3 mt-2">
                <p className="text-xs font-mono uppercase tracking-widest text-slate-500">Community Online</p>
                <div className="flex items-center space-x-2">
                  <div className="flex -space-x-2">
                    {["E", "S", "D", "R", "C"].map((l, i) => (
                      <div key={i} className={`h-7 w-7 rounded-full bg-gradient-to-br border-2 border-[#0A0505] flex items-center justify-center text-[10px] font-black text-white ${
                        ["from-orange-400 to-rose-500", "from-amber-400 to-orange-500", "from-rose-400 to-pink-500", "from-orange-500 to-amber-400", "from-rose-500 to-orange-400"][i]
                      }`}>{l}</div>
                    ))}
                  </div>
                  <p className="text-xs text-slate-400"><span className="text-orange-400 font-bold">342</span> believers active now</p>
                </div>
              </div>
            </div>

            {/* Chat Panel */}
            <div className="lg:col-span-8 glass-panel-glow rounded-3xl overflow-hidden flex flex-col" style={{ minHeight: "500px" }}>
              <div className="px-6 py-4 border-b border-white/5 flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-bold text-white">
                    {discussionGroups.find(g => g.id === selectedGroup)?.emoji}{" "}
                    {discussionGroups.find(g => g.id === selectedGroup)?.label}
                  </h4>
                  <p className="text-[10px] text-slate-500 font-mono">{discussions[selectedGroup]?.length ?? 0} replies in this circle</p>
                </div>
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 animate-pulse" />
              </div>

              <div className="flex-1 overflow-y-auto p-5 space-y-4">
                {(discussions[selectedGroup] || []).map((msg, i) => {
                  const isMe = msg.author === "You (Partner)";
                  return (
                    <div key={i} className={`flex ${isMe ? "justify-end" : "justify-start"}`}>
                      <div className={`max-w-[80%] space-y-1 ${isMe ? "items-end" : "items-start"} flex flex-col`}>
                        <div className="flex items-center space-x-2">
                          {!isMe && (
                            <div className="h-6 w-6 rounded-full bg-gradient-to-br from-orange-400 to-rose-500 flex items-center justify-center text-[9px] font-black text-white shrink-0">
                              {msg.author[0]}
                            </div>
                          )}
                          <span className="text-[10px] text-orange-400 font-bold">{msg.author}</span>
                          <span className="text-[9px] text-slate-600 font-mono">{msg.role}</span>
                          <span className="text-[9px] text-slate-600 font-mono">• {msg.date}</span>
                        </div>
                        <div className={`px-4 py-3 rounded-2xl text-xs leading-relaxed ${
                          isMe
                            ? "bg-gradient-to-r from-orange-600 to-rose-600 text-white rounded-tr-sm"
                            : "bg-white/5 border border-white/8 text-slate-200 rounded-tl-sm"
                        }`}>
                          {msg.text}
                        </div>
                      </div>
                    </div>
                  );
                })}
                <div ref={chatEndRef} />
              </div>

              <form onSubmit={handleSendDiscussionReply} className="border-t border-white/5 p-4 flex space-x-2">
                <input
                  type="text" required
                  placeholder="Share wisdom, ask questions, or encourage..."
                  value={newDiscText}
                  onChange={(e) => setNewDiscText(e.target.value)}
                  className="flex-grow rounded-xl border border-white/10 bg-black/30 px-3.5 py-2.5 text-xs text-white placeholder-white/20 input-glow transition-all"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-gradient-to-r from-orange-600 to-rose-600 px-4 py-2.5 text-xs font-bold text-white cursor-pointer shadow-md hover:from-orange-500 hover:to-rose-500 transition-all"
                >
                  <Send className="h-4 w-4" />
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* === VOLUNTEER === */}
      {activeSubTab === "volunteer" && (
        <div className="max-w-2xl mx-auto animate-fadeIn" id="subtab-volunteer-form">
          {volSuccess ? (
            <div className="glass-panel-glow rounded-3xl p-10 text-center space-y-5 border border-emerald-500/20" id="volunteer-success-curtain">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500/20 to-emerald-400/10 border border-emerald-500/30">
                <Check className="h-8 w-8 text-emerald-400" />
              </div>
              <div className="space-y-2">
                <h4 className="text-2xl font-black text-white font-serif">Application Received!</h4>
                <p className="text-sm text-slate-400 leading-relaxed">
                  Thank you for yielding your hands to kingdom work. Our recruitment coordinator will reach out within <strong className="text-orange-400">48 hours</strong>.
                </p>
              </div>
              <div className="glass-panel-warm rounded-xl p-4 text-sm italic font-serif text-slate-300">
                "Whatever you do, work at it with all your heart, as working for the Lord." — Colossians 3:23
              </div>
              <button
                type="button"
                onClick={() => setVolSuccess(false)}
                className="text-sm text-orange-400 font-bold hover:text-orange-300 transition-colors"
              >
                Submit Another Application
              </button>
            </div>
          ) : (
            <div className="glass-panel-glow rounded-3xl p-8 space-y-6">
              <div className="text-center space-y-3">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-orange-500/10 border border-orange-500/20">
                  <Users className="h-7 w-7 text-orange-400 animate-pulse" />
                </div>
                <h3 className="text-2xl font-black text-white font-serif">Global Volunteer Matrix</h3>
                <p className="text-sm text-slate-400 leading-relaxed">
                  Join our kingdom workforce — from intercession teams to media translation and event logistics.
                </p>
              </div>

              {/* Team highlight cards */}
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: "Intercession", icon: "🔥", count: "142 volunteers" },
                  { label: "Media & Translation", icon: "📡", count: "89 volunteers" },
                  { label: "Technical Streaming", icon: "💻", count: "56 volunteers" },
                  { label: "Event Logistics", icon: "🎪", count: "203 volunteers" },
                ].map((team, i) => (
                  <div key={i} className="glass-card rounded-xl p-3 text-center space-y-1">
                    <span className="text-xl">{team.icon}</span>
                    <p className="text-xs font-bold text-slate-300">{team.label}</p>
                    <p className="text-[10px] text-slate-600 font-mono">{team.count}</p>
                  </div>
                ))}
              </div>

              <form onSubmit={handleVolunteerSubmit} className="space-y-4 text-left">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-mono uppercase tracking-widest text-slate-500">Full Name *</label>
                    <input
                      type="text" required placeholder="Sister Elizabeth Jane"
                      value={volName} onChange={(e) => setVolName(e.target.value)}
                      className="w-full rounded-xl border border-white/10 bg-black/30 py-2.5 px-3.5 text-xs text-white placeholder-white/20 input-glow transition-all"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-mono uppercase tracking-widest text-slate-500">Email Address *</label>
                    <input
                      type="email" required placeholder="elizabeth@example.com"
                      value={volEmail} onChange={(e) => setVolEmail(e.target.value)}
                      className="w-full rounded-xl border border-white/10 bg-black/30 py-2.5 px-3.5 text-xs text-white placeholder-white/20 input-glow transition-all"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono uppercase tracking-widest text-slate-500">Department of Interest</label>
                  <select
                    value={volTeam} onChange={(e) => setVolTeam(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-black/30 py-2.5 px-3.5 text-xs text-white input-glow transition-all"
                  >
                    <option value="Intercession">🔥 Prayer & Intercession</option>
                    <option value="Media & Translation">📡 Media, Content & Translation</option>
                    <option value="Technical & Stream">💻 Technical Network Streaming</option>
                    <option value="Ushers / Logistics">🎪 Conference Ushers & Logistics</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono uppercase tracking-widest text-slate-500">Motivation & Skills (Optional)</label>
                  <textarea
                    rows={3}
                    placeholder="Tell us about your heart and any relevant experience..."
                    value={volIntro} onChange={(e) => setVolIntro(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-black/30 py-2.5 px-3.5 text-xs text-white placeholder-white/20 input-glow resize-none transition-all"
                  />
                </div>

                <button
                  type="submit"
                  className="glow-btn w-full flex items-center justify-center space-x-2 rounded-2xl bg-gradient-to-r from-orange-600 to-rose-600 py-4 text-sm font-black text-white shadow-xl cursor-pointer transition-all"
                >
                  <Check className="h-5 w-5" />
                  <span>Submit Volunteer Registration</span>
                </button>
              </form>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
