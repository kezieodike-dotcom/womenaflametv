import React from "react";
import { TabType } from "../types";
import { Flame, Mail, Phone, MapPin, Youtube, Facebook, Instagram } from "lucide-react";

interface FooterProps {
  setActiveTab: (tab: TabType) => void;
}

const LINKS: { label: string; tab: TabType }[] = [
  { label: "Audio Sermons", tab: "audio" },
  { label: "Written Sermons", tab: "written" },
  { label: "E-books", tab: "ebooks" },
  { label: "Podcast Recommendations", tab: "podcasts" },
  { label: "Daily Quotes", tab: "quotes" },
  { label: "About Us", tab: "about" },
];

export default function Footer({ setActiveTab }: FooterProps) {
  const go = (tab: TabType) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="border-t border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-950">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-3">
          {/* Brand */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <img src="/logo.png" alt="Women Aflame TV Logo" className="h-10 w-10 object-contain" />
              <span className="font-serif text-lg font-bold text-neutral-900 dark:text-white">
                Women <span className="text-flame">Aflame</span> TV
              </span>
            </div>
            <p className="max-w-xs text-sm leading-relaxed text-neutral-500 dark:text-neutral-400">
              A clean, ad-free home for Christ-centred teaching from anointed women of God — sermons, e-books, podcasts and daily encouragement.
            </p>
          </div>

          {/* Quick links */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-neutral-900 dark:text-white">Quick Links</h3>
            <ul className="mt-4 grid grid-cols-2 gap-y-2.5 text-sm">
              {LINKS.map((l) => (
                <li key={l.tab}>
                  <button onClick={() => go(l.tab)} className="text-neutral-500 transition-colors hover:text-orange-600 dark:text-neutral-400 dark:hover:text-orange-400">
                    {l.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-neutral-900 dark:text-white">Contact</h3>
            <ul className="mt-4 space-y-3 text-sm text-neutral-500 dark:text-neutral-400">
              <li className="flex items-center gap-3">
                <Mail className="h-4 w-4 shrink-0 text-orange-500" />
                <a href="mailto:womenaflametv@gmail.com" className="hover:text-orange-600 dark:hover:text-orange-400">womenaflametv@gmail.com</a>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="h-4 w-4 shrink-0 text-orange-500" />
                <a href="tel:07037521749" className="hover:text-orange-600 dark:hover:text-orange-400">07037521749</a>
              </li>
              <li className="flex items-start gap-3">
                <MapPin className="h-4 w-4 shrink-0 text-orange-500" />
                <span>Lagos, Nigeria</span>
              </li>
            </ul>
            <div className="mt-5 flex items-center gap-2">
              {[
                { Icon: Youtube, href: "https://www.youtube.com/@womenaflametv", label: "YouTube" },
                { Icon: Instagram, href: "https://instagram.com", label: "Instagram" },
                { Icon: Facebook, href: "https://facebook.com", label: "Facebook" },
              ].map(({ Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-neutral-200 text-neutral-500 transition-colors hover:border-orange-300 hover:text-orange-600 dark:border-neutral-700 dark:text-neutral-400 dark:hover:text-orange-400"
                >
                  <Icon className="h-4.5 w-4.5" />
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-10 border-t border-neutral-200 pt-6 text-center dark:border-neutral-800">
          <p className="text-xs text-neutral-400">
            © {new Date().getFullYear()} Women Aflame TV. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
