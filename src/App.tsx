import React, { useState } from "react";
import { TabType } from "./types";
import Header from "./components/Header";
import Footer from "./components/Footer";
import Home from "./components/Home";
import WatchTV from "./components/WatchTV";
import Ministers from "./components/Ministers";
import Events from "./components/Events";
import BlogResources from "./components/BlogResources";
import CommunityHub from "./components/CommunityHub";
import PartnerGive from "./components/PartnerGive";
import AboutUs from "./components/AboutUs";
import AdminDashboard from "./components/AdminDashboard";
import { Mail, Phone, MapPin, Send, Check, Sparkles, RefreshCw, Compass } from "lucide-react";

export default function App() {
  const [activeTab, setActiveTab] = useState<TabType>("home");

  // Contact form submission state
  const [conName, setConName] = useState("");
  const [conEmail, setConEmail] = useState("");
  const [conSubject, setConSubject] = useState("");
  const [conMsg, setConMsg] = useState("");
  const [conSubmitting, setConSubmitting] = useState(false);
  const [conBanner, setConBanner] = useState("");

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!conEmail || !conMsg) return;

    setConSubmitting(true);
    setConBanner("");
    setTimeout(() => {
      setConSubmitting(false);
      setConName("");
      setConEmail("");
      setConSubject("");
      setConMsg("");
      setConBanner("Thank you! your inquiry has been successfully routed to the executive directors. Prepare to be answered.");
    }, 1200);
  };

  // Rendering active tab
  const renderActiveScreen = () => {
    switch (activeTab) {
      case "home":
        return <Home onNavigate={(tab) => setActiveTab(tab as TabType)} />;
      case "about":
        return <AboutUs />;
      case "watch":
        return <WatchTV />;
      case "ministers":
        return <Ministers />;
      case "events":
        return <Events />;
      case "blog":
        return <BlogResources />;
      case "community":
        return <CommunityHub />;
      case "partner":
        return <PartnerGive />;
      case "admin":
        return <AdminDashboard />;
      case "contact":
        return (
          <div className="min-h-screen py-8 sm:py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 font-sans animate-fadeIn" id="contact-screen-view">

            {/* Ambient orbs */}
            <div className="orb-amber w-96 h-96 top-0 -right-32 opacity-30" />
            <div className="orb-rose w-72 h-72 bottom-20 -left-20 opacity-25" />

            {/* Hero Header */}
            <div className="text-center space-y-5 max-w-3xl mx-auto mb-14">
              <span className="inline-flex items-center space-x-2 rounded-full bg-gradient-to-r from-orange-500/15 to-amber-500/15 border border-orange-500/25 px-4 py-1.5 text-xs font-bold text-orange-400 tracking-widest uppercase">
                <Compass className="h-3.5 w-3.5" />
                <span>Contact Ministry Directors</span>
              </span>
              <h2 className="text-4xl sm:text-5xl font-black tracking-tight text-white font-serif leading-tight">
                Let Us <span className="gradient-text-flame">Connect</span>
              </h2>
              <p className="text-slate-400 text-base leading-relaxed max-w-xl mx-auto">
                Have television inquiries, translation partnership requests, or administrative questions? Our team is always ready to assist you.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-10 items-start max-w-5xl mx-auto">

              {/* Left: Contact info */}
              <div className="md:col-span-5 space-y-5">
                <div className="space-y-2">
                  <h3 className="text-xl font-black text-white font-serif">Global Administration HQ</h3>
                  <p className="text-xs text-slate-500 leading-relaxed">Reach our operators physically or digital-first via standard hotlines.</p>
                </div>

                <div className="space-y-3">
                  {[
                    { Icon: MapPin, title: "Lagos HQ Temple Office", lines: ["12, Altar of Revival Close, Ikeja Phase II", "Lagos State, Nigeria"] },
                    { Icon: Phone, title: "Telephone Support Hotlines", lines: ["+234 812 345 6789", "+1 (301) 555-5467 (USA Partner Support)"] },
                    { Icon: Mail, title: "Electronic Mail Directory", lines: ["info@womenaflame.tv", "partners@womenaflame.tv"] },
                  ].map(({ Icon, title, lines }, i) => (
                    <div key={i} className="glass-card rounded-2xl p-4 flex items-start space-x-4">
                      <div className="h-9 w-9 flex items-center justify-center rounded-xl bg-orange-500/10 border border-orange-500/20 shrink-0">
                        <Icon className="h-4.5 w-4.5 text-orange-400" />
                      </div>
                      <div className="space-y-0.5">
                        <h4 className="text-xs font-black text-slate-300">{title}</h4>
                        {lines.map((l, j) => <p key={j} className="text-xs text-slate-500">{l}</p>)}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Scripture */}
                <div className="glass-panel-warm rounded-2xl p-5 border border-orange-500/10">
                  <p className="text-sm italic font-serif text-slate-300 leading-relaxed">
                    "The Lord is near to all who call upon Him, to all who call upon Him in truth." — Psalm 145:18
                  </p>
                </div>
              </div>

              {/* Right: Contact Form */}
              <div className="md:col-span-7 glass-panel-glow rounded-3xl p-7 md:p-9 space-y-5">
                <div className="pb-4 border-b border-white/5">
                  <h3 className="text-lg font-black text-white font-sans flex items-center space-x-2">
                    <Send className="h-4.5 w-4.5 text-orange-500 shrink-0" />
                    <span>Submit Administrative Inquiry</span>
                  </h3>
                  <p className="text-xs text-slate-600 mt-1">We respond within 48 business hours.</p>
                </div>

                {conBanner && (
                  <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/20 p-4 text-xs text-emerald-400 flex items-start space-x-2">
                    <Check className="h-4 w-4 shrink-0" />
                    <span>{conBanner}</span>
                  </div>
                )}

                <form onSubmit={handleContactSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">Your Name</label>
                      <input
                        type="text" placeholder="Sister Deborah"
                        value={conName} onChange={(e) => setConName(e.target.value)}
                        className="w-full rounded-xl border border-white/10 bg-black/30 py-2.5 px-3.5 text-xs text-white placeholder-white/20 input-glow transition-all"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">Email Address *</label>
                      <input
                        type="email" required placeholder="deborah@example.com"
                        value={conEmail} onChange={(e) => setConEmail(e.target.value)}
                        className="w-full rounded-xl border border-white/10 bg-black/30 py-2.5 px-3.5 text-xs text-white placeholder-white/20 input-glow transition-all"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">Subject Heading</label>
                    <input
                      type="text" placeholder="e.g. Broadcast partnership query..."
                      value={conSubject} onChange={(e) => setConSubject(e.target.value)}
                      className="w-full rounded-xl border border-white/10 bg-black/30 py-2.5 px-3.5 text-xs text-white placeholder-white/20 input-glow transition-all"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">Inquiry Content *</label>
                    <textarea
                      required rows={4}
                      placeholder="Share your inquiries clearly and in detail..."
                      value={conMsg} onChange={(e) => setConMsg(e.target.value)}
                      className="w-full rounded-xl border border-white/10 bg-black/30 py-2.5 px-3.5 text-xs text-white placeholder-white/20 input-glow resize-none transition-all"
                    />
                  </div>

                  <button
                    type="submit" disabled={conSubmitting}
                    className="glow-btn w-full flex items-center justify-center space-x-2 rounded-2xl bg-gradient-to-r from-orange-600 to-rose-600 py-4 text-sm font-black text-white shadow-xl shadow-orange-900/30 cursor-pointer disabled:opacity-60 transition-all"
                    id="contact-submit-btn"
                  >
                    {conSubmitting ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                    <span>{conSubmitting ? "Routing message..." : "Send Administrative Message"}</span>
                  </button>
                </form>
              </div>
            </div>
          </div>
        );
      default:
        return <Home onNavigate={(tab) => setActiveTab(tab as TabType)} />;
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0505] text-white flex flex-col justify-between selection:bg-orange-600 selection:text-white relative overflow-hidden" id="women-aflame-app-shell">
      
      {/* Immersive Atmospheric Background Gradients */}
      <div className="absolute top-[-10%] right-[-10%] w-[500px] h-[500px] bg-amber-600/15 rounded-full blur-[120px] pointer-events-none z-0"></div>
      <div className="absolute bottom-[-10%] left-[-10%] w-[400px] h-[400px] bg-red-900/15 rounded-full blur-[100px] pointer-events-none z-0"></div>

      {/* 1. STICKY RESPONSIVE HEADER */}
      <div className="relative z-20">
        <Header activeTab={activeTab} setActiveTab={setActiveTab} />
      </div>

      {/* 2. CHOSEN MAIN VIEWPORT */}
      <main className="flex-grow relative z-10">
        {renderActiveScreen()}
      </main>

      {/* 3. MULTI COLUMN FOOTER PANEL */}
      <div className="relative z-20">
        <Footer setActiveTab={setActiveTab} />
      </div>

    </div>
  );
}
