import express from "express";
import type { Request, Response, NextFunction } from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import {
  addHistory as storeAddHistory,
  createToken,
  createUser,
  findByEmail,
  findById,
  isAdmin,
  SavedItem,
  toggleSaved as storeToggleSaved,
  TOKEN_MAX_AGE_MS,
  toPublic,
  verifyPassword,
  verifyToken,
} from "./authStore";
import {
  create as contentCreate,
  get as contentGet,
  initContent,
  list as contentList,
  remove as contentRemove,
  update as contentUpdate,
  CollectionName,
} from "./contentStore";
import { deleteMediaByUrl, isSupported, MEDIA_ROOT, MediaKind, saveMedia } from "./mediaStore";
import { addSubscription, removeSubscription, sendToAll, subscriberCount, VAPID_PUBLIC_KEY } from "./pushStore";

dotenv.config();

const app = express();
const DEFAULT_PORT = Number(process.env.PORT) || 3000;

app.use(express.json());

/* -------------------------------- Auth ---------------------------------- */

const AUTH_COOKIE = "wa_token";
const isProdCookie = process.env.NODE_ENV === "production";

function parseCookies(header: string | undefined): Record<string, string> {
  const out: Record<string, string> = {};
  if (!header) return out;
  for (const part of header.split(";")) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const value = part.slice(idx + 1).trim();
    if (key) out[key] = decodeURIComponent(value);
  }
  return out;
}

function setAuthCookie(res: Response, token: string) {
  res.cookie(AUTH_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: isProdCookie,
    maxAge: TOKEN_MAX_AGE_MS,
    path: "/",
  });
}

/** Reads the current user id from the signed auth cookie, or null. */
function currentUserId(req: Request): string | null {
  const token = parseCookies(req.headers.cookie)[AUTH_COOKIE];
  return verifyToken(token);
}

function requireUser(req: Request, res: Response, next: NextFunction) {
  const userId = currentUserId(req);
  if (!userId || !findById(userId)) {
    return res.status(401).json({ error: "Not signed in." });
  }
  (req as Request & { userId: string }).userId = userId;
  next();
}

function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const userId = currentUserId(req);
  const user = userId ? findById(userId) : undefined;
  if (!user) return res.status(401).json({ error: "Not signed in." });
  if (!isAdmin(user)) return res.status(403).json({ error: "Admin access required." });
  (req as Request & { userId: string }).userId = userId as string;
  next();
}

// Serve admin-uploaded media (audio + images) persisted under data/media.
app.use("/media", express.static(MEDIA_ROOT));

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Women Aflame TV — content API.
 * All content below is seeded demo data so every page is fully browsable and
 * searchable. Swap in real sermons / files / links later. Audio uses public
 * SoundHelix sample tracks so playback works end to end.
 */

const YOUTUBE_CHANNEL = "https://www.youtube.com/@womenaflametv";

const audio = (n: number) => `https://www.soundhelix.com/examples/mp3/SoundHelix-Song-${n}.mp3`;

const MINISTERS = [
  {
    id: "isi",
    name: "Apostle Isi Igenegba",
    title: "Apostolic Teacher & Leadership Coach",
    image: "/people/isi-igenegba.jpg",
    bio: "Lead of the People of Influence Network and founder of the Mantle of Deborah movement, raising and equipping women across Africa, Europe and America. A speaker, teacher and certified leadership coach passionate about purpose, influence and kingdom impact.",
    topics: ["Leadership", "Purpose", "Identity"],
  },
  {
    id: "anwinli",
    name: "Pastor Anwinli Ojeikere",
    title: "Minister & Creative · The Winlos",
    image: "/people/anwinli-ojeikere.jpg",
    bio: "A passionate minister of God's Word and creative, co-leading Winlos Ministry alongside her husband. She teaches on identity, freedom from fear and living boldly in God's purpose, reaching a growing audience through inspired, relatable ministry.",
    topics: ["Identity", "Faith", "Purpose"],
  },
  {
    id: "ddk",
    name: "Pastor DDK",
    title: "Debola Deji-Kurunmi · Teacher & Mentor",
    image: "/people/ddk.jpg",
    bio: "An ordained teacher of the Word, author and transformational coach helping women worldwide identify their calling and steward their spiritual assignments.",
    topics: ["Purpose", "Identity", "Growth"],
  },
  {
    id: "funke",
    name: "Bishop Funke Felix Adejumo",
    title: "Voice of Family Honour & Maternal Dignity",
    image: "/bishop-funke-felix-adejumo.jpg",
    bio: "A leading voice in Christian marriage counselling and women's empowerment, ministering across more than 50 nations with warmth and motherly wisdom.",
    topics: ["Marriage", "Family", "Growth"],
  },
  {
    id: "dinna",
    name: "Rev. Dinna Osayi",
    title: "Prayer Altar & Revival Anchor",
    image: "/people/dinna-osayi.jpg",
    bio: "Coordinates intensive prayer altars and revival programmes globally, with a focus on establishing strong personal devotion and prayer foundations.",
    topics: ["Prayer", "Faith", "Healing"],
  },
  {
    id: "steph",
    name: "Apostle Stephanie Ike",
    title: "Prophetic Teacher & Author",
    image: "/people/stephanie-ike.webp",
    bio: "Connects scriptural insight with modern life, equipping believers to discover their kingdom identity, conquer fear and heal from old wounds.",
    topics: ["Identity", "Leadership", "Healing"],
  },
  {
    id: "mary",
    name: "Pastor Mary Ochenjele",
    title: "Intercessor & Healing-Grace Minister",
    image: "/people/mary-ochenjele.jpg",
    bio: "A passionate minister specialising in counselling, inner healing and spiritual replenishment retreats for mothers, wives and women leaders.",
    topics: ["Healing", "Prayer", "Family"],
  },
];

