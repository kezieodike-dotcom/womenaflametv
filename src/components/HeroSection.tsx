import React, { useState, useEffect } from "react";
import { TabType } from "../types";
import { Play, Flame, Heart, Sparkles, MoveRight, ChevronLeft, ChevronRight, Activity } from "lucide-react";

interface HeroSectionProps {
  setActiveTab: (tab: TabType) => void;
}

const BISHOP_FUNKE_IMAGE = "/bishop-funke-felix-adejumo.jpg";

export default function HeroSection({ setActiveTab }: HeroSectionProps) {
  const [activeSlide, setActiveSlide] = useState(0);

  const slides = [
    {
      minister: "Pastor DDK (Debola Deji-Kurunmi)",
      title: "Anointing of Fire & Devoted Communion",
      role: "Strategic Kingdom Teacher & Mentor",
      cite: "Igniting revival, apostolic wisdom, and mental empowerment across female generations.",
      image: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=600"
    },
    {
      minister: "Bishop Funke Felix Adejumo",
      title: "Pillars of Dignity and Domestic Honor",
      role: "Global Conference Speaker & Philanthropist",
      cite: "Helping women locate their distinct priesthood in the household, building multigenerational structures.",
      image: BISHOP_FUNKE_IMAGE
    },
    {
      minister: "Apostle Stephanie Ike",
      title: "Unleashing the Boldness of the Calling",
      role: "Lead Pastor & Author",
      cite: "Equipping daughters of Zion to step fearlessly into apostolic mandates with divine authority.",
      image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=600"
    }
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % slides.length);
    }, 7000);
    return () => clearInterval(timer);
  }, []);

  return (
    <section className="relative overflow-hidden bg-slate-950 py-12 md:py-20 lg:py-24 border-b border-orange-500/5" id="homepage-hero-block">
      
      {/* Decorative Warm Backlighting Glow */}
      <div className="absolute top-1/4 left-1/2 -z-10 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-orange-600/10 blur-3xl" />
      <div className="absolute top-10 right-10 -z-10 h-60 w-60 rounded-full bg-rose-600/5 blur-3xl pointer-events-none" />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Left Block: Core Message Copy */}
          <div className="lg:col-span-7 space-y-8 text-left">
            
            {/* Live Streaming Indicator Tag */}
            <div className="inline-flex items-center space-x-2 rounded-full bg-orange-500/10 px-4 py-1.5 text-xs font-semibold text-orange-400 border border-orange-500/10">
              <Sparkles className="h-4 w-4 text-orange-400 animate-pulse" />
              <span>Transforming Lives Through Christ-Centered Media</span>
              <span className="h-1.5 w-1.5 rounded-full bg-red-500 animate-ping" />
            </div>

            {/* Headline */}
            <div className="space-y-4">
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-white font-sans leading-[1.1]">
                Igniting Hearts.<br />
                <span className="bg-linear-to-r from-orange-500 via-amber-400 to-rose-500 bg-clip-text text-transparent">Transforming Lives.</span><br />
                Advancing God's <span className="border-b-4 border-orange-600 pb-1">Kingdom.</span>
              </h1>
              
              {/* Subheadline */}
              <p className="max-w-xl text-base sm:text-lg text-slate-300 leading-relaxed font-sans">
                Women Aflame TV brings together powerful Christ-centered teachings, sermons, conferences, and inspirational content from trusted women in ministry across the globe, equipping believers to grow in faith and fulfill God's purpose.
              </p>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-4 pt-2">
              <button
                onClick={() => setActiveTab("watch")}
                className="flex items-center justify-center space-x-2 rounded-lg bg-linear-to-r from-orange-600 to-rose-600 px-7 py-3.5 text-sm font-bold text-white shadow-xl shadow-orange-600/10 hover:from-orange-500 hover:to-rose-500 transition-all cursor-pointer scale-100 hover:scale-102 active:scale-98"
                id="hero-watch-btn"
              >
                <Play className="h-4 w-4 fill-current" />
                <span>Watch Now</span>
              </button>

              <button
                onClick={() => setActiveTab("community")}
                className="flex items-center justify-center space-x-2 rounded-lg bg-slate-900 border border-slate-800 px-7 py-3.5 text-sm font-semibold text-slate-200 hover:text-white hover:bg-slate-850 hover:border-slate-700 transition-all cursor-pointer shadow-sm"
                id="hero-join-btn"
              >
                <span>Join the Community</span>
                <MoveRight className="h-4 w-4" />
              </button>

              <button
                onClick={() => setActiveTab("community")}
                className="flex items-center justify-center space-x-1.5 rounded-lg bg-transparent border border-orange-500/25 px-5 py-3.5 text-xs font-semibold text-orange-400 hover:bg-orange-500/5 transition-all text-center"
                id="hero-prayer-btn"
              >
                <Flame className="h-3.5 w-3.5" />
                <span>Submit a Prayer Request</span>
              </button>
            </div>

            {/* Small live counts indicators */}
            <div className="grid grid-cols-3 gap-6 pt-6 border-t border-slate-900 max-w-md font-mono text-xs text-slate-500">
              <div>
                <span className="block text-lg font-bold text-slate-300 font-sans">40k+</span>
                Active Viewers
              </div>
              <div>
                <span className="block text-lg font-bold text-slate-300 font-sans">150+</span>
                Nations Reached
              </div>
              <div>
                <span className="block text-lg font-bold text-slate-300 font-sans">12k+</span>
                Sermons Archive
              </div>
            </div>

          </div>

          {/* Right Block: Rotating Featured Minister Spotlight */}
          <div className="lg:col-span-5" id="hero-slider-block">
            <div className="relative rounded-2xl border border-slate-800/80 bg-slate-900/40 p-4 md:p-5 shadow-2xl overflow-hidden backdrop-blur-xs">
              
              {/* Image banner spot */}
              <div className="relative h-64 w-full rounded-xl overflow-hidden bg-slate-950">
                <img
                  src={slides[activeSlide].image}
                  alt={slides[activeSlide].minister}
                  className="h-full w-full object-cover opacity-80"
                  referrerPolicy="no-referrer"
                />
                
                {/* Gradient shader overlays */}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" />
                
                {/* Floating Category tag */}
                <span className="absolute left-3 top-3 inline-flex items-center space-x-1 rounded-full bg-slate-950/80 px-2.5 py-1 text-[10px] font-bold text-amber-400 border border-amber-500/20">
                  <Flame className="h-2.5 w-2.5" />
                  <span>MINISTER SPOTLIGHT</span>
                </span>
              </div>

              {/* Slide Meta Copy block */}
              <div className="mt-5 space-y-2.5">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-base font-bold text-white font-sans">{slides[activeSlide].minister}</h3>
                    <p className="text-xs text-orange-400 font-mono tracking-wide uppercase">{slides[activeSlide].role}</p>
                  </div>
                  <div className="flex items-center space-x-1">
                    {slides.map((_, idx) => (
                      <button
                        key={idx}
                        onClick={() => setActiveSlide(idx)}
                        className={`h-1.5 rounded-full transition-all ${
                          activeSlide === idx ? "w-4 bg-orange-500" : "w-1.5 bg-slate-800"
                        }`}
                      />
                    ))}
                  </div>
                </div>

                <div className="rounded-lg bg-slate-950/80 p-3.5 border border-slate-800/60">
                  <h4 className="text-xs font-semibold text-slate-200">"{slides[activeSlide].title}"</h4>
                  <p className="text-xs text-slate-400 mt-1 italic leading-relaxed">
                    "{slides[activeSlide].cite}"
                  </p>
                </div>

                <button
                  onClick={() => setActiveTab("ministers")}
                  className="text-xs text-amber-400/90 font-semibold hover:text-amber-300 transition-colors flex items-center pt-1"
                >
                  <span>Explore Minister Profiles</span>
                  <MoveRight className="h-3 ml-1" />
                </button>
              </div>

            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
