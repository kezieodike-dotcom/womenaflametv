import crypto from "crypto";
import fs from "fs";
import path from "path";

/**
 * Real backend auth for Women Aflame TV — zero external dependencies.
 *
 * - Passwords hashed with scrypt + per-user random salt (timing-safe verify).
 * - Sessions are stateless HMAC-SHA256 signed tokens carried in an httpOnly
 *   cookie, verified on every request.
 * - Users (plus their saved items and listening history) persist to a JSON
 *   file so accounts survive restarts. Swap this file store for a real
 *   database later without touching the route handlers.
 */

/* --------------------------------- Types -------------------------------- */

export interface SavedItem {
  id: string;
  type: "audio" | "written" | "ebook";
  title: string;
  minister: string;
}

export interface HistoryItem {
  id: string;
  title: string;
  minister: string;
  at: string;
}

export interface StoredUser {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  interests: string[];
  saved: SavedItem[];
  history: HistoryItem[];
  admin?: boolean;
  createdAt: string;
}

/** Shape returned to the client — never leaks the password hash. */
export interface PublicUser {
  id: string;
  name: string;
  email: string;
  interests: string[];
  isAdmin: boolean;
}

/* ------------------------------ Persistence ----------------------------- */

const DATA_DIR = path.join(process.cwd(), "data");
const USERS_FILE = path.join(DATA_DIR, "users.json");
const SECRET_FILE = path.join(DATA_DIR, "auth-secret");

/**
 * Admin allowlist. Any email listed in the ADMIN_EMAILS env var (comma
 * separated) is treated as an administrator. As a convenience for a brand-new
 * site with no allowlist configured, the very first account to register is
 * made admin so the owner is never locked out of the upload dashboard.
 */
const ADMIN_EMAILS = (process.env.ADMIN_EMAILS || "")
  .split(",")
  .map((e) => e.trim().toLowerCase())
  .filter(Boolean);

export function isAdmin(user: StoredUser): boolean {
  return Boolean(user.admin) || ADMIN_EMAILS.includes(user.email.toLowerCase());
}

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
}

function loadUsers(): StoredUser[] {
  try {
    const raw = fs.readFileSync(USERS_FILE, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as StoredUser[]) : [];
  } catch {
    return [];
  }
}

let users: StoredUser[] = loadUsers();

function persist() {
  ensureDataDir();
  fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2), "utf8");
}

/**
 * Signing secret: taken from AUTH_SECRET when provided, otherwise generated
 * once and persisted so tokens stay valid across dev restarts.
 */
function loadSecret(): string {
  if (process.env.AUTH_SECRET) return process.env.AUTH_SECRET;
  try {
    return fs.readFileSync(SECRET_FILE, "utf8").trim();
  } catch {
    const generated = crypto.randomBytes(32).toString("hex");
    try {
      ensureDataDir();
      fs.writeFileSync(SECRET_FILE, generated, "utf8");
    } catch {
      /* fall back to in-memory secret if disk is unavailable */
    }
    return generated;
  }
}

const SECRET = loadSecret();

/* ------------------------------- Passwords ------------------------------ */

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  const a = Buffer.from(hash, "hex");
  const b = Buffer.from(derived, "hex");
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

/* --------------------------------- Tokens ------------------------------- */

const TOKEN_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 days

function base64url(input: Buffer | string): string {
  return Buffer.from(input).toString("base64url");
}

function sign(payload: string): string {
  return crypto.createHmac("sha256", SECRET).update(payload).digest("base64url");
}

export function createToken(userId: string): string {
  const body = base64url(JSON.stringify({ sub: userId, exp: nowMs() + TOKEN_TTL_MS }));
  return `${body}.${sign(body)}`;
}

export function verifyToken(token: string | undefined): string | null {
  if (!token) return null;
  const [body, signature] = token.split(".");
  if (!body || !signature) return null;
  const expected = sign(body);
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const { sub, exp } = JSON.parse(Buffer.from(body, "base64url").toString("utf8"));
    if (typeof exp !== "number" || exp < nowMs()) return null;
    return typeof sub === "string" ? sub : null;
  } catch {
    return null;
  }
}

// Isolated so the rest of the module stays pure/testable.
function nowMs(): number {
  return Date.now();
}

export const TOKEN_MAX_AGE_MS = TOKEN_TTL_MS;

/* ------------------------------ User records ---------------------------- */

export function toPublic(u: StoredUser): PublicUser {
  return { id: u.id, name: u.name, email: u.email, interests: u.interests, isAdmin: isAdmin(u) };
}

export function findByEmail(email: string): StoredUser | undefined {
  const key = email.trim().toLowerCase();
  return users.find((u) => u.email.toLowerCase() === key);
}

export function findById(id: string): StoredUser | undefined {
  return users.find((u) => u.id === id);
}

export function createUser(input: {
  name: string;
  email: string;
  password: string;
  interests: string[];
}): StoredUser {
  const user: StoredUser = {
    id: crypto.randomUUID(),
    name: input.name.trim(),
    email: input.email.trim(),
    passwordHash: hashPassword(input.password),
    interests: input.interests,
    saved: [],
    history: [],
    // First account on a fresh site is the owner/admin; env allowlist also applies.
    admin: users.length === 0 || ADMIN_EMAILS.includes(input.email.trim().toLowerCase()),
    createdAt: new Date().toISOString(),
  };
  users.push(user);
  persist();
  return user;
}

export function toggleSaved(userId: string, item: SavedItem): SavedItem[] {
  const user = findById(userId);
  if (!user) return [];
  const exists = user.saved.some((s) => s.id === item.id);
  user.saved = exists ? user.saved.filter((s) => s.id !== item.id) : [item, ...user.saved];
  persist();
  return user.saved;
}

export function addHistory(userId: string, item: Omit<HistoryItem, "at">): HistoryItem[] {
  const user = findById(userId);
  if (!user) return [];
  const entry: HistoryItem = { ...item, at: new Date().toISOString() };
  user.history = [entry, ...user.history.filter((h) => h.id !== item.id)].slice(0, 30);
  persist();
  return user.history;
}