const MUSIC_MINISTERS = [
  {
    id: "mm-1",
    name: "Sinach",
    genre: "Gospel / Worship",
    image: "/people/sinach.jpg",
    knownFor: "Way Maker · The Name of Jesus",
    youtube: "https://www.youtube.com/results?search_query=Sinach",
  },
  {
    id: "mm-2",
    name: "Mercy Chinwo",
    genre: "Gospel / Praise",
    image: "/people/mercy-chinwo.jpg",
    knownFor: "Excess Love · Obinasom",
    youtube: "https://www.youtube.com/results?search_query=Mercy+Chinwo",
  },
  {
    id: "mm-3",
    name: "Ada Ehi",
    genre: "Gospel / Afro-worship",
    image: "/people/ada-ehi.jpg",
    knownFor: "Congratulations · I Testify",
    youtube: "https://www.youtube.com/results?search_query=Ada+Ehi",
  },
  {
    id: "mm-4",
    name: "TY Bello",
    genre: "Worship / Ambient",
    image: "/people/ty-bello.png",
    knownFor: "The Father · Tope (Praise)",
    youtube: "https://www.youtube.com/results?search_query=TY+Bello",
  },
  {
    id: "mm-5",
    name: "Victoria Orenze",
    genre: "Deep Worship",
    image: "/people/victoria-orenze.jpg",
    knownFor: "Draw Me Closer · Yahweh",
    youtube: "https://www.youtube.com/results?search_query=Victoria+Orenze",
  },
  {
    id: "mm-6",
    name: "Judikay",
    genre: "Gospel / Worship",
    image: "/people/judikay.jpg",
    knownFor: "Capable God · More Than Gold",
    youtube: "https://www.youtube.com/results?search_query=Judikay",
  },
];

