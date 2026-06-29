import React from "react";
import { Sparkles, Compass, Target, BookOpen, Shield, Users, Heart } from "lucide-react";

export default function AboutUs() {
  return (
    <div className="min-h-screen py-8 sm:py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 font-sans" id="about-us-root">

      {/* Ambient orbs */}
      <div className="orb-amber w-96 h-96 top-0 -right-32 opacity-35" />
      <div className="orb-rose w-72 h-72 bottom-20 -left-20 opacity-25" />

      {/* Hero Header */}
      <div className="text-center space-y-5 max-w-3xl mx-auto mb-14">
        <span className="inline-flex items-center space-x-2 rounded-full bg-gradient-to-r from-orange-500/15 to-amber-500/15 border border-orange-500/25 px-4 py-1.5 text-xs font-bold text-orange-400 tracking-widest uppercase">
          <Compass className="h-3.5 w-3.5" />
          <span>Our Vision & Creed</span>
        </span>
        <h2 className="text-4xl sm:text-5xl font-black tracking-tight text-white font-serif leading-tight">
          Who <span className="gradient-text-flame">We Are</span>
        </h2>
        <p className="text-slate-400 text-base leading-relaxed">
          Discover why we exist, our deep-rooted statements of faith, and the mission driving our global Christ-centered digital media platform.
        </p>
      </div>

      {/* Vision & Mission Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-5xl mx-auto mb-10">

        <div className="glass-panel-glow rounded-3xl p-8 space-y-4">
          <div className="h-12 w-12 flex items-center justify-center rounded-xl bg-gradient-to-br from-orange-500/20 to-amber-500/10 border border-orange-500/20">
            <Target className="h-6 w-6 text-orange-400" />
          </div>
          <h3 className="text-lg font-black text-white uppercase tracking-wider font-sans">Vision Statement</h3>
          <p className="text-sm text-slate-300 leading-relaxed">
            To ignite revival, spiritual growth, and kingdom impact by amplifying Christ-centered voices and making transformative teachings accessible to believers worldwide.
          </p>
        </div>

        <div className="glass-panel-glow rounded-3xl p-8 space-y-4">
          <div className="h-12 w-12 flex items-center justify-center rounded-xl bg-gradient-to-br from-rose-500/20 to-orange-500/10 border border-rose-500/20">
            <Users className="h-6 w-6 text-rose-400" />
          </div>
          <h3 className="text-lg font-black text-white uppercase tracking-wider font-sans">Mission Statement</h3>
          <p className="text-sm text-slate-300 leading-relaxed">
            To curate and distribute gospel-centered media content that equips, inspires, and strengthens believers through the teachings and experiences of women called into ministry.
          </p>
        </div>
      </div>

      {/* Why We Exist section */}
      <section className="glass-panel-glow rounded-3xl p-8 md:p-12 max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center mb-10">
        <div className="lg:col-span-7 space-y-5">
          <span className="text-[10px] font-black font-mono text-orange-400 tracking-widest uppercase">Founding Anchor</span>
          <h3 className="text-2xl font-black text-white font-serif leading-snug">Why Women Aflame TV Exists</h3>
          <p className="text-sm text-slate-400 leading-relaxed">
            Gospel media networks are abundant, but there remains a strategic need to amplify the unique apostolic, maternal, and coaching perspectives of anointed women leaders in ministry.
          </p>
          <p className="text-sm text-slate-400 leading-relaxed">
            By aggregating video-on-demand sermons, prayer Summit nurseries, daily devotions, and virtual conferences, we present believers with a comprehensive repository of theological wisdom that equips wives, mothers, single daughters, and world-class professionals to step fearlessly into divine assignments.
          </p>
        </div>

        <div className="lg:col-span-5 grid grid-cols-2 gap-4">
          {[
            { label: "100%", detail: "Christ-Centered", icon: "✝️" },
            { label: "47+", detail: "Nations Reached", icon: "🌍" },
            { label: "Revival", detail: "Focused Altars", icon: "🔥" },
            { label: "Strategic", detail: "Mentorship Support", icon: "🎯" }
          ].map((item, idx) => (
            <div key={idx} className="glass-card rounded-2xl p-5 text-center space-y-1.5">
              <span className="block text-xl">{item.icon}</span>
              <span className="block text-xl font-black text-orange-400">{item.label}</span>
              <span className="block text-[11px] text-slate-500 font-mono uppercase tracking-wider">{item.detail}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Statement of Faith */}
      <section className="space-y-7 max-w-5xl mx-auto mb-10" id="creed-statement-of-faith">
        <div className="text-center space-y-2">
          <p className="text-[10px] font-mono uppercase tracking-widest text-slate-600">Our Core Beliefs</p>
          <h3 className="text-2xl font-black text-white font-serif">Statement of Faith</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            { tag: "01", title: "The Triune God", body: "We believe in one eternal God who exists in three separate, equal co-existent personages: the Father, the Son (Jesus Christ), and the Holy Spirit.", icon: "✝️" },
            { tag: "02", title: "Scriptural Sufficiency", body: "We believe the Holy Bible is the absolute inspired Word of God, fully sufficient, inerrant, and the ultimate arbiter of all life and doctrine.", icon: "📖" },
            { tag: "03", title: "Salvation by Grace", body: "We believe salvation is received purely by grace through personal faith in the finished work of our Lord Jesus Christ, His redemptive sacrifice on the cross, and His resurrection.", icon: "🙏" }
          ].map((creed, idx) => (
            <div key={idx} className="glass-card rounded-3xl p-6 space-y-3 group">
              <div className="flex items-center justify-between">
                <span className="text-2xl">{creed.icon}</span>
                <span className="text-[10px] font-black font-mono text-orange-500/60 tracking-widest">{creed.tag}</span>
              </div>
              <h4 className="text-sm font-black text-slate-100 uppercase tracking-wider group-hover:text-orange-300 transition-colors">{creed.title}</h4>
              <p className="text-xs text-slate-400 leading-relaxed">{creed.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Leadership Team */}
      <section className="space-y-7 max-w-4xl mx-auto">
        <div className="text-center space-y-2">
          <p className="text-[10px] font-mono uppercase tracking-widest text-slate-600">The People Behind the Platform</p>
          <h3 className="text-2xl font-black text-white font-serif">Digital Oversight Team</h3>
          <p className="text-sm text-slate-500 max-w-md mx-auto">
            The digital and spiritual administrators steering the online streaming network.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-5">
          {[
            { name: "Dr. Evelyn Coker", role: "Executive Platform Director", spec: "Theology & Strategy", img: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=200" },
            { name: "Sola Williams", role: "Head of Streaming Operations", spec: "Broadcast Networks", img: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=200" },
            { name: "Pst. Sarah Jenkins", role: "Content & Moderation Lead", spec: "Theological Compliance", img: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200" },
            { name: "Mirabel Adams", role: "Community Coordination", spec: "Partnerships & Support", img: "https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?auto=format&fit=crop&q=80&w=200" }
          ].map((member, i) => (
            <div key={i} className="glass-card rounded-2xl p-5 text-center space-y-3 group">
              <div className="h-20 w-20 mx-auto rounded-2xl overflow-hidden ring-2 ring-offset-2 ring-offset-[#0A0505] ring-orange-500/20 group-hover:ring-orange-500/40 transition-all">
                <img
                  src={member.img} alt={member.name}
                  className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="space-y-0.5">
                <h4 className="text-xs font-black text-slate-200 group-hover:text-orange-300 transition-colors">{member.name}</h4>
                <p className="text-[10px] text-orange-400 font-mono uppercase tracking-wider">{member.role}</p>
                <p className="text-[9px] text-slate-600 font-mono">{member.spec}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

    </div>
  );
}
