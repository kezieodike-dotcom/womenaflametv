import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const DEFAULT_PORT = Number(process.env.PORT) || 3000;

// Initialize GoogleGenAI server-side safely
// Check if GEMINI_API_KEY is available; if not, we gracefully fallback to offline pregenerated responses so the app never crashes.
let ai: GoogleGenAI | null = null;
if (process.env.GEMINI_API_KEY) {
  ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });
}

// Express middlewares
app.use(express.json());

// In-memory structured storage (resets on server restart, but maintains clean CRUD during session)
const db = {
  prayerRequests: [
    {
      id: "pr-1",
      name: "Abiola Adenuga",
      category: "Revival",
      request: "Praying for an intense spiritual fire and hunger in my local circle and family. We want to see revival in our neighborhood.",
      isAnonymous: false,
      date: "2026-06-18T10:15:00Z",
      amens: 42,
      isPrayedFor: true
    },
    {
      id: "pr-2",
      name: "Anonymous",
      category: "Marriage & Family",
      request: "I ask for grace and restoration in my marriage. Let there be peace, divine understanding, and let Christ's love overwhelm my household.",
      isAnonymous: true,
      date: "2026-06-19T14:30:00Z",
      amens: 128,
      isPrayedFor: true
    },
    {
      id: "pr-3",
      name: "Deborah Taylor",
      category: "Leadership",
      request: "Apostle Stephanie's recent sermon on purpose and leadership inspired me. Requesting strategic direction as I lead our regional youth ministry.",
      isAnonymous: false,
      date: "2026-06-20T08:00:00Z",
      amens: 19,
      isPrayedFor: false
    }
  ],
  testimonies: [
    {
      id: "t-1",
      name: "Chioma Ndukwe",
      title: "Healing from Fibroids",
      content: "During the 'Aflame 2025 Conference' led by Pastor DDK, a specific word of knowledge was released concerning terminal growths and fibroids. I laid hands on my body and believed. Two weeks later, my ultrasound results came back completely clear! God is indeed faithful!",
      date: "2026-06-15T09:00:00Z",
      likes: 84
    },
    {
      id: "t-2",
      name: "Michelle Gomez",
      title: "Restored Purpose and Vision",
      content: "I felt stagnant for three years, not knowing what field or mission to pursue. While praying through Rev. Dinna Osayi's series on Revival, my spiritual sight was unlocked and the Lord gave me a strategic blueprint for a community counseling center. We launch next month!",
      date: "2026-06-17T11:45:00Z",
      likes: 56
    }
  ],
  newsletterSubscribers: [
    { email: "kezieodike@gmail.com", preferences: ["Devotionals", "Events", "Alerts"], date: "2026-06-20T12:00:00Z" },
    { email: "grace.faith@domain.com", preferences: ["Devotionals"], date: "2026-06-19T09:30:00Z" }
  ],
  eventRegistrations: [
    {
      id: "reg-1",
      eventId: "evt-1",
      eventTitle: "Women Aflame Annual Conference 2026 - Igniting Fire",
      name: "Kezie Odike",
      email: "kezieodike@gmail.com",
      phone: "+234 812 345 6789",
      notes: "Expecting great spiritual warfare and restoration.",
      date: "2026-06-20T15:00:00Z"
    }
  ],
  donations: [
    {
      id: "don-1",
      name: "Sarah Jenkins",
      email: "sarahj@example.com",
      amount: 150000,
      currency: "NGN",
      channel: "Paystack",
      cause: "Global Streaming Expansion",
      status: "Success",
      date: "2026-06-19T16:40:00Z"
    },
    {
      id: "don-2",
      name: "Kezie Odike",
      email: "kezieodike@gmail.com",
      amount: 100,
      currency: "USD",
      channel: "Stripe",
      cause: "Ministry Mission Outreach",
      status: "Success",
      date: "2026-06-20T14:10:00Z"
    }
  ]
};