const AUDIO_SERMONS = [
  {
    id: "as-isi-1",
    title: "The Mantle of Deborah: Rising to Your Kingdom Assignment",
    minister: "Apostle Isi Igenegba",
    topic: "Purpose",
    description: "A stirring call for women to embrace their God-given influence and step boldly into the assignment heaven has placed on their lives.",
    duration: "45:20",
    date: "2026-06-02",
    audioUrl: audio(6),
    artwork: "/people/isi-igenegba.jpg",
    plays: "18,204",
  },
  {
    id: "as-anwinli-1",
    title: "How I Broke Out From Timidity and Fear",
    minister: "Pastor Anwinli Ojeikere",
    topic: "Identity",
    description: "A candid, faith-filled testimony on overcoming timidity and fear to walk confidently in the boldness God has given you.",
    duration: "36:15",
    date: "2026-05-28",
    audioUrl: audio(7),
    artwork: "/people/anwinli-ojeikere.jpg",
    plays: "9,872",
  },
  {
    id: "as-1",
    title: "The Fire of Devotion: Deep Intimacy with Christ",
    minister: "Pastor DDK",
    topic: "Faith",
    description: "How to keep a burning, quiet altar of devotion amid the noise and distraction of modern life.",
    duration: "42:10",
    date: "2026-05-10",
    audioUrl: audio(1),
    artwork: "https://images.unsplash.com/photo-1507692049790-de58290a4334?auto=format&fit=crop&q=80&w=600",
    plays: "12,430",
  },
  {
    id: "as-2",
    title: "Strong Pillars: Integrity & Legacy in Marriage",
    minister: "Bishop Funke Felix Adejumo",
    topic: "Marriage",
    description: "Timeless wisdom on building love, fidelity and prayer into the foundation of your marriage.",
    duration: "38:45",
    date: "2026-04-22",
    audioUrl: audio(2),
    artwork: "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&q=80&w=600",
    plays: "24,890",
  },
  {
    id: "as-3",
    title: "The Sacrifice of Praise",
    minister: "Rev. Dinna Osayi",
    topic: "Prayer",
    description: "A transformative session on praise as warfare and the discipline of the secret place.",
    duration: "52:10",
    date: "2026-06-01",
    audioUrl: audio(3),
    artwork: "https://images.unsplash.com/photo-1508672019048-805c876b67e2?auto=format&fit=crop&q=80&w=600",
    plays: "8,920",
  },
  {
    id: "as-4",
    title: "Called: Women and the Kingdom Assignment",
    minister: "Apostle Stephanie Ike",
    topic: "Purpose",
    description: "For women who feel the weight of a divine assignment — step into your role with conviction.",
    duration: "41:30",
    date: "2026-03-14",
    audioUrl: audio(4),
    artwork: "https://images.unsplash.com/photo-1490730141103-6cac27aaab94?auto=format&fit=crop&q=80&w=600",
    plays: "15,670",
  },
  {
    id: "as-5",
    title: "Healing the Inner Woman",
    minister: "Pastor Mary Ochenjele",
    topic: "Healing",
    description: "Gentle, scriptural steps toward emotional healing and rebuilding a protected inner life.",
    duration: "35:15",
    date: "2026-05-28",
    audioUrl: audio(5),
    artwork: "https://images.unsplash.com/photo-1499209974431-9dddcece7f88?auto=format&fit=crop&q=80&w=600",
    plays: "9,340",
  },
  {
    id: "as-6",
    title: "The Spirit of Boldness in Leadership",
    minister: "Apostle Stephanie Ike",
    topic: "Leadership",
    description: "Do not shrink back — unleash a spirit of boldness for the seasons that require your voice.",
    duration: "29:50",
    date: "2026-06-15",
    audioUrl: audio(6),
    artwork: "https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&q=80&w=600",
    plays: "18,440",
  },
  {
    id: "as-7",
    title: "Raising Godly Children in a Digital Age",
    minister: "Bishop Funke Felix Adejumo",
    topic: "Family",
    description: "Practical, anointed guidelines for shielding and shaping your children with biblical authority.",
    duration: "44:02",
    date: "2026-04-05",
    audioUrl: audio(7),
    artwork: "https://images.unsplash.com/photo-1476703993599-0035a21b17a9?auto=format&fit=crop&q=80&w=600",
    plays: "11,020",
  },
  {
    id: "as-8",
    title: "Who You Are in Christ",
    minister: "Pastor DDK",
    topic: "Identity",
    description: "Anchoring your worth, name and future in your identity as a daughter of God.",
    duration: "33:18",
    date: "2026-02-18",
    audioUrl: audio(8),
    artwork: "https://images.unsplash.com/photo-1444858291040-58fa7f18d0d0?auto=format&fit=crop&q=80&w=600",
    plays: "7,780",
  },
  {
    id: "as-9",
    title: "Waiting Well: Strength for the In-Between",
    minister: "Rev. Dinna Osayi",
    topic: "Faith",
    description: "How quiet, active waiting builds the roots that carry your future fruit.",
    duration: "47:36",
    date: "2026-01-30",
    audioUrl: audio(9),
    artwork: "https://images.unsplash.com/photo-1518495973542-4542c06a5843?auto=format&fit=crop&q=80&w=600",
    plays: "6,210",
  },
  {
    id: "as-10",
    title: "Growing Deep Before Growing Wide",
    minister: "Pastor Mary Ochenjele",
    topic: "Growth",
    description: "Cultivate the hidden root system that sustains lasting spiritual growth.",
    duration: "31:44",
    date: "2026-06-20",
    audioUrl: audio(10),
    artwork: "https://images.unsplash.com/photo-1465146344425-f00d5f5c8f07?auto=format&fit=crop&q=80&w=600",
    plays: "5,090",
  },
];

// Show each minister's real portrait on their audio sermons (single source of truth: MINISTERS).
const MINISTER_IMAGES: Record<string, string> = Object.fromEntries(MINISTERS.map((m) => [m.name, m.image]));
AUDIO_SERMONS.forEach((s) => {
  const img = MINISTER_IMAGES[s.minister];
  if (img) s.artwork = img;
});

