import React, { useEffect, useState } from "react";
import { Bell, X } from "lucide-react";
import { enableNotifications, isPushSupported, syncSubscription } from "../push";

const DISMISS_KEY = "wa-push-dismissed";

/**
 * A gentle banner inviting visitors to allow notifications for new uploads.
 * Only shows when notifications are supported and not yet decided. If the user
 * has already granted permission, we silently keep their subscription in sync.
 */
export default function NotificationConsent() {
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<string | null>(null);

  useEffect(() => {
    if (!isPushSupported()) return;
    if (Notification.permission === "granted") {
      syncSubscription();
      return;
    }
    if (Notification.permission === "denied") return;
    const dismissed = localStorage.getItem(DISMISS_KEY);
    if (dismissed) return;
    // Show after a short delay so it doesn't fight the initial page load.
    const t = setTimeout(() => setVisible(true), 2500);
    return () => clearTimeout(t);
  }, []);

  const allow = async () => {
    setBusy(true);
    const ok = await enableNotifications();
    setBusy(false);
    if (ok) {
      setDone("You're subscribed! We'll notify you about new sermons and uploads.");
      setTimeout(() => setVisible(false), 2600);
    } else {
      // Permission blocked or dismissed — don't nag again.
      localStorage.setItem(DISMISS_KEY, "1");
      setVisible(false);
    }
  };

  const dismiss = () => {
    localStorage.setItem(DISMISS_KEY, "1");
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-[90] p-4 sm:bottom-4 sm:left-auto sm:right-4 sm:p-0">
      <div className="card animate-scaleIn mx-auto max-w-md rounded-2xl p-4 shadow-2xl sm:mx-0">
        {done ? (
          <p className="flex items-center gap-2 text-sm font-semibold text-emerald-600">
            <Bell className="h-4 w-4" /> {done}
          </p>
        ) : (
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-orange-600 dark:bg-orange-500/10 dark:text-orange-400">
              <Bell className="h-5 w-5" />
            </span>
            <div className="flex-1">
              <p className="text-sm font-bold text-neutral-900 dark:text-white">Get notified of new sermons</p>
              <p className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
                Allow notifications and we'll let you know each time a new sermon, quote or resource is published.
              </p>
              <div className="mt-3 flex gap-2">
                <button
                  onClick={allow}
                  disabled={busy}
                  className="btn-primary rounded-lg px-4 py-2 text-xs font-bold disabled:opacity-60"
                >
                  {busy ? "Please wait…" : "Allow notifications"}
                </button>
                <button
                  onClick={dismiss}
                  className="rounded-lg px-3 py-2 text-xs font-semibold text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800"
                >
                  Not now
                </button>
              </div>
            </div>
            <button onClick={dismiss} aria-label="Close" className="rounded-full p-1 text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200">
              <X className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