// Static data seed for videos and blogs to keep payload fast and solid
const VIDEOS = [
  {
    id: "vid-1",
    title: "The Fire of Devotion - Deep Intimacy With Christ",
    minister: "Pastor DDK (Debola Deji-Kurunmi)",
    category: "Revival",
    youtubeId: "vH_m39hG9tU", // A representative sermon
    thumbnailUrl: "https://images.unsplash.com/photo-1528357136257-0c25517acfea?auto=format&fit=crop&q=80&w=900",
    description: "In this powerful session, Pastor DDK breaks down the dynamics of maintaining a burning altar of devotion. Discover how to prioritize intimacy with Christ amidst digital distractions and the pressures of modern life.",
    duration: "45:12",
    views: "12,430",
    date: "2026-05-10"
  },
  {
    id: "vid-2",
    title: "Building Strong Pillars: Integrity & Legacy in Marriage",
    minister: "Bishop Funke Felix Adejumo",
    category: "Marriage & Family",
    youtubeId: "L8_1iRREK_I",
    thumbnailUrl: "/bishop-funke-felix-adejumo.jpg",
    description: "Bishop Funke Felix Adejumo shares lifetime wisdom on building structural pillars of love, fidelity, and prayer inside your marriage. Learn how to secure the future of your children with godly values.",
    duration: "38:45",
    views: "24,890",
    date: "2026-04-22"
  },
  {
    id: "vid-3",
    title: "Sacrifice of Praise & Deep Spiritual Foundations",
    minister: "Rev. Dinna Osayi",
    category: "Prayer",
    youtubeId: "o9Pru_lT7J4",
    thumbnailUrl: "https://images.unsplash.com/photo-1507692049790-de58290a4334?auto=format&fit=crop&q=80&w=900",
    description: "Rev. Dinna Osayi leads a deep, transformative prayer session focusing on breaking ancestral delays and establishing strong foundational blocks built upon the rock of Jesus Christ.",
    duration: "52:10",
    views: "8,920",
    date: "2026-06-01"
  },
  {
    id: "vid-4",
    title: "A Voice in the Wilderness: Women Called to Kingdom Assignment",
    minister: "Apostle Stephanie Ike",
    category: "Women in Ministry",
    youtubeId: "WOfjF1fX4Z0",
    thumbnailUrl: "https://images.unsplash.com/photo-1491438590914-bc09fcaaf77a?auto=format&fit=crop&q=80&w=900",
    description: "Apostle Stephanie Ike speaks directly to women who feel the heavy weight of a kingdom assignment. Step into your role with absolute conviction, knowing that He who called you is faithful.",
    duration: "41:30",
    views: "15,670",
    date: "2026-03-14"
  },
  {
    id: "vid-5",
    title: "Fulfilling Divine Destiny: Transitioning Seasons of Life",
    minister: "Pastor Mary Ochenjele",
    category: "Purpose & Destiny",
    youtubeId: "o5oJ8zS27L8",
    thumbnailUrl: "https://images.unsplash.com/photo-1490730141103-6cac27aaab94?auto=format&fit=crop&q=80&w=900",
    description: "Pastor Mary Ochenjele teaches on navigating complex seasonal shifts. Transition gracefully from preparation to manifestation through obedience and spiritual mentorship.",
    duration: "35:15",
    views: "4,120",
    date: "2026-05-28"
  },
  {
    id: "vid-6",
    title: "The Spirit of Boldness: Leadership in Difficult Times",
    minister: "Apostle Stephanie Ike",
    category: "Leadership",
    youtubeId: "7K0X-N9K_U4",
    thumbnailUrl: "https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&q=80&w=900",
    description: "Apostle Stephanie Ike breaks down scripture to unleash the spirit of boldness for Christian leaders. Do not shrink back or play small when the kingdom requires your voice.",
    duration: "29:50",
    views: "18,440",
    date: "2026-06-15"
  }
];