const WRITTEN_SERMONS = [
  {
    id: "ws-1",
    title: "Quiet Spaces: Crafting an Undivided Devotional Altar",
    minister: "Pastor DDK",
    topic: "Faith",
    readTime: "5 min read",
    date: "2026-06-19",
    scripture: "1 Kings 19:12",
    summary: "God speaks in the still, small whisper — an acoustic frequency that requires a quiet altar.",
    content:
      "The primary challenge of our generation is not a lack of content, but a lack of space. God speaks in the still, small whisper — an acoustic frequency that requires quiet altars.\n\n1. Disconnect. Dedicate the first thirty minutes of your day to Scripture before you look at any notification.\n\n2. Dedicate. Find an actual corner in your home that serves as your physical altar.\n\n3. Document. Write down the instructions, the passages and the gentle promptings you receive.\n\nLet your heart burn hot for Him, and guard the quiet where His voice is clearest.",
  },
  {
    id: "ws-2",
    title: "Wisdom for Mothers: Shielding Your Seeds",
    minister: "Bishop Funke Felix Adejumo",
    topic: "Family",
    readTime: "7 min read",
    date: "2026-06-14",
    scripture: "Proverbs 22:6",
    summary: "Mothers hold the priesthood of the household. Here are three ways to keep it pure.",
    content:
      "Our children are seeds planted for a future harvest, and they must be watered with intentional prayer. Mothers hold the priesthood of the household.\n\n1. Declarative authority. Never speak words of frustration over your children; speak who they are in Christ.\n\n2. Altar accountability. Establish family devotion times where everyone shares what God is doing.\n\n3. Media discernment. Monitor screen exposure and replace toxic channels with Christ-centred content.\n\nA watered seed, kept in good soil, will not fail to bear fruit in its season.",
  },
  {
    id: "ws-3",
    title: "Understanding Kingdom Assignments & Grace Limits",
    minister: "Apostle Stephanie Ike",
    topic: "Purpose",
    readTime: "6 min read",
    date: "2026-06-08",
    scripture: "Colossians 3:15",
    summary: "Many carry burdens God never asked them to carry. Learn to know your grace boundaries.",
    content:
      "Many believers take on burdens that God never instructed them to carry. Leadership requires knowing your grace boundaries. Examine three indices:\n\n1. Peace as umpire. Does this pursuit yield internal alignment or continuous friction?\n\n2. Provision of grace. Is there structural ease and resource for this season?\n\n3. Strategic timing. Is it the right assignment, but applied in the wrong season?\n\nListen carefully to the prompting of the Spirit, and let peace guide your yes and your no.",
  },
  {
    id: "ws-4",
    title: "The Ministry of Waiting",
    minister: "Rev. Dinna Osayi",
    topic: "Faith",
    readTime: "4 min read",
    date: "2026-05-22",
    scripture: "Isaiah 40:31",
    summary: "Waiting is not wasted time; it is active spiritual strengthening.",
    content:
      "Those who wait on the Lord renew their strength. Waiting is not passivity — it is the active strengthening of the inner person.\n\nIn the waiting, character is formed, roots go deep, and the heart learns to trust the Giver more than the gift. Do not despise the in-between. It is where eagles are made ready to mount up.",
  },
  {
    id: "ws-5",
    title: "Healing Is a Journey, Not an Event",
    minister: "Pastor Mary Ochenjele",
    topic: "Healing",
    readTime: "6 min read",
    date: "2026-05-02",
    scripture: "Psalm 147:3",
    summary: "He heals the broken-hearted and binds up their wounds — gently, and over time.",
    content:
      "He heals the broken-hearted and binds up their wounds. Notice the tenderness of the language — binding is careful, unhurried work.\n\nGive yourself permission to heal in seasons. Bring the wound honestly to God, surround yourself with safe community, and refuse the lie that you should already be 'over it.' Grace is patient, and so is true healing.",
  },
  {
    id: "ws-6",
    title: "Your Name in His Mouth",
    minister: "Pastor DDK",
    topic: "Identity",
    readTime: "5 min read",
    date: "2026-04-11",
    scripture: "Isaiah 43:1",
    summary: "Before you had a title, you had a name — and He calls you His own.",
    content:
      "He has called you by name; you are His. Long before you carried any title or role, you carried a name spoken over you by God.\n\nWhen the world tries to rename you by your failures, return to what He has said. Your identity is not a performance to be maintained but an inheritance to be received.",
  },
];

const EBOOKS = [
  {
    id: "eb-1",
    title: "The Devoted Woman",
    author: "Pastor DDK",
    topic: "Faith",
    pages: 128,
    cover: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&q=80&w=600",
    description: "A practical guide to building an undivided devotional life in a distracted age.",
    fileUrl: "#",
  },
  {
    id: "eb-2",
    title: "Honour at Home",
    author: "Bishop Funke Felix Adejumo",
    topic: "Marriage",
    pages: 164,
    cover: "https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&q=80&w=600",
    description: "Timeless counsel on love, honour and legacy for marriages and families.",
    fileUrl: "#",
  },
  {
    id: "eb-3",
    title: "Kingdom Assignment",
    author: "Apostle Stephanie Ike",
    topic: "Purpose",
    pages: 142,
    cover: "https://images.unsplash.com/photo-1589998059171-988d887df646?auto=format&fit=crop&q=80&w=600",
    description: "Discern your season, silence fear and step boldly into what God has prepared.",
    fileUrl: "#",
  },
  {
    id: "eb-4",
    title: "The Praying Altar",
    author: "Rev. Dinna Osayi",
    topic: "Prayer",
    pages: 96,
    cover: "https://images.unsplash.com/photo-1524578271613-d550eacf6090?auto=format&fit=crop&q=80&w=600",
    description: "A field manual for building a personal altar of consistent, fervent prayer.",
    fileUrl: "#",
  },
  {
    id: "eb-5",
    title: "Whole & Held",
    author: "Pastor Mary Ochenjele",
    topic: "Healing",
    pages: 118,
    cover: "https://images.unsplash.com/photo-1531346878377-a5be20888e57?auto=format&fit=crop&q=80&w=600",
    description: "A gentle companion for the journey of emotional and spiritual healing.",
    fileUrl: "#",
  },
  {
    id: "eb-6",
    title: "Named",
    author: "Pastor DDK",
    topic: "Identity",
    pages: 104,
    cover: "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&q=80&w=600",
    description: "Reclaiming your God-given identity when the world tries to rename you.",
    fileUrl: "#",
  },
];

