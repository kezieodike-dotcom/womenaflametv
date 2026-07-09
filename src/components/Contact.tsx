import React, { useState } from "react";
import { Mail, Phone, MapPin, Send, Check, MessageSquare, ShieldAlert, Lightbulb, HelpCircle } from "lucide-react";
import { Page, PageHeading } from "./ui";

const CATEGORIES = [
  { value: "General enquiry", Icon: HelpCircle, hint: "Questions about the platform or ministry" },
  { value: "Feedback & suggestions", Icon: Lightbulb, hint: "Ideas to help us improve" },
  { value: "Copyright / content removal", Icon: ShieldAlert, hint: "Request that content be reviewed or removed" },
  { value: "Other support", Icon: MessageSquare, hint: "Anything else we can help with" },
];

export default function Contact() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [category, setCategory] = useState(CATEGORIES[0].value);
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState("");
  const [error, setError] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !message) return;
    setSubmitting(true);
    setError("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, category, message }),
      });
      const data = await res.json();
      if (res.ok) {
        setDone(data.message || "Thank you — your message has been received.");
        setName(""); setEmail(""); setMessage(""); setCategory(CATEGORIES[0].value);
      } else {
        setError(data.error || "Something went wrong. Please try again.");
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Page id="contact">
      <PageHeading eyebrow="Contact Us" title="We'd love to hear from you" subtitle="Whether it's a question, feedback, or a content request — send us a note and we'll reply within 48 hours." />

      <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Contact info */}
        <div className="space-y-4 lg:col-span-4">
          {[
            { Icon: Mail, title: "Email", lines: ["womenaflametv@gmail.com"] },
            { Icon: Phone, title: "Phone", lines: ["07037521749"] },
            { Icon: MapPin, title: "Location", lines: ["Lagos, Nigeria"] },
          ].map(({ Icon, title, lines }) => (
            <div key={title} className="card flex items-start gap-4 p-5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-orange-600 dark:bg-orange-500/10 dark:text-orange-400">
                <Icon className="h-5 w-5" />
              </span>
              <div>
                <h3 className="text-sm font-bold text-neutral-900 dark:text-white">{title}</h3>
                {lines.map((l) => <p key={l} className="text-sm text-neutral-500 dark:text-neutral-400">{l}</p>)}
              </div>
            </div>
          ))}
          <div className="panel-warm rounded-2xl p-5">
            <p className="font-serif text-sm italic leading-relaxed text-neutral-700 dark:text-neutral-300">
              "The Lord is near to all who call upon Him." — Psalm 145:18
            </p>
          </div>
        </div>

        {/* Form */}
        <div className="card p-6 sm:p-8 lg:col-span-8">
          {done ? (
            <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-500/15">
                <Check className="h-7 w-7" />
              </span>
              <h3 className="font-serif text-xl font-bold text-neutral-900 dark:text-white">Message sent</h3>
              <p className="max-w-sm text-sm text-neutral-500 dark:text-neutral-400">{done}</p>
              <button onClick={() => setDone("")} className="mt-2 text-sm font-bold text-orange-600 hover:underline dark:text-orange-400">Send another message</button>
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-5">
              {/* Category */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-neutral-700 dark:text-neutral-300">What is this about?</label>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {CATEGORIES.map(({ value, Icon, hint }) => {
                    const active = category === value;
                    return (
                      <button
                        type="button"
                        key={value}
                        onClick={() => setCategory(value)}
                        className={`flex items-start gap-3 rounded-xl border p-3 text-left transition-colors ${
                          active
                            ? "border-orange-500 bg-orange-50 dark:bg-orange-500/10"
                            : "border-neutral-200 hover:border-orange-300 dark:border-neutral-700"
                        }`}
                      >
                        <Icon className={`mt-0.5 h-4.5 w-4.5 shrink-0 ${active ? "text-orange-600 dark:text-orange-400" : "text-neutral-400"}`} />
                        <span>
                          <span className="block text-sm font-semibold text-neutral-900 dark:text-white">{value}</span>
                          <span className="block text-xs text-neutral-500 dark:text-neutral-400">{hint}</span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-neutral-700 dark:text-neutral-300">Name</label>
                  <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" className="field px-3.5 py-2.5 text-sm" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-neutral-700 dark:text-neutral-300">Email <span className="text-orange-500">*</span></label>
                  <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="field px-3.5 py-2.5 text-sm" />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-neutral-700 dark:text-neutral-300">Message <span className="text-orange-500">*</span></label>
                <textarea required rows={5} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="How can we help?" className="field resize-none px-3.5 py-2.5 text-sm" />
              </div>

              {error && <p className="text-sm text-rose-500">{error}</p>}

              <button type="submit" disabled={submitting} className="btn-primary flex w-full items-center justify-center gap-2 rounded-xl py-3.5 text-sm font-bold">
                <Send className="h-4 w-4" />
                {submitting ? "Sending…" : "Send message"}
              </button>
            </form>
          )}
        </div>
      </div>
    </Page>
  );
}
