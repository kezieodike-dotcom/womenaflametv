import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  LayoutDashboard, Music, Quote as QuoteIcon, FileText, BookOpen, Mic, Users, Youtube, Music2,
  Plus, Trash2, Pencil, Upload, X, Check, AlertCircle, Lock, ArrowLeft,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { Page, PageHeading } from "./ui";

/* --------------------------------- Schema -------------------------------- */

type FieldType = "text" | "textarea" | "number" | "select" | "combo" | "tags" | "audio" | "image";

interface Field {
  key: string;
  label: string;
  type: FieldType;
  required?: boolean;
  options?: string[];
  optionsFrom?: "ministers" | "topics";
  placeholder?: string;
  help?: string;
  default?: string;
  today?: boolean; // text field defaulting to today's date
}

interface Section {
  slug: string;
  label: string;
  icon: typeof Music;
  singular: string;
  titleKey: string;
  subtitleKeys?: string[];
  imageKey?: string;
  fields: Field[];
}

const SECTIONS: Section[] = [
  {
    slug: "audio-sermons", label: "Audio Sermons", icon: Music, singular: "sermon",
    titleKey: "title", subtitleKeys: ["minister", "topic"], imageKey: "artwork",
    fields: [
      { key: "title", label: "Title", type: "text", required: true },
      { key: "minister", label: "Minister", type: "combo", optionsFrom: "ministers", required: true },
      { key: "topic", label: "Topic", type: "select", optionsFrom: "topics", default: "Faith" },
      { key: "description", label: "Description", type: "textarea" },
      { key: "audioUrl", label: "Audio file", type: "audio", required: true },
      { key: "duration", label: "Duration", type: "text", placeholder: "Auto-filled from file", help: "Filled automatically when you choose an audio file." },
      { key: "artwork", label: "Cover image (optional)", type: "image" },
      { key: "date", label: "Date", type: "text", today: true },
      { key: "plays", label: "Plays", type: "text", default: "0" },
    ],
  },
  {
    slug: "quotes", label: "Daily Quotes", icon: QuoteIcon, singular: "quote",
    titleKey: "text", subtitleKeys: ["author"], imageKey: "image",
    fields: [
      { key: "text", label: "Quote text", type: "textarea", required: true },
      { key: "author", label: "Author", type: "text", required: true, placeholder: "e.g. Pastor DDK or Scripture" },
      { key: "reference", label: "Reference (optional)", type: "text", placeholder: "e.g. Proverbs 31:25" },
      { key: "theme", label: "Theme", type: "select", optionsFrom: "topics", default: "Faith" },
      { key: "image", label: "Background image (optional)", type: "image", help: "Shown behind the quote." },
    ],
  },
  {
    slug: "written-sermons", label: "Written Sermons", icon: FileText, singular: "written sermon",
    titleKey: "title", subtitleKeys: ["minister", "topic"],
    fields: [
      { key: "title", label: "Title", type: "text", required: true },
      { key: "minister", label: "Minister", type: "combo", optionsFrom: "ministers", required: true },
      { key: "topic", label: "Topic", type: "select", optionsFrom: "topics", default: "Faith" },
      { key: "scripture", label: "Key scripture", type: "text", placeholder: "e.g. Psalm 91:1" },
      { key: "readTime", label: "Read time", type: "text", placeholder: "e.g. 6 min read" },
      { key: "summary", label: "Summary", type: "textarea" },
      { key: "content", label: "Full text", type: "textarea", required: true },
      { key: "date", label: "Date", type: "text", today: true },
    ],
  },
  {
    slug: "ebooks", label: "E-books", icon: BookOpen, singular: "e-book",
    titleKey: "title", subtitleKeys: ["author", "topic"], imageKey: "cover",
    fields: [
      { key: "title", label: "Title", type: "text", required: true },
      { key: "author", label: "Author", type: "text", required: true },
      { key: "topic", label: "Topic", type: "select", optionsFrom: "topics", default: "Faith" },
      { key: "pages", label: "Pages", type: "number", default: "0" },
      { key: "cover", label: "Cover image", type: "image" },
      { key: "description", label: "Description", type: "textarea" },
      { key: "fileUrl", label: "Download link", type: "text", placeholder: "https://… (PDF or download URL)", help: "Paste a link where the e-book can be downloaded." },
    ],
  },
  {
    slug: "podcasts", label: "Podcasts", icon: Mic, singular: "podcast",
    titleKey: "name", subtitleKeys: ["host", "category"], imageKey: "cover",
    fields: [
      { key: "name", label: "Podcast name", type: "text", required: true },
      { key: "host", label: "Host", type: "text", required: true },
      { key: "category", label: "Category", type: "combo", options: ["Teaching", "Worship", "Prayer", "Marriage", "Leadership", "Testimony"], default: "Teaching" },
      { key: "description", label: "Description", type: "textarea" },
      { key: "cover", label: "Cover image", type: "image" },
      { key: "link", label: "Listen link", type: "text", placeholder: "https://… (Spotify, Apple, YouTube)" },
    ],
  },
  {
    slug: "ministers", label: "Ministers", icon: Users, singular: "minister",
    titleKey: "name", subtitleKeys: ["title"], imageKey: "image",
    fields: [
      { key: "name", label: "Name", type: "text", required: true },
      { key: "title", label: "Title / role", type: "text", placeholder: "e.g. Apostolic Teacher & Coach" },
      { key: "image", label: "Photo", type: "image" },
      { key: "bio", label: "Bio", type: "textarea" },
      { key: "topics", label: "Topics", type: "tags", help: "Comma-separated, e.g. Faith, Prayer, Purpose" },
    ],
  },
  {
    slug: "music-ministers", label: "Music Ministers", icon: Music2, singular: "music minister",
    titleKey: "name", subtitleKeys: ["genre"], imageKey: "image",
    fields: [
      { key: "name", label: "Name", type: "text", required: true },
      { key: "genre", label: "Genre", type: "text", placeholder: "e.g. Gospel / Worship" },
      { key: "image", label: "Photo", type: "image" },
      { key: "knownFor", label: "Known for", type: "text", placeholder: "e.g. Way Maker · The Name of Jesus" },
      { key: "youtube", label: "YouTube link", type: "text", placeholder: "https://youtube.com/…" },
    ],
  },
  {
    slug: "featured-videos", label: "Featured Videos", icon: Youtube, singular: "video",
    titleKey: "title", subtitleKeys: ["minister"],
    fields: [
      { key: "title", label: "Title", type: "text", required: true },
      { key: "minister", label: "Minister", type: "combo", optionsFrom: "ministers" },
      { key: "youtubeId", label: "YouTube video ID", type: "text", required: true, placeholder: "e.g. 2jkWrDHzmQM", help: "The code after youtu.be/ or watch?v=" },
      { key: "url", label: "Full YouTube URL", type: "text", placeholder: "https://youtu.be/…" },
    ],
  },
];

