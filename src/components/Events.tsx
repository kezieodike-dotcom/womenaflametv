import React, { useState, useEffect } from "react";
import { Calendar, MapPin, Users, Ticket, Check, RefreshCw, X, ShieldAlert, Sparkles, Download, Clock } from "lucide-react";
import { Event } from "../types";

export default function Events() {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(false);
  const [registeringEvent, setRegisteringEvent] = useState<Event | null>(null);

  // Form registration inputs
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [registrationMessage, setRegistrationMessage] = useState("");
  const [registrationSuccess, setRegistrationSuccess] = useState(false);
  const [submittingReg, setSubmittingReg] = useState(false);

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/events");
      if (response.ok) {
        const data = await response.json();
        setEvents(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenRegistration = (event: Event) => {
    setRegisteringEvent(event);
    setRegistrationSuccess(false);
    setRegistrationMessage("");
    setFullName("");
    setEmail("");
    setPhone("");
    setNotes("");
  };

  const handleRegisterOnSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || !email || !registeringEvent) return;

    setSubmittingReg(true);
    try {
      const response = await fetch("/api/events/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventId: registeringEvent.id,
          name: fullName,
          email,
          phone,
          notes
        })
      });

      const data = await response.json();
      if (response.ok && data.success) {
        setRegistrationSuccess(true);
        setRegistrationMessage(data.message || "Successfully registered!");
      } else {
        setRegistrationMessage(data.error || "An error occurred during registration. Try again.");
      }
    } catch (err) {
      console.error(err);
      setRegistrationMessage("Network failure. Registration cannot proceed.");
    } finally {
      setSubmittingReg(false);
    }
  };

  // Simulated calendar ICS invitation download
  const handleDownloadCalendarICS = () => {
    if (!registeringEvent) return;
    const icsContent = 
      `BEGIN:VCALENDAR\n` +
      `VERSION:2.0\n` +
      `BEGIN:VEVENT\n` +
      `SUMMARY:${registeringEvent.title}\n` +
      `DESCRIPTION:${registeringEvent.description.replace(/\n/g, "\\n")}\n` +
      `LOCATION:${registeringEvent.location}\n` +
      `DTSTART:${registeringEvent.date.replace(/[-:]/g, "")}\n` +
      `DTEND:${registeringEvent.endDate ? registeringEvent.endDate.replace(/[-:]/g, "") : registeringEvent.date.replace(/[-:]/g, "")}\n` +
      `END:VEVENT\n` +
      `END:VCALENDAR`;

    const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `${registeringEvent.title.toLowerCase().replace(/\s+/g, "_")}_invite.ics`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen py-8 sm:py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8" id="events-hub-root">

      {/* Ambient orbs */}
      <div className="orb-amber w-96 h-96 top-0 -right-32 opacity-30" />
      <div className="orb-rose w-72 h-72 bottom-20 -left-20 opacity-25" />

      {/* Hero Header */}
      <div className="text-center space-y-5 max-w-3xl mx-auto mb-12">
        <span className="inline-flex items-center space-x-2 rounded-full bg-gradient-to-r from-orange-500/15 to-amber-500/15 border border-orange-500/25 px-4 py-1.5 text-xs font-bold text-orange-400 tracking-widest uppercase">
          <Calendar className="h-3.5 w-3.5" />
          <span>Global Kingdom Gatherings</span>
        </span>
        <h2 className="text-4xl sm:text-5xl font-black tracking-tight text-white font-serif leading-tight">
          Upcoming <span className="gradient-text-flame">Conferences & Summits</span>
        </h2>
        <p className="text-slate-400 text-base leading-relaxed max-w-xl mx-auto">
          Join Pastor DDK, Bishop Funke Adejumo, Apostle Stephanie Ike and other global ministers for fire-filled retreats, prophetic gatherings, and virtual prayer summits.
        </p>
      </div>

      {loading ? (
        <div className="flex flex-col justify-center items-center py-24 space-y-4">
          <RefreshCw className="h-10 w-10 text-orange-500 animate-spin" />
          <p className="text-slate-500 text-sm animate-pulse">Loading kingdom gatherings...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" id="events-piles-grid">
          {events.map((evt) => (
            <div
              key={evt.id}
              className="glass-card rounded-3xl overflow-hidden flex flex-col justify-between group"
              id={`event-billboard-card-${evt.id}`}
            >
              {/* Banner Image */}
              <div className="relative h-52 bg-black overflow-hidden">
                <img
                  src={evt.bannerUrl}
                  alt={evt.title}
                  className="w-full h-full object-cover opacity-60 group-hover:opacity-80 group-hover:scale-105 transition-all duration-500"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />

                {/* Date pill */}
                <div className="absolute top-4 right-4 bg-orange-600/90 backdrop-blur-sm rounded-xl px-3 py-1.5 text-center shadow-lg">
                  <span className="block text-[10px] font-black text-orange-100 font-mono uppercase">
                    {new Date(evt.date).toLocaleDateString(undefined, { month: "short" })}
                  </span>
                  <span className="block text-xl font-black text-white leading-none">
                    {new Date(evt.date).getDate()}
                  </span>
                </div>

                {/* Free badge */}
                {evt.isFree && (
                  <div className="absolute top-4 left-4 bg-emerald-500/90 backdrop-blur-sm rounded-full px-2.5 py-0.5">
                    <span className="text-[10px] font-black text-white tracking-widest uppercase">Free</span>
                  </div>
                )}
              </div>

              {/* Content */}
              <div className="p-5 space-y-4 flex-1">
                <div className="space-y-1">
                  <h3 className="text-base font-black text-slate-100 font-serif leading-snug group-hover:text-orange-300 transition-colors">{evt.title}</h3>
                  <p className="text-xs text-orange-400 font-semibold italic">{evt.subtitle}</p>
                </div>

                <p className="text-xs text-slate-400 leading-relaxed font-sans line-clamp-3">{evt.description}</p>

                <div className="space-y-2 pt-3 border-t border-white/5 text-xs text-slate-500">
                  <div className="flex items-center space-x-2.5">
                    <Clock className="h-3.5 w-3.5 text-orange-500 shrink-0" />
                    <span>{new Date(evt.date).toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })} UTC</span>
                  </div>
                  <div className="flex items-center space-x-2.5">
                    <MapPin className="h-3.5 w-3.5 text-orange-500 shrink-0" />
                    <span className="truncate">{evt.location}</span>
                  </div>
                  <div className="flex items-center space-x-2.5">
                    <Users className="h-3.5 w-3.5 text-orange-500 shrink-0" />
                    <span>Capacity: <strong className="text-slate-400">{evt.capacity}</strong> believers</span>
                  </div>
                </div>
              </div>

              {/* Register CTA */}
              <div className="p-5 pt-0">
                <button
                  onClick={() => handleOpenRegistration(evt)}
                  className="glow-btn w-full flex items-center justify-center space-x-2 rounded-2xl bg-gradient-to-r from-orange-600 to-rose-600 py-3 text-xs font-black text-white shadow-md cursor-pointer transition-all"
                  id={`register-btn-${evt.id}`}
                >
                  <Ticket className="h-4 w-4" />
                  <span>{evt.isFree ? "Reserve Free Spot" : "Book Your Place"}</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Registration Modal */}
      {registeringEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto animate-fadeIn" id="events-registration-modal" onClick={() => setRegisteringEvent(null)}>
          <div className="glass-panel-glow rounded-3xl max-w-xl w-full overflow-hidden shadow-2xl my-8 relative" onClick={e => e.stopPropagation()}>
            
            {/* Top accent */}
            <div className="h-1.5 bg-gradient-to-r from-orange-600 to-rose-600" />

            {/* Close button */}
            <button
              onClick={() => setRegisteringEvent(null)}
              className="absolute right-4 top-6 h-8 w-8 flex items-center justify-center rounded-full bg-black/50 border border-white/15 text-slate-400 hover:text-white transition-all z-10"
            >
              <X className="h-4 w-4" />
            </button>

            {/* Modal Header */}
            <div className="relative bg-gradient-to-br from-orange-900/60 to-rose-950/60 px-6 py-6 space-y-1">
              <div className="absolute right-6 top-4 text-orange-500/8 pointer-events-none">
                <Calendar className="h-20 w-20" />
              </div>
              <h3 className="text-xl font-black text-white font-serif">Reserve Your Place</h3>
              <p className="text-xs text-orange-300 font-semibold">{registeringEvent.title}</p>
            </div>

            {/* Body contents */}
            <div className="p-6">
              {registrationSuccess ? (
                <div className="space-y-6 text-center" id="registration-success-curtain">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/15 p-2 border border-emerald-500/30">
                    <Check className="h-6 w-6 text-emerald-400" />
                  </div>
                  
                  <div className="space-y-2">
                    <h4 className="text-base font-bold text-white uppercase font-serif tracking-wider">Spot Confirmed!</h4>
                    <p className="text-sm text-slate-300 px-4 leading-relaxed font-sans">{registrationMessage}</p>
                    <p className="text-xs text-slate-400">Please bookmark the date in your calendars or click below to retrieve an invitation.</p>
                  </div>

                  {/* Actions post registration */}
                  <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                    <button
                      onClick={handleDownloadCalendarICS}
                      className="w-full sm:w-auto flex items-center justify-center space-x-1.5 rounded-lg bg-orange-600 hover:bg-orange-500 text-white px-5 py-2.5 text-xs font-bold"
                    >
                      <Download className="h-4 w-4" />
                      <span>Download iCalendar invite</span>
                    </button>
                    
                    <button
                      onClick={() => setRegisteringEvent(null)}
                      className="w-full sm:w-auto rounded-lg border border-slate-800 hover:bg-slate-850 text-slate-400 px-5 py-2.5 text-xs font-semibold"
                    >
                      Done / Close
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleRegisterOnSubmit} className="space-y-4">
                  {registrationMessage && (
                    <div className="rounded-lg bg-red-500/10 border border-red-500/20 p-3 text-xs text-red-400 flex items-start space-x-1.5">
                      <ShieldAlert className="h-4.5 w-4.5 shrink-0" />
                      <span>{registrationMessage}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="block text-[10px] font-mono uppercase tracking-widest text-slate-500">Full Name *</label>
                      <input
                        type="text" required placeholder="Sister Deborah"
                        value={fullName} onChange={(e) => setFullName(e.target.value)}
                        className="w-full rounded-xl border border-white/10 bg-black/30 py-2.5 px-3.5 text-xs text-white placeholder-white/20 input-glow transition-all"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="block text-[10px] font-mono uppercase tracking-widest text-slate-500">Email Address *</label>
                      <input
                        type="email" required placeholder="deborah@example.com"
                        value={email} onChange={(e) => setEmail(e.target.value)}
                        className="w-full rounded-xl border border-white/10 bg-black/30 py-2.5 px-3.5 text-xs text-white placeholder-white/20 input-glow transition-all"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-[10px] font-mono uppercase tracking-widest text-slate-500">Mobile Phone <span className="text-slate-600 normal-case">(for SMS alerts)</span></label>
                    <input
                      type="text" placeholder="+234 812 345 6789"
                      value={phone} onChange={(e) => setPhone(e.target.value)}
                      className="w-full rounded-xl border border-white/10 bg-black/30 py-2.5 px-3.5 text-xs text-white placeholder-white/20 input-glow transition-all"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-[10px] font-mono uppercase tracking-widest text-slate-500">Prayer Focus / Expectations</label>
                    <textarea
                      rows={3} placeholder="e.g. Seeking breakthroughs, spiritual repositioning, divine guidance..."
                      value={notes} onChange={(e) => setNotes(e.target.value)}
                      className="w-full rounded-xl border border-white/10 bg-black/30 py-2.5 px-3.5 text-xs text-white placeholder-white/20 input-glow resize-none transition-all"
                    />
                  </div>

                  <p className="text-[10px] text-slate-500 leading-normal">
                    * By subscribing, you agree to receive digital notifications from Women Aflame TV. We strictly guard your details.
                  </p>

                  <button
                    type="submit" disabled={submittingReg}
                    className="glow-btn w-full flex items-center justify-center space-x-2 rounded-2xl bg-gradient-to-r from-orange-600 to-rose-600 py-3.5 text-xs font-black text-white shadow-lg cursor-pointer disabled:opacity-50 transition-all"
                  >
                    {submittingReg ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                    <span>{submittingReg ? "Submitting reservation..." : "Reserve My Kingdom Spot"}</span>
                  </button>
                </form>
              )}
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
