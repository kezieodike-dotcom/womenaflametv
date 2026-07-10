import React, { useEffect, useState } from "react";
import { TabType } from "./types";
import Header from "./components/Header";
import Footer from "./components/Footer";
import Home from "./components/Home";
import AboutUs from "./components/AboutUs";
import AudioSermons from "./components/AudioSermons";
import WrittenSermons from "./components/WrittenSermons";
import Ebooks from "./components/Ebooks";
import Podcasts from "./components/Podcasts";
import DailyQuotes from "./components/DailyQuotes";
import Contact from "./components/Contact";
import AdminDashboard from "./components/AdminDashboard";
import AuthModal from "./components/AuthModal";
import StickyPlayer from "./components/StickyPlayer";
import NotificationConsent from "./components/NotificationConsent";
import { usePlayer } from "./context/PlayerContext";

const VALID_TABS = ["home", "about", "audio", "written", "ebooks", "podcasts", "quotes", "contact", "admin"];

export default function App() {
  const [activeTab, setActiveTab] = useState<TabType>("home");
  const [audioSearch, setAudioSearch] = useState("");
  const { current } = usePlayer();

  // Open the right section when arriving from a notification click (/?tab=audio).
  useEffect(() => {
    const tab = new URLSearchParams(window.location.search).get("tab");
    if (tab && VALID_TABS.includes(tab)) {
      setActiveTab(tab as TabType);
      window.history.replaceState({}, "", window.location.pathname);
    }
  }, []);

  const navigate = (tab: string) => {
    setActiveTab(tab as TabType);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const searchFromHome = (query: string) => {
    setAudioSearch(query);
    setActiveTab("audio");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const renderScreen = () => {
    switch (activeTab) {
      case "home":
        return <Home onNavigate={navigate} onSearch={searchFromHome} />;
      case "about":
        return <AboutUs />;
      case "audio":
        return <AudioSermons initialSearch={audioSearch} />;
      case "written":
        return <WrittenSermons />;
      case "ebooks":
        return <Ebooks />;
      case "podcasts":
        return <Podcasts />;
      case "quotes":
        return <DailyQuotes />;
      case "contact":
        return <Contact />;
      case "admin":
        return <AdminDashboard />;
      default:
        return <Home onNavigate={navigate} onSearch={searchFromHome} />;
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col bg-stone-50 text-neutral-900 dark:bg-[#0A0505] dark:text-neutral-100">
      {/* Ambient warm glows (original flame atmosphere, dark theme only) */}
      <div className="pointer-events-none absolute right-[-10%] top-[-5%] z-0 hidden h-[500px] w-[500px] rounded-full bg-amber-600/15 blur-[120px] dark:block" />
      <div className="pointer-events-none absolute bottom-[-5%] left-[-10%] z-0 hidden h-[400px] w-[400px] rounded-full bg-red-900/15 blur-[100px] dark:block" />

      <Header activeTab={activeTab} setActiveTab={setActiveTab} />
      <main className="relative z-10 flex-grow">{renderScreen()}</main>
      <div className={`relative z-10 ${current ? "pb-20" : ""}`}>
        <Footer setActiveTab={setActiveTab} />
      </div>
      <AuthModal />
      <StickyPlayer />
      <NotificationConsent />
    </div>
  );
}