/* ------------------------------ Media upload ----------------------------- */

const MIME_BY_EXT: Record<string, string> = {
  mp3: "audio/mpeg", m4a: "audio/mp4", aac: "audio/aac", wav: "audio/wav", ogg: "audio/ogg", webm: "audio/webm",
  jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp", gif: "image/gif", avif: "image/avif",
};

// Some browsers leave File.type empty (e.g. for .m4a) — fall back to the extension.
function resolveMime(file: File, kind: "audio" | "image"): string {
  if (file.type) return file.type;
  const ext = file.name.split(".").pop()?.toLowerCase() || "";
  return MIME_BY_EXT[ext] || (kind === "audio" ? "audio/mpeg" : "image/jpeg");
}

function uploadFile(kind: "audio" | "image", file: File, onProgress: (p: number) => void): Promise<string> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", `/api/admin/upload?kind=${kind}`);
    xhr.withCredentials = true;
    xhr.setRequestHeader("Content-Type", resolveMime(file, kind));
    xhr.upload.onprogress = (ev) => ev.lengthComputable && onProgress(ev.loaded / ev.total);
    xhr.onload = () => {
      let data: any = {};
      try { data = JSON.parse(xhr.responseText); } catch { /* ignore */ }
      if (xhr.status >= 200 && xhr.status < 300 && data.url) resolve(data.url);
      else reject(new Error(data.error || "Upload failed."));
    };
    xhr.onerror = () => reject(new Error("Could not reach the server."));
    xhr.send(file);
  });
}

