import React, { useState, useEffect } from "react";
import { User, Globe, Youtube, Facebook, Instagram, Twitter, BookOpen, Heart, Award, Play, X, ChevronRight, Sparkles, Quote, MapPin, ExternalLink } from "lucide-react";
import { Video } from "../types";

const BISHOP_FUNKE_IMAGE = "/bishop-funke-felix-adejumo.jpg";

interface MinisterProfile {
  id: string;
  name: string;
  title: string;
  heading: string;
  image: string;
  bio: string;
  ministryName: string;
  locations: string[];
  website: string;
  socials: { instagram?: string; facebook?: string; youtube?: string; twitter?: string; };
  keyTopics: string[];
  quotes: string;
  color: string;
}

export default function Ministers() {
  const [activeMinId, setActiveMinId] = useState<string>("ddk");
  const [videos, setVideos] = useState<Video[]>([]);
  const [playingVideo, setPlayingVideo] = useState<Video | null>(null);

  useEffect(() => {
    fetch("/api/videos")
      .then((res) => res.ok && res.json())
      .then((data) => data && setVideos(data))
      .catch((err) => console.error("Error fetching minister videos:", err));
  }, []);

  const ministers: MinisterProfile[] = [
    {
      id: "ddk",
      name: "Pastor DDK",
      title: "Debola Deji-Kurunmi",
      heading: "Strategic Christian Teacher & Visionary Mentor",
      image: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=600",
      bio: "Pastor Debola Deji-Kurunmi (affectionately called Pastor DDK) is an ordained teacher of the Word, speaker, author, and transformational coach. She is the founder of the 'Imisi 3D' group and the executive mentor of the 'DDK Mentorship Group', guiding thousands of women globally to identify their divine calling, unlock intellectual capacity, and optimize their spiritual assignments. Her style is deep, systematic, and highly prophetic, marrying high-impact marketplace excellence with pure apostolic fires.",
      ministryName: "DDK Ministries & Conclave Global",
      locations: ["Lagos, Nigeria", "London, UK", "Houston, USA"],
      website: "https://www.deboladejikurunmi.com",
      socials: { instagram: "https://instagram.com", facebook: "https://facebook.com", youtube: "https://youtube.com/results?search_query=Pastor+DDK" },
      keyTopics: ["Apostolic Altars", "Spiritual Authority", "Marketplace Intercession", "Purpose Execution"],
      quotes: "Spiritual authority doesn't locate you in a hurry. It locates you in the secret chamber where you are completely broken, compliant, and ready to carry the Master's raw instructions.",
      color: "from-orange-600 to-rose-600"
    },
    {
      id: "funke",
      name: "Bishop Funke Felix Adejumo",
      title: "Rev. Dr. Funke Felix Adejumo",
      heading: "Global Voice of Maternal Dignity & Family Honor",
      image: BISHOP_FUNKE_IMAGE,
      bio: "Rev. Dr. Funke Felix Adejumo is a leading voice in Christian marital counseling, woman empowerment, and multigenerational impact. Co-founder of Agape Christian Ministries alongside her husband Bishop Felix Adejumo, she is the pioneer of the 'Grace Orphanage' and the 'Funke Felix Adejumo Foundation'. Having spoken in over 50 nations, her messages hold an unparalleled weight of motherly guidance, family stability, honor, financial self-reliance, and raising godly children in modern cultures.",
      ministryName: "FFA Foundation & Agape Ministries",
      locations: ["Akure, Nigeria", "Atlanta, USA", "Toronto, Canada"],
      website: "https://funkefelixadejumo.org",
      socials: { instagram: "https://instagram.com", facebook: "https://facebook.com", youtube: "https://youtube.com/results?search_query=Funke+Felix+Adejumo", twitter: "https://twitter.com" },
      keyTopics: ["Domestic Honor", "Marriage Wisdom", "Raising Spiritual Champions", "Financial Self-Reliance"],
      quotes: "A woman should be an asset, not a liability! Raise yourself in the word, stand in fierce prayer for your husband, and let your lifestyle write a bible your kids will look back and read.",
      color: "from-amber-500 to-orange-600"
    },
    {
      id: "dinna",
      name: "Rev. Dinna Osayi",
      title: "Rev. Dinna Osayi",
      heading: "Apostolic Prayer Warrior & Anchor of Revival",
      image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=600",
      bio: "Rev. Dinna Osayi coordinates intensive prayer altars and revival programs globally. Working hand-in-hand with Apostle Arome Osayi of the 'Remnant Christian Network', she focuses heavily on establishing strong individual prayer templates. Her teachings address foundations, pulling down structural delays, high praise covenants, household deliverance, and structural devotion. Her ministry serves as a primary spiritual nursery for young believers seeking raw revival discipline.",
      ministryName: "Apostle & Rev. Dinna Osayi Altars",
      locations: ["Makurdi, Nigeria", "Johannesburg, SA", "Berlin, Germany"],
      website: "https://rcnglobal.org",
      socials: { instagram: "https://instagram.com", youtube: "https://youtube.com/results?search_query=Dinna+Osayi" },
      keyTopics: ["Foundations & Altars", "Praise Deliverance", "Chamber of Waiting", "Spiritual Discipline"],
      quotes: "Praise is active warfare when done in the Spirit. As you strike the sound tabernacle of devotion, God proceeds to shake loose the foundations of delay and establishes your title of grace.",
      color: "from-rose-600 to-orange-600"
    },
    {
      id: "steph",
      name: "Apostle Stephanie Ike",
      title: "Apostle Stephanie Ike Okafor",
      heading: "Prophetic Speaker & Catalyst of Transformational Light",
      image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=600",
      bio: "Apostle Stephanie Ike is a prominent Christian leader, author, and voice of strategic clarity. Formerly leading ministries in Los Angeles and partnering with One LA, her messages connect divine scriptural insights practically with modern human contexts. Her apostolic focus equips people to discover their kingdom identities, conquer fear, heal from historical wounds, and transition into prophetic assignments under the absolute Lordship of Jesus Christ.",
      ministryName: "Stephanie Ike Ministries",
      locations: ["Los Angeles, USA", "Houston, USA", "London, UK"],
      website: "https://www.stephanieike.com",
      socials: { instagram: "https://instagram.com", facebook: "https://facebook.com", twitter: "https://twitter.com", youtube: "https://youtube.com/results?search_query=Stephanie+Ike" },
      keyTopics: ["Kingdom Identity", "Healing Toxic Patterns", "Spiritual Warfare", "Bold Compliance"],
      quotes: "Do not shrink back when the Lord requires your voice. The preparation season was tough because the magnitude of the assignment requires an uncompromised structural alignment with His Word.",
      color: "from-violet-500 to-rose-500"
    },
    {
      id: "mary",
      name: "Pastor Mary Ochenjele",
      title: "Pastor Mary Ochenjele",
      heading: "Intercessory Leader & Oracle of Healing Grace",
      image: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=600",
      bio: "Pastor Mary Ochenjele is a deep, passionate minister who specializes in counseling, intercessor nurseries, and healing fellowships. She runs strategic retreats aimed at spiritual replenishment for mothers, wives, and female leaders. Her teaching style focuses on emotional healing, inner-man reconstruction, and the power of silent compliance. She coordinates multiple online and physical prayer summit lines that have birthed testimonies worldwide.",
      ministryName: "Aflame Prayer Summit Nursery",
      locations: ["Abuja, Nigeria", "Maryland, USA", "Accra, Ghana"],
      website: "https://womenaflame.tv",
      socials: { instagram: "https://instagram.com", facebook: "https://facebook.com", youtube: "https://youtube.com/results?search_query=Mary+Ochenjele" },
      keyTopics: ["Inner Healing", "Intercession Chambers", "Quiet Fellowship", "Mentorship Pillars"],
      quotes: "Spiritual longevity requires a highly protected interior temple. Keep your gaze clean, hide inside His wings, and let your speech be continuously seasoned with salt and grace.",
      color: "from-emerald-500 to-teal-600"
    }
  ];

  const activeMin = ministers.find((m) => m.id === activeMinId) || ministers[0];

  const ministerVideos = videos.filter(
    (v) => v.minister.toLowerCase().includes(activeMin.name.toLowerCase()) ||
      activeMin.name.toLowerCase().includes(v.minister.toLowerCase())
  );

  return (
    <div className="min-h-screen py-8 sm:py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8" id="ministers-directory-root">

      {/* Ambient orbs */}
      <div className="orb-amber w-96 h-96 top-0 -right-32 opacity-30" />
      <div className="orb-rose w-72 h-72 bottom-20 -left-20 opacity-25" />

      {/* Hero Header */}
      <div className="text-center space-y-4 max-w-3xl mx-auto mb-12">
        <span className="inline-flex items-center space-x-2 rounded-full bg-gradient-to-r from-orange-500/15 to-amber-500/15 border border-orange-500/25 px-4 py-1.5 text-xs font-bold text-orange-400 tracking-widest uppercase">
          <Award className="h-3.5 w-3.5" />
          <span>Anointed Voices of Restoration</span>
        </span>
        <h2 className="text-4xl sm:text-5xl font-black tracking-tight text-white font-serif leading-tight">
          Meet the <span className="gradient-text-flame">Ministers of God</span>
        </h2>
        <p className="text-slate-400 text-base leading-relaxed">
          Amplifying the Gospel through seasoned, spirit-led women called into global kingdom assignments. Learn from their lives, teachings, and testimonies.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

        {/* ===== LEFT: Minister Roster ===== */}
        <div className="lg:col-span-4 space-y-3">
          <p className="text-[10px] font-mono uppercase tracking-widest text-slate-500 px-1">Ministry Roster</p>
          <div className="flex flex-col space-y-2">
            {ministers.map((min) => {
              const active = min.id === activeMinId;
              return (
                <button
                  key={min.id}
                  onClick={() => setActiveMinId(min.id)}
                  className={`w-full flex items-center space-x-4 p-4 rounded-2xl text-left border transition-all duration-300 cursor-pointer group ${
                    active
                      ? "glass-panel-warm border-orange-500/30 shadow-lg shadow-orange-900/10"
                      : "glass-card border-white/5 hover:border-white/15"
                  }`}
                  id={`minister-nav-item-${min.id}`}
                >
                  {/* Avatar with gradient ring */}
                  <div className={`h-12 w-12 rounded-xl overflow-hidden shrink-0 ${active ? `ring-2 ring-offset-2 ring-offset-[#0A0505] bg-gradient-to-br ${min.color}` : "border border-white/10"}`}>
                    <img
                      src={min.image}
                      alt={min.name}
                      className="h-full w-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </div>

                  <div className="flex-1 min-w-0">
                    <h4 className={`text-sm font-black truncate font-sans ${active ? "text-orange-300" : "text-slate-200"}`}>
                      {min.name}
                    </h4>
                    <p className="text-[11px] text-slate-500 truncate font-mono">{min.locations[0]}</p>
                  </div>

                  <ChevronRight className={`h-4 w-4 shrink-0 transition-all ${active ? "text-orange-400 translate-x-0.5" : "text-slate-700 group-hover:text-slate-500"}`} />
                </button>
              );
            })}
          </div>
        </div>

        {/* ===== RIGHT: Active Minister Profile ===== */}
        <div className="lg:col-span-8 space-y-6" id="minister-profile-panel">

          {/* Profile header card */}
          <div className="glass-panel-glow rounded-3xl overflow-hidden">
            {/* Color band gradient strip */}
            <div className={`h-1.5 bg-gradient-to-r ${activeMin.color}`} />

            <div className="p-6 md:p-8 space-y-6">
              {/* Top: Photo + name info */}
              <div className="flex flex-col md:flex-row gap-6 items-start md:items-center">
                <div className={`h-28 w-28 md:h-36 md:w-36 rounded-2xl overflow-hidden bg-slate-900 shrink-0 ring-2 ring-offset-2 ring-offset-[#0A0505] bg-gradient-to-br ${activeMin.color}`}>
                  <img
                    src={activeMin.image}
                    alt={activeMin.name}
                    className="h-full w-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>

                <div className="space-y-2 flex-1">
                  <h3 className="text-2xl md:text-3xl font-black text-white leading-tight font-serif">
                    {activeMin.name}
                  </h3>
                  <p className={`text-xs font-mono tracking-widest uppercase font-bold bg-gradient-to-r ${activeMin.color} bg-clip-text text-transparent`}>
                    {activeMin.title}
                  </p>
                  <p className="text-sm text-slate-300 italic">{activeMin.heading}</p>

                  <div className="flex flex-wrap gap-2 pt-1">
                    <span className="flex items-center space-x-1.5 text-xs text-slate-500 bg-white/4 border border-white/8 px-2.5 py-1 rounded-lg">
                      <User className="h-3 w-3 text-orange-500" />
                      <span>{activeMin.ministryName}</span>
                    </span>
                    <span className="flex items-center space-x-1.5 text-xs text-slate-500 bg-white/4 border border-white/8 px-2.5 py-1 rounded-lg">
                      <MapPin className="h-3 w-3 text-orange-500" />
                      <span>{activeMin.locations.join(" • ")}</span>
                    </span>
                  </div>
                </div>
              </div>

              {/* Biography + details grid */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 pt-4 border-t border-white/5">

                <div className="md:col-span-8 space-y-5">
                  <div className="space-y-2">
                    <p className="text-[10px] font-mono uppercase tracking-widest text-slate-600">Ministry Narrative</p>
                    <p className="text-sm text-slate-300 leading-relaxed font-sans">{activeMin.bio}</p>
                  </div>

                  {/* Prophetic quote */}
                  <div className="glass-panel-warm rounded-2xl p-5 relative border border-orange-500/10">
                    <Quote className="h-6 w-6 text-orange-500/25 absolute -top-1 left-4" />
                    <p className="text-sm text-slate-200 italic font-serif leading-relaxed pt-2">{activeMin.quotes}</p>
                    <p className="text-right text-xs font-bold font-mono text-orange-400 mt-2">— {activeMin.name}</p>
                  </div>
                </div>

                <div className="md:col-span-4 space-y-5">
                  {/* Altars of Focus */}
                  <div className="space-y-2">
                    <p className="text-[10px] font-mono uppercase tracking-widest text-slate-600">Altars of Focus</p>
                    <div className="space-y-1.5">
                      {activeMin.keyTopics.map((topic, i) => (
                        <div key={i} className="flex items-center space-x-2 text-xs text-slate-400">
                          <div className="h-5 w-5 rounded-full bg-orange-500/10 border border-orange-500/20 flex items-center justify-center shrink-0">
                            <BookOpen className="h-2.5 w-2.5 text-amber-500" />
                          </div>
                          <span>{topic}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* External website */}
                  <div className="space-y-2">
                    <p className="text-[10px] font-mono uppercase tracking-widest text-slate-600">Official Ministry</p>
                    <a
                      href={activeMin.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`glow-btn w-full flex items-center justify-center space-x-2 rounded-xl bg-gradient-to-r ${activeMin.color} px-4 py-2.5 text-xs font-bold text-white shadow-md transition-all cursor-pointer`}
                      id={`minister-external-website-${activeMin.id}`}
                    >
                      <Globe className="h-3.5 w-3.5" />
                      <span>Visit Ministry Website</span>
                      <ExternalLink className="h-3 w-3 opacity-70" />
                    </a>
                  </div>

                  {/* Social media */}
                  <div className="space-y-2">
                    <p className="text-[10px] font-mono uppercase tracking-widest text-slate-600">Social Channels</p>
                    <div className="flex items-center space-x-3">
                      {activeMin.socials.instagram && (
                        <a href={activeMin.socials.instagram} target="_blank" rel="noopener noreferrer" className="h-8 w-8 flex items-center justify-center rounded-lg bg-white/5 border border-white/10 text-slate-400 hover:text-orange-400 hover:border-orange-500/30 transition-all">
                          <Instagram className="h-4 w-4" />
                        </a>
                      )}
                      {activeMin.socials.facebook && (
                        <a href={activeMin.socials.facebook} target="_blank" rel="noopener noreferrer" className="h-8 w-8 flex items-center justify-center rounded-lg bg-white/5 border border-white/10 text-slate-400 hover:text-orange-400 hover:border-orange-500/30 transition-all">
                          <Facebook className="h-4 w-4" />
                        </a>
                      )}
                      {activeMin.socials.youtube && (
                        <a href={activeMin.socials.youtube} target="_blank" rel="noopener noreferrer" className="h-8 w-8 flex items-center justify-center rounded-lg bg-white/5 border border-white/10 text-slate-400 hover:text-orange-400 hover:border-orange-500/30 transition-all">
                          <Youtube className="h-4 w-4" />
                        </a>
                      )}
                      {activeMin.socials.twitter && (
                        <a href={activeMin.socials.twitter} target="_blank" rel="noopener noreferrer" className="h-8 w-8 flex items-center justify-center rounded-lg bg-white/5 border border-white/10 text-slate-400 hover:text-orange-400 hover:border-orange-500/30 transition-all">
                          <Twitter className="h-4 w-4" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Featured Teachings by this minister */}
              <div className="pt-4 border-t border-white/5 space-y-4">
                <div className="flex items-center justify-between">
                  <p className="text-[10px] font-mono uppercase tracking-widest text-slate-500">Featured Teachings</p>
                  {ministerVideos.length > 0 && (
                    <span className="text-[10px] text-slate-600 font-mono">{ministerVideos.length} available</span>
                  )}
                </div>

                {ministerVideos.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-white/5 p-6 text-center">
                    <Sparkles className="h-6 w-6 mx-auto text-orange-500/25 mb-2 animate-pulse" />
                    <p className="text-xs text-slate-600 italic">No archived teachings for this minister yet. Check back soon.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {ministerVideos.map((vid) => (
                      <button
                        key={vid.id}
                        onClick={() => setPlayingVideo(vid)}
                        className="glass-card rounded-xl p-3 flex items-center space-x-3 text-left group cursor-pointer"
                        id={`minister-video-link-${vid.id}`}
                      >
                        <div className="h-12 w-20 rounded-lg overflow-hidden bg-slate-950 shrink-0 relative">
                          <img
                            src={vid.thumbnailUrl || `https://img.youtube.com/vi/${vid.youtubeId}/mqdefault.jpg`}
                            alt={vid.title}
                            className="h-full w-full object-cover opacity-75 group-hover:opacity-100 transition-opacity"
                            referrerPolicy="no-referrer"
                          />
                          <div className="absolute inset-0 flex items-center justify-center bg-black/40 group-hover:bg-black/20 transition-colors">
                            <Play className="h-4 w-4 text-white fill-current" />
                          </div>
                        </div>
                        <div className="min-w-0 flex-1">
                          <h5 className="text-xs font-bold text-slate-200 truncate group-hover:text-orange-300 transition-colors font-sans">{vid.title}</h5>
                          <span className="text-[10px] text-slate-600 font-mono">{vid.category} • {vid.duration}</span>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Video Modal */}
      {playingVideo && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fadeIn"
          id="ministers-video-modal"
          onClick={() => setPlayingVideo(null)}
        >
          <div
            className="glass-panel-glow rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl relative my-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className={`h-1 bg-gradient-to-r ${activeMin.color}`} />
            <button
              onClick={() => setPlayingVideo(null)}
              className="absolute right-4 top-4 z-10 h-8 w-8 flex items-center justify-center rounded-full bg-black/50 border border-white/15 text-slate-400 hover:text-white hover:bg-black/80 transition-all"
            >
              <X className="h-4 w-4" />
            </button>
            <div className="aspect-video bg-black">
              <iframe
                className="w-full h-full"
                src={`https://www.youtube.com/embed/${playingVideo.youtubeId}?autoplay=1`}
                title={playingVideo.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
            <div className="p-5 space-y-2">
              <span className="text-[9px] font-mono bg-orange-500/10 border border-orange-500/20 text-orange-400 px-2 py-0.5 rounded-full uppercase font-black">
                {playingVideo.category}
              </span>
              <h4 className="text-base font-black text-slate-100 font-serif">{playingVideo.title}</h4>
              <p className="text-xs text-slate-400 leading-relaxed font-sans">{playingVideo.description}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
