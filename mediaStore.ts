import crypto from "crypto";
import fs from "fs";
import path from "path";

/**
 * Generic media storage for admin uploads (audio + images).
 *
 * Files are written under data/media/<kind>/ and served by the app at
 * /media/<kind>/<file>. Swap this for cloud object storage (S3 / R2) later by
 * changing saveMedia/deleteMediaByUrl without touching the routes.
 */

export type MediaKind = "audio" | "image";

const DATA_DIR = path.join(process.cwd(), "data");
export const MEDIA_ROOT = path.join(DATA_DIR, "media");

const AUDIO_EXT: Record<string, string> = {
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

const IMAGE_EXT: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/jpg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
  "image/avif": ".avif",
};

function extFor(kind: MediaKind, mime: string): string | null {
  const table = kind === "audio" ? AUDIO_EXT : IMAGE_EXT;
  return table[mime] || null;
}

export function isSupported(kind: MediaKind, mime: string): boolean {
  return Boolean(extFor(kind, mime));
}

function ensureDir(kind: MediaKind) {
  const dir = path.join(MEDIA_ROOT, kind);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  return dir;
}

export function saveMedia(kind: MediaKind, mime: string, data: Buffer): { url: string; file: string } {
  const ext = extFor(kind, mime) || (kind === "audio" ? ".mp3" : ".bin");
  const dir = ensureDir(kind);
  const file = `${kind}-${crypto.randomUUID()}${ext}`;
  fs.writeFileSync(path.join(dir, file), data);
  return { url: `/media/${kind}/${file}`, file };
}

/** Deletes a locally-stored /media/... file. External URLs are ignored. */
export function deleteMediaByUrl(url: string | undefined) {
  if (!url || !url.startsWith("/media/")) return;
  const rel = url.replace(/^\/media\//, "");
  const target = path.join(MEDIA_ROOT, rel);
  // Guard against path traversal — must resolve inside MEDIA_ROOT.
  if (!path.resolve(target).startsWith(path.resolve(MEDIA_ROOT))) return;
  try {
    fs.unlinkSync(target);
  } catch {
    /* already gone — ignore */
  }
}