function formatDuration(seconds: number): string {
  if (!isFinite(seconds) || seconds <= 0) return "";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

/* ------------------------------- Component ------------------------------- */

export default function AdminDashboard() {
  const { user, openAuth } = useAuth();
  const [activeSlug, setActiveSlug] = useState<string | null>(null);
  const [ministers, setMinisters] = useState<string[]>([]);
  const [topics, setTopics] = useState<string[]>([]);
  const [counts, setCounts] = useState<Record<string, number>>({});

  const isAdmin = Boolean(user?.isAdmin);

  useEffect(() => {
    fetch("/api/meta").then((r) => (r.ok ? r.json() : null)).then((d) => {
      if (!d) return;
      setMinisters(d.ministers || []);
      setTopics(d.topics || []);
    }).catch(() => {});
  }, []);

  const refreshCounts = () => {
    if (!isAdmin) return;
    Promise.all(
      SECTIONS.map((s) =>
        fetch(`/api/admin/content/${s.slug}`, { credentials: "same-origin" })
          .then((r) => (r.ok ? r.json() : []))
          .then((d) => [s.slug, Array.isArray(d) ? d.length : 0] as [string, number])
          .catch(() => [s.slug, 0] as [string, number])
      )
    ).then((pairs) => setCounts(Object.fromEntries(pairs)));
  };

  useEffect(() => { refreshCounts(); }, [isAdmin]);

  if (!user) {
    return (
      <Page>
        <div className="card mx-auto max-w-md rounded-2xl p-10 text-center">
          <Lock className="mx-auto h-8 w-8 text-orange-500" />
          <h2 className="mt-4 font-serif text-xl font-bold text-neutral-900 dark:text-white">Admin sign-in required</h2>
          <p className="mt-2 text-sm text-neutral-500">Please sign in with an administrator account to manage the site.</p>
          <button onClick={openAuth} className="btn-primary mt-6 rounded-xl px-6 py-3 text-sm font-bold">Sign in</button>
        </div>
      </Page>
    );
  }

  if (!isAdmin) {
    return (
      <Page>
        <div className="card mx-auto max-w-md rounded-2xl p-10 text-center">
          <AlertCircle className="mx-auto h-8 w-8 text-orange-500" />
          <h2 className="mt-4 font-serif text-xl font-bold text-neutral-900 dark:text-white">No admin access</h2>
          <p className="mt-2 text-sm text-neutral-500">Your account ({user.email}) is not an administrator.</p>
        </div>
      </Page>
    );
  }

  const active = SECTIONS.find((s) => s.slug === activeSlug) || null;

  return (
    <Page>
      <PageHeading eyebrow="Admin" title="Control center" subtitle="Manage everything on the site — upload audio, add quotes with images, and edit all content. Changes go live immediately." />

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Sidebar */}
        <nav className="lg:col-span-3">
          <div className="card sticky top-20 space-y-1 rounded-2xl p-2">
            <SidebarButton icon={LayoutDashboard} label="Overview" active={!active} onClick={() => setActiveSlug(null)} />
            {SECTIONS.map((s) => (
              <React.Fragment key={s.slug}>
                <SidebarButton icon={s.icon} label={s.label} count={counts[s.slug]} active={active?.slug === s.slug} onClick={() => setActiveSlug(s.slug)} />
              </React.Fragment>
            ))}
          </div>
        </nav>

        {/* Main */}
        <div className="lg:col-span-9">
          {active ? (
            <CollectionSection
              section={active}
              ministers={ministers}
              topics={topics}
              onChanged={refreshCounts}
            />
          ) : (
            <Overview counts={counts} onOpen={setActiveSlug} />
          )}
        </div>
      </div>
    </Page>
  );
}

function SidebarButton({ icon: Icon, label, count, active, onClick }: { icon: typeof Music; label: string; count?: number; active: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-semibold transition-colors ${
        active ? "bg-orange-500 text-white" : "text-neutral-600 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-800"
      }`}
    >
      <Icon className="h-4 w-4 shrink-0" />
      <span className="flex-1 truncate">{label}</span>
      {typeof count === "number" && (
        <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${active ? "bg-white/25" : "bg-neutral-200 text-neutral-500 dark:bg-neutral-700 dark:text-neutral-300"}`}>{count}</span>
      )}
    </button>
  );
}

