import React, { useState } from "react";
import { TabType } from "../types";
import { Flame, Menu, X, Sun, Moon, User, LogOut, Heart, Clock, ShieldCheck } from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";

interface HeaderProps {
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
}

const NAV: { label: string; tab: TabType }[] = [
  { label: "Home", tab: "home" },
  { label: "About Us", tab: "about" },
  { label: "Audio Sermons", tab: "audio" },
  { label: "Written Sermons", tab: "written" },
  { label: "E-books", tab: "ebooks" },
  { label: "Podcasts", tab: "podcasts" },
  { label: "Daily Quotes", tab: "quotes" },
  { label: "Contact Us", tab: "contact" },
];

export default function Header({ activeTab, setActiveTab }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const { user, openAuth, signOut, saved, history } = useAuth();

  const go = (tab: TabType) => {
    setActiveTab(tab);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-neutral-200/80 bg-stone-50/85 backdrop-blur-xl dark:border-neutral-800 dark:bg-neutral-950/85">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <button onClick={() => go("home")} className="flex shrink-0 items-center gap-2" id="header-logo">
          <img src="/logo.png" alt="Women Aflame TV Logo" className="h-10 w-10 object-contain" />
          <span className="font-serif text-lg font-bold tracking-tight text-neutral-900 dark:text-white hidden sm:block">
            Women <span className="text-flame">Aflame</span>
          </span>
        </button>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-0.5 xl:flex">
          {NAV.map((item) => (
            <button
              key={item.tab}
              onClick={() => go(item.tab)}
              className={`rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${
                activeTab === item.tab
                  ? "text-orange-600 dark:text-orange-400"
                  : "text-neutral-600 hover:text-neutral-900 dark:text-neutral-300 dark:hover:text-white"
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Actions */}
        <div className="flex shrink-0 items-center gap-1.5">
          <button
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white"
          >
            {theme === "dark" ? <Sun className="h-4.5 w-4.5" /> : <Moon className="h-4.5 w-4.5" />}
          </button>

          {user ? (
            <div className="relative hidden sm:block">
              <button
                onClick={() => setAccountOpen((o) => !o)}
                className="flex items-center gap-2 rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-sm font-semibold text-neutral-700 hover:border-orange-300 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-tr from-orange-500 to-amber-500 text-xs font-bold text-white">
                  {user.name.charAt(0).toUpperCase()}
                </span>
                <span className="max-w-[7rem] truncate">{user.name}</span>
              </button>
              {accountOpen && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setAccountOpen(false)} />
                  <div className="card absolute right-0 top-11 z-20 w-56 rounded-xl p-2 shadow-xl">
                    <div className="border-b border-neutral-100 px-3 py-2 dark:border-neutral-800">
                      <p className="truncate text-sm font-bold text-neutral-900 dark:text-white">{user.name}</p>
                      <p className="truncate text-xs text-neutral-500">{user.email}</p>
                    </div>
                    <div className="flex items-center justify-between px-3 py-2 text-xs text-neutral-500">
                      <span className="flex items-center gap-1.5"><Heart className="h-3.5 w-3.5 text-orange-500" /> {saved.length} saved</span>
                      <span className="flex items-center gap-1.5"><Clock className="h-3.5 w-3.5 text-orange-500" /> {history.length} played</span>
                    </div>
                    {user.isAdmin && (
                      <button
                        onClick={() => { go("admin"); setAccountOpen(false); }}
                        className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-orange-600 hover:bg-orange-50 dark:text-orange-400 dark:hover:bg-orange-500/10"
                      >
                        <ShieldCheck className="h-4 w-4" /> Admin dashboard
                      </button>
                    )}
                    <button
                      onClick={() => { signOut(); setAccountOpen(false); }}
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-neutral-600 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-800"
                    >
                      <LogOut className="h-4 w-4" /> Sign out
                    </button>
                  </div>
                </>
              )}
            </div>
          ) : (
            <button
              onClick={openAuth}
              className="hidden items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-sm font-semibold text-neutral-700 hover:border-orange-300 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200 sm:flex"
            >
              <User className="h-4 w-4" /> Sign in
            </button>
          )}

          {/* Mobile toggle */}
          <button
            onClick={() => setMobileOpen((o) => !o)}
            aria-label="Menu"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-neutral-600 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-800 xl:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="animate-fadeInFast border-t border-neutral-200 bg-stone-50 dark:border-neutral-800 dark:bg-neutral-950 xl:hidden">
          <nav className="space-y-0.5 px-4 py-4">
            {NAV.map((item) => (
              <button
                key={item.tab}
                onClick={() => go(item.tab)}
                className={`block w-full rounded-lg px-3 py-2.5 text-left text-sm font-semibold ${
                  activeTab === item.tab
                    ? "bg-orange-50 text-orange-600 dark:bg-orange-500/10 dark:text-orange-400"
                    : "text-neutral-600 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-800"
                }`}
              >
                {item.label}
              </button>
            ))}
            {user?.isAdmin && (
              <button
                onClick={() => go("admin")}
                className={`block w-full rounded-lg px-3 py-2.5 text-left text-sm font-semibold ${
                  activeTab === "admin"
                    ? "bg-orange-50 text-orange-600 dark:bg-orange-500/10 dark:text-orange-400"
                    : "text-orange-600 hover:bg-orange-50 dark:text-orange-400 dark:hover:bg-orange-500/10"
                }`}
              >
                Admin dashboard
              </button>
            )}
            <div className="pt-2">
              {user ? (
                <button
                  onClick={() => { signOut(); setMobileOpen(false); }}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-semibold text-neutral-600 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-800"
                >
                  <LogOut className="h-4 w-4" /> Sign out ({user.name})
                </button>
              ) : (
                <button
                  onClick={() => { openAuth(); setMobileOpen(false); }}
                  className="btn-primary flex w-full items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-sm font-bold"
                >
                  <User className="h-4 w-4" /> Sign in
                </button>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