const PODCASTS = [
  {
    id: "pod-1",
    name: "Therapy & Theology",
    host: "Lysa TerKeurst",
    category: "Health",
    description: "Honest conversations where faith meets emotional health and the hard questions of life.",
    link: "https://www.google.com/search?q=Therapy+and+Theology+podcast",
    cover: "https://images.unsplash.com/photo-1478737270239-2f02b77fc618?auto=format&fit=crop&q=80&w=600",
  },
  {
    id: "pod-2",
    name: "The Happy Hour",
    host: "Jamie Ivey",
    category: "Personal growth",
    description: "Warm, funny, faith-filled conversations with women about real life and real faith.",
    link: "https://www.google.com/search?q=The+Happy+Hour+with+Jamie+Ivey+podcast",
    cover: "https://images.unsplash.com/photo-1590602847861-f357a9332bbc?auto=format&fit=crop&q=80&w=600",
  },
  {
    id: "pod-3",
    name: "Better Together",
    host: "Proverbs 31 Ministries",
    category: "Faith",
    description: "Daily encouragement to help women know the truth and live the truth of Scripture.",
    link: "https://www.google.com/search?q=Better+Together+Proverbs+31+podcast",
    cover: "https://images.unsplash.com/photo-1499415479124-43c32433a620?auto=format&fit=crop&q=80&w=600",
  },
  {
    id: "pod-4",
    name: "Risen Motherhood",
    host: "Emily Jensen & Laura Wifler",
    category: "Family",
    description: "Applying the gospel to the ordinary, beautiful, exhausting moments of motherhood.",
    link: "https://www.google.com/search?q=Risen+Motherhood+podcast",
    cover: "https://images.unsplash.com/photo-1476703993599-0035a21b17a9?auto=format&fit=crop&q=80&w=600",
  },
  {
    id: "pod-5",
    name: "The Next Right Thing",
    host: "Emily P. Freeman",
    category: "Purpose",
    description: "Gentle, grace-filled guidance for making decisions and finding clarity in the soul.",
    link: "https://www.google.com/search?q=The+Next+Right+Thing+Emily+Freeman+podcast",
    cover: "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&q=80&w=600",
  },
  {
    id: "pod-6",
    name: "Marriage Made Beautiful",
    host: "The Marriage Podcast",
    category: "Marriage",
    description: "Evidence-based, faith-centred conversations for building a thriving marriage.",
    link: "https://www.google.com/search?q=Christian+marriage+podcast+for+women",
    cover: "https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&q=80&w=600",
  },
];

const QUOTES = [
  { id: "q-1", text: "Be strong and courageous. Do not be afraid; do not be discouraged, for the Lord your God will be with you wherever you go.", author: "Scripture", reference: "Joshua 1:9", theme: "Faith" },
  { id: "q-2", text: "She is clothed with strength and dignity, and she laughs without fear of the future.", author: "Scripture", reference: "Proverbs 31:25", theme: "Identity" },
  { id: "q-3", text: "Those who wait on the Lord shall renew their strength; they shall mount up with wings like eagles.", author: "Scripture", reference: "Isaiah 40:31", theme: "Growth" },
  { id: "q-4", text: "The Lord is close to the broken-hearted and saves those who are crushed in spirit.", author: "Scripture", reference: "Psalm 34:18", theme: "Healing" },
  { id: "q-5", text: "Spiritual authority doesn't locate you in a hurry — it finds you in the secret place where you are ready to carry His instructions.", author: "Pastor DDK", theme: "Purpose" },
  { id: "q-6", text: "A woman should be an asset, not a liability. Raise yourself in the Word and let your life write a Bible your children can read.", author: "Bishop Funke Felix Adejumo", theme: "Family" },
  { id: "q-7", text: "Do not shrink back when the Lord requires your voice; the preparation was hard because the assignment is weighty.", author: "Apostle Stephanie Ike", theme: "Leadership" },
  { id: "q-8", text: "Praise is active warfare. As you strike the tabernacle of devotion, God shakes loose the foundations of delay.", author: "Rev. Dinna Osayi", theme: "Prayer" },
  { id: "q-9", text: "Growth is not measured by speed but by the root system you establish beneath the surface.", author: "Pastor Mary Ochenjele", theme: "Growth" },
  { id: "q-10", text: "Cast all your anxiety on Him because He cares for you.", author: "Scripture", reference: "1 Peter 5:7", theme: "Faith" },
  { id: "q-11", text: "For I know the plans I have for you, plans to prosper you and not to harm you, plans to give you hope and a future.", author: "Scripture", reference: "Jeremiah 29:11", theme: "Purpose" },
  { id: "q-12", text: "Let your gaze be clean, hide beneath His wings, and let your speech be seasoned with salt and grace.", author: "Pastor Mary Ochenjele", theme: "Growth" },
];

