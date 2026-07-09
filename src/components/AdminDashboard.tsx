import React, { useEffect, useRef, useState } from "react";
import { Upload, Trash2, Music, CheckCircle2, AlertCircle, Lock } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { Page, PageHeading, EmptyState } from "./ui";

interface UploadedSermon {
  id: string;
  title: string;
  minister: string;
  topic: string;
  duration: string;
  date: string;
  audioUrl: string;
}

const FALLBACK_TOPICS = ["Faith", "Prayer", "Marriage", "Family", "Purpose", "Healing", "Leadership", "Identity", "Growth"];

function formatDuration(seconds: number): string {
  if (!isFinite(seconds) || seconds <= 0) return "";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

export default function AdminDashboard() {
  const { user, openAuth } = useAuth();

  const [ministers, setMinisters] = useState<string[]>([]);
  const [topics, setTopics] = useState<string[]>(FALLBACK_TOPICS);
  const [sermons, setSermons] = useState<UploadedSermon[]>([]);

  const [title, setTitle] = useState("");
  const [minister, setMinister] = useState("");
  const [topic, setTopic] = useState("Faith");
  const [description, setDescription] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [duration, setDuration] = useState("");

  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const isAdmin = Boolean(user?.isAdmin);

  useEffect(() => {
    fetch("/api/meta")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!d) return;
        setMinisters(d.ministers || []);
        if (Array.isArray(d.topics) && d.topics.length) setTopics(d.topics);
      })
      .catch(() => {});
  }, []);

  const loadSermons = () => {
    fetch("/api/admin/audio-sermons", { credentials: "same-origin" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d && setSermons(d))
      .catch(() => {});
  };

  useEffect(() => {
    if (isAdmin) loadSermons();
  }, [isAdmin]);

  const onPickFile = (f: File | null) => {
    setFile(f);
    setDuration("");
    setError(null);
    if (!f) return;
    // Read the audio duration in the browser so we can store it automatically.
    const url = URL.createObjectURL(f);
    const audio = new Audio();
    audio.preload = "metadata";
    audio.onloadedmetadata = () => {
      setDuration(formatDuration(audio.duration));
      URL.revokeObjectURL(url);
    };
    audio.onerror = () => URL.revokeObjectURL(url);
    audio.src = url;
  };

  const resetForm = () => {
    setTitle("");
    setMinister("");
    setTopic("Faith");
    setDescription("");
    setFile(null);
    setDuration("");
    setProgress(0);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleUpload = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    if (!title.trim()) return setError("Please enter a sermon title.");
    if (!minister.trim()) return setError("Please enter the minister's name.");
    if (!file) return setError("Please choose an audio file to upload.");

    setUploading(true);
    setProgress(0);

    const params = new URLSearchParams({
      title: title.trim(),
      minister: minister.trim(),
      topic: topic.trim(),
      description: description.trim(),
      duration: duration.trim(),
    });

    const xhr = new XMLHttpRequest();
    xhr.open("POST", `/api/admin/audio-sermons?${params.toString()}`);
    xhr.withCredentials = true;
    xhr.setRequestHeader("Content-Type", file.type || "audio/mpeg");
    xhr.upload.onprogress = (ev) => {
      if (ev.lengthComputable) setProgress(ev.loaded / ev.total);
    };
    xhr.onload = () => {
      setUploading(false);
      let data: any = {};
      try {
        data = JSON.parse(xhr.responseText);
      } catch {
        /* ignore */
      }
      if (xhr.status >= 200 && xhr.status < 300 && data.success) {
        setSuccess(`"${data.sermon.title}" was published and is now live on the site.`);
        resetForm();
        loadSermons();
      } else {
        setError(data.error || "Upload failed. Please try again.");
      }
    };
    xhr.onerror = () => {
      setUploading(false);
      setError("Could not reach the server. Please try again.");
    };
    xhr.send(file);
  };

  const handleDelete = (id: string, name: string) => {
    if (!window.confirm(`Delete "${name}"? This removes the sermon and its audio file permanently.`)) return;
    fetch(`/api/admin/audio-sermons/${id}`, { method: "DELETE", credentials: "same-origin" })
      .then((r) => r.ok && loadSermons())
      .catch(() => {});
  };

  // ---- Access gate ---------------------------------------------------------
  if (!user) {
    return (
      <Page>
        <div className="card mx-auto max-w-md rounded-2xl p-10 text-center">
          <Lock className="mx-auto h-8 w-8 text-orange-500" />
          <h2 className="mt-4 font-serif text-xl font-bold text-neutral-900 dark:text-white">Admin sign-in required</h2>
          <p className="mt-2 text-sm text-neutral-500">Please sign in with an administrator account to manage sermons.</p>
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
          <p className="mt-2 text-sm text-neutral-500">
            Your account ({user.email}) is not an administrator. Ask the site owner to grant access, or sign in with an admin account.
          </p>
        </div>
      </Page>
    );
  }

  // ---- Dashboard -----------------------------------------------------------
  return (
    <Page>
      <PageHeading
        eyebrow="Admin"
        title="Sermon uploads"
        subtitle="Upload sermon audio to publish it on the site. Files go live immediately and appear in Audio Sermons."
      />

      <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-5">
        {/* Upload form */}
        <form onSubmit={handleUpload} className="card space-y-5 rounded-2xl p-6 lg:col-span-3">
          <h3 className="font-serif text-lg font-bold text-neutral-900 dark:text-white">Add a sermon</h3>

          <Field label="Title">
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. The Fire of Devotion" className="field px-3.5 py-2.5 text-sm" />
          </Field>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Minister">
              <input
                value={minister}
                onChange={(e) => setMinister(e.target.value)}
                placeholder="Choose or type a name"
                list="minister-options"
                className="field px-3.5 py-2.5 text-sm"
              />
              <datalist id="minister-options">
                {ministers.map((m) => <option key={m} value={m} />)}
              </datalist>
            </Field>

            <Field label="Topic">
              <select value={topic} onChange={(e) => setTopic(e.target.value)} className="field px-3.5 py-2.5 text-sm">
                {topics.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </Field>
          </div>

          <Field label="Description (optional)">
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              placeholder="A short summary of the message…"
              className="field px-3.5 py-2.5 text-sm"
            />
          </Field>

          <Field label="Audio file">
            <input
              ref={fileInputRef}
              type="file"
              accept="audio/*,.mp3,.m4a,.aac,.wav,.ogg"
              onChange={(e) => onPickFile(e.target.files?.[0] || null)}
              className="block w-full text-sm text-neutral-500 file:mr-3 file:rounded-lg file:border-0 file:bg-orange-500 file:px-4 file:py-2 file:text-sm file:font-bold file:text-white hover:file:bg-orange-600"
            />
            {file && (
              <p className="mt-1.5 text-xs text-neutral-400">
                {file.name} · {(file.size / 1024 / 1024).toFixed(1)} MB{duration ? ` · ${duration}` : ""}
              </p>
            )}
          </Field>

          {uploading && (
            <div className="space-y-1.5">
              <div className="h-2 w-full overflow-hidden rounded-full bg-neutral-200 dark:bg-neutral-800">
                <div className="h-full rounded-full bg-orange-500 transition-all" style={{ width: `${Math.round(progress * 100)}%` }} />
              </div>
              <p className="text-xs text-neutral-400">Uploading… {Math.round(progress * 100)}%</p>
            </div>
          )}

          {error && (
            <p className="flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-600 dark:bg-red-950/40 dark:text-red-400">
              <AlertCircle className="h-4 w-4 shrink-0" /> {error}
            </p>
          )}
          {success && (
            <p className="flex items-center gap-2 rounded-lg bg-green-50 px-3 py-2 text-xs font-medium text-green-700 dark:bg-green-950/40 dark:text-green-400">
              <CheckCircle2 className="h-4 w-4 shrink-0" /> {success}
            </p>
          )}

          <button type="submit" disabled={uploading} className="btn-primary flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-bold disabled:cursor-not-allowed disabled:opacity-60">
            <Upload className="h-4 w-4" /> {uploading ? "Publishing…" : "Upload & Publish"}
          </button>
        </form>

        {/* Uploaded list */}
        <div className="lg:col-span-2">
          <h3 className="mb-4 font-serif text-lg font-bold text-neutral-900 dark:text-white">
            Published uploads {sermons.length > 0 && <span className="text-sm font-normal text-neutral-400">({sermons.length})</span>}
          </h3>
          {sermons.length === 0 ? (
            <EmptyState message="No uploaded sermons yet. Add your first one using the form." />
          ) : (
            <ul className="space-y-3">
              {sermons.map((s) => (
                <li key={s.id} className="card flex items-center gap-3 rounded-xl p-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-orange-50 text-orange-600 dark:bg-orange-500/10 dark:text-orange-400">
                    <Music className="h-5 w-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-neutral-900 dark:text-white">{s.title}</p>
                    <p className="truncate text-xs text-neutral-400">{s.minister} · {s.topic}{s.duration ? ` · ${s.duration}` : ""}</p>
                  </div>
                  <button
                    onClick={() => handleDelete(s.id, s.title)}
                    aria-label="Delete sermon"
                    className="rounded-lg p-2 text-neutral-400 transition-colors hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </Page>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label className="text-xs font-semibold text-neutral-500">{label}</label>
      {children}
    </div>
  );
}
