import crypto from "crypto";
import fs from "fs";
import path from "path";

/**
 * Generic JSON-backed content store. Every manageable content type (audio
 * sermons, written sermons, e-books, podcasts, quotes, ministers, music
 * ministers, featured videos) is a "collection" persisted to
 * data/content/<collection>.json.
 *
 * Collections are seeded from the app's default demo content the first time
 * they are loaded, then become the source of truth the admin dashboard edits.
 * Swap the file persistence for a database later without changing callers.
 */

export type ContentItem = { id: string; [key: string]: unknown };

export type CollectionName =
  | "audioSermons"
  | "writtenSermons"
  | "ebooks"
  | "podcasts"
  | "quotes"
  | "ministers"
  | "musicMinisters"
  | "featuredVideos";

const DATA_DIR = path.join(process.cwd(), "data");
const CONTENT_DIR = path.join(DATA_DIR, "content");

const collections = new Map<CollectionName, ContentItem[]>();

function fileFor(name: CollectionName): string {
  return path.join(CONTENT_DIR, `${name}.json`);
}

function ensureDir() {
  if (!fs.existsSync(CONTENT_DIR)) fs.mkdirSync(CONTENT_DIR, { recursive: true });
}

function persist(name: CollectionName) {
  ensureDir();
  fs.writeFileSync(fileFor(name), JSON.stringify(collections.get(name) || [], null, 2), "utf8");
}

/**
 * Load persisted collections, seeding any that don't yet exist on disk from
 * the provided defaults. Call once at startup.
 */
export function initContent(seeds: Record<CollectionName, ContentItem[]>) {
  (Object.keys(seeds) as CollectionName[]).forEach((name) => {
    try {
      const parsed = JSON.parse(fs.readFileSync(fileFor(name), "utf8"));
      collections.set(name, Array.isArray(parsed) ? parsed : []);
    } catch {
      // No file yet — seed from defaults and write it out.
      collections.set(name, seeds[name].map((item) => ({ ...item })));
      persist(name);
    }
  });
}

export function list(name: CollectionName): ContentItem[] {
  return [...(collections.get(name) || [])];
}

export function get(name: CollectionName, id: string): ContentItem | undefined {
  return (collections.get(name) || []).find((item) => item.id === id);
}

/** Create a new item (prepended so newest shows first). Generates an id. */
export function create(name: CollectionName, data: Record<string, unknown>): ContentItem {
  const items = collections.get(name) || [];
  const item: ContentItem = { ...data, id: `${name}-${crypto.randomUUID()}` };
  collections.set(name, [item, ...items]);
  persist(name);
  return item;
}

export function update(name: CollectionName, id: string, patch: Record<string, unknown>): ContentItem | null {
  const items = collections.get(name) || [];
  const idx = items.findIndex((item) => item.id === id);
  if (idx === -1) return null;
  const updated = { ...items[idx], ...patch, id };
  items[idx] = updated;
  collections.set(name, items);
  persist(name);
  return updated;
}

export function remove(name: CollectionName, id: string): ContentItem | null {
  const items = collections.get(name) || [];
  const found = items.find((item) => item.id === id);
  if (!found) return null;
  collections.set(name, items.filter((item) => item.id !== id));
  persist(name);
  return found;
}
