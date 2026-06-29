import React, { useState, useEffect } from "react";
import { 
  Sparkles, Play, Flame, Heart, Calendar, Users, 
  ChevronRight, Award, MessageSquare, Mail, Send, Check 
} from "lucide-react";
import DailyInspiration from "./DailyInspiration";
import { Event, Testimony } from "../types";

const BISHOP_FUNKE_IMAGE = "/bishop-funke-felix-adejumo.jpg";

interface HomeProps {
  onNavigate: (tab: string) => void;
}

export default function Home({ onNavigate }: HomeProps) {
  const [events, setEvents] = useState<Event[]>([]);
  const [testimonies, setTestimonies] = useState<Testimony[]>([]);
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [subscribed, setSubscribed] = useState(false);

  useEffect(() => {
    // Fetch upcoming events
    fetch("/api/events")
      .then((res) => res.ok && res.json())
      .then((data) => data && setEvents(data.slice(0, 2)))
      .catch((err) => console.error("Error fetching events for home:", err));

    // Fetch testimonies
    fetch("/api/testimonies")
      .then((res) => res.ok && res.json())
      .then((data) => data && setTestimonies(data.slice(0, 3)))
      .catch((err) => console.error("Error fetching testimonies for home:", err));
  }, []);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setLoading(true);
    try {
      const response = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, preferences: ["Devotionals", "Events"] }),
      });
      if (response.ok) {
        setSubscribed(true);
        setEmail("");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const featuredMinisters = [
    {
      id: "ddk",
      name: "Pastor DDK",
      title: "Debola Deji-Kurunmi",
      heading: "Strategic Christian Teacher & Visionary Mentor",
      image: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=300",
      quote: "Spiritual authority doesn't locate you in a hurry. It locates you in the secret chamber where you are completely broken..."
    },
    {
      id: "funke",
      name: "Bishop Funke Felix Adejumo",
      title: "Rev. Dr. Funke Felix Adejumo",
      heading: "Global Voice of Maternal Dignity & Family Honor",
      image: BISHOP_FUNKE_IMAGE,
      quote: "A woman should be an asset, not a liability! Raise yourself in the word, stand in fierce prayer for your family..."
    },
    {
      id: "steph",
      name: "Apostle Stephanie Ike",
      title: "Apostle Stephanie Ike Okafor",
      heading: "Prophetic Speaker & Catalyst of Transformational Light",
      image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=300",
      quote: "Do not shrink back when the Lord requires your voice. The preparation season was tough because the assignment is heavy..."
    }
  ];

  return (
    <div className="space-y-20 pb-16 font-sans" id="home-view-canvas">
      
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden h-[90vh] flex items-center justify-center bg-[#0A0505] px-4 sm:px-6 lg:px-8 border-b border-white/5">
        
        {/* Background Ambient Imagery and Gradient */}
        <div className="absolute inset-0 z-0">
          <img
            src="/hero-bg.png"
            alt="Women Aflame TV Spiritual Fire Backdrop"
            className="w-full h-full object-cover opacity-50"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-[#0A0505]/50" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0A0505] via-[#0A0505]/30 to-[#0A0505]/20" />
        </div>

        {/* Hero Interactive Text Panel */}
        <div className="relative z-10 text-center max-w-4xl space-y-8 px-4 animate-fadeIn">
          <span className="px-4 py-1.5 bg-orange-600/10 text-orange-400 text-[10px] font-black uppercase tracking-[0.3em] rounded-full border border-orange-600/25 mb-6 inline-flex items-center space-x-2">
            <span className="h-2 w-2 bg-orange-500 rounded-full animate-ping" />
            <span>Spiritual Media Transmitting Live 24/7</span>
          </span>

          <h1 className="text-4xl sm:text-7xl font-bold tracking-tighter leading-[0.95] text-white font-serif">
            Igniting Hearts. <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 via-amber-300 to-rose-500">Transforming</span> Lives.
          </h1>

          <p className="text-white/60 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed">
            Women Aflame TV brings together powerful Christ-centered teachings, sermons, conferences, and inspirational content from trusted women in ministry across the globe, equipping you to grow in faith and fulfill God's purpose.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4 max-w-xl mx-auto">
            <button
              onClick={() => onNavigate("watch")}
              className="w-full sm:w-auto px-8 py-3.5 bg-orange-600 hover:bg-orange-500 rounded-full font-bold shadow-lg shadow-orange-950/30 text-white flex items-center justify-center space-x-2 cursor-pointer transition-all glow-btn"
              id="hero-watch-now"
            >
              <Play className="h-4 w-4 fill-current text-white" />
              <span>Watch Now</span>
            </button>

            <button
              onClick={() => onNavigate("community")}
              className="w-full sm:w-auto px-8 py-3.5 bg-white/5 border border-white/10 backdrop-blur-md rounded-full font-bold text-white flex items-center justify-center space-x-2 cursor-pointer hover:bg-white/10 transition-all"
              id="hero-community-join"
            >
              <Users className="h-4.5 w-4.5 text-slate-350" />
              <span>Join Community</span>
            </button>
          </div>
        </div>

      </section>

      {/* 2. DAILY INSPIRATION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <DailyInspiration />
      </section>

      {/* 3. TRENDING SERMONS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="flex items-end justify-between border-b border-white/5 pb-4">
          <div className="space-y-1 text-left">
            <span className="text-xs font-mono uppercase tracking-widest text-orange-400">Archived Messages</span>
            <h2 className="text-2xl sm:text-3xl font-bold text-white font-serif tracking-tight">Trending Teachings</h2>
          </div>
          <button
            onClick={() => onNavigate("watch")}
            className="flex items-center text-xs font-bold text-orange-400 hover:text-orange-300 transition-colors cursor-pointer"
          >
            <span>Explore catalogue</span>
            <ChevronRight className="h-4 w-4 ml-0.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[
            {
              id: "tr-1",
              title: "The Fire of Devotion - Deep Intimacy",
              minister: "Pastor DDK",
              category: "Revival",
              img: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=600",
              slug: "Discover the power of keeping a burning, quiet altar in the modern age."
            },
            {
              id: "tr-2",
              title: "Building Strong Pillars in Marriage",
              minister: "Bishop Funke Felix Adejumo",
              category: "Marriage & Family",
              img: BISHOP_FUNKE_IMAGE,
              slug: "Timeless wisdom on securing your children and family on solid pillars of love."
            },
            {
              id: "tr-3",
              title: "Fulfilling Your Divine Destiny",
              minister: "Apostle Stephanie Ike",
              category: "Purpose & Destiny",
              img: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=600",
              slug: "Navigating seasonal shifts and standing in bold compliance with your call."
            }
          ].map((item) => (
            <div
              key={item.id}
              onClick={() => onNavigate("watch")}
              className="glass-panel rounded-3xl overflow-hidden cursor-pointer hover:border-orange-500/40 hover:-translate-y-1 transition-all duration-300 shadow-xl group"
              id={`trending-card-${item.id}`}
            >
              <div className="h-48 bg-neutral-950 relative overflow-hidden">
                <img
                  src={item.img}
                  alt={item.title}
                  className="w-full h-full object-cover opacity-60 group-hover:scale-105 transition duration-500"
                  referrerPolicy="no-referrer"
                />
                <span className="absolute bottom-3 left-3 bg-black/75 backdrop-blur-md border border-white/10 px-2.5 py-0.5 rounded-full text-[9px] font-black tracking-widest text-orange-400 uppercase">
                  {item.category}
                </span>
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 bg-black/40 transition-opacity">
                  <div className="p-3 bg-orange-600 rounded-full text-white shadow-lg">
                    <Play className="h-5 w-5 fill-current" />
                  </div>
                </div>
              </div>
              
              <div className="p-6 space-y-3.5 text-left">
                <span className="text-[10px] text-orange-500 font-mono tracking-widest uppercase font-bold">{item.minister}</span>
                <h4 className="text-base font-bold text-white font-serif line-clamp-1 group-hover:text-orange-400 transition-colors">{item.title}</h4>
                <p className="text-xs text-white/50 line-clamp-2 leading-relaxed">{item.slug}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. FEATURED MINISTERS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="flex items-end justify-between border-b border-white/5 pb-4">
          <div className="space-y-1 text-left">
            <span className="text-xs font-mono uppercase tracking-widest text-orange-400">Seasoned Voices</span>
            <h2 className="text-2xl sm:text-3xl font-bold text-white font-serif tracking-tight">Featured Ministers</h2>
          </div>
          <button
            onClick={() => onNavigate("ministers")}
            className="flex items-center text-xs font-bold text-orange-400 hover:text-orange-300 transition-colors cursor-pointer"
          >
            <span>View All Roster</span>
            <ChevronRight className="h-4 w-4 ml-0.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {featuredMinisters.map((min) => (
            <div
              key={min.id}
              onClick={() => onNavigate("ministers")}
              className="glass-panel-glow rounded-3xl p-6 text-left space-y-5 cursor-pointer hover:border-orange-500/30 transition-all duration-300 flex flex-col justify-between"
              id={`minister-card-${min.id}`}
            >
              <div className="space-y-4">
                <div className="h-28 w-28 rounded-2xl overflow-hidden border-2 border-orange-500/20">
                  <img
                    src={min.image}
                    alt={min.name}
                    className="h-full w-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className="space-y-1">
                  <h3 className="text-lg font-bold text-white font-serif">{min.name}</h3>
                  <p className="text-[10px] text-orange-400 font-mono uppercase tracking-wider">{min.title}</p>
                  <p className="text-xs text-white/50 leading-relaxed font-semibold italic">{min.heading}</p>
                </div>
              </div>
              <p className="text-xs text-white/45 line-clamp-3 italic pt-3 border-t border-white/5 leading-relaxed font-serif">
                "{min.quote}"
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 5. UPCOMING EVENTS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="flex items-end justify-between border-b border-white/5 pb-4">
          <div className="space-y-1 text-left">
            <span className="text-xs font-mono uppercase tracking-widest text-orange-400">Prophetic Encounters</span>
            <h2 className="text-2xl sm:text-3xl font-bold text-white font-serif tracking-tight">Upcoming Events</h2>
          </div>
          <button
            onClick={() => onNavigate("events")}
            className="flex items-center text-xs font-bold text-orange-400 hover:text-orange-300 transition-colors cursor-pointer"
          >
            <span>Explore All Events</span>
            <ChevronRight className="h-4 w-4 ml-0.5" />
          </button>
        </div>

        {events.length === 0 ? (
          <div className="glass-panel rounded-3xl p-8 text-center text-white/40 text-xs">
            Loading upcoming ministry encounters...
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {events.map((evt) => (
              <div
                key={evt.id}
                onClick={() => onNavigate("events")}
                className="glass-panel rounded-3xl overflow-hidden cursor-pointer hover:border-orange-500/30 transition-all duration-300 flex flex-col sm:flex-row h-full"
                id={`event-home-card-${evt.id}`}
              >
                <div className="sm:w-2/5 h-48 sm:h-auto relative bg-slate-950 shrink-0">
                  <img
                    src={evt.bannerUrl}
                    alt={evt.title}
                    className="w-full h-full object-cover opacity-60"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent to-[#0A0505]/40" />
                  <span className="absolute top-3 left-3 bg-orange-600/90 text-white font-mono text-[10px] font-bold px-2 py-1 rounded">
                    {new Date(evt.date).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
                  </span>
                </div>
                
                <div className="p-6 flex flex-col justify-between items-start text-left space-y-4">
                  <div className="space-y-1">
                    <h3 className="text-base font-bold text-white font-serif line-clamp-1">{evt.title}</h3>
                    <p className="text-[10px] text-orange-400 font-semibold uppercase font-mono tracking-wider">{evt.subtitle}</p>
                    <p className="text-xs text-white/50 line-clamp-2 leading-relaxed">{evt.description}</p>
                  </div>
                  <span className="text-[10px] font-mono text-white/40 bg-white/5 px-2.5 py-1 rounded-full border border-white/10 flex items-center">
                    <Calendar className="h-3 w-3 mr-1.5 text-orange-500" />
                    {evt.location}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 6. TESTIMONIALS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="text-center space-y-2 max-w-xl mx-auto">
          <span className="text-xs font-mono uppercase tracking-widest text-orange-400">Rejoicing In Faith</span>
          <h2 className="text-2xl sm:text-3xl font-bold text-white font-serif tracking-tight">Answered Testimonies</h2>
          <p className="text-xs text-white/50 leading-relaxed">
            Read inspiring stories of divine restorations, answered prayers, and healing altars from believers worldwide.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonies.length === 0 ? (
            [
              {
                id: "t-1",
                name: "Chioma Ndukwe",
                title: "Healing from Fibroids",
                content: "During the 'Aflame 2025 Conference' led by Pastor DDK, a specific word of knowledge was released concerning terminal growths and fibroids. I believed. Ultrasound came back completely clear!"
              },
              {
                id: "t-2",
                name: "Michelle Gomez",
                title: "Restored Purpose and Vision",
                content: "While praying through Rev. Dinna Osayi's series on Revival, my spiritual sight was unlocked and the Lord gave me a strategic blueprint for a community counseling center. We launch next month!"
              },
              {
                id: "t-3",
                name: "Deborah Taylor",
                title: "Grace in Youth Ministry",
                content: "Apostle Stephanie's recent sermon on purpose and leadership inspired me. Requesting strategic direction as I lead our regional youth ministry."
              }
            ].map((test) => (
              <div key={test.id} className="glass-panel rounded-2xl p-6 text-left space-y-3 flex flex-col justify-between">
                <div className="space-y-2">
                  <h4 className="text-sm font-bold text-slate-100 font-serif">{test.title}</h4>
                  <p className="text-xs text-white/55 leading-relaxed font-sans">"{test.content}"</p>
                </div>
                <span className="block text-[10px] font-mono text-orange-400 font-bold uppercase tracking-wider mt-4">By: {test.name}</span>
              </div>
            ))
          ) : (
            testimonies.map((test) => (
              <div key={test.id} className="glass-panel rounded-2xl p-6 text-left space-y-3 flex flex-col justify-between" id={`home-testimony-${test.id}`}>
                <div className="space-y-2">
                  <h4 className="text-sm font-bold text-slate-100 font-serif">{test.title}</h4>
                  <p className="text-xs text-white/55 leading-relaxed font-sans">"{test.content}"</p>
                </div>
                <span className="block text-[10px] font-mono text-orange-400 font-bold uppercase tracking-wider mt-4">By: {test.name}</span>
              </div>
            ))
          )}
        </div>
      </section>

      {/* 7. NEWSLETTER SUBSCRIPTION */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="rounded-3xl bg-linear-to-br from-orange-950/20 via-black/40 to-slate-950 border border-white/10 p-8 md:p-12 flex flex-col md:flex-row items-center justify-between gap-8 shadow-2xl backdrop-blur-xl" id="home-newsletter-card">
          <div className="space-y-3.5 max-w-xl text-left">
            <span className="inline-flex items-center space-x-1.5 font-bold tracking-widest text-[9px] text-orange-400">
              <Mail className="h-4 w-4" />
              <span>STAY SATURATED IN SPIRIT</span>
            </span>
            <h3 className="text-2xl md:text-3xl font-bold tracking-tight text-white font-serif">Subscribe to Circular Devotionals</h3>
            <p className="text-xs text-white/50 leading-relaxed font-sans">
              Get weekly anointed devotionals, event registrations coordinates, and notification alerts delivered straight to your email.
            </p>
          </div>

          <div className="w-full md:w-auto shrink-0 min-w-[320px]">
            {subscribed ? (
              <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/20 p-4 text-xs text-emerald-400 flex items-center space-x-2 text-left">
                <Check className="h-5 w-5 shrink-0" />
                <span>Thank you! Welcome to the circular family.</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-2">
                <input
                  type="email"
                  required
                  placeholder="Enter email address..."
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-full border border-white/10 bg-white/5 py-3 px-4 text-xs text-white placeholder-white/30 focus:border-orange-500/50 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full sm:w-auto px-6 py-3 bg-orange-600 hover:bg-orange-500 text-white rounded-full text-xs font-bold uppercase tracking-widest transition-all cursor-pointer flex items-center justify-center space-x-1.5 shrink-0"
                >
                  {loading ? (
                    <span className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <Send className="h-3.5 w-3.5" />
                  )}
                  <span>Subscribe</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* 8. SOW SEED / PARTNERSHIP CALL TO ACTION BANNER */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="rounded-3xl bg-linear-to-br from-rose-950/20 via-black/40 to-orange-950/20 border border-white/10 p-8 md:p-12 flex flex-col md:flex-row items-center justify-between gap-8 shadow-2xl backdrop-blur-xl">
          <div className="space-y-3.5 max-w-xl text-left">
            <span className="inline-flex items-center space-x-1.5 font-bold tracking-widest text-[9px] text-orange-400">
              <Sparkles className="h-4 w-4" />
              <span>COUPLED IN ALIGNMENT</span>
            </span>
            <h3 className="text-2xl md:text-3xl font-bold tracking-tight text-white font-serif">Sow as a Strategic Broadcast Partner</h3>
            <p className="text-xs text-white/50 leading-relaxed font-sans">
              Join hands with Women Aflame TV. Your direct seed donations fund satellite television contracts and digital livestream networks that feed hungry souls global teachings.
            </p>
          </div>

          <button
            onClick={() => onNavigate("partner")}
            className="w-full md:w-auto shrink-0 flex items-center justify-center space-x-2.5 rounded-full bg-orange-600 hover:bg-orange-500 text-white px-8 py-4 text-xs font-bold uppercase tracking-widest transition-all duration-300 cursor-pointer shadow-lg shadow-orange-900/25 border border-white/10 glow-btn"
            id="home-cta-partner-btn"
          >
            <Heart className="h-4 w-4 fill-current" />
            <span>Sow Prophetic Seed</span>
          </button>
        </div>
      </section>

    </div>
  );
}