// Real featured videos from the Women Aflame TV YouTube channel.
const FEATURED_VIDEOS = [
  { id: "fv-1", title: "How I Broke Out From Timidity And Fear", minister: "Pst. Anwinli Ojeikere", youtubeId: "2jkWrDHzmQM", url: "https://youtu.be/2jkWrDHzmQM?si=yYsXQdC3sYX8WmfM" },
  { id: "fv-2", title: "It's Prayer O'Clock — Charge Your Spirit With This Sound", minister: "Min. Abbey Ojomu", youtubeId: "WohcD8ndP30", url: "https://youtu.be/WohcD8ndP30?si=ieqYn0dUrBkVUoBv" },
  { id: "fv-3", title: "How I Learnt to Protect My Mind From Wrong Thoughts", minister: "Pst. Darasimi Oyor", youtubeId: "wlDmaYpiyK0", url: "https://youtu.be/wlDmaYpiyK0?si=hbqIoLbL70YZFwmU" },
  { id: "fv-4", title: "Practical Ways To Walk In Intimacy With The Holy Spirit", minister: "Pst. Stephanie Ike Okafor", youtubeId: "kObqZikNbyA", url: "https://youtu.be/kObqZikNbyA?si=pPfVs7hK2P2btHDw" },
];

const TOPICS = ["Faith", "Prayer", "Marriage", "Family", "Purpose", "Healing", "Leadership", "Identity", "Growth"];

// In-memory contact inbox (resets on restart).
const contactMessages: any[] = [];

/**
 * Seed the persistent content store from the demo defaults above. After first
 * run, data/content/*.json is the source of truth that the admin dashboard
 * edits — the arrays above only seed a brand-new install.
 */
initContent({
  audioSermons: AUDIO_SERMONS,
  writtenSermons: WRITTEN_SERMONS,
  ebooks: EBOOKS,
  podcasts: PODCASTS,
  quotes: QUOTES,
  ministers: MINISTERS,
  musicMinisters: MUSIC_MINISTERS,
  featuredVideos: FEATURED_VIDEOS,
});

const str = (v: unknown) => (typeof v === "string" ? v : "").toLowerCase();

/* ------------------------------ API ROUTES ------------------------------ */

app.get("/api/meta", (_req, res) => {
  const ministers = contentList("ministers").map((m) => m.name as string);
  res.json({ youtubeChannel: YOUTUBE_CHANNEL, topics: TOPICS, ministers });
});

app.get("/api/ministers", (_req, res) => res.json(contentList("ministers")));
app.get("/api/music-ministers", (_req, res) => res.json(contentList("musicMinisters")));
app.get("/api/featured-videos", (_req, res) => res.json(contentList("featuredVideos")));

app.get("/api/audio-sermons", (req, res) => {
  const { search, minister, topic } = req.query as Record<string, string>;
  let result = contentList("audioSermons");
  if (minister && minister !== "All") result = result.filter((s) => s.minister === minister);
  if (topic && topic !== "All") result = result.filter((s) => s.topic === topic);
  if (search) {
    const q = search.toLowerCase();
    result = result.filter(
      (s) => str(s.title).includes(q) || str(s.minister).includes(q) || str(s.topic).includes(q) || str(s.description).includes(q)
    );
  }
  res.json(result);
});

app.get("/api/written-sermons", (req, res) => {
  const { search, minister, topic } = req.query as Record<string, string>;
  let result = contentList("writtenSermons");
  if (minister && minister !== "All") result = result.filter((s) => s.minister === minister);
  if (topic && topic !== "All") result = result.filter((s) => s.topic === topic);
  if (search) {
    const q = search.toLowerCase();
    result = result.filter((s) => str(s.title).includes(q) || str(s.minister).includes(q) || str(s.summary).includes(q));
  }
  res.json(result);
});

app.get("/api/ebooks", (req, res) => {
  const { search, topic } = req.query as Record<string, string>;
  let result = contentList("ebooks");
  if (topic && topic !== "All") result = result.filter((b) => b.topic === topic);
  if (search) {
    const q = search.toLowerCase();
    result = result.filter((b) => str(b.title).includes(q) || str(b.author).includes(q));
  }
  res.json(result);
});

app.get("/api/podcasts", (req, res) => {
  const { category } = req.query as Record<string, string>;
  let result = contentList("podcasts");
  if (category && category !== "All") result = result.filter((p) => p.category === category);
  res.json(result);
});

