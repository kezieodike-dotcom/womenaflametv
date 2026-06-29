import React, { useState } from "react";
import { TabType } from "../types";
import { Flame, Menu, X, Radio, Heart, Bell } from "lucide-react";

interface HeaderProps {
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
}

export default function Header({ activeTab, setActiveTab }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const menuItems: { label: string; tab: TabType }[] = [
    { label: "Home", tab: "home" },
    { label: "About", tab: "about" },
    { label: "Watch TV", tab: "watch" },
    { label: "Ministers", tab: "ministers" },
    { label: "Blog & Resources", tab: "blog" },
    { label: "Contact", tab: "contact" },
  ];

  const handleTabClick = (tab: TabType) => {
    setActiveTab(tab);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/5 bg-[#0A0505]/80 backdrop-blur-xl">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        
        {/* Logo Section */}
        <div 
          onClick={() => handleTabClick("home")} 
          className="flex cursor-pointer items-center space-x-2"
          id="header-logo-container"
        >
          <div className="relative flex h-9 w-9 items-center justify-center rounded-full bg-linear-to-tr from-orange-600 via-amber-500 to-rose-700 p-0.5 shadow-lg shadow-orange-500/10">
            <Flame className="h-5 w-5 text-white animate-pulse" />
          </div>
          <div>
            <h1 className="text-base font-bold tracking-tight text-white font-sans flex items-center">
              WOMEN <span className="bg-linear-to-r from-orange-400 to-amber-200 bg-clip-text text-transparent ml-1 font-black uppercase">AFLAME TV</span>
            </h1>
          </div>
        </div>

        {/* Desktop Navigation */}
        <nav className="hidden lg:flex items-center space-x-1" id="desktop-nav-menu">
          {menuItems.map((item) => (
            <button
              id={`nav-btn-${item.tab}`}
              key={item.tab}
              onClick={() => handleTabClick(item.tab)}
              className={`relative px-3 py-1.5 text-xs font-bold uppercase tracking-wider transition-colors rounded-full ${
                activeTab === item.tab
                  ? "text-orange-400 bg-white/5"
                  : "text-white/70 hover:text-white hover:bg-white/5"
              }`}
            >
              {item.label}
              {activeTab === item.tab && (
                <div className="absolute bottom-0 left-2 right-2 h-[2px] bg-linear-to-r from-orange-500 to-amber-400 rounded-full" />
              )}
            </button>
          ))}
        </nav>

        {/* Action Buttons & Badges */}
        <div className="hidden lg:flex items-center space-x-4" id="header-actions">
          {/* Admin panel link */}
          <button
            onClick={() => handleTabClick("admin")}
            className={`px-3 py-1 text-[11px] font-mono rounded-full border transition-all uppercase tracking-wider ${
              activeTab === "admin"
                ? "bg-amber-500/20 text-amber-400 border-amber-500/40"
                : "bg-white/5 text-white/50 border-white/10 hover:text-white"
            }`}
            id="admin-nav-btn"
          >
            Console
          </button>
        </div>

        {/* Mobile menu trigger */}
        <div className="flex lg:hidden items-center space-x-2.5">
          <button
            onClick={() => handleTabClick("admin")}
            className="px-2.5 py-1 text-[10px] font-mono rounded-full bg-white/5 border border-white/10 text-white/60 hover:text-white"
          >
            Console
          </button>
          
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="rounded-full bg-white/5 border border-white/10 p-2 text-white/70 hover:text-white focus:outline-none"
            aria-label="Toggle menu"
            id="mobile-menu-toggle"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden bg-[#0A0505]/95 backdrop-blur-xl border-b border-white/5 animate-fadeIn" id="mobile-drawer">
          <div className="space-y-1 px-4 py-4 pb-6">
            {menuItems.map((item) => (
              <button
                key={item.tab}
                onClick={() => handleTabClick(item.tab)}
                className={`block w-full text-left px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-lg transition-colors ${
                  activeTab === item.tab
                    ? "bg-white/10 text-orange-400 font-bold"
                    : "text-white/70 hover:bg-white/5 hover:text-white"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
