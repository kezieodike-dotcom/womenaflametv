import React, { useState } from "react";
import { TabType } from "../types";
import { Flame, Send, Mail, Phone, MapPin, Youtube, Facebook, Instagram, Twitter, Check } from "lucide-react";

interface FooterProps {
  setActiveTab: (tab: TabType) => void;
}

export default function Footer({ setActiveTab }: FooterProps) {
  const [email, setEmail] = useState("");
  const [preferences, setPreferences] = useState<string[]>(["Devotionals", "Events"]);
  const [loading, setLoading] = useState(false);
  const [subscribed, setSubscribed] = useState(false);
  const [message, setMessage] = useState("");

  const handleCheckboxChange = (pref: string) => {
    if (preferences.includes(pref)) {
      setPreferences(preferences.filter((p) => p !== pref));
    } else {
      setPreferences([...preferences, pref]);
    }
  };

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setLoading(true);
    try {
      const response = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, preferences }),
      });
      const data = await response.json();
      if (response.ok) {
        setSubscribed(true);
        setMessage(data.message || "Thank you for subscribing!");
        setEmail("");
      } else {
        setMessage(data.error || "Subscription failed, please try again.");
      }
    } catch (err) {
      console.error(err);
      setMessage("An error occurred. Check your network.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <footer className="bg-[#0A0505]/40 backdrop-blur-md border-t border-white/5 text-white/70">
      
      {/* Upper Footer section */}
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          
          {/* Col 1: Brand Info */}
          <div className="lg:col-span-4 space-y-6">
            <div className="flex items-center space-x-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-linear-to-tr from-orange-600 to-amber-500 p-0.5">
                <Flame className="h-5 w-5 text-white animate-pulse" />
              </div>
              <h2 className="text-lg font-bold tracking-wider text-white">
                WOMEN <span className="text-orange-500 font-extrabold">AFLAME</span> TV
              </h2>
            </div>
            
            <p className="text-sm text-slate-400 leading-relaxed">
              We are a premium Christ-centered media platform dedicated to transforming lives through the power of the Gospel by amplifying the voices of anointed women leaders in ministry across the globe.
            </p>

            <div className="space-y-3 pt-2">
              <div className="flex items-center space-x-3 text-sm">
                <MapPin className="h-4.5 w-4.5 text-orange-500 shrink-0" />
                <span>House of Flame, 12 Broad Street, Lagos, Nigeria</span>
              </div>
              <div className="flex items-center space-x-3 text-sm">
                <Mail className="h-4.5 w-4.5 text-orange-500 shrink-0" />
                <a href="mailto:info@womenaflame.tv" className="hover:text-orange-400 transition-colors">
                  info@womenaflame.tv
                </a>
              </div>
              <div className="flex items-center space-x-3 text-sm">
                <Phone className="h-4.5 w-4.5 text-orange-500 shrink-0" />
                <span>+234 812 345 6789 / +1 (310) 900-5520</span>
              </div>
            </div>
          </div>

          {/* Col 2: Navigation Links */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-sm font-bold tracking-wider text-white uppercase border-b border-white/5 pb-2">Quick Links</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button onClick={() => setActiveTab("home")} className="hover:text-amber-400 transition-all text-left">
                  Home Spotlight
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab("about")} className="hover:text-amber-400 transition-all text-left">
                  Our Mission & Faith
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab("watch")} className="hover:text-amber-400 transition-all text-left">
                  Watch Sermons
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab("ministers")} className="hover:text-amber-400 transition-all text-left">
                  Anointed Ministers
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab("events")} className="hover:text-amber-400 transition-all text-left">
                  Conferences & Retreats
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab("blog")} className="hover:text-amber-400 transition-all text-left">
                  Daily Devotionals
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3: Community Nav */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-sm font-bold tracking-wider text-white uppercase border-b border-white/5 pb-2">Ministries</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button onClick={() => setActiveTab("community")} className="hover:text-amber-400 transition-all text-left">
                  Prayer Wall
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab("community")} className="hover:text-amber-400 transition-all text-left">
                  Share Your Testimony
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab("community")} className="hover:text-amber-400 transition-all text-left">
                  Discussion Groups
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab("partner")} className="hover:text-amber-400 transition-all text-left">
                  Global Seed Partners
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab("partner")} className="hover:text-amber-400 transition-all text-left">
                  Sponsorship Programs
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab("contact")} className="hover:text-amber-400 transition-all text-left">
                  Contact Support
                </button>
              </li>
            </ul>
          </div>

          {/* Col 4: Newsletter Box */}
          <div className="lg:col-span-4 space-y-4" id="footer-newsletter-section">
            <h3 className="text-sm font-bold tracking-wider text-white uppercase border-b border-white/5 pb-2">Newsletter Subscription</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Subscribe to receive weekly digital devotionals, event invites, and newly released teachings.
            </p>

            {subscribed ? (
              <div className="rounded-lg bg-emerald-500/10 border border-emerald-500/20 p-4 text-emerald-400 text-xs flex items-start space-x-2">
                <Check className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{message}</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="space-y-3.5">
                <div className="relative">
                  <input
                    type="email"
                    required
                    placeholder="Enter your email address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-white/5 py-2.5 pl-3.5 pr-12 text-xs text-white placeholder-white/30 focus:border-orange-500/50 focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={loading}
                    className="absolute right-1 top-1 flex h-8 w-8 items-center justify-center rounded-lg bg-orange-600 text-white hover:bg-orange-500 transition-all disabled:opacity-50"
                  >
                    <Send className="h-3.5 w-3.5" />
                  </button>
                </div>

                {/* Preference Pills */}
                <div className="space-y-1.5">
                  <p className="text-[10px] font-mono tracking-widest text-slate-500 uppercase">Subscribe Options</p>
                  <div className="flex flex-wrap gap-2">
                    {["Devotionals", "Events", "Alerts"].map((pref) => {
                      const active = preferences.includes(pref);
                      return (
                        <button
                          key={pref}
                          type="button"
                          onClick={() => handleCheckboxChange(pref)}
                          className={`px-2.5 py-1 text-[11px] font-medium rounded-full border transition-all ${
                            active
                              ? "bg-orange-500/15 border-orange-500/30 text-orange-400"
                              : "bg-transparent border-white/10 text-white/50"
                          }`}
                        >
                          {pref}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {message && <p className="text-xs text-rose-400">{message}</p>}
              </form>
            )}
          </div>

        </div>

        {/* Lower section */}
        <div className="mt-16 pt-8 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-6 text-xs text-white/40">
          <p>© 2026 Women Aflame TV Network. All rights reserved. Transforming Lives through Christ-Centered Media.</p>
          <div className="flex space-x-4">
            <a href="#" className="hover:text-slate-400 transition-colors"><Facebook className="h-4.5 w-4.5" /></a>
            <a href="#" className="hover:text-slate-400 transition-colors"><Instagram className="h-4.5 w-4.5" /></a>
            <a href="#" className="hover:text-slate-400 transition-colors"><Youtube className="h-4.5 w-4.5" /></a>
            <a href="#" className="hover:text-slate-400 transition-colors"><Twitter className="h-4.5 w-4.5" /></a>
          </div>
        </div>

      </div>
    </footer>
  );
}
