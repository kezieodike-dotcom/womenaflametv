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

      {/* Anchoring Scripture — Habakkuk 2:14 */}
      <div className="glass-panel-glow rounded-3xl p-8 md:p-10 max-w-3xl mx-auto mb-12 text-center space-y-4">
        <BookOpen className="h-6 w-6 text-orange-400 mx-auto" />
        <p className="font-serif text-lg sm:text-2xl italic leading-relaxed text-slate-100">
          "But [the time is coming when] the earth shall be filled with the knowledge of the glory of the Lord as waters cover the sea."
        </p>
        <p className="text-[11px] font-black font-mono uppercase tracking-widest text-orange-400">
          Habakkuk 2:14 &middot; AMP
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
            Women Aflame TV is a Christian media platform dedicated to transforming lives through the gospel by publishing Christ-centered video content from the materials of some women in ministry, as inspired by the Holy Spirit.
          </p>
          <p className="text-sm text-slate-400 leading-relaxed">
            Our videos are original and produced exclusively by our team. Each work is thoughtfully rearranged with unique editing to bring out the very best from the message — all with the purpose of edifying, equipping, educating, and inspiring our audience.
          </p>
        </div>

        <div className="lg:col-span-5 grid grid-cols-2 gap-4">
          {[
            { label: "Edify", detail: "Build Up in Faith", icon: "🔥" },
            { label: "Equip", detail: "For the Assignment", icon: "🛡️" },
            { label: "Educate", detail: "In the Word", icon: "📖" },
            { label: "Inspire", detail: "Toward Purpose", icon: "✨" }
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

      {/* Our Commitment — originality & production */}
      <section className="glass-panel-glow rounded-3xl p-8 md:p-12 max-w-4xl mx-auto text-center space-y-4">
        <span className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-orange-500/15 to-amber-500/15 border border-orange-500/25 px-4 py-1.5 text-[10px] font-black text-orange-400 tracking-widest uppercase">
          <Shield className="h-3.5 w-3.5" />
          <span>Our Commitment</span>
        </span>
        <h3 className="text-2xl font-black text-white font-serif">Original, Spirit-Led Content</h3>
        <p className="text-sm text-slate-400 leading-relaxed max-w-2xl mx-auto">
          Every video is original and produced exclusively by our team, thoughtfully rearranged with unique editing to
          bring out the very best from each message. We remain committed to content that is Christ-centered, God-honoring,
          and faithful to the leading of the Holy Spirit.
        </p>
      </section>

    </div>
  );
}
