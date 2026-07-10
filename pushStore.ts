import fs from "fs";
import path from "path";
import webpush, { PushSubscription } from "web-push";

/**
 * Web Push notifications. Visitors who opt in get a browser notification when
 * new content is published — even when the site is closed.
 *
 * - VAPID keys identify this server to the push services. They come from the
 *   VAPID_PUBLIC_KEY / VAPID_PRIVATE_KEY env vars, or are generated once and
 *   persisted to data/vapid.json so existing subscriptions stay valid.
 * - Subscriptions (one per browser that opted in) are stored in
 *   data/subscriptions.json. Dead subscriptions are pruned automatically.
 */

const DATA_DIR = path.join(process.cwd(), "data");
const VAPID_FILE = path.join(DATA_DIR, "vapid.json");
const SUBS_FILE = path.join(DATA_DIR, "subscriptions.json");
const CONTACT = process.env.PUSH_CONTACT || "mailto:womenaflametv@gmail.com";

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
}

function loadKeys(): { publicKey: string; privateKey: string } {
  if (process.env.VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY) {
    return { publicKey: process.env.VAPID_PUBLIC_KEY, privateKey: process.env.VAPID_PRIVATE_KEY };
  }
  try {
    return JSON.parse(fs.readFileSync(VAPID_FILE, "utf8"));
  } catch {
    const keys = webpush.generateVAPIDKeys();
    try {
      ensureDataDir();
      fs.writeFileSync(VAPID_FILE, JSON.stringify(keys, null, 2), "utf8");
    } catch {
      /* fall back to in-memory keys */
    }
    return keys;
  }
}

const keys = loadKeys();
webpush.setVapidDetails(CONTACT, keys.publicKey, keys.privateKey);

export const VAPID_PUBLIC_KEY = keys.publicKey;

/* ----------------------------- Subscriptions ---------------------------- */

let subscriptions: PushSubscription[] = load();

function load(): PushSubscription[] {
  try {
    const parsed = JSON.parse(fs.readFileSync(SUBS_FILE, "utf8"));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function persist() {
  ensureDataDir();
  fs.writeFileSync(SUBS_FILE, JSON.stringify(subscriptions, null, 2), "utf8");
}

export function addSubscription(sub: PushSubscription) {
  if (!sub || !sub.endpoint) return;
  if (subscriptions.some((s) => s.endpoint === sub.endpoint)) return; // already subscribed
  subscriptions.push(sub);
  persist();
}

export function removeSubscription(endpoint: string) {
  const before = subscriptions.length;
  subscriptions = subscriptions.filter((s) => s.endpoint !== endpoint);
  if (subscriptions.length !== before) persist();
}

export function subscriberCount(): number {
  return subscriptions.length;
}

export interface PushPayload {
  title: string;
  body: string;
  url?: string;
  tag?: string;
}

/** Send a notification to every subscriber, pruning any that are gone. */
export async function sendToAll(payload: PushPayload): Promise<void> {
  const data = JSON.stringify(payload);
  const dead: string[] = [];
  await Promise.all(
    subscriptions.map((sub) =>
      webpush.sendNotification(sub, data).catch((err: any) => {
        // 404/410 mean the subscription is expired/unsubscribed — drop it.
        if (err && (err.statusCode === 404 || err.statusCode === 410)) dead.push(sub.endpoint);
      })
    )
  );
  if (dead.length) {
    subscriptions = subscriptions.filter((s) => !dead.includes(s.endpoint));
    persist();
  }
}
