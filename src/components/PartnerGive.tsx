import React, { useState } from "react";
import { Heart, Coins, Check, RefreshCw, Sparkles, Shield, Globe, Star, TrendingUp, Users, ArrowRight, Quote } from "lucide-react";

export default function PartnerGive() {
  const [amount, setAmount] = useState("10000");
  const [customAmount, setCustomAmount] = useState("");
  const [currency, setCurrency] = useState("NGN");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [cause, setCause] = useState("Global Streaming Expansion");
  const [gateway, setGateway] = useState("Paystack");
  const [loading, setLoading] = useState(false);
  const [successTicket, setSuccessTicket] = useState<any | null>(null);

  const predefinedAmounts = {
    NGN: ["5000", "10000", "25000", "50000", "100000"],
    USD: ["25", "50", "100", "250", "500"]
  };

  const currentPredefined = predefinedAmounts[currency as "NGN" | "USD"] || predefinedAmounts.NGN;

  const handleSowSeed = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    const finalAmount = customAmount ? customAmount : amount;
    if (!finalAmount || parseFloat(finalAmount) <= 0) {
      alert("Please specify a valid seed amount.");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/donations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: fullName || "Generous Partner",
          email,
          amount: finalAmount,
          currency,
          channel: gateway,
          cause
        })
      });

      const data = await response.json();
      if (response.ok && data.success) {
        setSuccessTicket({
          id: data.donation.id,
          name: data.donation.name,
          email: data.donation.email,
          amount: data.donation.amount,
          currency: data.donation.currency,
          channel: data.donation.channel,
          cause: data.donation.cause,
          date: data.donation.date,
          appreciation: data.message
        });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const impactStats = [
    { icon: Globe, value: "47+", label: "Nations Reached", color: "text-amber-400" },
    { icon: Users, value: "2.4M+", label: "Lives Transformed", color: "text-orange-400" },
    { icon: TrendingUp, value: "850+", label: "Sermons Archived", color: "text-rose-400" },
    { icon: Star, value: "98%", label: "Partner Satisfaction", color: "text-amber-300" },
  ];

  const causes = [
    {
      id: "Global Streaming Expansion",
      title: "Global TV Streaming",
      desc: "Fund satellite contracts & digital CDN channels to reach remote villages worldwide.",
      icon: "🌍"
    },
    {
      id: "Ministry Mission Outreach",
      title: "Kingdom Outreaches",
      desc: "Supporting widows, orphans, and mission teams across regional zones.",
      icon: "🤲"
    },
    {
      id: "Theological Scholarship",
      title: "Sermon Translation",
      desc: "Transcribing and translating audio messages into local tongues for wider reach.",
      icon: "📖"
    }
  ];

  return (
    <div className="min-h-screen py-8 sm:py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8" id="partner-give-root">

      {/* Ambient Background Orbs */}
      <div className="orb-amber w-96 h-96 top-10 -left-32 opacity-60" />
      <div className="orb-rose w-80 h-80 top-48 right-0 opacity-40" />

      {/* Hero Header */}
      <div className="relative text-center space-y-5 max-w-3xl mx-auto mb-14">
        <span className="inline-flex items-center space-x-2 rounded-full bg-gradient-to-r from-orange-500/15 to-rose-500/15 border border-orange-500/25 px-4 py-1.5 text-xs font-bold text-orange-400 tracking-widest uppercase">
          <Heart className="h-3.5 w-3.5 fill-current animate-pulse" />
          <span>Kingdom Seed Partnership</span>
        </span>
        <h2 className="text-4xl sm:text-5xl font-black tracking-tight text-white font-serif leading-tight">
          Partner With <span className="gradient-text-flame">Women Aflame TV</span>
        </h2>
        <p className="text-slate-400 text-base leading-relaxed max-w-xl mx-auto">
          Sow into Christ-centered media, transforming hearts across nations. Your seed speaks on behalf of thousands who will hear the Gospel and be set free.
        </p>

        {/* Prophetic Quote banner */}
        <div className="glass-panel-warm rounded-2xl p-4 max-w-lg mx-auto border border-orange-500/10">
          <div className="flex items-start space-x-3">
            <Quote className="h-5 w-5 text-orange-400 shrink-0 mt-0.5" />
            <p className="text-sm text-slate-300 italic font-serif leading-relaxed">
              "Give, and it will be given to you — pressed down, shaken together, and running over." — Luke 6:38
            </p>
          </div>
        </div>
      </div>

      {/* Impact Stats row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-14">
        {impactStats.map((stat, i) => (
          <div key={i} className="glass-card rounded-2xl p-5 text-center space-y-2">
            <stat.icon className={`h-6 w-6 mx-auto ${stat.color}`} />
            <p className={`text-2xl font-black ${stat.color}`}>{stat.value}</p>
            <p className="text-xs text-slate-500 font-mono uppercase tracking-wider">{stat.label}</p>
          </div>
        ))}
      </div>

      {successTicket ? (
        /* === SUCCESS STATE === */
        <div className="max-w-lg mx-auto animate-fadeInScale" id="donation-appreciation-ticket">
          <div className="glass-panel-glow rounded-3xl p-8 space-y-6 border border-emerald-500/20 relative overflow-hidden">
            {/* Glow accent */}
            <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-emerald-400/60 to-transparent" />
            <div className="absolute -right-8 -top-8 w-40 h-40 bg-emerald-500/5 rounded-full blur-3xl" />

            <div className="text-center space-y-3">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500/20 to-emerald-400/10 border border-emerald-500/30">
                <Check className="h-8 w-8 text-emerald-400" />
              </div>
              <h3 className="text-2xl font-black text-white font-serif">Prophetic Seed Received!</h3>
              <p className="text-xs text-emerald-400/80 font-mono tracking-widest uppercase">Transaction: {successTicket.id}</p>
            </div>

            <div className="rounded-xl bg-black/40 border border-white/5 p-5 space-y-3 font-mono text-xs">
              {[
                { label: "Partner Name", value: successTicket.name },
                { label: "Cause Partnered", value: successTicket.cause },
                { label: "Gateway Used", value: successTicket.channel },
              ].map((row, i) => (
                <div key={i} className="flex justify-between items-center">
                  <span className="text-slate-500 uppercase">{row.label}</span>
                  <span className="text-slate-200 font-bold text-right max-w-[200px] truncate">{row.value}</span>
                </div>
              ))}
              <div className="flex justify-between items-center border-t border-white/5 pt-3 text-sm">
                <span className="text-slate-400 uppercase">Seed Amount</span>
                <span className="text-orange-400 font-black text-lg">
                  {successTicket.currency} {parseFloat(successTicket.amount).toLocaleString()}
                </span>
              </div>
            </div>

            <div className="rounded-xl bg-orange-500/5 border border-orange-500/15 p-4">
              <p className="text-sm text-slate-300 italic font-serif leading-relaxed text-center">
                "{successTicket.appreciation}"
              </p>
            </div>

            <div className="flex items-center justify-center space-x-4 pt-2">
              <button
                onClick={() => setSuccessTicket(null)}
                className="flex items-center space-x-2 text-sm text-orange-400 font-bold hover:text-orange-300 transition-colors"
              >
                <Heart className="h-4 w-4 fill-current" />
                <span>Sow Another Seed</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* === MAIN FORM === */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">

          {/* Left: Cause Cards & Info */}
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-2">
              <h3 className="text-xl font-bold text-white font-sans">Choose Your Kingdom Assignment</h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                Every seed you sow is a prophetic investment into the advancement of Christ-centered media reaching souls globally.
              </p>
            </div>

            {/* Cause selection cards */}
            <div className="space-y-3">
              {causes.map((causeObj) => {
                const active = cause === causeObj.id;
                return (
                  <button
                    key={causeObj.id}
                    type="button"
                    onClick={() => setCause(causeObj.id)}
                    className={`w-full text-left p-4 rounded-2xl border transition-all duration-300 cursor-pointer ${
                      active
                        ? "bg-gradient-to-r from-orange-900/30 to-transparent border-orange-500/40 shadow-lg shadow-orange-900/20"
                        : "glass-card border-white/5"
                    }`}
                    id={`cause-card-${causeObj.id.replace(/\s/g, "-").toLowerCase()}`}
                  >
                    <div className="flex items-start space-x-3">
                      <span className="text-2xl shrink-0">{causeObj.icon}</span>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <h4 className={`text-sm font-bold ${active ? "text-orange-300" : "text-slate-200"}`}>
                            {causeObj.title}
                          </h4>
                          {active && <Check className="h-4 w-4 text-orange-400 shrink-0" />}
                        </div>
                        <p className="text-xs text-slate-500 leading-relaxed mt-0.5">{causeObj.desc}</p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Security badge */}
            <div className="glass-panel rounded-xl p-4 flex items-center space-x-3">
              <div className="h-10 w-10 flex items-center justify-center rounded-full bg-emerald-500/10 border border-emerald-500/20 shrink-0">
                <Shield className="h-5 w-5 text-emerald-400" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-200">256-bit SSL Encrypted</p>
                <p className="text-[11px] text-slate-500">All transactions are fully secure and PCI-DSS compliant.</p>
              </div>
            </div>

            {/* Testimonial from a partner */}
            <div className="glass-panel-warm rounded-2xl p-5 space-y-3">
              <div className="flex items-center space-x-3">
                <div className="h-10 w-10 rounded-full bg-gradient-to-br from-orange-400 to-rose-500 flex items-center justify-center text-white font-black text-sm shrink-0">
                  A
                </div>
                <div>
                  <p className="text-sm font-bold text-white">Adaeze Okafor</p>
                  <p className="text-xs text-slate-500">Monthly Partner — Lagos, Nigeria</p>
                </div>
                <div className="ml-auto flex">
                  {[...Array(5)].map((_, i) => <Star key={i} className="h-3 w-3 text-amber-400 fill-current" />)}
                </div>
              </div>
              <p className="text-sm text-slate-300 italic font-serif leading-relaxed">
                "Partnering with Women Aflame TV changed my family. The sermons reached my daughter in the UK who gave her life to Christ."
              </p>
            </div>
          </div>

          {/* Right: Donation Form */}
          <div className="lg:col-span-7" id="donation-form-panel">
            <div className="glass-panel-glow rounded-3xl p-6 md:p-8 space-y-6">
              {/* Top accent line */}
              <div className="absolute top-0 left-8 right-8 h-px bg-gradient-to-r from-transparent via-orange-500/50 to-transparent" />

              <div className="space-y-1 pb-4 border-b border-white/5">
                <h3 className="text-xl font-bold text-white font-sans flex items-center space-x-2">
                  <Heart className="h-5 w-5 text-orange-500 fill-current shrink-0" />
                  <span>Altar Checkout Gate</span>
                </h3>
                <p className="text-xs text-slate-500">Complete your details below to sow your prophetic seed.</p>
              </div>

              <form onSubmit={handleSowSeed} className="space-y-5">

                {/* Currency Switch */}
                <div className="space-y-2">
                  <label className="text-[10px] font-mono uppercase tracking-widest text-slate-500">Select Currency</label>
                  <div className="flex space-x-2 p-1 bg-black/30 rounded-xl border border-white/5">
                    {["NGN", "USD"].map((curr) => (
                      <button
                        key={curr}
                        type="button"
                        onClick={() => { setCurrency(curr); setAmount(curr === "NGN" ? "10000" : "50"); setCustomAmount(""); }}
                        className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                          currency === curr
                            ? "bg-orange-600 text-white shadow-md shadow-orange-900/30"
                            : "text-slate-400 hover:text-slate-200"
                        }`}
                        id={`currency-btn-${curr.toLowerCase()}`}
                      >
                        {curr === "NGN" ? "🇳🇬 Naira (NGN)" : "🇺🇸 US Dollar (USD)"}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Preset Amounts */}
                <div className="space-y-2">
                  <label className="text-[10px] font-mono uppercase tracking-widest text-slate-500">Select Seed Size</label>
                  <div className="grid grid-cols-5 gap-2">
                    {currentPredefined.map((val) => {
                      const active = amount === val && !customAmount;
                      return (
                        <button
                          key={val}
                          type="button"
                          onClick={() => { setAmount(val); setCustomAmount(""); }}
                          className={`py-2.5 text-xs font-bold rounded-xl border transition-all cursor-pointer ${
                            active
                              ? "bg-gradient-to-b from-amber-400 to-orange-500 text-slate-950 border-amber-400 shadow-md shadow-amber-900/30"
                              : "bg-white/3 border-white/8 text-slate-400 hover:border-white/20 hover:text-slate-200"
                          }`}
                          id={`amount-btn-${val}`}
                        >
                          {currency === "NGN" ? `₦${(parseInt(val)/1000)}k` : `$${val}`}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Custom Amount */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono uppercase tracking-widest text-slate-500">Or Enter Custom Amount</label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 text-sm font-bold">
                      {currency === "NGN" ? "₦" : "$"}
                    </span>
                    <input
                      type="number"
                      placeholder="e.g. 75000"
                      value={customAmount}
                      onChange={(e) => { setCustomAmount(e.target.value); setAmount(""); }}
                      className="w-full rounded-xl border border-white/10 bg-black/30 py-2.5 pl-9 pr-4 text-sm text-white placeholder-white/20 input-glow transition-all"
                    />
                  </div>
                </div>

                {/* Name & Email */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-mono uppercase tracking-widest text-slate-500">Full Name *</label>
                    <input
                      type="text"
                      required
                      placeholder="Sister Mercy Adeyemi"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full rounded-xl border border-white/10 bg-black/30 py-2.5 px-3.5 text-sm text-white placeholder-white/20 input-glow transition-all"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-mono uppercase tracking-widest text-slate-500">Email Address *</label>
                    <input
                      type="email"
                      required
                      placeholder="mercy@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full rounded-xl border border-white/10 bg-black/30 py-2.5 px-3.5 text-sm text-white placeholder-white/20 input-glow transition-all"
                    />
                  </div>
                </div>

                {/* Payment Gateways */}
                <div className="space-y-2">
                  <label className="text-[10px] font-mono uppercase tracking-widest text-slate-500">Checkout Gateway</label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {[
                      { id: "Paystack", label: "Paystack", flag: "🏛️" },
                      { id: "Stripe", label: "Stripe", flag: "💳" },
                      { id: "Flutterwave", label: "Flutterwave", flag: "🌐" },
                      { id: "Bank Transfer", label: "Bank Wire", flag: "🏦" }
                    ].map((gate) => (
                      <button
                        key={gate.id}
                        type="button"
                        onClick={() => setGateway(gate.id)}
                        className={`p-3 rounded-xl border text-center transition-all cursor-pointer group ${
                          gateway === gate.id
                            ? "bg-amber-500/10 border-amber-500/50 text-amber-300"
                            : "bg-white/3 border-white/8 text-slate-500 hover:text-slate-300 hover:border-white/15"
                        }`}
                        id={`gateway-btn-${gate.id.replace(/\s/g, "-").toLowerCase()}`}
                      >
                        <span className="block text-lg mb-0.5">{gate.flag}</span>
                        <span className="text-[10px] font-bold uppercase tracking-wide">{gate.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={loading}
                  className="glow-btn w-full flex items-center justify-center space-x-3 rounded-2xl bg-gradient-to-r from-orange-600 via-rose-600 to-orange-600 bg-size-200 hover:bg-right-center py-4 text-sm font-black text-white shadow-xl shadow-orange-900/30 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed transition-all"
                  id="don-sow-seed-btn"
                >
                  {loading ? (
                    <RefreshCw className="h-5 w-5 animate-spin" />
                  ) : (
                    <Heart className="h-5 w-5 fill-current" />
                  )}
                  <span>
                    {loading
                      ? "Processing your seed..."
                      : `Sow ${currency} ${parseFloat(customAmount ? customAmount : amount || "0").toLocaleString()} as Kingdom Seed`
                    }
                  </span>
                  {!loading && <ArrowRight className="h-4 w-4" />}
                </button>

                <p className="text-center text-[10px] text-slate-600 flex items-center justify-center space-x-1">
                  <Shield className="h-3 w-3 text-slate-600" />
                  <span>Secured by 256-bit SSL. Your data is always protected.</span>
                </p>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Bottom scripture banner */}
      <div className="mt-16 divider-glow" />
      <div className="mt-8 text-center space-y-2">
        <p className="text-sm italic font-serif text-slate-400">"Now he who supplies seed to the sower and bread for food will also supply and increase your store of seed and will enlarge the harvest of your righteousness." — 2 Corinthians 9:10</p>
        <div className="flex items-center justify-center space-x-1">
          {[...Array(5)].map((_, i) => <Sparkles key={i} className="h-3 w-3 text-amber-500/40" />)}
        </div>
      </div>

    </div>
  );
}