app.get("/api/quotes", (_req, res) => res.json(contentList("quotes")));

app.post("/api/contact", (req, res) => {
  const { name, email, category, message } = req.body || {};
  if (!email || !message) {
    return res.status(400).json({ error: "Email and message are required." });
  }
  const entry = {
    id: `msg-${Date.now()}`,
    name: name || "Anonymous",
    email,
    category: category || "General enquiry",
    message,
    date: new Date().toISOString(),
  };
  contactMessages.unshift(entry);
  res.json({ success: true, message: "Thank you — your message has been received. We reply within 48 hours." });
});

/* ------------------------- Push notifications --------------------------- */

// The public VAPID key the browser needs to subscribe.
app.get("/api/push/public-key", (_req, res) => res.json({ publicKey: VAPID_PUBLIC_KEY }));

app.post("/api/push/subscribe", (req, res) => {
  const sub = req.body;
  if (!sub || !sub.endpoint) return res.status(400).json({ error: "Invalid subscription." });
  addSubscription(sub);
  res.json({ success: true });
});

app.post("/api/push/unsubscribe", (req, res) => {
  const { endpoint } = req.body || {};
  if (endpoint) removeSubscription(String(endpoint));
  res.json({ success: true });
});

// How many browsers are subscribed (shown in the admin dashboard).
app.get("/api/admin/push/count", requireAdmin, (_req, res) => res.json({ count: subscriberCount() }));

/* ------------------------------ Auth routes ----------------------------- */

app.post("/api/auth/register", (req, res) => {
  const { name, email, password, interests } = req.body || {};
  if (!name || !String(name).trim()) return res.status(400).json({ error: "Please enter your name." });
  if (!email || !EMAIL_RE.test(String(email))) return res.status(400).json({ error: "Please enter a valid email address." });
  if (!password || String(password).length < 6) {
    return res.status(400).json({ error: "Password must be at least 6 characters." });
  }
  if (findByEmail(email)) return res.status(409).json({ error: "An account with that email already exists." });

  const user = createUser({
    name: String(name),
    email: String(email),
    password: String(password),
    interests: Array.isArray(interests) ? interests.map(String) : [],
  });
  setAuthCookie(res, createToken(user.id));
  res.json({ user: toPublic(user), saved: user.saved, history: user.history });
});

app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) return res.status(400).json({ error: "Email and password are required." });

  const user = findByEmail(String(email));
  if (!user || !verifyPassword(String(password), user.passwordHash)) {
    return res.status(401).json({ error: "Incorrect email or password." });
  }
  setAuthCookie(res, createToken(user.id));
  res.json({ user: toPublic(user), saved: user.saved, history: user.history });
});

app.post("/api/auth/logout", (_req, res) => {
  res.clearCookie(AUTH_COOKIE, { path: "/" });
  res.json({ success: true });
});

app.get("/api/auth/me", (req, res) => {
  const userId = currentUserId(req);
  const user = userId ? findById(userId) : undefined;
  if (!user) return res.json({ user: null, saved: [], history: [] });
  res.json({ user: toPublic(user), saved: user.saved, history: user.history });
});

app.post("/api/me/saved", requireUser, (req, res) => {
  const { item } = req.body || {};
  if (!item || !item.id || !item.type || !item.title) {
    return res.status(400).json({ error: "Invalid saved item." });
  }
  const saved = storeToggleSaved((req as Request & { userId: string }).userId, item as SavedItem);
  res.json({ saved });
});

app.post("/api/me/history", requireUser, (req, res) => {
  const { item } = req.body || {};
  if (!item || !item.id || !item.title) return res.status(400).json({ error: "Invalid history item." });
  const history = storeAddHistory((req as Request & { userId: string }).userId, {
    id: String(item.id),
    title: String(item.title),
    minister: String(item.minister || ""),
  });
  res.json({ history });
});

/* ----------------------------- Admin routes ----------------------------- */

// Whitelist of editable collections (guards the :collection route parameter).
const EDITABLE: Record<string, CollectionName> = {
  "audio-sermons": "audioSermons",
  "written-sermons": "writtenSermons",
  ebooks: "ebooks",
  podcasts: "podcasts",
  quotes: "quotes",
  ministers: "ministers",
  "music-ministers": "musicMinisters",
  "featured-videos": "featuredVideos",
};

function resolveCollection(req: Request, res: Response): CollectionName | null {
  const name = EDITABLE[req.params.collection];
  if (!name) {
    res.status(404).json({ error: "Unknown content type." });
    return null;
  }
  return name;
}

// Fields whose value may be a stored /media URL we should clean up on change/delete.
const MEDIA_FIELDS = ["audioUrl", "artwork", "image", "cover", "fileUrl"];