const BLOGS = [
  {
    id: "blog-1",
    title: "Quiet Spaces: Crafting an Undivided Devotional Altar",
    author: "Pastor DDK",
    category: "Devotionals",
    readTime: "5 min read",
    summary: "How to quiet the noise, layout a strategic prayer pattern, and construct daily encounters that fuel your kingdom calling.",
    content: "The primary challenge of our generation is not a lack of content, but a lack of space. God speaks in the still, small whisper—an acoustic frequency that requires quiet altars. Over the next few paragraphs, we unpack the practical steps to build regular encounters:\n\n1. Disconnect: Dedicate the first 30 minutes of your day to scripture before looking at notifications.\n2. Dedicate: Find an actual corner in your house that serves as your physical altar.\n3. Document: Write down instructions, scripture passages, and direct warnings from the Spirit.\n\nLet your heart burn hot for Him.",
    likes: 145,
    date: "2026-06-19"
  },
  {
    id: "blog-2",
    title: "Wisdom for Mothers: Shielding Your Seeds in a Digital Age",
    author: "Bishop Funke Felix Adejumo",
    category: "Marriage",
    readTime: "7 min read",
    summary: "Practical and highly anointed guidelines for raising spiritual champions in modern times by applying biblical authority.",
    content: "Our children represent seeds planted for future harvests, and they must be actively watered with structural prayers. Mothers hold the priesthood of the household. In this blog article, we explore three main strategies to keep your household pure:\n\n1. Declarative Authority: Never speak words of frustration over your children. Speak who they are in Christ.\n2. Altar Accountability: Establish family devotion times where everyone shares what God is doing.\n3. Media Discernment: Actively monitor screen exposure and replace toxic channels with faith-based, christ-centered platforms.",
    likes: 289,
    date: "2026-06-14"
  },
  {
    id: "blog-3",
    title: "Understanding Kingdom Assignments & Grace Limits",
    author: "Apostle Stephanie Ike",
    category: "Leadership",
    readTime: "6 min read",
    summary: "How to identify your divine seasons and step boldly into the work God has equipped you to carry out without burnout.",
    content: "Many believers take on burdens that God never instructed them to carry. Leadership requires knowing your grace boundaries. Let us examine the three key indices to check your alignment:\n\n1. Peace as a Umpire: Does the pursuit of this project yield high internal alignment or continuous chaotic friction?\n2. Provision of Grace: Is there structural ease and resource support present for this season?\n3. Strategic Timing: Is it the right project, but applied in the wrong season?\n\nListen carefully to the prompting of the Spirit.",
    likes: 198,
    date: "2026-06-08"
  }
];

const EVENTS = [
  {
    id: "evt-1",
    title: "Women Aflame Annual Conference 2026",
    subtitle: "Igniting Fire, Fulfilling Purpose",
    date: "2026-10-15T09:00:00Z",
    endDate: "2026-10-17T18:00:00Z",
    location: "Global Virtual (Zoom, YouTube Live) & Host Venue, Lagos, Nigeria",
    description: "The premier global gathering of women called to spiritual revival, kingdom leadership, and societal transformation. Join Pastor DDK, Bishop Funke Felix Adejumo, Apostle Stephanie Ike and thousands of burning daughters for three days of high praise, deep teachings, prophetic intercession, and mentorship workshops.",
    bannerUrl: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&q=80&w=1200",
    isFree: true,
    capacity: "Unlimited"
  },
  {
    id: "evt-2",
    title: "The Altar Prayer Summit (Quarterly Retreat)",
    subtitle: "Birthing the Prophetic Mandate",
    date: "2026-07-25T17:00:00Z",
    endDate: "2026-07-25T21:00:00Z",
    location: "Online Prayer Room",
    description: "An intensive four-hour virtual prayer chamber targeting global revival, deliverance, spiritual authority, and healing. Led by Rev. Dinna Osayi and Pastor Mary Ochenjele.",
    bannerUrl: "https://images.unsplash.com/photo-1444858291040-58fa7f18d0d0?auto=format&fit=crop&q=80&w=1200",
    isFree: true,
    capacity: "5,000"
  },
  {
    id: "evt-3",
    title: "She Leads: Christian Women Leadership Masterclass",
    subtitle: "Equipping Kingdom Managers",
    date: "2026-09-05T10:00:00Z",
    endDate: "2026-09-05T15:00:00Z",
    location: "Executive Suites, London, UK & Online Streaming",
    description: "A professional and spiritual masterclass designed for executive women, ministry leaders, and entrepreneurs. Learn biblical strategy for workplace integration, financial wisdom, and building Godly teams.",
    bannerUrl: "https://images.unsplash.com/photo-1475721027785-f74eccf877e2?auto=format&fit=crop&q=80&w=1200",
    isFree: false,
    price: "£50 / N50,000",
    capacity: "500"
  }
];

