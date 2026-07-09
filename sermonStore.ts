import crypto from "crypto";
import fs from "fs";
import path from "path";

/**
 * Persistent store for admin-uploaded audio sermons.
 *
 * Metadata lives in data/sermons.json; the uploaded MP3 files live in
 * data/media/audio/ and are served by the app at /media/audio/<file>. This is
 * intentionally file-based so it works with no database; swap for real storage
 * (S3, a DB) later without changing the route handlers.
 */

export interface UploadedSermon {
  id: string;
  title: string;
  minister: string;
  topic: string;
  description: string;
  duration: string;
  date: string; // ISO
  audioUrl: string; // /media/audio/<file>
  artwork: string;
  plays: string;
  file: string; // stored filename on disk (for deletion)
  uploadedAt: string;
}

const DATA_DIR = path.join(process.cwd(), "data");
const SERMONS_FILE = path.join(DATA_DIR, "sermons.json");
export const MEDIA_AUDIO_DIR = path.join(DATA_DIR, "media", "audio");

function ensureDirs() {
  if (!fs.existsSync(MEDIA_AUDIO_DIR)) fs.mkdirSync(MEDIA_AUDIO_DIR, { recursive: true });
}

function load(): UploadedSermon[] {
  try {
    const parsed = JSON.parse(fs.readFileSync(SERMONS_FILE, "utf8"));
    return Array.isArray(parsed) ? (parsed as UploadedSermon[]) : [];
  } catch {
    return [];
  }
}

let sermons: UploadedSermon[] = load();

function persist() {
  ensureDirs();
  fs.writeFileSync(SERMONS_FILE, JSON.stringify(sermons, null, 2), "utf8");
}

/** Newest uploads first. */
export function listSermons(): UploadedSermon[] {
  return [...sermons];
}

const EXT_BY_MIME: Record<string, string> = {
  "audio/mpeg": ".mp3",
  "audio/mp3": ".mp3",
  "audio/mp4": ".m4a",
  "audio/x-m4a": ".m4a",
  "audio/aac": ".aac",
  "audio/wav": ".wav",
  "audio/x-wav": ".wav",
  "audio/ogg": ".ogg",
  "audio/webm": ".webm",
};

export function isSupportedAudio(mime: string): boolean {
  return Boolean(EXT_BY_MIME[mime]);
}

function slugify(input: string): string {
  return (
    input
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60) || "sermon"
  );
}

export function addSermon(input: {
  title: string;
  minister: string;
  topic: string;
  description: string;
  duration: string;
  artwork?: string;
  mimeType: string;
  data: Buffer;
}): UploadedSermon {
  ensureDirs();
  const id = `up-${crypto.randomUUID()}`;
  const ext = EXT_BY_MIME[input.mimeType] || ".mp3";
  const file = `${slugify(input.title)}-${id}${ext}`;
  fs.writeFileSync(path.join(MEDIA_AUDIO_DIR, file), input.data);

  const sermon: UploadedSermon = {
    id,
    title: input.title.trim(),
    minister: input.minister.trim(),
    topic: input.topic.trim() || "Faith",
    description: input.description.trim(),
    duration: input.duration.trim(),
    date: new Date().toISOString().slice(0, 10),
    audioUrl: `/media/audio/${file}`,
    artwork: input.artwork?.trim() || "/logo.png",
    plays: "0",
    file,
    uploadedAt: new Date().toISOString(),
  };
  sermons = [sermon, ...sermons];
  persist();
  return sermon;
}

export function removeSermon(id: string): boolean {
  const sermon = sermons.find((s) => s.id === id);
  if (!sermon) return false;
  sermons = sermons.filter((s) => s.id !== id);
  persist();
  try {
    fs.unlinkSync(path.join(MEDIA_AUDIO_DIR, sermon.file));
  } catch {
    /* file already gone — ignore */
  }
  return true;
}
