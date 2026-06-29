import React, { useState, useEffect } from "react";
import {
  Settings, Flame, BookOpen, Heart, Trash, Check, BarChart3,
  Calendar, Mail, Shield, RefreshCw, Megaphone, Users, TrendingUp,
  Plus, X, ChevronRight, Video, AlertTriangle, Sparkles, Globe
} from "lucide-react";

export default function AdminDashboard() {
  const [activeManagerRole, setActiveManagerRole] = useState<"Super Admin" | "Content Manager" | "Moderator">("Super Admin");
  const [data, setData] = useState<any | null>(null);
  const [loading, setLoading] = useState(false);
  const [activePane, setActivePane] = useState<"analytics" | "prayers" | "testimonies" | "subscribers" | "registrations">("analytics");

  // Sermon upload form
  const [showAddSermonForm, setShowAddSermonForm] = useState(false);
  const [newSermonTitle, setNewSermonTitle] = useState("");
  const [newSermonMinister, setNewSermonMinister] = useState("");
  const [newSermonCategory, setNewSermonCategory] = useState("Revival");
  const [newSermonYT, setNewSermonYT] = useState("");
  const [newSermonDesc, setNewSermonDesc] = useState("");
  const [sermonAdded, setSermonAdded] = useState(false);

  useEffect(() => {
    fetchDashboardDetails();
  }, []);

  const fetchDashboardDetails = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/dashboard");
      if (res.ok) setData(await res.json());
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const handleResolvePrayer = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/prayers/${id}/resolve`, { method: "POST" });
      if (res.ok) fetchDashboardDetails();
    } catch (e) { console.error(e); }
  };

  const handleDeleteTestimony = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/testimonies/${id}`, { method: "DELETE" });
      if (res.ok) fetchDashboardDetails();
    } catch (e) { console.error(e); }
  };

  const handleCreateSimulatedSermon = (e: React.FormEvent) => {
    e.preventDefault();
    setSermonAdded(true);
    setTimeout(() => {
      setShowAddSermonForm(false);
      setSermonAdded(false);
      setNewSermonTitle(""); setNewSermonMinister(""); setNewSermonDesc(""); setNewSermonYT("");
    }, 2500);
  };

  if (loading || !data) {
    return (
      <div className="flex flex-col h-96 items-center justify-center space-y-4">
        <RefreshCw className="h-10 w-10 text-orange-500 animate-spin" />
        <p className="text-sm text-slate-500 animate-pulse">Loading admin console...</p>
      </div>
    );
  }

  const stats = data.stats;
  const lists = data.lists;

  const panes = [
    { id: "analytics", label: "Financial Seeds", icon: BarChart3, count: lists.donations.length },
    { id: "prayers", label: "Intercession Wall", icon: Flame, count: stats.prayerRequests },
    { id: "testimonies", label: "Testimonies Pool", icon: Megaphone, count: lists.testimonies.length },
    { id: "subscribers", label: "Subscriber Registry", icon: Mail, count: stats.newsletterCount },
    { id: "registrations", label: "Event Log Bookings", icon: Calendar, count: stats.registrations },
  ] as const;

  return (
    <div className="min-h-screen py-8 sm:py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 font-sans" id="admin-dashboard-node">

      {/* Ambient orbs */}
      <div className="orb-amber w-96 h-96 top-0 -right-32 opacity-20" />
      <div className="orb-rose w-72 h-72 bottom-20 -left-20 opacity-15" />

      {/* Header + Role Switcher */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
        <div className="space-y-2">
          <div className="flex items-center space-x-2">
            <div className="h-8 w-8 flex items-center justify-center rounded-xl bg-amber-500/10 border border-amber-500/25">
              <Shield className="h-4 w-4 text-amber-400" />
            </div>
            <span className="text-[10px] font-black font-mono text-amber-400 tracking-widest uppercase">Admin Operations Console</span>
          </div>
          <h2 className="text-3xl font-black text-white font-serif">Women Aflame <span className="gradient-text-flame">Command Center</span></h2>
          <p className="text-xs text-slate-500">Coordinate newsletter signups, intercession altars, financial seeds, and event bookings.</p>
        </div>

        {/* Role Switcher */}
        <div className="flex items-center space-x-1 p-1.5 glass-panel rounded-2xl">
          {(["Super Admin", "Content Manager", "Moderator"] as const).map((role) => (
            <button
              key={role}
              onClick={() => setActiveManagerRole(role)}
              className={`px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeManagerRole === role
                  ? "bg-gradient-to-r from-orange-600 to-rose-600 text-white shadow-md"
                  : "text-slate-400 hover:text-white hover:bg-white/5"
              }`}
            >
              {role}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Stat Tiles */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8" id="analytics-grid-piles">
        {[
          { label: "Active Sermons", val: stats.totalVideos, desc: "Archived teachings", color: "text-orange-400", icon: Video, trend: "+3" },
          { label: "Prayer Petitions", val: stats.prayerRequests, desc: `${stats.unresolvedPrayers} await intercession`, color: "text-amber-400", icon: Flame, trend: `+${stats.unresolvedPrayers}` },
          { label: "Subscribers", val: stats.newsletterCount, desc: "Weekly devotionals", color: "text-cyan-400", icon: Mail, trend: "+12" },
          { label: "Reservations", val: stats.registrations, desc: "Conference bookings", color: "text-emerald-400", icon: Calendar, trend: "+5" }
        ].map((tile, i) => {
          const Icon = tile.icon;
          return (
            <div key={i} className="glass-card rounded-2xl p-5 space-y-3 group">
              <div className="flex items-center justify-between">
                <div className="h-9 w-9 flex items-center justify-center rounded-xl bg-white/5 border border-white/8">
                  <Icon className={`h-4.5 w-4.5 ${tile.color}`} />
                </div>
                <span className="text-[10px] font-black font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full">
                  {tile.trend}
                </span>
              </div>
              <div>
                <div className={`text-2xl font-black ${tile.color}`}>{tile.val}</div>
                <div className="text-[10px] font-mono uppercase tracking-wider text-slate-600 mt-0.5">{tile.label}</div>
                <div className="text-[10px] text-slate-600 mt-0.5">{tile.desc}</div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Sermon CTA (visible to Super Admin & Content Manager) */}
      {(activeManagerRole === "Super Admin" || activeManagerRole === "Content Manager") && (
        <div className="mb-6">
          {!showAddSermonForm ? (
            <button
              onClick={() => setShowAddSermonForm(true)}
              className="glow-btn flex items-center space-x-2 rounded-2xl bg-gradient-to-r from-orange-600 to-rose-600 px-5 py-3 text-xs font-black text-white shadow-lg transition-all cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>Add New Sermon to Archive</span>
            </button>
          ) : (
            <div className="glass-panel-glow rounded-3xl p-6 space-y-5 max-w-xl">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-black text-white">New Sermon Upload</h4>
                <button onClick={() => setShowAddSermonForm(false)} className="h-7 w-7 flex items-center justify-center rounded-full bg-black/30 border border-white/10 text-slate-400 hover:text-white transition-all">
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>

              {sermonAdded ? (
                <div className="flex items-center space-x-3 text-emerald-400 py-3">
                  <Check className="h-5 w-5" />
                  <span className="text-sm font-bold">Sermon successfully seeded to archive!</span>
                </div>
              ) : (
                <form onSubmit={handleCreateSimulatedSermon} className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input type="text" required placeholder="Sermon Title" value={newSermonTitle} onChange={e => setNewSermonTitle(e.target.value)}
                      className="w-full rounded-xl border border-white/10 bg-black/30 py-2.5 px-3.5 text-xs text-white placeholder-white/25 input-glow transition-all" />
                    <input type="text" required placeholder="Minister Name" value={newSermonMinister} onChange={e => setNewSermonMinister(e.target.value)}
                      className="w-full rounded-xl border border-white/10 bg-black/30 py-2.5 px-3.5 text-xs text-white placeholder-white/25 input-glow transition-all" />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <select value={newSermonCategory} onChange={e => setNewSermonCategory(e.target.value)}
                      className="w-full rounded-xl border border-white/10 bg-black/30 py-2.5 px-3.5 text-xs text-white input-glow transition-all">
                      {["Revival", "Prayer", "Marriage & Family", "Leadership", "Purpose & Destiny", "Women in Ministry"].map(c => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                    <input type="text" required placeholder="YouTube Video ID" value={newSermonYT} onChange={e => setNewSermonYT(e.target.value)}
                      className="w-full rounded-xl border border-white/10 bg-black/30 py-2.5 px-3.5 text-xs text-white placeholder-white/25 input-glow transition-all" />
                  </div>
                  <textarea rows={2} placeholder="Short description..." value={newSermonDesc} onChange={e => setNewSermonDesc(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-black/30 py-2.5 px-3.5 text-xs text-white placeholder-white/25 input-glow resize-none transition-all" />
                  <button type="submit"
                    className="glow-btn w-full flex items-center justify-center space-x-2 rounded-2xl bg-gradient-to-r from-orange-600 to-rose-600 py-3 text-xs font-black text-white shadow-lg cursor-pointer transition-all">
                    <Sparkles className="h-4 w-4" />
                    <span>Seed to Archive</span>
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      )}

      {/* Main workspace: Sidebar + pane */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-7 items-start">

        {/* Left Nav */}
        <div className="md:col-span-3 space-y-2">
          <p className="text-[10px] font-mono uppercase tracking-widest text-slate-600 px-1">Navigation Rail</p>
          {panes.map((pane) => {
            const Icon = pane.icon;
            const active = activePane === pane.id;
            return (
              <button
                key={pane.id}
                onClick={() => setActivePane(pane.id)}
                className={`w-full flex items-center space-x-3 p-3.5 rounded-2xl text-xs font-bold text-left border transition-all cursor-pointer group ${
                  active
                    ? "glass-panel-warm border-orange-500/30 text-orange-300"
                    : "glass-card border-white/5 text-slate-400 hover:text-slate-200"
                }`}
              >
                <div className={`h-8 w-8 flex items-center justify-center rounded-lg shrink-0 ${active ? "bg-orange-500/15 border border-orange-500/25" : "bg-white/4 border border-white/8"}`}>
                  <Icon className={`h-4 w-4 ${active ? "text-orange-400" : "text-slate-500 group-hover:text-slate-300"}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <span className="block truncate">{pane.label}</span>
                </div>
                <span className={`shrink-0 text-[10px] font-black font-mono px-2 py-0.5 rounded-full ${active ? "bg-orange-500/20 text-orange-400" : "bg-white/5 text-slate-600"}`}>
                  {pane.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Right Workspace Pane */}
        <div className="md:col-span-9 glass-panel-glow rounded-3xl overflow-hidden">
          {/* Pane Header */}
          <div className="px-6 py-4 border-b border-white/5 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-black text-white uppercase tracking-wider">
                {panes.find(p => p.id === activePane)?.label}
              </h3>
              <p className="text-[10px] text-slate-600 font-mono mt-0.5">
                {panes.find(p => p.id === activePane)?.count} records
              </p>
            </div>
            <div className="flex items-center space-x-2">
              <span className={`text-[10px] font-black font-mono tracking-widest px-2.5 py-1 rounded-full border ${
                activeManagerRole === "Super Admin"
                  ? "bg-amber-500/10 border-amber-500/20 text-amber-400"
                  : activeManagerRole === "Content Manager"
                  ? "bg-blue-500/10 border-blue-500/20 text-blue-400"
                  : "bg-slate-500/10 border-slate-500/20 text-slate-400"
              }`}>
                {activeManagerRole}
              </span>
            </div>
          </div>

          <div className="p-6">

            {/* A. FINANCIAL SEEDS */}
            {activePane === "analytics" && (
              <div className="space-y-5" id="pane-financial-analytics">
                {/* Summary totals */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="glass-card rounded-2xl p-4 space-y-1">
                    <span className="text-[10px] text-slate-600 uppercase font-mono tracking-wider">Total Seeds (NGN)</span>
                    <div className="text-xl font-black text-orange-500">₦{stats.financials.totalNGN.toLocaleString()}</div>
                    <div className="flex items-center space-x-1 text-[10px] text-emerald-400">
                      <TrendingUp className="h-3 w-3" />
                      <span>+14% this month</span>
                    </div>
                  </div>
                  <div className="glass-card rounded-2xl p-4 space-y-1">
                    <span className="text-[10px] text-slate-600 uppercase font-mono tracking-wider">Total Seeds (USD)</span>
                    <div className="text-xl font-black text-emerald-400">${stats.financials.totalUSD.toLocaleString()}</div>
                    <div className="flex items-center space-x-1 text-[10px] text-emerald-400">
                      <Globe className="h-3 w-3" />
                      <span>International partners</span>
                    </div>
                  </div>
                </div>

                {/* Donations table */}
                <div className="overflow-x-auto">
                  <table className="w-full text-left font-mono text-xs">
                    <thead>
                      <tr className="border-b border-white/5 text-slate-600 uppercase text-[10px] tracking-widest">
                        <th className="py-3 pr-4">Partner</th>
                        <th className="py-3 pr-4">Cause</th>
                        <th className="py-3 pr-4">Gateway</th>
                        <th className="py-3 text-right">Amount</th>
                      </tr>
                    </thead>
                    <tbody>
                      {lists.donations.map((don: any) => (
                        <tr key={don.id} className="border-b border-white/5 hover:bg-white/3 transition-colors">
                          <td className="py-3 pr-4">
                            <span className="block font-bold font-sans text-slate-200">{don.name}</span>
                            <span className="text-[10px] text-slate-600">{don.email}</span>
                          </td>
                          <td className="py-3 pr-4 text-slate-400 max-w-[140px] truncate">{don.cause}</td>
                          <td className="py-3 pr-4 text-slate-500">{don.channel}</td>
                          <td className="py-3 text-right font-black text-orange-400">
                            {don.currency === "NGN" ? "₦" : "$"}{parseFloat(don.amount).toLocaleString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* B. PRAYER MODERATION */}
            {activePane === "prayers" && (
              <div className="space-y-4" id="pane-prayers-moderation">
                {lists.prayerRequests.map((pr: any) => (
                  <div key={pr.id} className="glass-card rounded-2xl p-5 flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0 space-y-2">
                      <div className="flex items-center space-x-2 text-[10px] font-mono uppercase font-black">
                        <Flame className="h-3.5 w-3.5 text-orange-500 shrink-0" />
                        <span className="text-orange-400">{pr.category}</span>
                        <span className="text-slate-600">•</span>
                        <span className="text-slate-500">{pr.name}</span>
                      </div>
                      <p className="text-xs text-slate-300 leading-relaxed">{pr.request}</p>
                    </div>

                    <div className="shrink-0">
                      {pr.isPrayedFor ? (
                        <span className="inline-flex items-center space-x-1 text-[10px] font-black font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-full">
                          <Check className="h-3 w-3" />
                          <span>Prayed For</span>
                        </span>
                      ) : (
                        <button
                          onClick={() => handleResolvePrayer(pr.id)}
                          className="rounded-xl bg-orange-600/15 border border-orange-500/30 hover:bg-orange-600 hover:border-transparent text-orange-400 hover:text-white px-3.5 py-2 text-[10px] font-black uppercase transition-all cursor-pointer"
                        >
                          Mark Prayed
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* C. TESTIMONY MODERATION */}
            {activePane === "testimonies" && (
              <div className="space-y-4" id="pane-testimonies-moderation">
                {lists.testimonies.map((test: any) => (
                  <div key={test.id} className="glass-card rounded-2xl p-5 flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0 space-y-2">
                      <div className="flex items-center space-x-2 text-[10px] font-mono">
                        <Sparkles className="h-3.5 w-3.5 text-orange-500 shrink-0" />
                        <span className="font-black text-orange-400">{test.title}</span>
                      </div>
                      <p className="text-xs text-slate-400 leading-relaxed line-clamp-2">{test.content}</p>
                      <span className="block text-[10px] text-slate-600 font-mono">By: {test.name}</span>
                    </div>

                    <button
                      onClick={() => handleDeleteTestimony(test.id)}
                      className="shrink-0 h-8 w-8 flex items-center justify-center rounded-xl bg-red-600/10 border border-red-500/20 text-red-400 hover:bg-red-600 hover:text-white hover:border-transparent transition-all cursor-pointer"
                      title="Remove testimony"
                    >
                      <Trash className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* D. NEWSLETTER SUBSCRIBERS */}
            {activePane === "subscribers" && (
              <div className="space-y-4" id="pane-newsletter-subscribers">
                <div className="overflow-x-auto">
                  <table className="w-full text-left font-mono text-xs">
                    <thead>
                      <tr className="border-b border-white/5 text-slate-600 uppercase text-[10px] tracking-widest">
                        <th className="py-3 pr-4">Email</th>
                        <th className="py-3 pr-4">Preferences</th>
                        <th className="py-3 text-right">Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {lists.newsletterSubscribers.map((sub: any, i: number) => (
                        <tr key={i} className="border-b border-white/5 hover:bg-white/3 transition-colors">
                          <td className="py-3 pr-4 font-bold font-sans text-slate-200">{sub.email}</td>
                          <td className="py-3 pr-4 text-slate-500 max-w-[200px] truncate">
                            {sub.preferences.join(", ")}
                          </td>
                          <td className="py-3 text-right text-slate-600">{new Date(sub.date).toLocaleDateString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* E. EVENT BOOKINGS */}
            {activePane === "registrations" && (
              <div className="space-y-4" id="pane-event-bookings">
                <div className="overflow-x-auto">
                  <table className="w-full text-left font-mono text-xs">
                    <thead>
                      <tr className="border-b border-white/5 text-slate-600 uppercase text-[10px] tracking-widest">
                        <th className="py-3 pr-4">Attendee</th>
                        <th className="py-3 pr-4">Conference</th>
                        <th className="py-3 text-right">Phone</th>
                      </tr>
                    </thead>
                    <tbody>
                      {lists.eventRegistrations.map((reg: any) => (
                        <tr key={reg.id} className="border-b border-white/5 hover:bg-white/3 transition-colors">
                          <td className="py-3 pr-4">
                            <span className="block font-bold font-sans text-slate-200">{reg.name}</span>
                            <span className="text-[10px] text-slate-600">{reg.email}</span>
                          </td>
                          <td className="py-3 pr-4 text-orange-400 font-semibold max-w-[180px] truncate">{reg.eventTitle}</td>
                          <td className="py-3 text-right text-slate-500 font-sans">{reg.phone || "—"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

          </div>
        </div>
      </div>
    </div>
  );
}