function cleanupMedia(oldItem: Record<string, unknown> | undefined, nextItem?: Record<string, unknown>) {
  if (!oldItem) return;
  for (const field of MEDIA_FIELDS) {
    const oldUrl = oldItem[field];
    const newUrl = nextItem?.[field];
    if (typeof oldUrl === "string" && oldUrl !== newUrl) deleteMediaByUrl(oldUrl);
  }
}

/**
 * Upload a media file (audio or image). The file is sent as the raw request
 * body; ?kind=audio|image selects the bucket. Returns the public URL.
 */
app.post(
  "/api/admin/upload",
  requireAdmin,
  express.raw({ type: () => true, limit: "512mb" }),
  (req, res) => {
    const kind = (req.query.kind === "image" ? "image" : "audio") as MediaKind;
    const mimeType = String(req.headers["content-type"] || "").split(";")[0].trim();
    const data = req.body as Buffer;
    if (!Buffer.isBuffer(data) || data.length === 0) return res.status(400).json({ error: "No file was received." });
    if (!isSupported(kind, mimeType)) {
      const kinds = kind === "audio" ? "MP3, M4A, AAC, WAV or OGG" : "JPG, PNG, WebP, GIF or AVIF";
      return res.status(415).json({ error: `Unsupported format. Please upload ${kinds}.` });
    }
    const { url } = saveMedia(kind, mimeType, data);
    res.json({ success: true, url });
  }
);

// List a collection (admin view — same data as public, unfiltered).
app.get("/api/admin/content/:collection", requireAdmin, (req, res) => {
  const name = resolveCollection(req, res);
  if (name) res.json(contentList(name));
});

// Human-friendly labels + destination tab for push notifications per collection.
const NOTIFY: Partial<Record<CollectionName, { label: string; tab: string; titleKey: string }>> = {
  audioSermons: { label: "New audio sermon", tab: "audio", titleKey: "title" },
  writtenSermons: { label: "New written sermon", tab: "written", titleKey: "title" },
  ebooks: { label: "New e-book", tab: "ebooks", titleKey: "title" },
  podcasts: { label: "New podcast", tab: "podcasts", titleKey: "name" },
  quotes: { label: "New daily quote", tab: "quotes", titleKey: "text" },
  featuredVideos: { label: "New video", tab: "home", titleKey: "title" },
};

app.post("/api/admin/content/:collection", requireAdmin, (req, res) => {
  const name = resolveCollection(req, res);
  if (!name) return;
  const data = (req.body || {}) as Record<string, unknown>;
  if (!data || typeof data !== "object") return res.status(400).json({ error: "Invalid data." });
  const item = contentCreate(name, data);

  // Fire a push notification to subscribers for public-facing content.
  const notify = NOTIFY[name];
  if (notify) {
    const title = String(item[notify.titleKey] || "").slice(0, 80) || "New content";
    sendToAll({
      title: notify.label,
      body: title,
      url: `/?tab=${notify.tab}`,
      tag: name,
    }).catch(() => {});
  }
  res.json({ success: true, item });
});

app.put("/api/admin/content/:collection/:id", requireAdmin, (req, res) => {
  const name = resolveCollection(req, res);
  if (!name) return;
  const existing = contentGet(name, req.params.id);
  const patch = (req.body || {}) as Record<string, unknown>;
  const updated = contentUpdate(name, req.params.id, patch);
  if (!updated) return res.status(404).json({ error: "Item not found." });
  cleanupMedia(existing, updated);
  res.json({ success: true, item: updated });
});

app.delete("/api/admin/content/:collection/:id", requireAdmin, (req, res) => {
  const name = resolveCollection(req, res);
  if (!name) return;
  const removed = contentRemove(name, req.params.id);
  if (!removed) return res.status(404).json({ error: "Item not found." });
  cleanupMedia(removed);
  res.json({ success: true });
});

/* --------------------- Vite dev / static production --------------------- */
const isProd = process.env.NODE_ENV === "production" || process.env.npm_lifecycle_event === "start";

async function mountServer() {
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }
  await listenWithPortFallback(DEFAULT_PORT);
}

function listenWithPortFallback(port: number): Promise<void> {
  return new Promise((resolve, reject) => {
    // No host arg → Node binds the unspecified address dual-stack (IPv6 :: + IPv4),
    // so both localhost (::1 on Windows) and 127.0.0.1 resolve correctly.
    const server = app.listen(port);
    server.once("listening", () => {
      console.log(`[Women Aflame Server] Booted on http://localhost:${port}`);
      resolve();
    });
    server.once("error", (error: NodeJS.ErrnoException) => {
      if (error.code === "EADDRINUSE") {
        console.warn(`[Women Aflame Server] Port ${port} in use; trying ${port + 1}...`);
        server.close(() => listenWithPortFallback(port + 1).then(resolve, reject));
        return;
      }
      reject(error);
    });
  });
}

mountServer().catch((error) => {
  console.error("[Women Aflame Server] Failed to boot", error);
  process.exit(1);
});
