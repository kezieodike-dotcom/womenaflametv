import React, { useState } from "react";
import { X, Sparkles, Download, Bell, Heart, ListMusic } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const INTERESTS = ["Faith", "Prayer", "Marriage", "Family", "Purpose", "Healing", "Leadership", "Identity", "Growth"];

export default function AuthModal() {
  const { isAuthOpen, closeAuth, login, register, authError } = useAuth();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [interests, setInterests] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);

  if (!isAuthOpen) return null;

  const toggleInterest = (i: string) =>
    setInterests((prev) => (prev.includes(i) ? prev.filter((x) => x !== i) : [...prev, i]));

  const switchMode = (next: "signin" | "signup") => {
    setMode(next);
    setPassword("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password || submitting) return;
    setSubmitting(true);
    const ok =
      mode === "signup"
        ? await register(name, email, password, interests)
        : await login(email, password);
    setSubmitting(false);
    if (ok) {
      setName("");
      setEmail("");
      setPassword("");
      setInterests([]);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-neutral-900/50 p-4 backdrop-blur-sm animate-fadeInFast"
      onClick={closeAuth}
    >
      <div
        className="card animate-scaleIn w-full max-w-md overflow-hidden rounded-2xl shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative bg-gradient-to-br from-orange-500 to-amber-500 px-6 py-7 text-white">
          <button
            onClick={closeAuth}
            aria-label="Close"
            className="absolute right-4 top-4 rounded-full p-1 text-white/80 hover:bg-white/20 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-white/90">
            <Sparkles className="h-4 w-4" />
            <span>Optional — browsing is always free</span>
          </div>
          <h2 className="mt-2 font-serif text-2xl font-bold">
            {mode === "signin" ? "Welcome back" : "Create your account"}
          </h2>
          <p className="mt-1 text-sm text-white/85">
            {mode === "signin"
              ? "Sign in to unlock downloads, saved items and recommendations."
              : "Tell us what you love and unlock a personalised experience."}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 px-6 py-6">
          {mode === "signup" && (
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-neutral-500">Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Sister Deborah"
                className="field px-3.5 py-2.5 text-sm"
              />
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-neutral-500">Email address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="field px-3.5 py-2.5 text-sm"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-neutral-500">Password</label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={mode === "signup" ? "At least 6 characters" : "Your password"}
              autoComplete={mode === "signup" ? "new-password" : "current-password"}
              className="field px-3.5 py-2.5 text-sm"
            />
          </div>

          {mode === "signup" && (
            <div className="space-y-2">
              <label className="text-xs font-semibold text-neutral-500">Interests (for recommendations)</label>
              <div className="flex flex-wrap gap-1.5">
                {INTERESTS.map((i) => {
                  const active = interests.includes(i);
                  return (
                    <button
                      type="button"
                      key={i}
                      onClick={() => toggleInterest(i)}
                      className={`rounded-full border px-2.5 py-1 text-xs font-medium transition-colors ${
                        active
                          ? "border-orange-500 bg-orange-500 text-white"
                          : "border-neutral-200 text-neutral-500 dark:border-neutral-700 dark:text-neutral-400"
                      }`}
                    >
                      {i}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {authError && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-600 dark:bg-red-950/40 dark:text-red-400">
              {authError}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="btn-primary w-full rounded-xl py-3 text-sm font-bold disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting
              ? mode === "signin"
                ? "Signing in…"
                : "Creating account…"
              : mode === "signin"
                ? "Sign in"
                : "Create account"}
          </button>

          <div className="grid grid-cols-2 gap-2 pt-1 text-[11px] text-neutral-400">
            <span className="flex items-center gap-1.5"><Download className="h-3.5 w-3.5 text-orange-500" /> Download resources</span>
            <span className="flex items-center gap-1.5"><Heart className="h-3.5 w-3.5 text-orange-500" /> Save favourites</span>
            <span className="flex items-center gap-1.5"><Bell className="h-3.5 w-3.5 text-orange-500" /> New-content alerts</span>
            <span className="flex items-center gap-1.5"><ListMusic className="h-3.5 w-3.5 text-orange-500" /> Listening history</span>
          </div>

          <p className="text-center text-xs text-neutral-500">
            {mode === "signin" ? "New here?" : "Already have an account?"}{" "}
            <button
              type="button"
              onClick={() => switchMode(mode === "signin" ? "signup" : "signin")}
              className="font-bold text-orange-600 hover:underline dark:text-orange-400"
            >
              {mode === "signin" ? "Create an account" : "Sign in"}
            </button>
          </p>
          <p className="text-center text-[10px] text-neutral-400">
            Your account is secured with an encrypted password. Browsing is always free.
          </p>
        </form>
      </div>
    </div>
  );
}