// Offline Devotional Quotes to guarantee fluid user experience if API key is not present/valid
const OFFLINE_DAILY_INSPIRATIONS: Record<string, { verse: string, reference: string, text: string }> = {
  "Revival": {
    verse: "Will You not revive us again, that Your people may rejoice in You?",
    reference: "Psalm 85:6 (NKJV)",
    text: "Revival starts inside the secret chamber. When we quiet our agendas, lay on the altar of surrender, and cry out for Jesus' face, He pours out fresh rain that ignites entire societies. Let your individual heart burn first."
  },
  "Prayer": {
    verse: "The effective, fervent prayer of a righteous man avails much.",
    reference: "James 5:16b (NKJV)",
    text: "Prayer is not a request protocol to get things from God; it is the currency of exchange between heaven and earth. When we pray in alignment with God's word, we establish kingdom authority over situations, families, and nations."
  },
  "Marriage & Family": {
    verse: "Though one may be overpowered by another, two can withstand him. And a threefold cord is not quickly broken.",
    reference: "Ecclesiastes 4:12 (NKJV)",
    text: "A Godly family is a strategic base for kingdom projects. When husband and wife stand in holy consensus, saturated in continuous intercession, the darkness has no ingress. Guard your unity; it is your ultimate authority."
  },
  "Women in Ministry": {
    verse: "The Lord gave the word; Great was the company of those who proclaimed it.",
    reference: "Psalm 68:11 (NKJV)",
    text: "God is actively raising up a powerful company of daughters who are fearlessly carrying the torch of revival across the nations. Stand tall in your call. He has fully qualified you by the precious blood of Christ."
  },
  "Leadership": {
    verse: "Have I not commanded you? Be strong and of good courage; do not be afraid, nor be dismayed, for the Lord your God is with you wherever you go.",
    reference: "Joshua 1:9 (NKJV)",
    text: "True kingdom leadership is birthed in compliance and obedience, not human prestige or power. When you go in this your might, knowing that Him who called you stands as an anchor, fear loses all leverage."
  },
  "Faith & Growth": {
    verse: "But those who wait on the Lord shall renew their strength; they shall mount up with wings like eagles...",
    reference: "Isaiah 40:31 (NKJV)",
    text: "Growth is not measured by external speed, but by the root system we establish under the surface. Quiet waiting is active spiritual strengthening. Cultivate your roots, and your fruits will look glorious in due season."
  }
};

// API ROUTES

// 1. GET ALL VIDEOS (support limit and categories filter)
app.get("/api/videos", (req, res) => {
  const { category, search } = req.query;
  let result = [...VIDEOS];

  if (category && category !== "All") {
    result = result.filter(v => v.category.toLowerCase() === (category as string).toLowerCase());
  }

  if (search) {
    const q = (search as string).toLowerCase();
    result = result.filter(v => 
      v.title.toLowerCase().includes(q) || 
      v.minister.toLowerCase().includes(q) || 
      v.description.toLowerCase().includes(q)
    );
  }

  res.json(result);
});

// 2. GET SINGLE VIDEO
app.get("/api/videos/:id", (req, res) => {
  const video = VIDEOS.find(v => v.id === req.params.id);
  if (!video) return res.status(404).json({ error: "Video not found" });
  res.json(video);
});

// 3. GET EVENTS
app.get("/api/events", (req, res) => {
  res.json(EVENTS);
});

// 4. REGISTER FOR EVENT
app.post("/api/events/register", (req, res) => {
  const { eventId, name, email, phone, notes } = req.body;
  
  if (!eventId || !name || !email) {
    return res.status(400).json({ error: "Please provide eventId, name, and email." });
  }

  const selectedEvent = EVENTS.find(e => e.id === eventId);
  const newReg = {
    id: `reg-${Date.now()}`,
    eventId,
    eventTitle: selectedEvent ? selectedEvent.title : "Unknown Event",
    name,
    email,
    phone: phone || "",
    notes: notes || "",
    date: new Date().toISOString()
  };

  db.eventRegistrations.unshift(newReg);
  res.json({ success: true, registration: newReg, message: "Successfully registered! Prepare your heart for divine encounters." });
});