function Overview({ counts, onOpen }: { counts: Record<string, number>; onOpen: (slug: string) => void }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {SECTIONS.map((s) => {
        const Icon = s.icon;
        return (
          <button key={s.slug} onClick={() => onOpen(s.slug)} className="card card-hover flex items-center gap-4 rounded-2xl p-5 text-left">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-orange-600 dark:bg-orange-500/10 dark:text-orange-400">
              <Icon className="h-6 w-6" />
            </span>
            <div>
              <p className="font-bold text-neutral-900 dark:text-white">{s.label}</p>
              <p className="text-sm text-neutral-400">{counts[s.slug] ?? "…"} item{counts[s.slug] === 1 ? "" : "s"}</p>
            </div>
          </button>
        );
      })}
    </div>
  );
}

/* --------------------------- Collection editor --------------------------- */

function emptyForm(section: Section): Record<string, any> {
  const form: Record<string, any> = {};
  for (const f of section.fields) {
    if (f.today) form[f.key] = new Date().toISOString().slice(0, 10);
    else if (f.default !== undefined) form[f.key] = f.default;
    else form[f.key] = "";
  }
  return form;
}

function CollectionSection({ section, ministers, topics, onChanged }: { section: Section; ministers: string[]; topics: string[]; onChanged: () => void }) {
  const [items, setItems] = useState<any[]>([]);
  const [mode, setMode] = useState<"list" | "form">("list");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<Record<string, any>>(() => emptyForm(section));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const load = () => {
    fetch(`/api/admin/content/${section.slug}`, { credentials: "same-origin" })
      .then((r) => (r.ok ? r.json() : []))
      .then((d) => setItems(Array.isArray(d) ? d : []))
      .catch(() => {});
  };
  // Reload and reset the view whenever the active section changes.
  useEffect(() => {
    setMode("list");
    setEditingId(null);
    setForm(emptyForm(section));
    setError(null);
    load();
  }, [section.slug]);

  const startAdd = () => {
    setForm(emptyForm(section));
    setEditingId(null);
    setError(null);
    setMode("form");
  };
  const startEdit = (item: any) => {
    const f: Record<string, any> = { ...emptyForm(section), ...item };
    if (Array.isArray(item.topics)) f.topics = item.topics.join(", ");
    setForm(f);
    setEditingId(item.id);
    setError(null);
    setMode("form");
  };

  const setField = (key: string, value: any) => setForm((prev) => ({ ...prev, [key]: value }));

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    for (const f of section.fields) {
      if (f.required && !String(form[f.key] ?? "").trim()) {
        return setError(`${f.label} is required.`);
      }
    }
    // Build payload, converting special field types.
    const payload: Record<string, any> = {};
    for (const f of section.fields) {
      let v = form[f.key];
      if (f.type === "tags") v = String(v || "").split(",").map((t) => t.trim()).filter(Boolean);
      else if (f.type === "number") v = Number(v) || 0;
      payload[f.key] = v;
    }

    setSaving(true);
    try {
      const url = editingId ? `/api/admin/content/${section.slug}/${editingId}` : `/api/admin/content/${section.slug}`;
      const res = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) { setError(data.error || "Could not save."); return; }
      setNotice(editingId ? "Saved." : "Published.");
      setTimeout(() => setNotice(null), 2000);
      setMode("list");
      load();
      onChanged();
    } catch {
      setError("Could not reach the server.");
    } finally {
      setSaving(false);
    }
  };

  const remove = (item: any) => {
    const label = item[section.titleKey] || "this item";
    if (!window.confirm(`Delete "${String(label).slice(0, 60)}"? This cannot be undone.`)) return;
    fetch(`/api/admin/content/${section.slug}/${item.id}`, { method: "DELETE", credentials: "same-origin" })
      .then((r) => { if (r.ok) { load(); onChanged(); } })
      .catch(() => {});
  };

  const optionsFor = (f: Field): string[] => {
    if (f.optionsFrom === "ministers") return ministers;
    if (f.optionsFrom === "topics") return topics.length ? topics : ["Faith"];
    return f.options || [];
  };

  if (mode === "form") {
    return (
      <div className="card rounded-2xl p-6">
        <button onClick={() => setMode("list")} className="mb-4 flex items-center gap-1.5 text-sm font-semibold text-neutral-500 hover:text-orange-600">
          <ArrowLeft className="h-4 w-4" /> Back to {section.label}
        </button>
        <h3 className="font-serif text-lg font-bold text-neutral-900 dark:text-white">
          {editingId ? `Edit ${section.singular}` : `Add ${section.singular}`}
        </h3>
        <form onSubmit={save} className="mt-5 space-y-4">
          {section.fields.map((f) => (
            <React.Fragment key={f.key}>
              <FieldInput
                field={f}
                value={form[f.key]}
                options={optionsFor(f)}
                onChange={(v) => setField(f.key, v)}
                onDuration={(d) => { if (section.fields.some((x) => x.key === "duration")) setField("duration", d); }}
              />
            </React.Fragment>
          ))}
          {error && (
            <p className="flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-600 dark:bg-red-950/40 dark:text-red-400">
              <AlertCircle className="h-4 w-4 shrink-0" /> {error}
            </p>
          )}
          <div className="flex gap-3 pt-1">
            <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2 rounded-xl px-6 py-2.5 text-sm font-bold disabled:opacity-60">
              <Check className="h-4 w-4" /> {saving ? "Saving…" : editingId ? "Save changes" : "Publish"}
            </button>
            <button type="button" onClick={() => setMode("list")} className="rounded-xl px-5 py-2.5 text-sm font-semibold text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800">Cancel</button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h3 className="font-serif text-lg font-bold text-neutral-900 dark:text-white">
          {section.label} <span className="text-sm font-normal text-neutral-400">({items.length})</span>
        </h3>
        <div className="flex items-center gap-3">
          {notice && <span className="text-xs font-semibold text-emerald-600">{notice}</span>}
          <button onClick={startAdd} className="btn-primary flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-bold">
            <Plus className="h-4 w-4" /> Add
          </button>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="card rounded-2xl border-dashed py-14 text-center">
          <p className="text-sm text-neutral-400">No {section.label.toLowerCase()} yet. Click “Add” to create one.</p>
        </div>
      ) : (
        <ul className="space-y-2.5">
          {items.map((item) => {
            const img = section.imageKey ? item[section.imageKey] : "";
            const subtitle = (section.subtitleKeys || []).map((k) => item[k]).filter(Boolean).join(" · ");
            return (
              <li key={item.id} className="card flex items-center gap-3 rounded-xl p-3">
                {section.imageKey && (
                  img ? (
                    <img src={img} alt="" className="h-11 w-11 shrink-0 rounded-lg object-cover" referrerPolicy="no-referrer" />
                  ) : (
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-neutral-100 text-neutral-300 dark:bg-neutral-800"><section.icon className="h-5 w-5" /></span>
                  )
                )}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-neutral-900 dark:text-white">{String(item[section.titleKey] || "Untitled")}</p>
                  {subtitle && <p className="truncate text-xs text-neutral-400">{subtitle}</p>}
                </div>
                {item.audioUrl && <span className="hidden shrink-0 text-[10px] font-bold uppercase tracking-wider text-emerald-600 sm:inline">Audio</span>}
                <button onClick={() => startEdit(item)} aria-label="Edit" className="rounded-lg p-2 text-neutral-400 hover:bg-neutral-100 hover:text-orange-600 dark:hover:bg-neutral-800">
                  <Pencil className="h-4 w-4" />
                </button>
                <button onClick={() => remove(item)} aria-label="Delete" className="rounded-lg p-2 text-neutral-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40">
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

/* ------------------------------- Field input ----------------------------- */

function FieldInput({ field, value, options, onChange, onDuration }: {
  field: Field;
  value: any;
  options: string[];
  onChange: (v: any) => void;
  onDuration: (d: string) => void;
}) {
  const label = (
    <label className="text-xs font-semibold text-neutral-500">
      {field.label}{field.required && <span className="text-orange-500"> *</span>}
    </label>
  );

  if (field.type === "audio" || field.type === "image") {
    return (
      <div className="space-y-1.5">
        {label}
        <MediaField kind={field.type === "audio" ? "audio" : "image"} value={value} onChange={onChange} onDuration={onDuration} />
        {field.help && <p className="text-[11px] text-neutral-400">{field.help}</p>}
      </div>
    );
  }

  return (
    <div className="space-y-1.5">
      {label}
      {field.type === "textarea" ? (
        <textarea value={value || ""} onChange={(e) => onChange(e.target.value)} rows={field.key === "content" ? 8 : 3} placeholder={field.placeholder} className="field px-3.5 py-2.5 text-sm" />
      ) : field.type === "select" ? (
        <select value={value || ""} onChange={(e) => onChange(e.target.value)} className="field px-3.5 py-2.5 text-sm">
          {options.map((o) => <option key={o} value={o}>{o}</option>)}
        </select>
      ) : field.type === "combo" ? (
        <>
          <input value={value || ""} onChange={(e) => onChange(e.target.value)} placeholder={field.placeholder || "Choose or type…"} list={`opts-${field.key}`} className="field px-3.5 py-2.5 text-sm" />
          <datalist id={`opts-${field.key}`}>{options.map((o) => <option key={o} value={o} />)}</datalist>
        </>
      ) : (
        <input
          type={field.type === "number" ? "number" : "text"}
          value={value ?? ""}
          onChange={(e) => onChange(e.target.value)}
          placeholder={field.placeholder}
          className="field px-3.5 py-2.5 text-sm"
        />
      )}
      {field.help && <p className="text-[11px] text-neutral-400">{field.help}</p>}
    </div>
  );
}

function MediaField({ kind, value, onChange, onDuration }: { kind: "audio" | "image"; value: string; onChange: (url: string) => void; onDuration: (d: string) => void }) {
  const [progress, setProgress] = useState(0);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const pick = async (file: File | null) => {
    if (!file) return;
    setErr(null);
    if (kind === "audio") {
      const url = URL.createObjectURL(file);
      const a = new Audio();
      a.preload = "metadata";
      a.onloadedmetadata = () => { onDuration(formatDuration(a.duration)); URL.revokeObjectURL(url); };
      a.onerror = () => URL.revokeObjectURL(url);
      a.src = url;
    }
    setBusy(true);
    setProgress(0);
    try {
      const url = await uploadFile(kind, file, setProgress);
      onChange(url);
    } catch (e: any) {
      setErr(e.message || "Upload failed.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="rounded-xl border border-dashed border-neutral-300 p-3 dark:border-neutral-700">
      {value && !busy && (
        <div className="mb-2">
          {kind === "image" ? (
            <img src={value} alt="" className="h-24 w-auto rounded-lg object-cover" referrerPolicy="no-referrer" />
          ) : (
            <audio src={value} controls className="w-full" />
          )}
        </div>
      )}
      <div className="flex items-center gap-2">
        <button type="button" onClick={() => inputRef.current?.click()} disabled={busy} className="flex items-center gap-1.5 rounded-lg bg-orange-500 px-3 py-1.5 text-xs font-bold text-white hover:bg-orange-600 disabled:opacity-60">
          <Upload className="h-3.5 w-3.5" /> {value ? "Replace" : "Choose file"}
        </button>
        {value && !busy && (
          <button type="button" onClick={() => onChange("")} className="flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-semibold text-neutral-400 hover:text-red-600">
            <X className="h-3.5 w-3.5" /> Remove
          </button>
        )}
        {!value && !busy && <span className="text-xs text-neutral-400">{kind === "audio" ? "MP3, M4A, WAV…" : "JPG, PNG, WebP…"}</span>}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept={kind === "audio" ? "audio/*" : "image/*"}
        onChange={(e) => pick(e.target.files?.[0] || null)}
        className="hidden"
      />
      {busy && (
        <div className="mt-2 space-y-1">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-neutral-200 dark:bg-neutral-800">
            <div className="h-full rounded-full bg-orange-500 transition-all" style={{ width: `${Math.round(progress * 100)}%` }} />
          </div>
          <p className="text-[11px] text-neutral-400">Uploading… {Math.round(progress * 100)}%</p>
        </div>
      )}
      {err && <p className="mt-1.5 text-[11px] text-red-600">{err}</p>}
    </div>
  );
}