// 5. GET BLOGS
app.get("/api/blogs", (req, res) => {
  res.json(BLOGS);
});

// 6. GET DEVOTIONAL / DAILY INSPIRATION POWERED BY GEMINI (AI)
app.post("/api/gemini/inspiration", async (req, res) => {
  const { category, focus } = req.body;
  const currentCategory = category || "Revival";
  const userFocus = focus || "general encouragement";

  // Check if AI is initialized safely
  if (ai) {
    try {
      const prompt = `You are a spirit-filled, anointed female Christian mentor and theologian for the modern organization 'Women Aflame TV'. 
      Write a highly inspiring, beautiful daily devotional session focusing on the category: "${currentCategory}" with the specific theme: "${userFocus}".
      
      Generate a JSON response conforming strictly to this format:
      {
        "verse": "(a highly relevant, powerful, encouraging bible verse)",
        "reference": "(book, chapter and verse coordinates e.g. Hebrews 11:1)",
        "text": "(A highly anointed, encouraging, structured devotional teaching of about 100-150 words. Do not sound generic, write with spiritual authority, profound grace, hope and fire. Address the user directly as a daughter of Zion, encouraging strategic growth, persistent prayer, or building godly frameworks)"
      }
      Do not include markdown tags. Return only raw JSON.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json"
        }
      });

      if (response && response.text) {
        try {
          const parsed = JSON.parse(response.text.trim());
          return res.json(parsed);
        } catch (jErr) {
          console.error("Failed to parse Gemini JSON, falling back.", jErr);
        }
      }
    } catch (apiErr) {
      console.error("Gemini API call failed, using graceful offline fallback.", apiErr);
    }
  }

  // Graceful offline fallback
  const fallback = OFFLINE_DAILY_INSPIRATIONS[currentCategory] || OFFLINE_DAILY_INSPIRATIONS["Revival"];
  const modifiedDb = {
    verse: fallback.verse,
    reference: fallback.reference,
    text: `[Faith Altar Inspiration] ${fallback.text} Specifically touching your prayer about '${userFocus}', the Spirit prompts you to stand strong and rest in the qualifying blood of the Lamb. Your season of manifestation is arriving.`
  };
  res.json(modifiedDb);
});

// 7. PRAYER REQUESTS: GET ALL
app.get("/api/prayers", (req, res) => {
  res.json(db.prayerRequests);
});

// 8. PRAYER REQUESTS: POST NEW
app.post("/api/prayers", (req, res) => {
  const { name, category, request, isAnonymous } = req.body;

  if (!request || !category) {
    return res.status(400).json({ error: "Prayer request and category are required." });
  }

  const newPR = {
    id: `pr-${Date.now()}`,
    name: isAnonymous ? "Anonymous" : (name || "Believer"),
    category,
    request,
    isAnonymous: !!isAnonymous,
    date: new Date().toISOString(),
    amens: 1,
    isPrayedFor: false
  };

  db.prayerRequests.unshift(newPR);
  res.json({ success: true, prayerRequest: newPR });
});

// 9. PRAYER REQUESTS: TOUCH AMEN
app.post("/api/prayers/:id/amen", (req, res) => {
  const pr = db.prayerRequests.find(p => p.id === req.params.id);
  if (!pr) return res.status(404).json({ error: "Prayer request not found" });
  pr.amens += 1;
  res.json(pr);
});

// 10. TESTIMONIES: GET ALL
app.get("/api/testimonies", (req, res) => {
  res.json(db.testimonies);
});

// 11. TESTIMONIES: POST NEW
app.post("/api/testimonies", (req, res) => {
  const { name, title, content } = req.body;

  if (!title || !content || !name) {
    return res.status(400).json({ error: "Name, title, and content are required." });
  }

  const newTestimony = {
    id: `t-${Date.now()}`,
    name: name,
    title,
    content,
    date: new Date().toISOString(),
    likes: 1
  };

  db.testimonies.unshift(newTestimony);
  res.json({ success: true, testimony: newTestimony });
});

// 12. TESTIMONIES: LIKE
app.post("/api/testimonies/:id/like", (req, res) => {
  const test = db.testimonies.find(t => t.id === req.params.id);
  if (!test) return res.status(404).json({ error: "Testimony not found" });
  test.likes += 1;
  res.json(test);
});

// 13. NEWSLETTER: POST
app.post("/api/newsletter", (req, res) => {
  const { email, preferences } = req.body;
  if (!email) {
    return res.status(400).json({ error: "Valid email is required" });
  }

  // Prevent duplicates
  const exists = db.newsletterSubscribers.find(s => s.email.toLowerCase() === email.toLowerCase());
  if (!exists) {
    db.newsletterSubscribers.push({
      email,
      preferences: preferences || ["Devotionals"],
      date: new Date().toISOString()
    });
  }

  res.json({ success: true, message: "Welcome to the Women Aflame TV family! Check your inbox for periodic spiritual boosts." });
});

// 14. PARTNER & DONATIONS: POST
app.post("/api/donations", (req, res) => {
  const { name, email, amount, currency, channel, cause } = req.body;

  if (!email || !amount || !cause) {
    return res.status(400).json({ error: "Please supply email, amount, and ministry cause." });
  }

  const newDonation = {
    id: `don-${Date.now()}`,
    name: name || "Generous Partner",
    email,
    amount: parseFloat(amount),
    currency: currency || "NGN",
    channel: channel || "Stripe",
    cause,
    status: "Success",
    date: new Date().toISOString()
  };

  db.donations.unshift(newDonation);
  res.json({ success: true, donation: newDonation, message: "Your sacrifice is received. May the Lord expand your borders and bless your households!" });
});

// 15. ADMIN DASHBOARD STATS & GET DATA FOR MANAGEMENT
app.get("/api/admin/dashboard", (req, res) => {
  // Analytical processing for donations
  const totalUSD = db.donations
    .filter(d => d.currency === "USD")
    .reduce((acc, current) => acc + current.amount, 0);

  const totalNGN = db.donations
    .filter(d => d.currency === "NGN")
    .reduce((acc, current) => acc + current.amount, 0);

  res.json({
    stats: {
      totalVideos: VIDEOS.length,
      prayerRequests: db.prayerRequests.length,
      unresolvedPrayers: db.prayerRequests.filter(p => !p.isPrayedFor).length,
      testimonies: db.testimonies.length,
      newsletterCount: db.newsletterSubscribers.length,
      registrations: db.eventRegistrations.length,
      financials: {
        totalUSD,
        totalNGN
      }
    },
    lists: {
      prayerRequests: db.prayerRequests,
      testimonies: db.testimonies,
      newsletterSubscribers: db.newsletterSubscribers,
      eventRegistrations: db.eventRegistrations,
      donations: db.donations
    }
  });
});

// Admin command: Mark prayer as prayed for
app.post("/api/admin/prayers/:id/resolve", (req, res) => {
  const pr = db.prayerRequests.find(p => p.id === req.params.id);
  if (!pr) return res.status(404).json({ error: "Prayer request not found" });
  pr.isPrayedFor = true;
  res.json({ success: true, prayerRequest: pr });
});

// Admin command: Delete/moderate testimony
app.delete("/api/admin/testimonies/:id", (req, res) => {
  const index = db.testimonies.findIndex(t => t.id === req.params.id);
  if (index !== -1) {
    db.testimonies.splice(index, 1);
    return res.json({ success: true });
  }
  res.status(404).json({ error: "Testimony of that key not found" });
});

// Mount Vite middleware for dev or serve production static assets
const isProd = process.env.NODE_ENV === "production" || process.env.npm_lifecycle_event === "start";
async function mountServer() {
  if (!isProd) {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
      },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  await listenWithPortFallback(DEFAULT_PORT);
}

function listenWithPortFallback(port: number): Promise<void> {
  return new Promise((resolve, reject) => {
    const server = app.listen(port, "0.0.0.0");

    server.once("listening", () => {
      console.log(`[Women Aflame Server] Booted successfully on http://localhost:${port}`);
      resolve();
    });

    server.once("error", (error: NodeJS.ErrnoException) => {
      if (error.code === "EADDRINUSE") {
        console.warn(`[Women Aflame Server] Port ${port} is in use; trying ${port + 1}...`);
        server.close(() => {
          listenWithPortFallback(port + 1).then(resolve, reject);
        });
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
